import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import puppeteer from 'puppeteer';
import sirv from 'sirv';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const TICKETS_PATH = path.resolve(ROOT_DIR, 'src/data/tickets.json');
const CANONICAL_ORIGIN = 'https://buysmarttickets.com';
const CONCURRENCY = 2;

async function getCityIds() {
  const raw = await fs.readFile(TICKETS_PATH, 'utf8');
  const data = JSON.parse(raw);
  const tickets = data?.tickets || {};
  const cityIds = new Set();
  for (const ticket of Object.values(tickets)) {
    if (ticket && typeof ticket.cityId === 'string' && ticket.cityId.trim()) {
      cityIds.add(ticket.cityId.trim());
    }
  }
  return Array.from(cityIds);
}

function buildRoutes(cityIds) {
  const routes = [
    {
      urlPath: '/',
      outputFile: path.join(DIST_DIR, 'index.html'),
      lang: 'en',
      canonical: `${CANONICAL_ORIGIN}/`,
    },
    {
      urlPath: '/el',
      outputFile: path.join(DIST_DIR, 'el', 'index.html'),
      lang: 'el',
      canonical: `${CANONICAL_ORIGIN}/el`,
    },
  ];

  for (const cityId of cityIds) {
    routes.push({
      urlPath: `/city/${cityId}`,
      outputFile: path.join(DIST_DIR, 'city', cityId, 'index.html'),
      lang: 'en',
      canonical: `${CANONICAL_ORIGIN}/city/${encodeURIComponent(cityId)}`,
    });
    routes.push({
      urlPath: `/el/city/${cityId}`,
      outputFile: path.join(DIST_DIR, 'el', 'city', cityId, 'index.html'),
      lang: 'el',
      canonical: `${CANONICAL_ORIGIN}/el/city/${encodeURIComponent(cityId)}`,
    });
  }

  return routes;
}

function startStaticServer(templateHtml) {
  const serveAssets = sirv(DIST_DIR, {
    dev: false,
    etag: false,
    single: false,
  });

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = reqUrl.pathname;
    const isHtmlRoute = !path.extname(pathname);

    if (isHtmlRoute) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(templateHtml);
      return;
    }

    serveAssets(req, res, () => {
      res.statusCode = 404;
      res.end('Not found');
    });
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Failed to bind local prerender server'));
        return;
      }
      resolve({ server, origin: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function renderRoute(page, origin, route) {
  const targetUrl = `${origin}${route.urlPath}`;
  await page.goto(targetUrl, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });

  await page.waitForFunction(
    (expectedLang, expectedCanonical) => {
      if (document.documentElement.lang !== expectedLang) return false;
      if (document.documentElement.getAttribute('data-seo-locale') !== expectedLang) {
        return false;
      }
      if (document.querySelector('[data-static-seo="true"]')) return false;

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (!canonicalEl || canonicalEl.getAttribute('href') !== expectedCanonical) {
        return false;
      }

      const jsonLdEl = document.querySelector('#buysmart-jsonld');
      if (!jsonLdEl?.textContent?.includes(`"inLanguage":"${expectedLang}"`)) {
        return false;
      }

      const rootEl = document.querySelector('#root');
      if (!rootEl || rootEl.children.length === 0) return false;

      return true;
    },
    { timeout: 30000 },
    route.lang,
    route.canonical
  );

  // Allow microtasks/React 19 head hoisting to settle cleanly
  await new Promise((resolve) => setTimeout(resolve, 40));

  const html = await page.content();
  await fs.mkdir(path.dirname(route.outputFile), { recursive: true });
  await fs.writeFile(route.outputFile, html, 'utf8');
}

async function main() {
  const startedAt = Date.now();
  const templateHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const cityIds = await getCityIds();
  const routes = buildRoutes(cityIds);

  console.log(
    `[prerender] Starting prerender for ${routes.length} routes (${cityIds.length} cities in en & el)...`
  );

  const { server, origin } = await startStaticServer(templateHtml);
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });

  try {
    let cursor = 0;
    const workerCount = Math.min(CONCURRENCY, routes.length);

    const workers = Array.from({ length: workerCount }, async () => {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const url = req.url();
        if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:')) {
          req.continue();
        } else {
          req.abort('blockedbyclient');
        }
      });

      page.on('pageerror', (err) => {
        console.warn('[prerender] Page error:', err.message);
      });

      try {
        while (true) {
          const index = cursor;
          cursor += 1;
          if (index >= routes.length) break;

          const route = routes[index];
          await renderRoute(page, origin, route);
        }
      } finally {
        await page.close();
      }
    });

    await Promise.all(workers);
    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);
    console.log(`[prerender] Completed ${routes.length} static HTML files in ${elapsedSec}s.`);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
