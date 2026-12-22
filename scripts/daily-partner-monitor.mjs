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
  fever: 'Fever',
};

const CORE_DISCOVERY_PRIORITY = new Map([
  ['getyourguide', 0],
  ['tiqets', 1],
  ['klook', 2],
  ['raynatours', 3],
  ['viator', 4],
  ['fever', 5],
]);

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

function extractProductId(rawUrl, partnerId = '') {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    const pid = String(partnerId || '').toLowerCase();

    if (host.includes('getyourguide.com') || pid === 'getyourguide') {
      const m = cleanPath.match(/-t(\d+)$/i);
      return m ? `gyg:${m[1]}` : null;
    }
    if (host.includes('tiqets.com') || pid === 'tiqets') {
      const m = cleanPath.match(/-p(\d+)$/i);
      return m ? `tiqets:${m[1]}` : null;
    }
    if (host.includes('klook.com') || pid === 'klook') {
      const m = cleanPath.match(/\/activity\/(\d+)/i);
      return m ? `klook:${m[1]}` : null;
    }
    if (host.includes('viator.com') || pid === 'viator') {
      const m = cleanPath.match(/\/d(\d+-\d+)(?:\/|$)/i);
      return m ? `viator:${m[1]}` : null;
    }
    if (host.includes('feverup.com') || pid === 'fever') {
      const m = cleanPath.match(/\/m\/(\d+)/i);
      return m ? `fever:${m[1]}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

function detectSoft404(titleText, bodySample) {
  const title = String(titleText || '').trim();
  const body = String(bodySample || '').trim();

  const titlePatterns = [
    /\b404\b/i,
    /page not found/i,
    /not found/i,
    /activity (?:not found|no longer available|unavailable)/i,
    /tour (?:not found|no longer available|unavailable)/i,
    /experience (?:not found|no longer available|unavailable)/i,
    /ticket (?:not found|no longer available|unavailable)/i,
    /something went wrong/i,
  ];
  for (const pat of titlePatterns) {
    if (title && pat.test(title)) {
      return `soft-404 page title ("${title.slice(0, 80)}")`;
    }
  }

  const bodyPatterns = [
    /this (?:activity|tour|experience|product|ticket) is no longer available/i,
    /sorry,\s*we (?:couldn't|could not) find (?:this|the) (?:page|activity|tour|experience)/i,
    /the page you(?:'re| are) looking for (?:doesn't|does not|can't|cannot) (?:exist|be found)/i,
    /oops!\s*(?:page not found|we couldn't find)/i,
    /this tour has been discontinued/i,
    /this listing is no longer active/i,
  ];
  for (const pat of bodyPatterns) {
    if (body && pat.test(body)) {
      return 'soft-404 / expired activity notice on page';
    }
  }

  return '';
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

function isBrokenOrRedirectedUrl(targetUrl, finalUrl, statusCode, partnerId = '') {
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
  const host = finalParsed.hostname.toLowerCase();
  const isGetYourGuide = /getyourguide\.com$/i.test(host);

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
    const targetProductId = extractProductId(targetUrl, 'getyourguide');
    const finalProductId = extractProductId(finalUrl, 'getyourguide');
    if (targetProductId && targetProductId !== finalProductId) {
      return {
        broken: true,
        reason: `redirected away from product ${targetProductId} (${finalUrl})`,
      };
    }
  } else {
    // Partner-agnostic checks for Tiqets, Klook, Rayna Tours, Viator, Fever, and future partners
    if (targetPath && (!finalPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(finalPath))) {
      return { broken: true, reason: `redirected to homepage (${finalUrl})` };
    }
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        finalPath
      ) ||
      /(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(finalPath)
    ) {
      return { broken: true, reason: `redirected to search/category page (${finalUrl})` };
    }
    if (
      host.includes('tiqets.com') &&
      (/^\/(?:[a-z]{2}\/)?[a-z0-9-]+-attractions-c\d+$/i.test(finalPath) ||
        /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-tickets-l\d+$/i.test(finalPath))
    ) {
      return { broken: true, reason: `redirected to Tiqets listing page (${finalUrl})` };
    }
    if (
      host.includes('klook.com') &&
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:city|destination|experiences|things-to-do)\/(?:\d+(?:-[a-z0-9-]+)?|[a-z0-9-]+)?$/i.test(
        finalPath
      )
    ) {
      return { broken: true, reason: `redirected to Klook city/category page (${finalUrl})` };
    }
    if (
      host.includes('viator.com') &&
      /^\/[a-z0-9-]+\/d\d+(?:-ttd)?$/i.test(finalPath)
    ) {
      return { broken: true, reason: `redirected to Viator city page (${finalUrl})` };
    }
    if (
      host.includes('raynatours.com') &&
      (/^\/(?:[a-z]{2}\/)?(?:[a-z-]+-tours|[a-z-]+-activities)$/i.test(finalPath) ||
        /^\/(?:[a-z]{2}\/)?(?:[a-z-]+)\/(?:tours|activities|experiences)$/i.test(
          finalPath
        ) ||
        /^\/(?:[a-z]{2}\/)?(?:tours|activities|city)$/i.test(finalPath))
    ) {
      return { broken: true, reason: `redirected to Rayna Tours listing page (${finalUrl})` };
    }
    if (
      host.includes('feverup.com') &&
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z-]+$/i.test(finalPath) &&
      !/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?m\/\d+/i.test(finalPath)
    ) {
      return { broken: true, reason: `redirected to Fever city page (${finalUrl})` };
    }

    const targetProductId = extractProductId(targetUrl, partnerId);
    const finalProductId = extractProductId(finalUrl, partnerId);
    if (targetProductId && finalProductId && targetProductId !== finalProductId) {
      return {
        broken: true,
        reason: `redirected away from product ${targetProductId} to ${finalProductId} (${finalUrl})`,
      };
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

function collectJsonLdPrices(node, results, expectedCurrency = 'EUR') {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectJsonLdPrices(item, results, expectedCurrency);
    }
    return;
  }

  if (node['@graph']) {
    collectJsonLdPrices(node['@graph'], results, expectedCurrency);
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
    const targetCur = String(expectedCurrency || 'EUR').toUpperCase().trim();
    const matchesCurrency =
      currency === targetCur || (!currency && targetCur === 'EUR');
    if (matchesCurrency) {
      const candidate = node.lowPrice ?? node.price;
      const numeric = parseNumericPrice(candidate);
      if (numeric !== null) {
        results.push(numeric);
      }
    }
  }

  if (node.priceSpecification) {
    collectJsonLdPrices(node.priceSpecification, results, expectedCurrency);
  }

  if (node.offers) {
    collectJsonLdPrices(node.offers, results, expectedCurrency);
  }
}

async function extractLivePrice(page, expectedCurrency = 'EUR') {
  const targetCur = String(expectedCurrency || 'EUR').toUpperCase().trim();

  // 1. Universal structured data: application/ld+json Offer / AggregateOffer
  const jsonLdScripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();

  const jsonLdPrices = [];
  for (const rawScript of jsonLdScripts) {
    if (!rawScript?.trim()) continue;
    try {
      const parsed = JSON.parse(rawScript);
      collectJsonLdPrices(parsed, jsonLdPrices, targetCur);
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }

  if (jsonLdPrices.length > 0) {
    return Math.min(...jsonLdPrices);
  }

  // 2. Meta tags (product:price:amount / og:price:amount / itemprop="price")
  // 3. Visible price selectors strictly matching expectedCurrency
  const domCandidates = await page.evaluate((curCode) => {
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
      if (cur === curCode || (!cur && curCode === 'EUR')) {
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

    const symbol = curCode === 'EUR' ? '€' : curCode === 'USD' ? '$' : '';
    const escSymbol = symbol ? symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    const beforeRe = escSymbol
      ? new RegExp(`${escSymbol}\\s*(\\d{1,4}(?:[.,]\\d{1,2})?)`)
      : null;
    const afterRe = escSymbol
      ? new RegExp(`(\\d{1,4}(?:[.,]\\d{1,2})?)\\s*${escSymbol}`)
      : null;
    const codeRe = new RegExp(`\\b${curCode}\\s*(\\d{1,4}(?:[.,]\\d{1,2})?)`, 'i');

    for (const sel of priceSelectors) {
      const elements = Array.from(document.querySelectorAll(sel));
      for (const el of elements) {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length > 60) continue;
        // Avoid matching US$/AU$/CA$ when expecting USD
        if (curCode === 'USD' && /(?:AU|CA|NZ|SG|HK)\$/i.test(text)) continue;
        if (beforeRe) {
          const m = text.match(beforeRe);
          if (m) {
            visiblePrices.push(m[1]);
            continue;
          }
        }
        if (afterRe) {
          const m = text.match(afterRe);
          if (m) {
            visiblePrices.push(m[1]);
            continue;
          }
        }
        const mCode = text.match(codeRe);
        if (mCode) {
          visiblePrices.push(mCode[1]);
        }
      }
      if (visiblePrices.length > 0) break;
    }

    return visiblePrices;
  }, targetCur);

  const validDomPrices = domCandidates
    .map((candidate) => parseNumericPrice(candidate))
    .filter((val) => val !== null);

  if (validDomPrices.length > 0) {
    return Math.min(...validDomPrices);
  }

  return null;
}

const MAX_DISCOVERY_LOOKUPS_PER_RUN = (() => {
  const raw = Number.parseInt(process.env.MAX_DISCOVERY_LOOKUPS_PER_RUN || '60', 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 60;
})();
const MAX_MISSING_ROWS_IN_ISSUE = 350;

const TRACKING_PARAM_KEYS = new Set([
  'partner_id',
  'et',
  'q',
  'lc',
  'date_from',
  'date_to',
  'adults',
  'currency',
  'cmp',
  'ranking_uuid',
  'fbclid',
  'gclid',
  'aid',
  'pid',
  'mcid',
  'medium',
  'ref',
  'partner',
]);

const PARTNER_SEARCH_TEMPLATES = {
  getyourguide: 'https://www.getyourguide.com/s/?q={query}',
  viator: 'https://www.viator.com/searchResults/all?text={query}',
  klook: 'https://www.klook.com/search/result/?query={query}',
  tiqets: 'https://www.tiqets.com/en/search/?q={query}',
  musement: 'https://www.musement.com/us/search/?q={query}',
  civitatis: 'https://www.civitatis.com/en/search/?q={query}',
  headout: 'https://www.headout.com/search/?q={query}',
  raynatours: 'https://www.raynatours.com/search?q={query}',
  fever: 'https://feverup.com/en/search?q={query}',
};

function isTrackingParam(key) {
  const lower = String(key || '').toLowerCase();
  return TRACKING_PARAM_KEYS.has(lower) || lower.startsWith('utm_');
}

function cleanCanonicalDirectProductUrl(
  rawUrl,
  preserveRelative = false,
  stripAllQueryParams = false
) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return '';
  const strippedDup = raw.replace(/^(?:https?:\/\/[^/]+)+(https?:\/\/)/i, '$1');
  const isRelative = strippedDup.startsWith('/') && !strippedDup.startsWith('//');
  try {
    const parsed = new URL(
      strippedDup,
      isRelative ? 'https://www.getyourguide.com' : undefined
    );
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (!isRelative && /getyourguide\.com|tiqets\.com|klook\.com|raynatours\.com|viator\.com|feverup\.com/i.test(parsed.hostname)) {
      parsed.protocol = 'https:';
    }
    if (stripAllQueryParams) {
      parsed.search = '';
      parsed.hash = '';
    } else {
      const seen = new Set();
      const cleaned = new URLSearchParams();
      for (const [k, v] of parsed.searchParams.entries()) {
        const lower = k.toLowerCase();
        if (isTrackingParam(lower) || seen.has(lower)) continue;
        seen.add(lower);
        cleaned.append(k, v);
      }
      parsed.search = cleaned.toString();
    }
    if (isRelative && preserveRelative) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

function resolveUpdatedCanonicalUrl(
  target,
  finalUrl,
  canonicalHref
) {
  const isRelativeRaw =
    target.rawDirectUrl.startsWith('/') &&
    !target.rawDirectUrl.startsWith('//');
  const originalProductId = extractProductId(target.fullUrl, target.partnerId);

  const normalizeComparablePath = (u) => {
    try {
      const p = new URL(u);
      return `${p.hostname.replace(/^www\./i, '').toLowerCase()}${p.pathname.replace(/\/+$/, '')}/`;
    } catch {
      return '';
    }
  };
  const originalComparable = normalizeComparablePath(target.fullUrl);
  if (!originalComparable) return '';

  const candidates = [];
  if (canonicalHref && isLikelyProductUrl(canonicalHref, target.partnerId)) {
    candidates.push(canonicalHref);
  }
  if (finalUrl && isLikelyProductUrl(finalUrl, target.partnerId)) {
    candidates.push(finalUrl);
  }

  for (const candidate of candidates) {
    const candidateProductId = extractProductId(candidate, target.partnerId);
    // Only auto-canonicalize when the product ID matches (slug rename) on the same partner host
    if (originalProductId && candidateProductId && originalProductId !== candidateProductId) {
      continue;
    }
    try {
      const origHost = new URL(target.fullUrl).hostname.replace(/^www\./i, '').toLowerCase();
      const candHost = new URL(candidate).hostname.replace(/^www\./i, '').toLowerCase();
      if (origHost !== candHost) continue;
    } catch {
      continue;
    }
    const candidateComparable = normalizeComparablePath(candidate);
    if (!candidateComparable || candidateComparable === originalComparable) {
      return '';
    }
    const cleanedFull = cleanCanonicalDirectProductUrl(candidate, false, true);
    if (!cleanedFull) continue;
    if (isRelativeRaw) {
      try {
        const parsed = new URL(cleanedFull);
        return `${parsed.pathname}`;
      } catch {
        continue;
      }
    }
    return cleanedFull;
  }

  return '';
}

function buildPartnerSearchUrl(partnerId, title, city, existingOfferUrl) {
  const offerUrl = String(existingOfferUrl || '').trim();
  if (/^https?:\/\//i.test(offerUrl)) {
    return offerUrl;
  }
  const normalizedPartner = String(partnerId || '').trim().toLowerCase();
  const template = PARTNER_SEARCH_TEMPLATES[normalizedPartner];
  if (!template) return '';
  const query = [String(title || '').trim(), String(city || '').trim()]
    .filter(Boolean)
    .join(' ')
    .trim();
  if (!query) return '';
  return template.replace('{query}', encodeURIComponent(query));
}

function isLikelyProductUrl(candidateUrl, partnerId) {
  try {
    const parsed = new URL(candidateUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (!cleanPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(cleanPath)) return false;
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanPath
      )
    ) {
      return false;
    }
    if (/(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(cleanPath)) return false;

    const pid = String(partnerId || '').toLowerCase();
    if (host.includes('getyourguide.com') || pid === 'getyourguide') {
      if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i.test(cleanPath)) {
        return false;
      }
      return /-t\d+$/i.test(cleanPath);
    }
    if (host.includes('viator.com') || pid === 'viator') {
      return /\/tours\/[^/]+\/[^/]+\/d\d+-\d+/i.test(cleanPath);
    }
    if (host.includes('klook.com') || pid === 'klook') {
      return /\/activity\/\d+/i.test(cleanPath);
    }
    if (host.includes('tiqets.com') || pid === 'tiqets') {
      if (
        /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-attractions-c\d+$/i.test(cleanPath) ||
        /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-tickets-l\d+$/i.test(cleanPath)
      ) {
        return false;
      }
      return /-p\d+$/i.test(cleanPath);
    }
    if (host.includes('raynatours.com') || pid === 'raynatours') {
      if (
        /^\/(?:[a-z]{2}\/)?(?:[a-z-]+-tours|[a-z-]+-activities)$/i.test(cleanPath) ||
        /^\/(?:[a-z]{2}\/)?(?:[a-z-]+)\/(?:tours|activities|experiences)$/i.test(
          cleanPath
        ) ||
        /^\/(?:[a-z]{2}\/)?(?:tours|activities|city|contact|about|blog|faq)$/i.test(
          cleanPath
        )
      ) {
        return false;
      }
      const segments = cleanPath.split('/').filter(Boolean);
      return segments.length >= 2 && segments[segments.length - 1].length >= 6;
    }
    if (host.includes('feverup.com') || pid === 'fever') {
      return /\/m\/\d+/i.test(cleanPath);
    }
    // Generic fallback for any future partner: deep non-listing path with >= 2 segments
    const segments = cleanPath.split('/').filter(Boolean);
    return (
      segments.length >= 2 &&
      !/(?:tours|activities|attractions|category|city|things-to-do)$/i.test(cleanPath)
    );
  } catch {
    return false;
  }
}

const MATCH_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'tour',
  'tours',
  'ticket',
  'tickets',
  'entry',
  'pass',
  'skip',
  'line',
  'fast',
  'track',
  'guided',
  'access',
  'admission',
  'audio',
  'guide',
  'museum',
  'royal',
  'national',
  'city',
  'day',
  'trip',
  'visit',
  'timed',
  'mobile',
  'official',
  'combo',
  'experience',
  'reserved',
  'standard',
  'flexible',
]);

function tokenizeForMatch(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !MATCH_STOP_WORDS.has(tok));
}

function scoreDiscoveryCandidate(href, linkText, titleTokens, cityTokens) {
  let slugText = '';
  try {
    slugText = new URL(href).pathname.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  } catch {
    slugText = '';
  }
  const haystack = `${slugText} ${String(linkText || '').toLowerCase()}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let titleHits = 0;
  for (const tok of titleTokens) {
    if (haystack.includes(tok)) titleHits += 1;
  }
  let cityHits = 0;
  for (const tok of cityTokens) {
    if (haystack.includes(tok)) cityHits += 1;
  }

  const requiredTitleHits = titleTokens.length >= 2 ? 2 : titleTokens.length;
  const titleRatio =
    titleTokens.length > 0 ? titleHits / titleTokens.length : 0;

  return {
    titleHits,
    cityHits,
    isStrongMatch:
      titleTokens.length > 0 &&
      (titleHits >= requiredTitleHits || titleRatio >= 0.5),
    score: titleHits * 10 + cityHits * 3,
  };
}

const MONITOR_AFFILIATE_HOST_FRAGMENTS = [
  'getyourguide',
  'tiqets',
  'klook',
  'viator',
  'musement',
  'civitatis',
  'headout',
  'raynatours',
  'feverup',
];

function checkLandmarkKeywordMatch(
  candidateUrl,
  pageTitle,
  pageHeading,
  ticketLabel,
  cityLabel
) {
  const titleTokens = tokenizeForMatch(ticketLabel);
  const cityTokens = tokenizeForMatch(cityLabel);
  const keywords = Array.from(new Set([...titleTokens, ...cityTokens]));
  if (keywords.length === 0) {
    return { matched: true, reason: '' };
  }

  let slugPart = '';
  try {
    const parsed = new URL(candidateUrl);
    const hostLower = parsed.hostname.toLowerCase();
    const isAff = MONITOR_AFFILIATE_HOST_FRAGMENTS.some((frag) =>
      hostLower.includes(frag)
    );
    const decodedPath = (() => {
      try {
        return decodeURIComponent(parsed.pathname);
      } catch {
        return parsed.pathname;
      }
    })();
    slugPart = isAff ? decodedPath : `${hostLower} ${decodedPath}`;
  } catch {
    return { matched: false, reason: `invalid URL during landmark check (${candidateUrl})` };
  }

  const combinedText = `${slugPart} ${String(pageTitle || '')} ${String(pageHeading || '')}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const compactText = combinedText.replace(/\s+/g, '');

  const hasKeyword = keywords.some(
    (tok) => combinedText.includes(tok) || compactText.includes(tok)
  );

  if (!hasKeyword) {
    const contextHint = pageTitle ? ` | page title: "${String(pageTitle).slice(0, 70)}"` : '';
    return {
      matched: false,
      reason: `LANDMARK_MISMATCH: URL/page does not match "${ticketLabel}" (${cityLabel})${contextHint}`,
    };
  }

  return { matched: true, reason: '' };
}

async function discoverCanonicalProductUrl(
  page,
  searchUrl,
  partnerId,
  ticketLabel,
  cityLabel,
  expectedCurrency = 'EUR'
) {
  if (!searchUrl) {
    return {
      status: 'missing',
      reason: 'no partner search URL template available',
      canonicalUrl: '',
      livePrice: null,
    };
  }

  let response = null;
  try {
    response = await page.goto(searchUrl, {
      waitUntil: 'domcontentloaded',
      timeout: REQUEST_TIMEOUT_MS,
    });
    await page.waitForTimeout(1500);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      status: 'unchecked',
      reason: `discovery navigation error (${message})`,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  const finalSearchUrl = page.url();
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
    finalSearchUrl,
    titleText,
    bodySample
  );
  if (antiBotReason) {
    return {
      status: 'unchecked',
      reason: antiBotReason,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  if (typeof statusCode === 'number' && BROKEN_STATUS_CODES.has(statusCode)) {
    return {
      status: 'missing',
      reason: `search returned HTTP ${statusCode}`,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  // Extract candidate product links (with anchor text for attraction/city relevance scoring)
  let rawCandidates = [];
  try {
    const searchHost = new URL(finalSearchUrl)
      .hostname.replace(/^www\./i, '')
      .toLowerCase();
    rawCandidates = await page.evaluate((host) => {
      const links = Array.from(document.querySelectorAll('a[href]'));
      const seen = new Set();
      const out = [];
      for (const a of links) {
        const href = a.href;
        if (!href || seen.has(href)) continue;
        try {
          const u = new URL(href);
          if (!u.hostname.toLowerCase().includes(host)) continue;
          seen.add(href);
          const text = (a.innerText || a.getAttribute('aria-label') || '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 180);
          out.push({ href, text });
        } catch {
          // Ignore malformed href
        }
        if (out.length >= 60) break;
      }
      return out;
    }, searchHost);
  } catch {
    return {
      status: 'missing',
      reason: 'failed to scan search result links',
      canonicalUrl: '',
      livePrice: null,
    };
  }

  const titleTokens = tokenizeForMatch(ticketLabel);
  const cityTokens = tokenizeForMatch(cityLabel);

  const scoredCandidates = rawCandidates
    .filter((c) => isLikelyProductUrl(c.href, partnerId))
    .map((c) => ({
      ...c,
      ...scoreDiscoveryCandidate(c.href, c.text, titleTokens, cityTokens),
    }))
    .filter((c) => c.isStrongMatch)
    .sort((a, b) => b.score - a.score);

  const matchedCandidate = scoredCandidates[0]?.href || '';
  if (!matchedCandidate) {
    return {
      status: 'missing',
      reason: 'no matching canonical product page found in search results',
      canonicalUrl: '',
      livePrice: null,
    };
  }

  // Verify the discovered product URL directly and prefer its <link rel="canonical">
  let productResponse = null;
  try {
    productResponse = await page.goto(matchedCandidate, {
      waitUntil: 'domcontentloaded',
      timeout: REQUEST_TIMEOUT_MS,
    });
    await page.waitForTimeout(1000);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      status: 'unchecked',
      reason: `candidate check error (${message})`,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  const productFinalUrl = page.url();
  const productStatus = productResponse ? productResponse.status() : null;
  let productTitle = '';
  let productHeading = '';
  let productBody = '';
  let canonicalHref = '';
  try {
    productTitle = await page.title();
    productHeading = await page.evaluate(
      () => document.querySelector('h1')?.innerText?.trim() || ''
    );
    productBody = await page.evaluate(() =>
      (document.body?.innerText || '').slice(0, 1400)
    );
    canonicalHref = await page.evaluate(
      () => document.querySelector('link[rel="canonical"]')?.getAttribute('href') || ''
    );
  } catch {
    // Non-fatal
  }

  const productAntiBot = isAntiBotResponse(
    productStatus,
    productFinalUrl,
    productTitle,
    productBody
  );
  if (productAntiBot) {
    return {
      status: 'unchecked',
      reason: productAntiBot,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  const soft404Reason = detectSoft404(productTitle, productBody);
  if (soft404Reason) {
    return {
      status: 'missing',
      reason: soft404Reason,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  const linkCheck = isBrokenOrRedirectedUrl(
    matchedCandidate,
    productFinalUrl,
    productStatus,
    partnerId
  );
  if (linkCheck.broken) {
    return {
      status: 'missing',
      reason: linkCheck.reason,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  // Confirm destination page <title>/<h1> genuinely matches the target attraction
  const pageMatch = scoreDiscoveryCandidate(
    productFinalUrl,
    `${productTitle} ${productHeading}`,
    titleTokens,
    cityTokens
  );
  if (titleTokens.length > 0 && pageMatch.titleHits === 0) {
    return {
      status: 'missing',
      reason: `destination page title mismatch ("${productTitle.slice(0, 60)}")`,
      canonicalUrl: '',
      livePrice: null,
    };
  }

  const preferredRaw =
    canonicalHref && isLikelyProductUrl(canonicalHref, partnerId)
      ? canonicalHref
      : productFinalUrl;
  // Save newly discovered URL cleanly WITHOUT query string
  const cleanedCanonical = cleanCanonicalDirectProductUrl(preferredRaw, false, true);
  if (!cleanedCanonical || !isLikelyProductUrl(cleanedCanonical, partnerId)) {
    return {
      status: 'missing',
      reason: 'discovered URL did not pass canonical validation',
      canonicalUrl: '',
      livePrice: null,
    };
  }

  let livePrice = null;
  try {
    livePrice = await extractLivePrice(page, expectedCurrency);
  } catch {
    // Non-fatal: save discovered URL even if price selector wasn't matched
  }

  return {
    status: 'discovered',
    reason: '',
    canonicalUrl: cleanedCanonical,
    livePrice,
  };
}

/**
 * Dynamically collects ALL directProductUrl entries (and tracks offers with empty
 * directProductUrl) across ALL cities, tickets, and nested offers in
 * src/data/tickets.json. Zero hardcoding required for future cities, tickets, or partners.
 */
function collectMonitoredTargets(ticketsData) {
  const entries = Object.entries(ticketsData?.tickets || {});
  const targets = [];
  const missingOffers = [];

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

    const hasTicketDirect =
      typeof ticket.directProductUrl === 'string' &&
      ticket.directProductUrl.trim().length > 0;
    let hasOfferDirect = false;

    if (hasTicketDirect) {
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
          partnerId: 'getyourguide',
          offerUrl: '',
          rawDirectUrl,
          fullUrl,
        });
      }
    }

    if (Array.isArray(ticket.offers)) {
      ticket.offers.forEach((offer, offerIndex) => {
        if (!offer || typeof offer !== 'object') return;
        const partnerId = String(offer.partnerId || '').trim();
        const offerUrl = String(offer.url || '').trim();
        const rawDirectUrl =
          typeof offer.directProductUrl === 'string'
            ? offer.directProductUrl.trim()
            : '';

        if (rawDirectUrl) {
          hasOfferDirect = true;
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
            partnerId,
            offerUrl,
            rawDirectUrl,
            fullUrl,
          });
        } else {
          missingOffers.push({
            ticketId,
            cityId,
            slug,
            currency,
            lowestPrice,
            scope: 'offer',
            offerIndex,
            partnerId,
            offerUrl,
            reason: 'empty directProductUrl',
          });
        }
      });
    }

    // Also include tickets with no directProductUrl and zero offers in discovery queue
    if (!hasTicketDirect && !hasOfferDirect && (!Array.isArray(ticket.offers) || ticket.offers.length === 0)) {
      missingOffers.push({
        ticketId,
        cityId,
        slug,
        currency,
        lowestPrice,
        scope: 'ticket',
        offerIndex: -1,
        partnerId: 'getyourguide',
        offerUrl: '',
        reason: 'empty ticket.directProductUrl (no offers)',
      });
    }
  }

  // Prioritize core partners (GetYourGuide, Tiqets, Klook, Rayna Tours, Viator, Fever) during discovery
  missingOffers.sort((a, b) => {
    const pa = CORE_DISCOVERY_PRIORITY.has(String(a.partnerId).toLowerCase())
      ? CORE_DISCOVERY_PRIORITY.get(String(a.partnerId).toLowerCase())
      : 99;
    const pb = CORE_DISCOVERY_PRIORITY.has(String(b.partnerId).toLowerCase())
      ? CORE_DISCOVERY_PRIORITY.get(String(b.partnerId).toLowerCase())
      : 99;
    if (pa !== pb) return pa - pb;
    return a.ticketId.localeCompare(b.ticketId);
  });

  return { targets, missingOffers };
}

const STALE_BLOCKED_DAYS = 7;
const STALE_BLOCKED_MS = STALE_BLOCKED_DAYS * 24 * 60 * 60 * 1000;

function clearBrokenDirectUrl(ticketsData, target) {
  const ticket = ticketsData?.tickets?.[target.ticketId];
  if (!ticket || typeof ticket !== 'object') return false;

  let changed = false;
  if (target.scope === 'ticket') {
    if (ticket.directProductUrl !== '') {
      ticket.directProductUrl = '';
      changed = true;
    }
    if (ticket.urlStatus !== 'expired') {
      ticket.urlStatus = 'expired';
      changed = true;
    }
    return changed;
  }

  if (
    target.scope === 'offer' &&
    Array.isArray(ticket.offers) &&
    ticket.offers[target.offerIndex] &&
    typeof ticket.offers[target.offerIndex] === 'object'
  ) {
    if (ticket.offers[target.offerIndex].directProductUrl !== '') {
      ticket.offers[target.offerIndex].directProductUrl = '';
      changed = true;
    }
    if (ticket.offers[target.offerIndex].urlStatus !== 'expired') {
      ticket.offers[target.offerIndex].urlStatus = 'expired';
      changed = true;
    }
  }

  return changed;
}

function setDiscoveredDirectUrl(ticketsData, target, canonicalUrl) {
  const ticket = ticketsData?.tickets?.[target.ticketId];
  if (!ticket || typeof ticket !== 'object' || !canonicalUrl) return false;

  let changed = false;
  if (target.scope === 'ticket') {
    if (ticket.directProductUrl !== canonicalUrl) {
      ticket.directProductUrl = canonicalUrl;
      changed = true;
    }
    if (ticket.urlStatus !== 'active') {
      ticket.urlStatus = 'active';
      changed = true;
    }
    if (ticket.blockedSince) {
      delete ticket.blockedSince;
      changed = true;
    }
    return changed;
  }

  if (
    target.scope === 'offer' &&
    Array.isArray(ticket.offers) &&
    ticket.offers[target.offerIndex] &&
    typeof ticket.offers[target.offerIndex] === 'object'
  ) {
    if (ticket.offers[target.offerIndex].directProductUrl !== canonicalUrl) {
      ticket.offers[target.offerIndex].directProductUrl = canonicalUrl;
      changed = true;
    }
    if (ticket.offers[target.offerIndex].urlStatus !== 'active') {
      ticket.offers[target.offerIndex].urlStatus = 'active';
      changed = true;
    }
    if (
      target.partnerId === 'getyourguide' &&
      (!ticket.directProductUrl || !String(ticket.directProductUrl).trim())
    ) {
      ticket.directProductUrl = canonicalUrl;
      ticket.urlStatus = 'active';
      changed = true;
    }
    if (ticket.blockedSince) {
      delete ticket.blockedSince;
      changed = true;
    }
  }

  return changed;
}

function recordBlockedStatus(ticketsData, ticketId, nowIso) {
  const ticket = ticketsData?.tickets?.[ticketId];
  if (!ticket || typeof ticket !== 'object') {
    return { blockedSince: nowIso, staleDays: 0, modified: false };
  }
  let modified = false;
  if (!ticket.blockedSince || Number.isNaN(Date.parse(ticket.blockedSince))) {
    ticket.blockedSince = nowIso;
    modified = true;
  }
  const ageMs = Date.parse(nowIso) - Date.parse(ticket.blockedSince);
  const staleDays = Math.max(0, Math.floor(ageMs / (24 * 60 * 60 * 1000)));
  return { blockedSince: ticket.blockedSince, staleDays, modified };
}

function clearBlockedStatus(ticketsData, ticketId) {
  const ticket = ticketsData?.tickets?.[ticketId];
  if (!ticket || typeof ticket !== 'object') return false;
  let modified = false;
  if (ticket.blockedSince) {
    delete ticket.blockedSince;
    modified = true;
  }
  if (ticket.urlStatus === 'expired' && ticket.directProductUrl?.trim()) {
    ticket.urlStatus = 'active';
    modified = true;
  }
  return modified;
}

function writeUncheckedMarkdown(
  autoResolvedRows,
  updatedPrices,
  missingRows,
  expiredRows,
  uncheckedRows
) {
  const now = new Date();
  const lines = [
    '# Daily Partner Monitor Report',
    '',
    `_Last run: ${now.toISOString()} (${formatCyprusTimestamp(now)})_`,
    '',
    `- **Auto-Resolved Direct URLs:** ${autoResolvedRows.length}`,
    `- **Updated Prices:** ${updatedPrices.length}`,
    `- **Missing \`directProductUrl\` (Action Required):** ${missingRows.length}`,
    `- **Expired / Invalid Links (\`EXPIRED_OR_INVALID\`):** ${expiredRows.length}`,
    `- **Blocked / Unchecked (Anti-Bot / Timeout):** ${uncheckedRows.length}`,
    '',
  ];

  if (
    autoResolvedRows.length === 0 &&
    updatedPrices.length === 0 &&
    missingRows.length === 0 &&
    expiredRows.length === 0 &&
    uncheckedRows.length === 0
  ) {
    lines.push(
      'All monitored partner URLs were checked successfully with valid `directProductUrl` entries and zero errors.',
      ''
    );
    fs.writeFileSync(UNCHECKED_PATH, lines.join('\n'), 'utf8');
    return;
  }

  // Section 1: Auto-Resolved Direct URLs
  lines.push(`## 1. Auto-Resolved Direct URLs (${autoResolvedRows.length})`, '');
  if (autoResolvedRows.length === 0) {
    lines.push('_No new or canonicalized URLs were saved in this run._', '');
  } else {
    lines.push(
      'Newly discovered or canonicalized product URLs automatically saved to `src/data/tickets.json`:',
      '',
      '| City | Ticket Title | ID | Partner | Action | Canonical URL |',
      '| --- | --- | --- | --- | --- | --- |',
      ...autoResolvedRows.slice(0, MAX_MISSING_ROWS_IN_ISSUE).map(
        (row) =>
          `| ${escapeMdCell(row.city)} | ${escapeMdCell(row.title)} | ${escapeMdCell(row.id)} | ${escapeMdCell(row.partner)} | ${escapeMdCell(row.action)} | ${escapeMdCell(row.url)} |`
      ),
      ''
    );
    if (autoResolvedRows.length > MAX_MISSING_ROWS_IN_ISSUE) {
      lines.push(
        `_…and ${autoResolvedRows.length - MAX_MISSING_ROWS_IN_ISSUE} more auto-resolved entries omitted._`,
        ''
      );
    }
  }

  // Section 2: Updated Prices
  lines.push(`## 2. Updated Prices (${updatedPrices.length})`, '');
  if (updatedPrices.length === 0) {
    lines.push('_No `lowestPrice` changes (>= 0.50) were detected in this run._', '');
  } else {
    lines.push(
      '| City | Ticket Title | ID | Currency | Old Price | New Price |',
      '| --- | --- | --- | --- | --- | --- |',
      ...updatedPrices.slice(0, MAX_MISSING_ROWS_IN_ISSUE).map(
        (row) =>
          `| ${escapeMdCell(row.city)} | ${escapeMdCell(row.title)} | ${escapeMdCell(row.id)} | ${escapeMdCell(row.currency)} | ${row.oldPrice.toFixed(2)} | ${row.newPrice.toFixed(2)} |`
      ),
      ''
    );
    if (updatedPrices.length > MAX_MISSING_ROWS_IN_ISSUE) {
      lines.push(
        `_…and ${updatedPrices.length - MAX_MISSING_ROWS_IN_ISSUE} more price updates omitted._`,
        ''
      );
    }
  }

  // Section 3: Missing directProductUrl (Action Required) — grouped by City -> Ticket ID & Title
  lines.push(
    `## 3. Missing \`directProductUrl\` (Action Required) — ${missingRows.length} offer(s)`,
    ''
  );
  if (missingRows.length === 0) {
    lines.push('_No missing `directProductUrl` entries remaining._', '');
  } else {
    lines.push(
      'Grouped by **City → Ticket ID & Title** (ready for manual paste into `src/data/tickets.json`). Live buttons remain safe via smart search fallback.',
      ''
    );

    const byCity = new Map();
    for (const row of missingRows) {
      if (!byCity.has(row.city)) {
        byCity.set(row.city, new Map());
      }
      const cityTickets = byCity.get(row.city);
      if (!cityTickets.has(row.id)) {
        cityTickets.set(row.id, {
          id: row.id,
          title: row.title,
          partners: new Set(),
          reasons: new Set(),
        });
      }
      const entry = cityTickets.get(row.id);
      if (row.partner) entry.partners.add(row.partner);
      if (row.reason) entry.reasons.add(row.reason);
    }

    const sortedCities = Array.from(byCity.keys()).sort((a, b) => a.localeCompare(b));
    let emittedTickets = 0;
    for (const city of sortedCities) {
      if (emittedTickets >= MAX_MISSING_ROWS_IN_ISSUE) {
        lines.push(
          `_…additional cities omitted to fit GitHub Issue limits._`,
          ''
        );
        break;
      }
      const cityTickets = Array.from(byCity.get(city).values()).sort((a, b) =>
        a.id.localeCompare(b.id)
      );
      lines.push(`### ${city} (${cityTickets.length} ticket(s))`, '');
      for (const ticketEntry of cityTickets) {
        if (emittedTickets >= MAX_MISSING_ROWS_IN_ISSUE) break;
        const partnersStr = Array.from(ticketEntry.partners).join(', ');
        const reasonSample = Array.from(ticketEntry.reasons)[0] || 'empty directProductUrl';
        lines.push(
          `- **\`${ticketEntry.id}\`** — ${ticketEntry.title} | Partners: ${partnersStr} | _${reasonSample}_`
        );
        emittedTickets += 1;
      }
      lines.push('');
    }
  }

  // Section 4: Expired / Broken / Blocked Links (Action Required)
  lines.push(
    `## 4. Expired / Broken / Blocked Links (Action Required) — ${expiredRows.length + uncheckedRows.length}`,
    ''
  );
  if (expiredRows.length === 0 && uncheckedRows.length === 0) {
    lines.push('_Zero expired, broken, or blocked links detected._', '');
  } else {
    if (expiredRows.length > 0) {
      lines.push(
        `### Expired / Invalid Links (\`EXPIRED_OR_INVALID\`) — ${expiredRows.length}`,
        '',
        'These links returned HTTP 404/410, a soft-404 notice, or redirected to a generic home/city/category/search page. Where auto-discovery did not find a replacement, the dead URL was cleared to `""` so live visitors route safely via fallback search.',
        '',
        '| Status | City | Ticket ID | Ticket Title | Partner | Broken URL | HTTP / Redirect Reason |',
        '| --- | --- | --- | --- | --- | --- | --- |',
        ...expiredRows.slice(0, MAX_MISSING_ROWS_IN_ISSUE).map(
          (row) =>
            `| \`EXPIRED_OR_INVALID\` | ${escapeMdCell(row.city)} | ${escapeMdCell(row.id)} | ${escapeMdCell(row.title)} | ${escapeMdCell(row.partner)} | ${escapeMdCell(row.url)} | ${escapeMdCell(row.reason)} |`
        ),
        ''
      );
    }

    if (uncheckedRows.length > 0) {
      lines.push(
        `### Blocked / Unchecked (Anti-Bot, Captcha, Rate Limit or Timeout) — ${uncheckedRows.length}`,
        '',
        'These URLs could not be verified automatically. Their existing links and prices were left **unchanged**.',
        '',
        '| Status | City | Ticket ID | Ticket Title | Partner | URL | Reason |',
        '| --- | --- | --- | --- | --- | --- | --- |',
        ...uncheckedRows.slice(0, MAX_MISSING_ROWS_IN_ISSUE).map(
          (row) =>
            `| \`BLOCKED\` | ${escapeMdCell(row.city)} | ${escapeMdCell(row.id)} | ${escapeMdCell(row.title)} | ${escapeMdCell(row.partner)} | ${escapeMdCell(row.url)} | ${escapeMdCell(row.reason || 'anti-bot / timeout')} |`
        ),
        ''
      );
      if (uncheckedRows.length > MAX_MISSING_ROWS_IN_ISSUE) {
        lines.push(
          `_…and ${uncheckedRows.length - MAX_MISSING_ROWS_IN_ISSUE} more blocked entries omitted._`,
          ''
        );
      }

      const staleBlocked = uncheckedRows.filter(
        (row) => typeof row.staleDays === 'number' && row.staleDays >= STALE_BLOCKED_DAYS
      );
      if (staleBlocked.length > 0) {
        const promptIds = Array.from(new Set(staleBlocked.map((r) => `${r.id} (${r.city})`))).slice(0, 25);
        lines.push(
          `### Ready-to-Paste Update Prompt — Blocked >${STALE_BLOCKED_DAYS} Days (${staleBlocked.length})`,
          '',
          'These tickets have been blocked by anti-bot checks for more than 7 days. Paste this prompt into your workspace assistant to refresh their indicative starting prices:',
          '',
          '```text',
          `Please verify and update the indicative lowestPrice (EUR/USD) and directProductUrl in src/data/tickets.json for these attractions that have been blocked by anti-bot checks for >7 days: ${promptIds.join(', ')}. Keep all tracking IDs (partner_id=JZDJSIG) intact and reset blockedSince after updating.`,
          '```',
          ''
        );
      }
    }
  }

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
  const autoResolvedRows = [];
  const updatedPrices = [];
  const expiredRows = [];
  const uncheckedRows = [];
  const missingRows = [];
  const urlCheckCache = new Map();
  const livePricesByTicket = new Map();
  let ticketsData = null;
  let ticketsJsonModified = false;
  let browser;
  let discoveryAttempts = 0;

  try {
    if (!fs.existsSync(TICKETS_PATH)) {
      console.error(`Tickets file not found: ${TICKETS_PATH}`);
      return;
    }

    ticketsData = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
    const { cityNames, attractionTitles } = loadDisplayMetadata(ticketsData);
    const { targets: monitoredTargets, missingOffers } =
      collectMonitoredTargets(ticketsData);

    console.log(
      `Loaded ${monitoredTargets.length} directProductUrl target(s) and ${missingOffers.length} offer(s) missing directProductUrl across ${Object.keys(ticketsData.tickets || {}).length} ticket(s).`
    );

    if (monitoredTargets.length === 0 && missingOffers.length === 0) {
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

    // Step 1: Verify ALL existing non-empty directProductUrl entries, clean tracking params,
    // detect soft-404/404/410/generic redirects, and canonicalize updated product slugs.
    for (let i = 0; i < monitoredTargets.length; i++) {
      const target = monitoredTargets[i];
      const cityLabel =
        cityNames.get(target.cityId) || titleCaseFromSlug(target.cityId);
      const ticketLabel =
        attractionTitles.get(target.ticketId) || titleCaseFromSlug(target.slug);
      const partnerLabel = resolvePartnerLabel(target.fullUrl, target.partnerId);

      // Clean redundant tracking params from stored directProductUrl (preserve relative `/` format)
      const isRelativeRaw =
        target.rawDirectUrl.startsWith('/') &&
        !target.rawDirectUrl.startsWith('//');
      const cleanedStored = cleanCanonicalDirectProductUrl(
        target.rawDirectUrl,
        isRelativeRaw,
        false
      );
      if (cleanedStored && cleanedStored !== target.rawDirectUrl) {
        if (setDiscoveredDirectUrl(ticketsData, target, cleanedStored)) {
          target.rawDirectUrl = cleanedStored;
          ticketsJsonModified = true;
        }
      }

      // Pre-flight landmark/city keyword check on the stored directProductUrl slug itself:
      // flags cross-city / unrelated URLs immediately even before network navigation.
      const preflightMatch = checkLandmarkKeywordMatch(
        target.fullUrl,
        '',
        '',
        ticketLabel,
        cityLabel
      );
      if (!preflightMatch.matched) {
        expiredRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: target.ticketId,
          partner: partnerLabel,
          url: target.fullUrl,
          reason: preflightMatch.reason,
        });
        if (clearBrokenDirectUrl(ticketsData, target)) {
          ticketsJsonModified = true;
        }
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — EXPIRED_OR_INVALID (${target.scope}, ${partnerLabel}): ${preflightMatch.reason}`
        );
        missingOffers.push({
          ticketId: target.ticketId,
          cityId: target.cityId,
          slug: target.slug,
          currency: target.currency,
          lowestPrice: target.lowestPrice,
          scope: target.scope,
          offerIndex: target.offerIndex,
          partnerId: target.partnerId || 'getyourguide',
          offerUrl: target.offerUrl,
          wasExpiredUrl: target.fullUrl,
          reason: `EXPIRED_OR_INVALID (${preflightMatch.reason})`,
        });
        continue;
      }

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
            finalUrl: target.fullUrl,
            canonicalHref: '',
          };
          urlCheckCache.set(target.fullUrl, result);
        }

        if (!result) {
          const finalUrl = page.url();
          const statusCode = response ? response.status() : null;

          let titleText = '';
          let headingText = '';
          let bodySample = '';
          let canonicalHref = '';
          try {
            titleText = await page.title();
            headingText = await page.evaluate(
              () => document.querySelector('h1')?.innerText?.trim() || ''
            );
            bodySample = await page.evaluate(() =>
              (document.body?.innerText || '').slice(0, 1400)
            );
            canonicalHref = await page.evaluate(
              () =>
                document.querySelector('link[rel="canonical"]')?.getAttribute('href') || ''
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
              finalUrl,
              titleText,
              headingText,
              canonicalHref: '',
            };
          } else {
            const soft404Reason = detectSoft404(titleText, bodySample);
            const linkCheck = soft404Reason
              ? { broken: true, reason: `${soft404Reason} (${finalUrl})` }
              : isBrokenOrRedirectedUrl(
                  target.fullUrl,
                  finalUrl,
                  statusCode,
                  target.partnerId
                );

            if (linkCheck.broken) {
              result = {
                status: 'broken',
                reason: linkCheck.reason,
                livePrice: null,
                finalUrl,
                titleText,
                headingText,
                canonicalHref: '',
              };
            } else {
              let livePrice = null;
              try {
                livePrice = await extractLivePrice(page, target.currency);
              } catch (err) {
                const message =
                  err instanceof Error ? err.message : String(err);
                console.log(
                  `  Failed to extract price for ${target.ticketId}: ${message}`
                );
              }

              result = {
                status: 'ok',
                reason: '',
                livePrice,
                finalUrl,
                titleText,
                headingText,
                canonicalHref,
              };
            }
          }

          urlCheckCache.set(target.fullUrl, result);
        }
      }

      if (result.status === 'unchecked') {
        const blockedInfo = recordBlockedStatus(
          ticketsData,
          target.ticketId,
          new Date().toISOString()
        );
        if (blockedInfo.modified) {
          ticketsJsonModified = true;
        }
        uncheckedRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: target.ticketId,
          partner: partnerLabel,
          reason: result.reason,
          url: target.fullUrl,
          blockedSince: blockedInfo.blockedSince,
          staleDays: blockedInfo.staleDays,
        });
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — BLOCKED/UNCHECKED (${partnerLabel}, ${blockedInfo.staleDays}d): ${result.reason}`
        );
        continue;
      }

      if (clearBlockedStatus(ticketsData, target.ticketId)) {
        ticketsJsonModified = true;
      }

      if (result.status === 'broken') {
        // Queue broken/expired entry for auto-discovery first; clear only so live fallback stays safe
        expiredRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: target.ticketId,
          partner: partnerLabel,
          url: target.fullUrl,
          reason: result.reason,
        });
        const cleared = clearBrokenDirectUrl(ticketsData, target);
        if (cleared) {
          ticketsJsonModified = true;
        }
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — EXPIRED_OR_INVALID (${target.scope}, ${partnerLabel}): ${result.reason}`
        );
        missingOffers.push({
          ticketId: target.ticketId,
          cityId: target.cityId,
          slug: target.slug,
          currency: target.currency,
          lowestPrice: target.lowestPrice,
          scope: target.scope,
          offerIndex: target.offerIndex,
          partnerId: target.partnerId || 'getyourguide',
          offerUrl: target.offerUrl,
          wasExpiredUrl: target.fullUrl,
          reason: `EXPIRED_OR_INVALID (${result.reason})`,
        });
        continue;
      }

      // Post-navigation landmark/city validation against resolved finalUrl + page title/h1
      // (catches product IDs whose slug looked right locally but resolved to a different city/tour).
      const postFlightMatch = checkLandmarkKeywordMatch(
        result.finalUrl || target.fullUrl,
        result.titleText,
        result.headingText,
        ticketLabel,
        cityLabel
      );
      if (!postFlightMatch.matched) {
        expiredRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: target.ticketId,
          partner: partnerLabel,
          url: result.finalUrl || target.fullUrl,
          reason: postFlightMatch.reason,
        });
        if (clearBrokenDirectUrl(ticketsData, target)) {
          ticketsJsonModified = true;
        }
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — EXPIRED_OR_INVALID (${target.scope}, ${partnerLabel}): ${postFlightMatch.reason}`
        );
        missingOffers.push({
          ticketId: target.ticketId,
          cityId: target.cityId,
          slug: target.slug,
          currency: target.currency,
          lowestPrice: target.lowestPrice,
          scope: target.scope,
          offerIndex: target.offerIndex,
          partnerId: target.partnerId || 'getyourguide',
          offerUrl: target.offerUrl,
          wasExpiredUrl: target.fullUrl,
          reason: `EXPIRED_OR_INVALID (${postFlightMatch.reason})`,
        });
        continue;
      }

      // If valid active URL redirected to an updated canonical product slug, update cleanly
      const updatedCanonical = resolveUpdatedCanonicalUrl(
        target,
        result.finalUrl,
        result.canonicalHref
      );
      if (updatedCanonical) {
        if (setDiscoveredDirectUrl(ticketsData, target, updatedCanonical)) {
          ticketsJsonModified = true;
          autoResolvedRows.push({
            city: cityLabel,
            title: ticketLabel,
            id: target.ticketId,
            partner: partnerLabel,
            action: 'CANONICALIZED',
            url: updatedCanonical,
          });
          reportLines.push(
            `[${cityLabel}] ${ticketLabel} (ID: ${target.ticketId}) — CANONICALIZED (${partnerLabel}): ${updatedCanonical}`
          );
        }
      }

      if (
        result.livePrice !== null &&
        result.livePrice > MIN_VALID_EUR_PRICE
      ) {
        if (!livePricesByTicket.has(target.ticketId)) {
          livePricesByTicket.set(target.ticketId, []);
        }
        livePricesByTicket.get(target.ticketId).push(result.livePrice);
      }
    }

    // Step 2: Auto-discover canonical product URLs for empty/expired offers (within budget)
    for (const missing of missingOffers) {
      const cityLabel =
        cityNames.get(missing.cityId) || titleCaseFromSlug(missing.cityId);
      const ticketLabel =
        attractionTitles.get(missing.ticketId) ||
        titleCaseFromSlug(missing.slug);
      const searchUrl = buildPartnerSearchUrl(
        missing.partnerId,
        ticketLabel,
        cityLabel,
        missing.offerUrl
      );
      const partnerLabel = resolvePartnerLabel(
        searchUrl || '',
        missing.partnerId
      );

      if (
        !searchUrl ||
        discoveryAttempts >= MAX_DISCOVERY_LOOKUPS_PER_RUN
      ) {
        missingRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: missing.ticketId,
          partner: partnerLabel,
          reason: !searchUrl
            ? missing.reason
            : `${missing.reason} (deferred — budget ${MAX_DISCOVERY_LOOKUPS_PER_RUN}/run)`,
        });
        continue;
      }

      if (fetchedCount > 0) {
        await sleep(randomDelayMs());
      }
      fetchedCount += 1;
      discoveryAttempts += 1;

      console.log(
        `[Discover ${discoveryAttempts}/${MAX_DISCOVERY_LOOKUPS_PER_RUN}] ${missing.ticketId} (${partnerLabel}) -> ${searchUrl}`
      );
      const discovery = await discoverCanonicalProductUrl(
        page,
        searchUrl,
        missing.partnerId,
        ticketLabel,
        cityLabel,
        missing.currency
      );

      if (discovery.status === 'discovered' && discovery.canonicalUrl) {
        if (
          setDiscoveredDirectUrl(ticketsData, missing, discovery.canonicalUrl)
        ) {
          ticketsJsonModified = true;
        }
        autoResolvedRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: missing.ticketId,
          partner: partnerLabel,
          action: missing.wasExpiredUrl ? 'REPLACED_EXPIRED' : 'DISCOVERED',
          url: discovery.canonicalUrl,
        });
        if (
          discovery.livePrice !== null &&
          discovery.livePrice > MIN_VALID_EUR_PRICE
        ) {
          if (!livePricesByTicket.has(missing.ticketId)) {
            livePricesByTicket.set(missing.ticketId, []);
          }
          livePricesByTicket.get(missing.ticketId).push(discovery.livePrice);
        }
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${missing.ticketId}) — ${missing.wasExpiredUrl ? 'REPLACED_EXPIRED' : 'DISCOVERED'} (${partnerLabel}): ${discovery.canonicalUrl}`
        );
      } else if (discovery.status === 'unchecked') {
        const blockedInfo = recordBlockedStatus(
          ticketsData,
          missing.ticketId,
          new Date().toISOString()
        );
        if (blockedInfo.modified) {
          ticketsJsonModified = true;
        }
        uncheckedRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: missing.ticketId,
          partner: partnerLabel,
          reason: discovery.reason,
          url: searchUrl,
          blockedSince: blockedInfo.blockedSince,
          staleDays: blockedInfo.staleDays,
        });
        missingRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: missing.ticketId,
          partner: partnerLabel,
          reason: `${missing.reason}; discovery blocked (${discovery.reason})`,
        });
      } else {
        missingRows.push({
          city: cityLabel,
          title: ticketLabel,
          id: missing.ticketId,
          partner: partnerLabel,
          reason: `${missing.reason}; ${discovery.reason}`,
        });
      }
    }

    // Step 3: Apply lowestPrice updates where verified live price (matching ticket.currency) differs by >= 0.50
    for (const [ticketId, livePrices] of livePricesByTicket.entries()) {
      const ticket = ticketsData?.tickets?.[ticketId];
      if (!ticket || typeof ticket.lowestPrice !== 'number') continue;

      const curCode = String(ticket.currency || 'EUR').toUpperCase();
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

        updatedPrices.push({
          city: cityLabel,
          title: ticketLabel,
          id: ticketId,
          currency: curCode,
          oldPrice,
          newPrice: bestLivePrice,
        });
        reportLines.push(
          `[${cityLabel}] ${ticketLabel} (ID: ${ticketId}) — UPDATED PRICE (${curCode}): ${oldPrice.toFixed(2)} -> ${bestLivePrice.toFixed(2)}`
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
      writeUncheckedMarkdown(
        autoResolvedRows,
        updatedPrices,
        missingRows,
        expiredRows,
        uncheckedRows
      );
      console.log(
        `Wrote ${UNCHECKED_PATH} (${autoResolvedRows.length} resolved, ${updatedPrices.length} prices, ${missingRows.length} missing, ${expiredRows.length} expired, ${uncheckedRows.length} blocked).`
      );
    } catch (err) {
      console.error('Failed to write UNCHECKED_TICKETS.md:', err);
    }

    const hasChanges =
      ticketsJsonModified ||
      autoResolvedRows.length > 0 ||
      updatedPrices.length > 0 ||
      expiredRows.length > 0 ||
      missingRows.length > 0;
    try {
      if (hasChanges) {
        const header =
          `BuySmartTickets — Daily Partner Monitor Report (${formatCyprusTimestamp()})\n` +
          `Resolved: ${autoResolvedRows.length} | Updated Prices: ${updatedPrices.length} | Missing: ${missingRows.length} | EXPIRED_OR_INVALID: ${expiredRows.length} | Blocked: ${uncheckedRows.length}\n\n`;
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
