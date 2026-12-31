import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import puppeteer from 'puppeteer';
import sirv from 'sirv';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const SITEMAP_PATHS = [
  path.join(DIST_DIR, 'sitemap.xml'),
  path.resolve(ROOT_DIR, 'public/sitemap.xml'),
];
const CANONICAL_ORIGIN = 'https://buysmarttickets.com';
const CONCURRENCY = 4;

const EXPECTED_HREFLANGS = ['en', 'el', 'es', 'de', 'fr', 'it', 'x-default'];
const NON_DEFAULT_LOCALES = ['el', 'es', 'de', 'fr', 'it'];

async function readSitemapXml() {
  for (const candidate of SITEMAP_PATHS) {
    try {
      return await fs.readFile(candidate, 'utf8');
    } catch {
      // Try next path
    }
  }
  throw new Error(
    'Unable to locate sitemap.xml in dist/ or public/. Run "npm run sitemap" first.'
  );
}

function buildRouteEntry(urlString) {
  const parsed = new URL(urlString);
  const collapsedPathname = (parsed.pathname || '/').replace(/\/{2,}/g, '/');
  const pathname =
    collapsedPathname.length > 1
      ? collapsedPathname.replace(/\/+$/, '') || '/'
      : '/';

  const matchedLocale = NON_DEFAULT_LOCALES.find(
    (code) => pathname === `/${code}` || pathname.startsWith(`/${code}/`)
  );
  const lang = matchedLocale || 'en';
  const unprefixed = matchedLocale
    ? pathname === `/${matchedLocale}`
      ? '/'
      : pathname.slice(matchedLocale.length + 1) || '/'
    : pathname;

  let type = 'home';
  let cityId = null;
  let attractionId = null;
  let groupKey = '__home__';

  const parts = unprefixed.split('/').filter(Boolean);
  if (parts[0] === 'city' && parts[1]) {
    cityId = decodeURIComponent(parts[1]);
    groupKey = `${lang}:${cityId}`;
    if (parts[2]) {
      type = 'attraction';
      attractionId = decodeURIComponent(parts[2]);
    } else {
      type = 'city';
    }
  } else {
    groupKey = `${lang}:__home__`;
  }

  const outputParts = pathname.split('/').filter(Boolean);
  const outputFile = path.join(DIST_DIR, ...outputParts, 'index.html');

  return {
    urlPath: pathname,
    outputFile,
    lang,
    type,
    cityId,
    attractionId,
    groupKey,
    canonical: `${CANONICAL_ORIGIN}${pathname}`,
  };
}

async function buildRoutesFromSitemap() {
  const xml = await readSitemapXml();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const seen = new Set();
  const routes = [];

  for (const loc of locs) {
    const isEnRoute =
      loc === `${CANONICAL_ORIGIN}/` ||
      loc.startsWith(`${CANONICAL_ORIGIN}/city/`);
    const isLocRoute = NON_DEFAULT_LOCALES.some(
      (code) =>
        loc === `${CANONICAL_ORIGIN}/${code}` ||
        loc.startsWith(`${CANONICAL_ORIGIN}/${code}/city/`)
    );
    if (!isEnRoute && !isLocRoute) {
      continue;
    }
    if (seen.has(loc)) continue;
    seen.add(loc);
    routes.push(buildRouteEntry(loc));
  }

  return routes;
}

function groupRoutesByCity(routes) {
  const groups = new Map();
  for (const route of routes) {
    const existing = groups.get(route.groupKey);
    if (existing) {
      existing.push(route);
    } else {
      groups.set(route.groupKey, [route]);
    }
  }
  return Array.from(groups.values());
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

function buildExpectedHreflangMap(route) {
  const basePath =
    route.type === 'attraction' && route.cityId && route.attractionId
      ? `/city/${encodeURIComponent(route.cityId)}/${encodeURIComponent(route.attractionId)}`
      : route.type === 'city' && route.cityId
        ? `/city/${encodeURIComponent(route.cityId)}`
        : '/';

  const map = {};
  for (const code of EXPECTED_HREFLANGS) {
    if (code === 'x-default' || code === 'en') {
      map[code] = `${CANONICAL_ORIGIN}${basePath}`;
    } else {
      map[code] =
        basePath === '/'
          ? `${CANONICAL_ORIGIN}/${code}`
          : `${CANONICAL_ORIGIN}/${code}${basePath}`;
    }
  }
  map[route.lang] = route.canonical;
  return map;
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function ensureSelfReferencingHreflang(html, route, expectedHreflangMap) {
  const canonicalRegex = /<link\b[^>]*\brel=["']canonical["'][^>]*>/i;
  const canonicalMatch = html.match(canonicalRegex);
  const canonicalHrefMatch = canonicalMatch?.[0].match(/\bhref=["']([^"']+)["']/i);
  const exactCanonical = canonicalHrefMatch?.[1] || route.canonical;

  if (exactCanonical !== route.canonical) {
    throw new Error(
      `[prerender] Canonical mismatch for ${route.urlPath}: got "${exactCanonical}", expected "${route.canonical}"`
    );
  }

  const alternateRegex =
    /<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang\b)[^>]*>/gi;
  const existingAlternates = new Map();
  let totalAlternateTags = 0;
  let hasInvalidOrDuplicate = false;
  let match;
  while ((match = alternateRegex.exec(html)) !== null) {
    totalAlternateTags += 1;
    const tag = match[0];
    const langMatch = tag.match(/\bhreflang=["']([^"']+)["']/i);
    const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
    if (!langMatch || !hrefMatch) {
      hasInvalidOrDuplicate = true;
      continue;
    }
    const code = langMatch[1];
    if (existingAlternates.has(code)) {
      hasInvalidOrDuplicate = true;
    }
    existingAlternates.set(code, hrefMatch[1]);
  }

  const allValid =
    !hasInvalidOrDuplicate &&
    totalAlternateTags === EXPECTED_HREFLANGS.length &&
    existingAlternates.size === EXPECTED_HREFLANGS.length &&
    EXPECTED_HREFLANGS.every((code) => {
      const expectedHref = code === route.lang ? exactCanonical : expectedHreflangMap[code];
      return existingAlternates.get(code) === expectedHref;
    });

  if (allValid) {
    return html;
  }

  const rebuiltTags = EXPECTED_HREFLANGS.map((code) => {
    const href = code === route.lang ? exactCanonical : expectedHreflangMap[code];
    return `<link rel="alternate" hreflang="${escapeHtmlAttr(code)}" href="${escapeHtmlAttr(href)}" data-buysmart-hreflang="true">`;
  }).join('');

  const withoutAlternates = html.replace(alternateRegex, '');
  if (canonicalRegex.test(withoutAlternates)) {
    return withoutAlternates.replace(canonicalRegex, (canonicalTag) => `${canonicalTag}${rebuiltTags}`);
  }
  return withoutAlternates.replace(/<\/head>/i, `${rebuiltTags}</head>`);
}

async function waitForRouteDom(page, route, expectedHreflangMap) {
  await page.waitForFunction(
    (
      expectedLang,
      expectedCanonical,
      expectedType,
      expectedAttractionId,
      expectedHreflangs,
      expectedHreflangMap
    ) => {
      if (document.documentElement.lang !== expectedLang) return false;
      if (document.documentElement.getAttribute('data-seo-locale') !== expectedLang) {
        return false;
      }
      if (document.querySelector('[data-static-seo="true"]')) return false;

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (!canonicalEl || canonicalEl.getAttribute('href') !== expectedCanonical) {
        return false;
      }

      const alternateEls = Array.from(
        document.querySelectorAll('link[rel="alternate"][hreflang]')
      );
      if (alternateEls.length !== expectedHreflangs.length) return false;
      const presentAlternates = new Map();
      for (const el of alternateEls) {
        const code = el.getAttribute('hreflang');
        const href = el.getAttribute('href');
        if (!code || !href || presentAlternates.has(code)) return false;
        presentAlternates.set(code, href);
      }
      for (const code of expectedHreflangs) {
        const expectedHref =
          code === expectedLang ? expectedCanonical : expectedHreflangMap[code];
        if (presentAlternates.get(code) !== expectedHref) return false;
      }

      const h1s = document.querySelectorAll('h1');
      if (h1s.length !== 1) return false;
      if (!h1s[0].textContent || !h1s[0].textContent.trim()) return false;

      const jsonLdEl = document.querySelector('#buysmart-jsonld');
      if (!jsonLdEl?.textContent) return false;

      let parsed;
      try {
        parsed = JSON.parse(jsonLdEl.textContent);
      } catch {
        return false;
      }

      const graph = Array.isArray(parsed?.['@graph']) ? parsed['@graph'] : [];
      const webPage = graph.find((node) => node?.['@type'] === 'WebPage');
      if (!webPage || webPage.url !== expectedCanonical || webPage.inLanguage !== expectedLang) {
        return false;
      }

      if (expectedType === 'city' || expectedType === 'attraction') {
        const breadcrumb = graph.find((node) => node?.['@type'] === 'BreadcrumbList');
        const faq = graph.find((node) => node?.['@type'] === 'FAQPage');
        if (
          !breadcrumb ||
          !faq ||
          faq.url !== expectedCanonical ||
          !Array.isArray(faq.mainEntity) ||
          faq.mainEntity.length < 4
        ) {
          return false;
        }
      }

      if (expectedType === 'attraction') {
        const product = graph.find((node) => node?.['@type'] === 'Product');
        if (!product || product.sku !== expectedAttractionId || product.url !== expectedCanonical) {
          return false;
        }
      }

      const rootEl = document.querySelector('#root');
      if (!rootEl || rootEl.children.length === 0) return false;

      return true;
    },
    { timeout: 30000, polling: 50 },
    route.lang,
    route.canonical,
    route.type,
    route.attractionId,
    EXPECTED_HREFLANGS,
    expectedHreflangMap
  );
}

async function renderRoute(page, origin, route, useClientTransition) {
  if (useClientTransition) {
    await page.evaluate((nextUrlPath) => {
      window.history.pushState(null, '', nextUrlPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, route.urlPath);
  } else {
    await page.goto(`${origin}${route.urlPath}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
  }

  const expectedHreflangMap = buildExpectedHreflangMap(route);

  try {
    await waitForRouteDom(page, route, expectedHreflangMap);
  } catch (err) {
    if (!useClientTransition) throw err;
    await page.goto(`${origin}${route.urlPath}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await waitForRouteDom(page, route, expectedHreflangMap);
  }

  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => resolve());
      })
  );

  const rawHtml = await page.content();
  const html = ensureSelfReferencingHreflang(rawHtml, route, expectedHreflangMap);
  await fs.mkdir(path.dirname(route.outputFile), { recursive: true });
  await fs.writeFile(route.outputFile, html, 'utf8');
}

async function main() {
  const startedAt = Date.now();
  const templateHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const cssLinks = [...templateHtml.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi)].map(
    (m) => m[1]
  );
  for (const href of cssLinks) {
    if (/^https?:\/\//i.test(href) || href.startsWith('data:')) continue;
    if (!href.startsWith('/assets/')) {
      throw new Error(
        `[prerender] Non-root-relative stylesheet path detected in dist/index.html: "${href}". Expected "/assets/...".`
      );
    }
  }
  const routes = await buildRoutesFromSitemap();
  const groups = groupRoutesByCity(routes);

  const cityCount = routes.filter((r) => r.type === 'city' && r.lang === 'en').length;
  const attractionCount = routes.filter(
    (r) => r.type === 'attraction' && r.lang === 'en'
  ).length;

  console.log(
    `[prerender] Starting prerender for ${routes.length} routes (home + ${cityCount} cities + ${attractionCount} attractions across en, el, es, de, fr, it)...`
  );

  const { server, origin } = await startStaticServer(templateHtml);
  const browser = await puppeteer.launch({
    headless: true,
    protocolTimeout: 300000,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  try {
    let groupCursor = 0;
    let completedRoutes = 0;
    const workerCount = Math.min(CONCURRENCY, groups.length);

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
          const index = groupCursor;
          groupCursor += 1;
          if (index >= groups.length) break;

          const group = groups[index];
          for (let i = 0; i < group.length; i += 1) {
            await renderRoute(page, origin, group[i], i > 0);
            completedRoutes += 1;
          }
          if (completedRoutes % 200 < group.length || index === groups.length - 1) {
            console.log(
              `[prerender] Progress: ${completedRoutes}/${routes.length} static HTML files rendered`
            );
          }
        }
      } finally {
        await page.close();
      }
    });

    await Promise.all(workers);
    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);
    console.log(
      `[prerender] Completed ${routes.length} static HTML files in ${elapsedSec}s.`
    );
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
