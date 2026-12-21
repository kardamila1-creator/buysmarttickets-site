import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const TICKETS_PATH = path.join(ROOT_DIR, 'src', 'data', 'tickets.json');
const UNCHECKED_PATH = path.join(ROOT_DIR, 'UNCHECKED_TICKETS.md');
const REPORT_PATH = path.join(ROOT_DIR, 'price-report.txt');

const PRICE_DIFF_THRESHOLD_EUR = 0.5;
const MIN_VALID_EUR_PRICE = 1; // strictly > €1
const MAX_VALID_EUR_PRICE = 100000;
const REQUEST_TIMEOUT_MS = 30000;
const MIN_DELAY_MS = 1500;
const MAX_DELAY_MS = 3000;

const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const KNOWN_PARTNER_LABELS = {
  getyourguide: 'GetYourGuide',
  tiqets: 'Tiqets',
  klook: 'Klook',
  raynatours: 'Rayna Tours',
  viator: 'Viator',
  civitatis: 'Civitatis',
  headout: 'Headout',
  musement: 'Musement',
  expedia: 'Expedia',
};

const ANTI_BOT_STATUS_CODES = new Set([403, 429, 502, 503, 504]);
const BROKEN_STATUS_CODES = new Set([404, 410]);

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

function escapeMdCell(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function formatCyprusTimestamp(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Nicosia',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

/**
 * Loads canonical English city names and attraction titles dynamically from the
 * existing data files (plus optional ticketsData.cities metadata if present).
 */
function loadDisplayMetadata(ticketsData) {
  const cityNames = new Map();
  const attractionTitles = new Map();

  if (ticketsData?.cities && typeof ticketsData.cities === 'object') {
    for (const [cityId, info] of Object.entries(ticketsData.cities)) {
      if (info && typeof info.name === 'string' && info.name.trim()) {
        cityNames.set(cityId, info.name.trim());
      }
    }
  }

  const dataFiles = [
    path.join(ROOT_DIR, 'src', 'data', 'citiesEurope.ts'),
    path.join(ROOT_DIR, 'src', 'data', 'citiesGlobal.ts'),
  ];

  for (const filePath of dataFiles) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');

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

/**
 * Resolves any partner URL cleanly:
 * - Strips accidental duplicate scheme+host prefixes (e.g. https://hosthttps://...)
 * - Relative paths starting with '/' resolve against https://getyourguide.com
 * - Full http:// or https:// URLs (ANY partner domain) are parsed directly via new URL()
 */
function resolveFullUrl(directProductUrl) {
  const raw = String(directProductUrl || '').trim();
  if (!raw) return '';

  // Strip one or more accidental duplicated scheme+host prefixes
  const cleanUrl = raw.replace(/^(?:https?:\/\/[^/]+)+(https?:\/\/)/i, '$1');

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

function resolvePartnerLabel(fullUrl, partnerId) {
  try {
    const host = new URL(fullUrl).hostname.replace(/^www\./i, '').toLowerCase();
    for (const [key, label] of Object.entries(KNOWN_PARTNER_LABELS)) {
      if (host.includes(key)) return label;
    }
    if (host) return host;
  } catch {
    // Fallback to partnerId below
  }

  const normalizedId = String(partnerId || '').toLowerCase().trim();
  if (normalizedId && KNOWN_PARTNER_LABELS[normalizedId]) {
    return KNOWN_PARTNER_LABELS[normalizedId];
  }
  return normalizedId ? titleCaseFromSlug(normalizedId) : 'Partner';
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

function isAntiBotResponse(statusCode, finalUrl, titleText, bodySample) {
  if (typeof statusCode === 'number' && ANTI_BOT_STATUS_CODES.has(statusCode)) {
    return `HTTP ${statusCode} (anti-bot / rate limit)`;
  }

  const combined = `${finalUrl || ''} ${titleText || ''} ${bodySample || ''}`.toLowerCase();

  if (finalUrl && /\/cdn-cgi\/challenge|\/captcha|\/verify-human/i.test(finalUrl)) {
    return 'anti-bot challenge URL';
  }

  const challengePatterns = [
    /just a moment\.{0,3}/i,
    /attention required/i,
    /verify you are (?:a )?human/i,
    /are you a robot/i,
    /checking your browser/i,
    /please enable javascript and cookies/i,
    /access denied/i,
    /datadome/i,
    /perimeterx/i,
    /px-captcha/i,
    /cf-challenge/i,
    /recaptcha|hcaptcha|turnstile/i,
  ];

  for (const pattern of challengePatterns) {
    if (pattern.test(combined)) {
      // Avoid false positives on normal pages that merely mention "captcha" in scripts/footer
      if (
        (titleText && pattern.test(titleText)) ||
        (bodySample && bodySample.length < 1500 && pattern.test(bodySample))
      ) {
        return 'anti-bot / captcha challenge detected';
      }
    }
  }

  return '';
}

function isBrokenOrRedirectedUrl(targetUrl, finalUrl, statusCode) {
  if (typeof statusCode === 'number' && BROKEN_STATUS_CODES.has(statusCode)) {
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

  const targetPath = targetParsed.pathname.replace(/\/+$/, '');
  const finalPath = finalParsed.pathname.replace(/\/+$/, '');
  const isGetYourGuide = /getyourguide\.com$/i.test(finalParsed.hostname);

  if (isGetYourGuide) {
    // Redirected to bare homepage or locale root
    if (!finalPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(finalPath)) {
      return { broken: true, reason: `redirected to homepage (${finalUrl})` };
    }
    // Redirected to search listing page (/s, /s?..., /search)
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?s$/i.test(finalPath) ||
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search$/i.test(finalPath)
    ) {
      return { broken: true, reason: `redirected to search page (${finalUrl})` };
    }
    // Redirected to generic city/location page (-l<id>) with no product slug
    if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i.test(finalPath)) {
      return { broken: true, reason: `redirected to city page (${finalUrl})` };
    }
    // Redirected to generic category page (-tc<id>, e.g. -tc4/)
    if (/(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(finalPath)) {
      return { broken: true, reason: `redirected to category page (${finalUrl})` };
    }
    // Original link pointed to a specific product (-t<id>), but final URL lost/changed it
    const targetProductId = extractProductId(targetUrl);
    const finalProductId = extractProductId(finalUrl);
    if (targetProductId && targetProductId !== finalProductId) {
      return { broken: true, reason: `redirected away from product t${targetProductId} (${finalUrl})` };
    }
  } else {
    // Partner-agnostic checks for ANY non-GYG partner URL:
    // Clear only when a deep product URL redirects to bare homepage, search page, or generic -tc<id>/ category page
    if (targetPath && (!finalPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(finalPath))) {
      return { broken: true, reason: `redirected to homepage (${finalUrl})` };
    }
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?s$/i.test(finalPath) ||
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search$/i.test(finalPath) ||
      /(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(finalPath)
    ) {
      return { broken: true, reason: `redirected to generic page (${finalUrl})` };
    }
  }

  return { broken: false, reason: '' };
}

function parseNumericPrice(raw) {
  let num = null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    num = raw;
  } else if (typeof raw === 'string') {
    const cleaned = raw.replace(/[^\d.,]/g, '').trim();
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
    if (Number.isFinite(parsed)) {
      num = parsed;
    }
  }

  if (
    num === null ||
    num <= MIN_VALID_EUR_PRICE ||
    num >= MAX_VALID_EUR_PRICE
  ) {
    return null;
  }
  return Number(num.toFixed(2));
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

  const rawType = Array.isArray(node['@type'])
    ? node['@type'].join(' ')
    : String(node['@type'] || '');
  const nodeType = rawType.toLowerCase();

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

  if (node.priceSpecification) {
    collectJsonLdPrices(node.priceSpecification, results);
  }

  if (node.offers) {
    collectJsonLdPrices(node.offers, results);
  }
}

async function extractLiveEurPrice(page) {
  // 1. Universal structured data: application/ld+json Offer / AggregateOffer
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

  // 2. Meta tags (product:price:amount / og:price:amount / itemprop="price")
  // 3. Visible EUR price selectors across booking platforms
  const domCandidates = await page.evaluate(() => {
    const metaPrices = [];
    const metaSelectors = [
      'meta[property="product:price:amount"]',
      'meta[property="og:price:amount"]',
      'meta[itemprop="price"]',
    ];
    for (const sel of metaSelectors) {
      const el = document.querySelector(sel);
      const val = el?.getAttribute('content')?.trim();
      if (!val) continue;
      const curEl = document.querySelector(
        'meta[property="product:price:currency"], meta[property="og:price:currency"], meta[itemprop="priceCurrency"]'
      );
      const cur = curEl?.getAttribute('content')?.trim().toUpperCase();
      if (!cur || cur === 'EUR') {
        metaPrices.push(val);
      }
    }

    if (metaPrices.length > 0) {
      return metaPrices;
    }

    const visiblePrices = [];
    const priceSelectors = [
      '[data-test-id="price-value"]',
      '[data-test-id*="price"]',
      '[data-testid*="price"]',
      '.price-block__value',
      '.baseline-pricing__value',
      '.price__value',
      '.ticket-price',
      '.product-price',
      '[itemprop="price"]',
    ];

    for (const sel of priceSelectors) {
      const elements = Array.from(document.querySelectorAll(sel));
      for (const el of elements) {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length > 60) continue;
        const eurBefore = text.match(/€\s*(\d{1,4}(?:[.,]\d{1,2})?)/);
        if (eurBefore) {
          visiblePrices.push(eurBefore[1]);
          continue;
        }
        const eurAfter = text.match(/(\d{1,4}(?:[.,]\d{1,2})?)\s*€/);
        if (eurAfter) {
          visiblePrices.push(eurAfter[1]);
          continue;
        }
        const eurCode = text.match(/EUR\s*(\d{1,4}(?:[.,]\d{1,2})?)/i);
        if (eurCode) {
          visiblePrices.push(eurCode[1]);
        }
      }
      if (visiblePrices.length > 0) break;
    }

    return visiblePrices;
  });

  const validDomPrices = domCandidates
    .map((candidate) => parseNumericPrice(candidate))
    .filter((val) => val !== null);

  if (validDomPrices.length > 0) {
    return Math.min(...validDomPrices);
  }

  return null;
}

/**
 * Dynamically collects ALL directProductUrl entries across ALL cities, tickets,
 * and nested offers in src/data/tickets.json. Zero hardcoding required for new
 * cities, tickets, or partner domains.
 */
function collectMonitoredTargets(ticketsData) {
  const entries = Object.entries(ticketsData?.tickets || {});
  const targets = [];

  for (const [ticketId, ticket] of entries) {
    if (!ticket || typeof ticket !== 'object') continue;

    const cityId = ticket.cityId || ticketId.split('-')[0] || '';
    const slug = ticket.slug || ticketId;
    const currency = String(ticket.currency || 'EUR').toUpperCase();
    const lowestPrice =
      typeof ticket.lowestPrice === 'number' &&
      Number.isFinite(ticket.lowestPrice)
        ? ticket.lowestPrice
        : null;

    if (
      typeof ticket.directProductUrl === 'string' &&
      ticket.directProductUrl.trim()
    ) {
      const rawDirectUrl = ticket.directProductUrl.trim();
      const fullUrl = resolveFullUrl(rawDirectUrl);
      if (fullUrl) {
        targets.push({
          ticketId,
          cityId,
          slug,
          currency,
          lowestPrice,
          scope: 'ticket',
          offerIndex: -1,
          partnerId: '',
          rawDirectUrl,
          fullUrl,
        });
      }
    }

    if (Array.isArray(ticket.offers)) {
      ticket.offers.forEach((offer, offerIndex) => {
        if (
          !offer ||
          typeof offer.directProductUrl !== 'string' ||
          !offer.directProductUrl.trim()
        ) {
          return;
        }
        const rawDirectUrl = offer.directProductUrl.trim();
        const fullUrl = resolveFullUrl(rawDirectUrl);
        if (!fullUrl) return;

        targets.push({
          ticketId,
          cityId,
          slug,
          currency,
          lowestPrice,
          scope: 'offer',
          offerIndex,
          partnerId: String(offer.partnerId || ''),
          rawDirectUrl,
          fullUrl,
        });
      });
    }
  }

  return targets;
}

function clearBrokenDirectUrl(ticketsData, target) {
  const ticket = ticketsData?.tickets?.[target.ticketId];
  if (!ticket || typeof ticket !== 'object') return false;

  if (target.scope === 'ticket') {
    if (ticket.directProductUrl !== '') {
      ticket.directProductUrl = '';
      return true;
    }
    return false;
  }

  if (
    target.scope === 'offer' &&
    Array.isArray(ticket.offers) &&
    ticket.offers[target.offerIndex] &&
    typeof ticket.offers[target.offerIndex] === 'object'
  ) {
    if (ticket.offers[target.offerIndex].directProductUrl !== '') {
      ticket.offers[target.offerIndex].directProductUrl = '';
      return true;
    }
  }

  return false;
}

function writeUncheckedMarkdown(uncheckedRows) {
  const now = new Date();
  const header = [
    '# Unchecked Tickets (Daily Partner Monitor)',
    '',
    `_Last run: ${now.toISOString()} (${formatCyprusTimestamp(now)})_`,
    '',
  ];

  if (uncheckedRows.length === 0) {
    const content = [
      ...header,
      'All monitored partner URLs were checked successfully without anti-bot, captcha, or timeout errors.',
      '',
    ].join('\n');
    fs.writeFileSync(UNCHECKED_PATH, content, 'utf8');
    return;
  }

  const lines = [
    ...header,
    `The **${uncheckedRows.length}** URL(s) below could not be verified due to anti-bot protection, captcha, rate limiting, or timeout. Their prices and links were left **unchanged**.`,
    '',
    '| City | Ticket Title | ID | Partner | Current Price | URL |',
    '| --- | --- | --- | --- | --- | --- |',
    ...uncheckedRows.map(
      (row) =>
        `| ${escapeMdCell(row.city)} | ${escapeMdCell(row.title)} | ${escapeMdCell(row.id)} | ${escapeMdCell(row.partner)} | ${escapeMdCell(row.currentPrice)} | ${escapeMdCell(row.url)} |`
    ),
    '',
  ];

  fs.writeFileSync(UNCHECKED_PATH, lines.join('\n'), 'utf8');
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
  const uncheckedRows = [];
  const urlCheckCache = new Map();
  const livePricesByTicket = new Map();
  let ticketsData = null;
  let ticketsJsonModified = false;
  let browser;

  try {
    if (!fs.existsSync(TICKETS_PATH)) {
      console.error(`Tickets file not found: ${TICKETS_PATH}`);
      return;
    }

    ticketsData = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
    const { cityNames, attractionTitles } = loadDisplayMetadata(ticketsData);
    const monitoredTargets = collectMonitoredTargets(ticketsData);

    console.log(
      `Loaded ${monitoredTargets.length} directProductUrl target(s) across ${Object.keys(ticketsData.tickets || {}).length} ticket(s).`
    );

    if (monitoredTargets.length === 0) {
      return;
    }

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

    let fetchedCount = 0;

    for (let i = 0; i < monitoredTargets.length; i++) {
      const target = monitoredTargets[i];
      const cityLabel =
        cityNames.get(target.cityId) || titleCaseFromSlug(target.cityId);
      const ticketLabel =
        attractionTitles.get(target.ticketId) || titleCaseFromSlug(target.slug);
      const partnerLabel = resolvePartnerLabel(target.fullUrl, target.partnerId);
      const currentPriceLabel =
        target.lowestPrice !== null
          ? `${target.currency === 'EUR' ? '€' : `${target.currency} `}${target.lowestPrice.toFixed(2)}`
          : 'N/A';

      let result = urlCheckCache.get(target.fullUrl);

      if (!result) {
        if (fetchedCount > 0) {
          await sleep(randomDelayMs());
        }
        fetchedCount += 1;

        console.log(
          `[${i + 1}/${monitoredTargets.length}] Checking ${target.ticketId} (${target.scope}) -> ${target.fullUrl}`
        );

        let response = null;
        try {
          response = await page.goto(target.fullUrl, {
            waitUntil: 'domcontentloaded',
            timeout: REQUEST_TIMEOUT_MS,
          });
          await page.waitForTimeout(1200);
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          result = {
            status: 'unchecked',
            reason: `timeout/navigation error (${message})`,
            livePrice: null,
          };
          urlCheckCache.set(target.fullUrl, result);
        }

        if (!result) {
          const finalUrl = page.url();
          const statusCode = response ? response.status() : null;

          let titleText = '';
          let bodySample = '';
          try {
            titleText = await page.title();
            bodySample = await page.evaluate(() =>
              (document.body?.innerText || '').slice(0, 1400)
            );
          } catch {
            // Non-fatal
          }

          const antiBotReason = isAntiBotResponse(
            statusCode,
            finalUrl,
            titleText,
            bodySample
          );

          if (antiBotReason) {
            result = {
              status: 'unchecked',
              reason: antiBotReason,
              livePrice: null,
            };
          } else {
            const linkCheck = isBrokenOrRedirectedUrl(
              target.fullUrl,
              finalUrl,
              statusCode
            );

            if (linkCheck.broken) {
              result = {
                status: 'broken',
                reason: linkCheck.reason,
                livePrice: null,
              };
            } else {
              let livePrice = null;
              if (target.currency === 'EUR') {
                try {
                  livePrice = await extractLiveEurPrice(page);
                } catch (err) {
                  const message =
                    err instanceof Error ? err.message : String(err);
                  console.log(
                    `  Failed to extract price for ${target.ticketId}: ${message}`
                  );
                }
              }

              result = {
                status: 'ok',
                reason: '',
                livePrice,
              };
            }
          }

          urlCheckCache.set(target.fullUrl, result);
        }
      }

      if (result.status === 'unchecked') {
        uncheckedRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: target.ticketId,
          partner: partnerLabel,
          currentPrice: currentPriceLabel,
          url: target.fullUrl,
        });
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — Δεν ελέγχθηκε (${partnerLabel}): ${result.reason}`
        );
        continue;
      }

      if (result.status === 'broken') {
        const cleared = clearBrokenDirectUrl(ticketsData, target);
        if (cleared) {
          ticketsJsonModified = true;
        }
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — Καθαρίστηκε σπασμένο directProductUrl (${target.scope}): ${result.reason}`
        );
        continue;
      }

      if (
        result.livePrice !== null &&
        result.livePrice > MIN_VALID_EUR_PRICE &&
        target.currency === 'EUR'
      ) {
        if (!livePricesByTicket.has(target.ticketId)) {
          livePricesByTicket.set(target.ticketId, []);
        }
        livePricesByTicket.get(target.ticketId).push(result.livePrice);
      }
    }

    // Apply lowestPrice updates where live EUR price (> €1) differs by >= €0.50
    for (const [ticketId, livePrices] of livePricesByTicket.entries()) {
      const ticket = ticketsData?.tickets?.[ticketId];
      if (!ticket || typeof ticket.lowestPrice !== 'number') continue;
      if (String(ticket.currency || 'EUR').toUpperCase() !== 'EUR') continue;

      const bestLivePrice = Number(Math.min(...livePrices).toFixed(2));
      if (bestLivePrice <= MIN_VALID_EUR_PRICE) continue;

      const diff = Math.abs(bestLivePrice - ticket.lowestPrice);
      if (diff >= PRICE_DIFF_THRESHOLD_EUR - 1e-9) {
        const oldPrice = ticket.lowestPrice;
        ticket.lowestPrice = bestLivePrice;
        ticketsJsonModified = true;

        const cityId = ticket.cityId || ticketId.split('-')[0] || '';
        const cityLabel = cityNames.get(cityId) || titleCaseFromSlug(cityId);
        const ticketLabel =
          attractionTitles.get(ticketId) ||
          titleCaseFromSlug(ticket.slug || ticketId);

        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${ticketId}) — Ενημερώθηκε τιμή: από €${oldPrice.toFixed(2)} σε €${bestLivePrice.toFixed(2)}`
        );
      }
    }

    if (ticketsJsonModified) {
      fs.writeFileSync(
        TICKETS_PATH,
        `${JSON.stringify(ticketsData, null, 2)}\n`,
        'utf8'
      );
      console.log(`Updated ${TICKETS_PATH}`);
    } else {
      console.log('No changes needed in src/data/tickets.json.');
    }
  } catch (err) {
    console.error('Daily partner monitor encountered an error:', err);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }

    try {
      writeUncheckedMarkdown(uncheckedRows);
      console.log(
        `Wrote ${UNCHECKED_PATH} (${uncheckedRows.length} unchecked URL(s)).`
      );
    } catch (err) {
      console.error('Failed to write UNCHECKED_TICKETS.md:', err);
    }

    const hasChanges = ticketsJsonModified || reportLines.length > 0;
    try {
      if (hasChanges) {
        const header =
          `BuySmartTickets — Αναφορά Αυτόματου Συγχρονισμού Τιμών & Links (${formatCyprusTimestamp()})\n` +
          `Εντοπίστηκαν ${reportLines.length} καταχώρηση/εις (${uncheckedRows.length} ανεπιβεβαίωτες λόγω anti-bot/timeout):\n\n`;
        fs.writeFileSync(
          REPORT_PATH,
          header + reportLines.join('\n') + '\n',
          'utf8'
        );
        console.log(
          `Report written to ${REPORT_PATH} (${reportLines.length} item(s)).`
        );
      } else if (fs.existsSync(REPORT_PATH)) {
        fs.unlinkSync(REPORT_PATH);
        console.log('No price changes, broken links, or unchecked URLs detected.');
      }
    } catch (err) {
      console.error('Failed to update price-report.txt:', err);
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
