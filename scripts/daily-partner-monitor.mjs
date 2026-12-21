import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const TICKETS_PATH = path.join(ROOT_DIR, 'src', 'data', 'tickets.json');
const REPORT_PATH = path.join(ROOT_DIR, 'price-report.txt');
const PRICE_DIFF_THRESHOLD_EUR = 0.5;
const REQUEST_TIMEOUT_MS = 30000;
const MIN_DELAY_MS = 1500;
const MAX_DELAY_MS = 3000;

const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelayMs() {
  return (
    MIN_DELAY_MS +
    Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1))
  );
}

function titleCaseFromSlug(raw) {
  return String(raw || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Loads canonical English city names and attraction titles directly from the
 * existing data files without importing TypeScript or modifying any src files.
 */
function loadDisplayMetadata() {
  const cityNames = new Map();
  const attractionTitles = new Map();

  const dataFiles = [
    path.join(ROOT_DIR, 'src', 'data', 'citiesEurope.ts'),
    path.join(ROOT_DIR, 'src', 'data', 'citiesGlobal.ts'),
  ];

  for (const filePath of dataFiles) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');

    // Match city blocks: id: '...', ... name: '...'
    const cityBlockRegex =
      /id:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?createCityAttractions\(\s*'([^']+)',\s*\[([\s\S]*?)\]\s*\)/g;
    let cityMatch;
    while ((cityMatch = cityBlockRegex.exec(content)) !== null) {
      const [, cityId, cityName, attractionsCityId, attractionsBlock] =
        cityMatch;
      cityNames.set(cityId, cityName);

      const attractionRegex =
        /slug:\s*'([^']+)'[\s\S]*?title:\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)")/g;
      let attrMatch;
      while ((attrMatch = attractionRegex.exec(attractionsBlock)) !== null) {
        const slug = attrMatch[1];
        const rawTitle = (attrMatch[2] ?? attrMatch[3] ?? '')
          .replace(/\\'/g, "'")
          .replace(/\\"/g, '"');
        if (rawTitle) {
          attractionTitles.set(`${attractionsCityId}-${slug}`, rawTitle);
        }
      }
    }
  }

  const extraPath = path.join(ROOT_DIR, 'src', 'data', 'extraCityAttractions.ts');
  if (fs.existsSync(extraPath)) {
    const content = fs.readFileSync(extraPath, 'utf8');
    const citySectionRegex =
      /^  (?:'([^']+)'|([a-z0-9-]+)):\s*\[([\s\S]*?)^  \],/gm;
    let sectionMatch;
    while ((sectionMatch = citySectionRegex.exec(content)) !== null) {
      const cityId = sectionMatch[1] || sectionMatch[2];
      const block = sectionMatch[3];
      const attractionRegex =
        /slug:\s*'([^']+)'[\s\S]*?title:\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)")/g;
      let attrMatch;
      while ((attrMatch = attractionRegex.exec(block)) !== null) {
        const slug = attrMatch[1];
        const rawTitle = (attrMatch[2] ?? attrMatch[3] ?? '')
          .replace(/\\'/g, "'")
          .replace(/\\"/g, '"');
        if (rawTitle) {
          attractionTitles.set(`${cityId}-${slug}`, rawTitle);
        }
      }
    }
  }

  return { cityNames, attractionTitles };
}

function resolveFullUrl(directProductUrl) {
  const raw = String(directProductUrl || '').trim();
  if (!raw) return '';

  // Strip duplicated scheme+host prefix such as "https://getyourguide.comhttps://..."
  const cleanUrl = raw.replace(/^(https?:\/\/[^/]+)(https?:\/\/)/i, '$2');

  try {
    if (/^https?:\/\//i.test(cleanUrl)) {
      return new URL(cleanUrl).toString();
    }
    if (cleanUrl.startsWith('/') && !cleanUrl.startsWith('//')) {
      const resolved = new URL(cleanUrl, 'https://getyourguide.com');
      resolved.searchParams.set('currency', 'EUR');
      resolved.searchParams.set('lc', 'en');
      return resolved.toString();
    }
  } catch {
    return '';
  }

  return '';
}

function extractProductId(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const match = parsed.pathname.match(/-t(\d+)(?:\/|$)/i);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function isBrokenOrRedirectedUrl(targetUrl, finalUrl, statusCode) {
  if (typeof statusCode === 'number' && statusCode >= 400) {
    return {
      broken: true,
      reason: `HTTP ${statusCode} (${finalUrl})`,
    };
  }

  let targetParsed;
  let finalParsed;
  try {
    targetParsed = new URL(targetUrl);
    finalParsed = new URL(finalUrl);
  } catch {
    return {
      broken: true,
      reason: `invalid URL (${finalUrl})`,
    };
  }

  const finalPath = finalParsed.pathname.replace(/\/+$/, '');
  const isGetYourGuide = /getyourguide\.com$/i.test(finalParsed.hostname);

  if (isGetYourGuide) {
    // Redirected to bare homepage or locale root
    if (!finalPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(finalPath)) {
      return { broken: true, reason: `redirected to ${finalUrl}` };
    }
    // Redirected to search listing page
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?s$/i.test(finalPath) ||
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search$/i.test(finalPath)
    ) {
      return { broken: true, reason: `redirected to ${finalUrl}` };
    }
    // Redirected to generic city page (-l<id>) with no product slug
    if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i.test(finalPath)) {
      return { broken: true, reason: `redirected to ${finalUrl}` };
    }
    // Redirected to generic category page (-tc<id>, e.g. -tc4/ or -tc123/)
    if (/(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(finalPath)) {
      return { broken: true, reason: `redirected to ${finalUrl}` };
    }
    // Original link pointed to a specific product (-t<id>), but final URL lost it
    const targetProductId = extractProductId(targetUrl);
    const finalProductId = extractProductId(finalUrl);
    if (targetProductId && targetProductId !== finalProductId) {
      return { broken: true, reason: `redirected to ${finalUrl}` };
    }
  } else {
    // For non-GYG links: check if redirected from a deep path to bare homepage
    const targetPath = targetParsed.pathname.replace(/\/+$/, '');
    if (
      targetPath &&
      (!finalPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(finalPath))
    ) {
      return { broken: true, reason: `redirected to ${finalUrl}` };
    }
  }

  return { broken: false, reason: '' };
}

function parseNumericPrice(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return raw;
  }
  if (typeof raw !== 'string') return null;

  const cleaned = raw
    .replace(/[^\d.,]/g, '')
    .trim();
  if (!cleaned) return null;

  let normalized = cleaned;
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  if (hasComma && hasDot) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      // European format: 1.234,50
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      // US/UK format: 1,234.50
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (hasComma) {
    const parts = cleaned.split(',');
    normalized =
      parts.length === 2 && parts[1].length <= 2
        ? `${parts[0]}.${parts[1]}`
        : cleaned.replace(/,/g, '');
  } else if (hasDot) {
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      normalized = cleaned.replace(/\./g, '');
    }
  }

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100000) {
    return null;
  }
  return Number(parsed.toFixed(2));
}

function collectJsonLdPrices(node, results) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectJsonLdPrices(item, results);
    }
    return;
  }

  if (node['@graph']) {
    collectJsonLdPrices(node['@graph'], results);
  }

  const nodeType = String(node['@type'] || '').toLowerCase();
  const isOffer =
    nodeType.includes('offer') ||
    Object.prototype.hasOwnProperty.call(node, 'lowPrice') ||
    (Object.prototype.hasOwnProperty.call(node, 'price') &&
      Object.prototype.hasOwnProperty.call(node, 'priceCurrency'));

  if (isOffer) {
    const currency = String(node.priceCurrency || '').toUpperCase().trim();
    const isEurOrUnspecified = !currency || currency === 'EUR';
    if (isEurOrUnspecified) {
      const candidate = node.lowPrice ?? node.price;
      const numeric = parseNumericPrice(candidate);
      if (numeric !== null) {
        results.push(numeric);
      }
    }
  }

  if (node.offers) {
    collectJsonLdPrices(node.offers, results);
  }
}

async function extractLiveEurPrice(page) {
  // 1. Prefer structured JSON-LD (application/ld+json) offers.price / lowPrice
  const jsonLdScripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();

  const jsonLdPrices = [];
  for (const rawScript of jsonLdScripts) {
    if (!rawScript?.trim()) continue;
    try {
      const parsed = JSON.parse(rawScript);
      collectJsonLdPrices(parsed, jsonLdPrices);
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }

  if (jsonLdPrices.length > 0) {
    return Math.min(...jsonLdPrices);
  }

  // 2. Fallback: meta tags & visible EUR price elements
  const domPriceCandidate = await page.evaluate(() => {
    const metaSelectors = [
      'meta[property="product:price:amount"]',
      'meta[property="og:price:amount"]',
      'meta[itemprop="price"]',
    ];
    for (const sel of metaSelectors) {
      const el = document.querySelector(sel);
      const val = el?.getAttribute('content')?.trim();
      if (val) {
        const curEl = document.querySelector(
          'meta[property="product:price:currency"], meta[itemprop="priceCurrency"]'
        );
        const cur = curEl?.getAttribute('content')?.trim().toUpperCase();
        if (!cur || cur === 'EUR') {
          return val;
        }
      }
    }

    const priceSelectors = [
      '[data-test-id="price-value"]',
      '[data-test-id*="price"]',
      '[data-testid*="price"]',
      '.price-block__value',
      '.baseline-pricing__value',
      '.price__value',
      '[itemprop="price"]',
    ];

    for (const sel of priceSelectors) {
      const elements = Array.from(document.querySelectorAll(sel));
      for (const el of elements) {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length > 60) continue;
        const eurBefore = text.match(/€\s*(\d{1,4}(?:[.,]\d{1,2})?)/);
        if (eurBefore) return eurBefore[1];
        const eurAfter = text.match(/(\d{1,4}(?:[.,]\d{1,2})?)\s*€/);
        if (eurAfter) return eurAfter[1];
        const eurCode = text.match(/EUR\s*(\d{1,4}(?:[.,]\d{1,2})?)/i);
        if (eurCode) return eurCode[1];
      }
    }

    return null;
  });

  if (domPriceCandidate) {
    return parseNumericPrice(domPriceCandidate);
  }

  return null;
}

function collectMonitoredTickets(ticketsData) {
  const entries = Object.entries(ticketsData?.tickets || {});
  const items = [];
  const seenKeys = new Set();

  for (const [ticketId, ticket] of entries) {
    if (!ticket || typeof ticket !== 'object') continue;
    const directCandidates = [];

    if (
      typeof ticket.directProductUrl === 'string' &&
      ticket.directProductUrl.trim()
    ) {
      directCandidates.push(ticket.directProductUrl.trim());
    } else if (Array.isArray(ticket.offers)) {
      for (const offer of ticket.offers) {
        if (
          offer &&
          typeof offer.directProductUrl === 'string' &&
          offer.directProductUrl.trim()
        ) {
          directCandidates.push(offer.directProductUrl.trim());
        }
      }
    }

    for (const rawDirectUrl of directCandidates) {
      const fullUrl = resolveFullUrl(rawDirectUrl);
      if (!fullUrl) continue;
      const dedupeKey = `${ticketId}::${fullUrl}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      items.push({
        ticketId,
        cityId: ticket.cityId || ticketId.split('-')[0] || '',
        slug: ticket.slug || ticketId,
        currency: String(ticket.currency || 'EUR').toUpperCase(),
        lowestPrice:
          typeof ticket.lowestPrice === 'number' &&
          Number.isFinite(ticket.lowestPrice)
            ? ticket.lowestPrice
            : null,
        rawDirectUrl,
        fullUrl,
      });
    }
  }

  return items;
}

function writeGithubEnv(hasChanges) {
  const envFile = process.env.GITHUB_ENV;
  const line = `HAS_CHANGES=${hasChanges ? 'true' : 'false'}\n`;
  if (envFile) {
    fs.appendFileSync(envFile, line, 'utf8');
  } else {
    console.log(`HAS_CHANGES=${hasChanges ? 'true' : 'false'}`);
  }
}

async function main() {
  const reportLines = [];
  let browser;

  try {
    if (!fs.existsSync(TICKETS_PATH)) {
      console.error(`Tickets file not found: ${TICKETS_PATH}`);
      return;
    }

    const ticketsData = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
    const { cityNames, attractionTitles } = loadDisplayMetadata();
    const monitoredItems = collectMonitoredTickets(ticketsData);

    console.log(
      `Loaded ${monitoredItems.length} ticket link(s) with directProductUrl to monitor.`
    );

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: DESKTOP_USER_AGENT,
      locale: 'en-US',
      viewport: { width: 1440, height: 900 },
      extraHTTPHeaders: {
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const page = await context.newPage();

    for (let i = 0; i < monitoredItems.length; i++) {
      const item = monitoredItems[i];
      const cityLabel =
        cityNames.get(item.cityId) || titleCaseFromSlug(item.cityId);
      const ticketLabel =
        attractionTitles.get(item.ticketId) || titleCaseFromSlug(item.slug);

      if (i > 0) {
        await sleep(randomDelayMs());
      }

      console.log(
        `[${i + 1}/${monitoredItems.length}] Checking ${item.ticketId} -> ${item.fullUrl}`
      );

      let response = null;
      try {
        response = await page.goto(item.fullUrl, {
          waitUntil: 'domcontentloaded',
          timeout: REQUEST_TIMEOUT_MS,
        });
        await page.waitForTimeout(1200);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${item.ticketId}) — Το link άλλαξε/έπεσε: error loading page (${message})`
        );
        continue;
      }

      const finalUrl = page.url();
      const statusCode = response ? response.status() : null;
      const linkCheck = isBrokenOrRedirectedUrl(
        item.fullUrl,
        finalUrl,
        statusCode
      );

      if (linkCheck.broken) {
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${item.ticketId}) — Το link άλλαξε/έπεσε: ${linkCheck.reason}`
        );
        continue;
      }

      if (item.lowestPrice !== null && item.currency === 'EUR') {
        try {
          const livePrice = await extractLiveEurPrice(page);
          if (livePrice !== null) {
            const diff = Math.abs(livePrice - item.lowestPrice);
            if (diff >= PRICE_DIFF_THRESHOLD_EUR - 1e-9) {
              reportLines.push(
                `[${cityLabel}] ${ticketLabel} (ID: ${item.ticketId}) — Η τιμή άλλαξε: από €${item.lowestPrice.toFixed(2)} έγινε €${livePrice.toFixed(2)}`
              );
            }
          } else {
            console.log(`  No live EUR price found for ${item.ticketId}`);
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.log(
            `  Failed to extract price for ${item.ticketId}: ${message}`
          );
        }
      }
    }
  } catch (err) {
    console.error('Daily partner monitor encountered an error:', err);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }

    const hasChanges = reportLines.length > 0;
    if (hasChanges) {
      const timestamp = new Date().toISOString();
      const header =
        `BuySmartTickets — Αναφορά Ελέγχου Τιμών & Links (${timestamp})\n` +
        `Εντοπίστηκαν ${reportLines.length} αλλαγή/ές:\n\n`;
      fs.writeFileSync(REPORT_PATH, header + reportLines.join('\n') + '\n', 'utf8');
      console.log(
        `\nReport written to ${REPORT_PATH} (${reportLines.length} issue(s)).`
      );
    } else {
      if (fs.existsSync(REPORT_PATH)) {
        fs.unlinkSync(REPORT_PATH);
      }
      console.log('\nNo price changes or broken/redirected links detected.');
    }

    writeGithubEnv(hasChanges);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('Daily partner monitor failed:', err);
  writeGithubEnv(false);
  process.exit(0);
});
