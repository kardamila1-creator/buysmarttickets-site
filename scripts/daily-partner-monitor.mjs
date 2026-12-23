import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const TICKETS_PATH = path.join(ROOT_DIR, 'src', 'data', 'tickets.json');
const AFFILIATE_PARTNERS_PATH = path.join(
  ROOT_DIR,
  'src',
  'config',
  'affiliatePartners.ts'
);
const PARTNER_SETTINGS_PATH = path.join(
  ROOT_DIR,
  'src',
  'config',
  'partnerSettings.ts'
);
const UNCHECKED_PATH = path.join(ROOT_DIR, 'UNCHECKED_TICKETS.md');
const REPORT_PATH = path.join(ROOT_DIR, 'price-report.txt');
const PROGRESS_PATH = path.join(ROOT_DIR, '.monitor-progress.json');
const NEEDS_DECISION_PATH = path.join(
  ROOT_DIR,
  '.monitor-needs-decision.json'
);

const PRICE_DIFF_THRESHOLD_EUR = 0.5;
const MIN_VALID_EUR_PRICE = 1; // strictly > 1
const MAX_VALID_EUR_PRICE = 100000;
const REQUEST_TIMEOUT_MS = 30000;
const MAX_RETRIES = 2; // up to 3 total attempts per navigation
const MIN_DELAY_MS = 1200;
const MAX_DELAY_MS = 2500;
const STALE_BLOCKED_DAYS = 7;
const CIRCUIT_BREAKER_RATIO = 0.1; // > 10% broken => probable checker problem
const PROGRESS_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_DECISION_ROWS_IN_REPORT = 350;

const CLI_ARGS = new Set(process.argv.slice(2));
const DRY_RUN =
  CLI_ARGS.has('--dry-run') ||
  /^(1|true|yes)$/i.test(String(process.env.DRY_RUN || '').trim());

const LIMIT = (() => {
  for (const arg of process.argv.slice(2)) {
    const m = arg.match(/^--limit=(\d+)$/);
    if (m) return Number.parseInt(m[1], 10);
  }
  const envVal = String(process.env.LIMIT || '').trim();
  if (!envVal) return 0;
  const parsed = Number.parseInt(envVal, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
})();

const MAX_CONCURRENCY = (() => {
  const parsed = Number.parseInt(process.env.MAX_CONCURRENCY || '5', 10);
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 10 ? parsed : 5;
})();

const PER_DOMAIN_CONCURRENCY = (() => {
  const parsed = Number.parseInt(process.env.PER_DOMAIN_CONCURRENCY || '1', 10);
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 3 ? parsed : 1;
})();

const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ANTI_BOT_STATUS_CODES = new Set([403, 429, 502, 503, 504]);
const BROKEN_STATUS_CODES = new Set([404, 410]);

const TRACKING_PARAM_KEYS = new Set([
  'partner_id',
  'et',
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
  'affiliate',
  'promo',
  'startDate',
  'endDate',
  'locale',
  'lang',
]);

const CITY_ALIASES = new Map([
  ['athens', ['athens', 'athina', 'athenes', 'atenas', 'atene', 'athen']],
  ['rome', ['rome', 'roma']],
  ['venice', ['venice', 'venezia', 'venise', 'venedig', 'venecia']],
  ['florence', ['florence', 'firenze', 'florencia', 'florenz']],
  ['milan', ['milan', 'milano', 'mailand']],
  ['naples', ['naples', 'napoli', 'neapel', 'napoles']],
  ['vienna', ['vienna', 'wien', 'viena', 'vienne']],
  ['lisbon', ['lisbon', 'lisboa', 'lissabon', 'lisbonne']],
  ['munich', ['munich', 'munchen', 'muenchen', 'monaco']],
  ['prague', ['prague', 'praha', 'prag', 'praga']],
  ['seville', ['seville', 'sevilla']],
  ['krakow', ['krakow', 'cracow', 'cracovia']],
  ['copenhagen', ['copenhagen', 'kobenhavn', 'kopenhagen', 'copenhague']],
  ['marrakech', ['marrakech', 'marrakesh']],
  ['new york', ['new york', 'nyc', 'manhattan']],
  ['los angeles', ['los angeles']],
  ['istanbul', ['istanbul', 'constantinople']],
  ['dubai', ['dubai']],
  ['rio de janeiro', ['rio de janeiro', 'rio']],
  ['barcelona', ['barcelona']],
  ['madrid', ['madrid']],
  ['paris', ['paris']],
  ['london', ['london', 'londres', 'londra']],
  ['amsterdam', ['amsterdam']],
  ['berlin', ['berlin']],
  ['dublin', ['dublin']],
  ['edinburgh', ['edinburgh', 'edimburgo']],
  ['budapest', ['budapest']],
  ['dubrovnik', ['dubrovnik']],
  ['tokyo', ['tokyo', 'tokio']],
  ['kyoto', ['kyoto', 'kioto']],
  ['singapore', ['singapore', 'singapur']],
  ['bangkok', ['bangkok']],
  ['cairo', ['cairo', 'giza']],
  ['sydney', ['sydney']],
  ['toronto', ['toronto']],
]);

const MATCH_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'your',
  'our',
  'over',
  'near',
  'tour',
  'tours',
  'ticket',
  'tickets',
  'entry',
  'pass',
  'passes',
  'skip',
  'line',
  'fast',
  'track',
  'guided',
  'self',
  'access',
  'admission',
  'audio',
  'guide',
  'museum',
  'museums',
  'city',
  'day',
  'trip',
  'visit',
  'timed',
  'mobile',
  'official',
  'combo',
  'experience',
  'experiences',
  'reserved',
  'standard',
  'flexible',
  'plus',
  'full',
  'half',
  'hour',
  'hours',
  'hrs',
  'min',
  'mins',
  'view',
  'views',
  'top',
  'all',
  'new',
  'old',
  'best',
  'booking',
  'book',
  'online',
  'instant',
  'priority',
  'small',
  'group',
  'private',
  'royal',
  'national',
  'sunset',
  'sunrise',
  'walk',
  'walking',
  'cruise',
  'bus',
  'hop',
  'off',
]);

// Mirror of NOISE_PHRASE_PATTERNS from src/components/GetYourGuideWidget.tsx
const WIDGET_NOISE_PHRASE_PATTERNS = [
  /\bskip[-\s]?the[-\s]?line\b/gi,
  /\bfast[-\s]?track\b/gi,
  /\bguided\s+tours?\b/gi,
  /\baudio\s+guides?\b/gi,
  /\bself[-\s]?guided\b/gi,
  /\bsmall[-\s]?group\b/gi,
  /\bpriority\s+(?:entry|access|boarding)?\b/gi,
  /\btimed\s+(?:entry|access|mobile)?\b/gi,
  /\bopen\s+entry\b/gi,
  /\bdirect\s+(?:entry|access)\b/gi,
  /\binstant\s+(?:confirmation|mobile|qr)?\b/gi,
  /\bmobile\s+(?:tickets?|entry|pass)\b/gi,
  /\bofficial\b/gi,
  /\bflexible\b/gi,
  /\bcity\s+pass\b/gi,
  /\be[-\s]?tickets?\b/gi,
  /\btickets?\b/gi,
  /\bentry\b/gi,
  /\badmission\b/gi,
  /\bpass\b/gi,
  /\btours?\b/gi,
  /\bplus\b/gi,
];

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

function normalizeText(raw) {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeGeneric(raw, { keepStopWords = false } = {}) {
  const normalized = normalizeText(raw);
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .filter(
      (tok) =>
        tok.length >= 2 && (keepStopWords || !MATCH_STOP_WORDS.has(tok))
    );
}

function getCityAliases(cityLabel) {
  const norm = normalizeText(cityLabel);
  if (!norm) return [];
  const aliases = CITY_ALIASES.get(norm);
  if (aliases) return aliases.map(normalizeText);
  return [norm];
}

function buildCleanLandmarkQuery(canonicalEnglishTitle, canonicalEnglishCity) {
  const rawTitle = String(canonicalEnglishTitle || '').trim();
  const city = String(canonicalEnglishCity || '').trim();

  let cleaned = rawTitle.replace(/\([^)]*\)/g, ' ');
  for (const pattern of WIDGET_NOISE_PHRASE_PATTERNS) {
    cleaned = cleaned.replace(pattern, ' ');
  }

  cleaned = cleaned
    .replace(/\s*(?:\+|&|\band\b|\/|\||:|—|–|-)\s*$/gi, ' ')
    .replace(/^\s*(?:\+|&|\band\b|\/|\||:|—|–|-)\s*/gi, ' ')
    .replace(/\s*(?:\+|&|\/|\|)\s*(?=(?:\+|&|\/|\||$))/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const baseTitle = cleaned || rawTitle;
  if (baseTitle && city) {
    return baseTitle.toLowerCase().includes(city.toLowerCase())
      ? baseTitle
      : `${baseTitle} ${city}`;
  }
  return baseTitle || city;
}

/**
 * Dynamically reads partnerSettings.ts and affiliatePartners.ts so only
 * currently active partners (`isActive: true`) and their exact tracking IDs/
 * parameters are ever used. Zero invented IDs or formats.
 */
function loadPartnerSettingsFromSource() {
  const settings = {};
  if (!fs.existsSync(PARTNER_SETTINGS_PATH)) return settings;
  const content = fs.readFileSync(PARTNER_SETTINGS_PATH, 'utf8');
  const startIdx = content.indexOf('export const PARTNER_SETTINGS');
  if (startIdx < 0) return settings;
  const body = content.slice(startIdx);
  const blockRegex = /^  ([a-z0-9]+):\s*\{([\s\S]*?)^  \},/gm;
  let m;
  while ((m = blockRegex.exec(body)) !== null) {
    const id = m[1];
    const block = m[2];
    const trackingParam = block.match(/trackingParam:\s*'([^']*)'/)?.[1] || '';
    const envKey = block.match(/envKey:\s*'([^']*)'/)?.[1] || '';
    const trackingId = block.match(/trackingId:\s*'([^']*)'/)?.[1] || '';
    const extraTrackingParams = {};
    const extraMatch = block.match(/extraTrackingParams:\s*\{([\s\S]*?)\}/);
    if (extraMatch) {
      const kvRegex = /([a-zA-Z0-9_]+):\s*'([^']*)'/g;
      let kv;
      while ((kv = kvRegex.exec(extraMatch[1])) !== null) {
        extraTrackingParams[kv[1]] = kv[2];
      }
    }
    settings[id] = {
      trackingParam,
      envKey,
      trackingId,
      extraTrackingParams,
    };
  }
  return settings;
}

function loadActivePartnersFromConfig(ticketsData) {
  const centralSettings = loadPartnerSettingsFromSource();
  const ticketDefaults = ticketsData?.defaults?.affiliateTracking || {};
  const allPartners = new Map();

  if (fs.existsSync(AFFILIATE_PARTNERS_PATH)) {
    const content = fs.readFileSync(AFFILIATE_PARTNERS_PATH, 'utf8');
    const startIdx = content.indexOf('export const AFFILIATE_PARTNERS: Record');
    const body = startIdx >= 0 ? content.slice(startIdx) : content;
    const endIdx = body.indexOf('\n};');
    const registryBody = endIdx >= 0 ? body.slice(0, endIdx) : body;

    const entryRegex = /^  ([a-z0-9]+):\s*\{([\s\S]*?)^  \},/gm;
    let m;
    while ((m = entryRegex.exec(registryBody)) !== null) {
      const id = m[1];
      const block = m[2];
      const name = block.match(/name:\s*'([^']+)'/)?.[1] || titleCaseFromSlug(id);
      const isActive = /\bisActive:\s*true\b/.test(block);
      const commissionRate = Number.parseFloat(
        block.match(/commissionRate:\s*([0-9.]+)/)?.[1] || '0'
      );
      const cookieDays = Number.parseInt(
        block.match(/cookieDays:\s*(\d+)/)?.[1] || '0',
        10
      );
      const baseSearchUrl =
        block.match(/baseSearchUrl:\s*'([^']+)'/)?.[1] || '';
      const exactSearchTemplate =
        block.match(/exactSearchTemplate:\s*'([^']+)'/)?.[1] || '';
      const searchQueryParam =
        block.match(/searchQueryParam:\s*'([^']+)'/)?.[1] || 'q';
      const defaultPromoCode =
        block.match(/defaultPromoCode:\s*'([^']+)'/)?.[1] || '';
      const promoCodeParam =
        block.match(/promoCode:\s*'([^']+)'/)?.[1] || 'promo';
      const envTrackingKey =
        block.match(/envTrackingKey:\s*'([^']+)'/)?.[1] || '';
      const rawTrackingParam =
        block.match(/trackingParam:\s*'([^']+)'/)?.[1] || '';
      const wrapperLiteral = block.match(
        /urlWrapperBase:\s*`https:\/\/\$\{'([^']+)'\}`/
      )?.[1];
      const wrapperPlain = block.match(/urlWrapperBase:\s*'([^']+)'/)?.[1];
      const urlWrapperBase = wrapperLiteral
        ? `https://${wrapperLiteral}`
        : wrapperPlain || '';

      const central = centralSettings[id] || {};
      const defaultsForPartner = ticketDefaults[id] || {};
      const envKey = central.envKey || envTrackingKey;
      const envId = envKey ? String(process.env[envKey] || '').trim() : '';

      const trackingParam = central.trackingParam || rawTrackingParam || '';
      const trackingId = envId || central.trackingId || '';
      const trackingParams = {
        ...(central.extraTrackingParams || {}),
      };

      // Include ticket.json defaults only when matching partner has real values
      for (const [k, v] of Object.entries(defaultsForPartner)) {
        if (k && v && !trackingParams[k]) {
          trackingParams[k] = String(v);
        }
      }
      if (trackingParam && trackingId) {
        trackingParams[trackingParam] = trackingId;
      }

      let hostname = '';
      for (const u of [exactSearchTemplate, baseSearchUrl]) {
        if (!u) continue;
        try {
          hostname = new URL(u).hostname.replace(/^www\./i, '').toLowerCase();
          break;
        } catch {
          // ignore
        }
      }

      allPartners.set(id, {
        id,
        name,
        isActive,
        commissionRate,
        cookieDays,
        baseSearchUrl,
        exactSearchTemplate,
        searchQueryParam,
        hostname,
        urlWrapperBase,
        defaultPromoCode,
        promoCodeParam,
        trackingParam,
        trackingId,
        trackingParams,
      });
    }
  }

  const activePartners = Array.from(allPartners.values())
    .filter((p) => p.isActive && Boolean(p.exactSearchTemplate))
    .sort((a, b) => {
      if (b.commissionRate !== a.commissionRate) {
        return b.commissionRate - a.commissionRate;
      }
      return b.cookieDays - a.cookieDays;
    });

  return { allPartners, activePartners };
}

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

function resolveFullUrl(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw) return '';
  const cleanUrl = raw.replace(/^(?:https?:\/\/[^/]+)+(https?:\/\/)/i, '$1');
  try {
    if (/^https?:\/\//i.test(cleanUrl)) {
      return new URL(cleanUrl).toString();
    }
    if (cleanUrl.startsWith('/') && !cleanUrl.startsWith('//')) {
      return new URL(cleanUrl, 'https://www.getyourguide.com').toString();
    }
  } catch {
    return '';
  }
  return '';
}

function isTrackingParamKey(key) {
  const lower = String(key || '').toLowerCase();
  return TRACKING_PARAM_KEYS.has(lower) || lower.startsWith('utm_');
}

/**
 * Removes affiliate tracking params when probing URLs to avoid fake clicks.
 * Unwraps Impact pxf.io `?u=<dest>` links so we probe the real destination page.
 * Never mutates stored tickets.json URLs.
 */
function buildProbeUrl(fullUrl) {
  try {
    let parsed = new URL(fullUrl);
    if (/(^|\.)pxf\.io$/i.test(parsed.hostname)) {
      const inner = parsed.searchParams.get('u')?.trim() || '';
      if (inner) {
        const innerParsed = new URL(inner);
        if (
          innerParsed.protocol === 'https:' ||
          innerParsed.protocol === 'http:'
        ) {
          parsed = innerParsed;
        }
      }
    }
    const cleaned = new URLSearchParams();
    for (const [k, v] of parsed.searchParams.entries()) {
      if (isTrackingParamKey(k)) continue;
      cleaned.append(k, v);
    }
    parsed.search = cleaned.toString();
    if (/getyourguide\.com$/i.test(parsed.hostname)) {
      if (!parsed.searchParams.has('currency')) {
        parsed.searchParams.set('currency', 'EUR');
      }
      if (!parsed.searchParams.has('lc')) {
        parsed.searchParams.set('lc', 'en');
      }
    }
    return parsed.toString();
  } catch {
    return fullUrl;
  }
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
    if (
      !isRelative &&
      /getyourguide\.com|tiqets\.com|klook\.com|raynatours\.com|viator\.com|feverup\.com/i.test(
        parsed.hostname
      )
    ) {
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
        if (lower === 'q' || isTrackingParamKey(lower) || seen.has(lower)) {
          continue;
        }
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

/**
 * Appends exact configured tracking parameters for an active partner.
 * For Rayna Tours: appends promo=LEONIDAS10 and leaves `ref` out if no ID is set.
 * For Fever: wraps the destination URL via https://fever.pxf.io/L0QrPY?u=<dest>.
 */
function appendPartnerTrackingUrl(rawUrl, partner) {
  if (!rawUrl || !partner) return '';
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';

    if (partner.id === 'fever') {
      if (/(^|\.)pxf\.io$/i.test(parsed.hostname)) {
        return parsed.toString();
      }
      const wrapper = partner.urlWrapperBase || 'https://fever.pxf.io/L0QrPY';
      return `${wrapper}?u=${encodeURIComponent(parsed.toString())}`;
    }

    for (const [key, value] of Object.entries(partner.trackingParams || {})) {
      if (key && value !== undefined && String(value).trim() !== '') {
        parsed.searchParams.set(key, String(value).trim());
      }
    }

    if (partner.defaultPromoCode) {
      const promoKey = partner.promoCodeParam || 'promo';
      parsed.searchParams.set(promoKey, partner.defaultPromoCode);
    }

    if (partner.urlWrapperBase) {
      return `${partner.urlWrapperBase}?u=${encodeURIComponent(parsed.toString())}`;
    }

    return parsed.toString();
  } catch {
    return '';
  }
}

function buildPartnerSearchUrl(partner, title, city) {
  if (!partner?.exactSearchTemplate) return '';
  const cleanTitle = String(title || '').trim();
  const cleanCity = String(city || '').trim();
  const query =
    cleanTitle &&
    cleanCity &&
    !cleanTitle.toLowerCase().includes(cleanCity.toLowerCase())
      ? `${cleanTitle} ${cleanCity}`
      : cleanTitle || cleanCity;
  if (!query) return '';
  return partner.exactSearchTemplate.replace(
    '{query}',
    encodeURIComponent(query)
  );
}

function getDomainKey(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return 'unknown';
  }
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

function isSearchListingUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    const hasQuery = ['q', 'query', 'text', 's', 'keyword'].some((k) =>
      Boolean(parsed.searchParams.get(k)?.trim())
    );
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanPath
      )
    ) {
      return hasQuery || true;
    }
    return false;
  } catch {
    return false;
  }
}

function isLikelyProductUrl(candidateUrl, partnerId = '') {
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
    const segments = cleanPath.split('/').filter(Boolean);
    return (
      segments.length >= 2 &&
      !/(?:tours|activities|attractions|category|city|things-to-do)$/i.test(
        cleanPath
      )
    );
  } catch {
    return false;
  }
}

function isGenericCityCategoryOrHomepage(targetUrl, finalUrl, partnerId = '') {
  let finalParsed;
  let targetParsed;
  try {
    targetParsed = new URL(targetUrl);
    finalParsed = new URL(finalUrl);
  } catch {
    return { generic: true, reason: `invalid URL (${finalUrl})` };
  }

  const finalPath = finalParsed.pathname.replace(/\/+$/, '');
  const targetPath = targetParsed.pathname.replace(/\/+$/, '');
  const host = finalParsed.hostname.toLowerCase();

  if (!finalPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(finalPath)) {
    return { generic: true, reason: `redirected to homepage (${finalUrl})` };
  }

  const targetWasSearch = isSearchListingUrl(targetUrl);
  const finalIsSearch = isSearchListingUrl(finalUrl);

  // A product URL redirecting to a search page is BROKEN
  if (!targetWasSearch && finalIsSearch) {
    return { generic: true, reason: `redirected to search page (${finalUrl})` };
  }

  if (/(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(finalPath)) {
    return { generic: true, reason: `generic category page (${finalUrl})` };
  }

  if (host.includes('getyourguide.com') || partnerId === 'getyourguide') {
    if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i.test(finalPath)) {
      return { generic: true, reason: `generic city page (${finalUrl})` };
    }
    const targetPid = extractProductId(targetUrl, 'getyourguide');
    const finalPid = extractProductId(finalUrl, 'getyourguide');
    if (targetPid && targetPid !== finalPid) {
      return {
        generic: true,
        reason: `redirected away from product ${targetPid} (${finalUrl})`,
      };
    }
  } else if (host.includes('tiqets.com') || partnerId === 'tiqets') {
    if (
      /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-attractions-c\d+$/i.test(finalPath) ||
      /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-tickets-l\d+$/i.test(finalPath)
    ) {
      return { generic: true, reason: `Tiqets listing page (${finalUrl})` };
    }
  } else if (host.includes('klook.com') || partnerId === 'klook') {
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:city|destination|experiences|things-to-do)(?:\/(?:\d+(?:-[a-z0-9-]+)?|[a-z0-9-]+)?)?$/i.test(
        finalPath
      )
    ) {
      return { generic: true, reason: `Klook city/category page (${finalUrl})` };
    }
  } else if (host.includes('viator.com') || partnerId === 'viator') {
    if (/^\/[a-z0-9-]+\/d\d+(?:-ttd)?$/i.test(finalPath)) {
      return { generic: true, reason: `Viator city page (${finalUrl})` };
    }
  } else if (host.includes('raynatours.com') || partnerId === 'raynatours') {
    if (
      /^\/(?:[a-z]{2}\/)?(?:[a-z-]+-tours|[a-z-]+-activities)$/i.test(finalPath) ||
      /^\/(?:[a-z]{2}\/)?(?:[a-z-]+)\/(?:tours|activities|experiences)$/i.test(
        finalPath
      ) ||
      /^\/(?:[a-z]{2}\/)?(?:tours|activities|city)$/i.test(finalPath)
    ) {
      return {
        generic: true,
        reason: `Rayna Tours listing page (${finalUrl})`,
      };
    }
  } else if (host.includes('feverup.com') || partnerId === 'fever') {
    if (
      !targetWasSearch &&
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z-]+$/i.test(finalPath) &&
      !/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?m\/\d+/i.test(finalPath)
    ) {
      return { generic: true, reason: `Fever city page (${finalUrl})` };
    }
  }

  if (targetPath && !finalIsSearch) {
    const targetPid = extractProductId(targetUrl, partnerId);
    const finalPid = extractProductId(finalUrl, partnerId);
    if (targetPid && finalPid && targetPid !== finalPid) {
      return {
        generic: true,
        reason: `redirected away from ${targetPid} to ${finalPid} (${finalUrl})`,
      };
    }
  }

  return { generic: false, reason: '' };
}

function detectSoft404(titleText, bodySample) {
  const title = String(titleText || '').trim();
  const body = String(bodySample || '').trim();

  const titlePatterns = [
    /\b404\b/i,
    /page not found/i,
    /\bnot found\b/i,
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
    /no (?:results|activities|tours|experiences) found/i,
    /0 results/i,
  ];
  for (const pat of bodyPatterns) {
    if (body && pat.test(body)) {
      return 'soft-404 / expired or empty results notice';
    }
  }

  return '';
}

function isAntiBotResponse(statusCode, finalUrl, titleText, bodySample) {
  if (typeof statusCode === 'number' && ANTI_BOT_STATUS_CODES.has(statusCode)) {
    return `HTTP ${statusCode} (anti-bot / rate limit)`;
  }

  if (
    finalUrl &&
    /\/cdn-cgi\/challenge|\/captcha|\/verify-human/i.test(finalUrl)
  ) {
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
    /unusual traffic/i,
    /bot protection/i,
  ];

  const title = String(titleText || '');
  const body = String(bodySample || '');

  for (const pattern of challengePatterns) {
    if (
      (title && pattern.test(title)) ||
      (body && body.length < 1800 && pattern.test(body))
    ) {
      return 'anti-bot / captcha challenge detected';
    }
  }

  return '';
}

/**
 * Evaluates whether a piece of text (URL + title + H1 or a result card)
 * matches BOTH the attraction name AND the city.
 */
function evaluateAttractionAndCityMatch(
  text,
  attractionTitle,
  cityLabel
) {
  const haystack = normalizeText(text);
  const compact = haystack.replace(/\s+/g, '');
  if (!haystack) {
    return {
      matched: false,
      titleHits: 0,
      titleTotal: 0,
      cityMatched: false,
      score: 0,
    };
  }

  const cityAliases = getCityAliases(cityLabel);
  const cityTokenSet = new Set(
    cityAliases.flatMap((alias) => tokenizeGeneric(alias, { keepStopWords: true }))
  );

  let titleTokens = tokenizeGeneric(attractionTitle).filter(
    (tok) => !cityTokenSet.has(tok)
  );
  if (titleTokens.length === 0) {
    titleTokens = tokenizeGeneric(attractionTitle);
  }
  if (titleTokens.length === 0) {
    titleTokens = tokenizeGeneric(attractionTitle, { keepStopWords: true });
  }

  let titleHits = 0;
  for (const tok of titleTokens) {
    if (haystack.includes(tok) || (tok.length >= 4 && compact.includes(tok))) {
      titleHits += 1;
    }
  }

  const requiredTitleHits =
    titleTokens.length >= 3 ? 2 : titleTokens.length >= 1 ? 1 : 0;
  const titleRatio =
    titleTokens.length > 0 ? titleHits / titleTokens.length : 0;
  const titleMatched =
    titleTokens.length === 0 ||
    titleHits >= requiredTitleHits ||
    (titleTokens.length === 2 && titleHits >= 1 && titleRatio >= 0.5);

  const cityMatched =
    cityAliases.length === 0 ||
    cityAliases.some((alias) => {
      const compactAlias = alias.replace(/\s+/g, '');
      return haystack.includes(alias) || compact.includes(compactAlias);
    });

  return {
    matched: titleMatched && cityMatched,
    titleMatched,
    cityMatched,
    titleHits,
    titleTotal: titleTokens.length,
    score: titleHits * 10 + (cityMatched ? 8 : 0),
  };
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
        normalized = cleaned.replace(/\./g, '').replace(',', '.');
      } else {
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

  // 1. JSON-LD Offer / AggregateOffer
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
      // ignore malformed JSON-LD
    }
  }
  if (jsonLdPrices.length > 0) {
    return Math.min(...jsonLdPrices);
  }

  // 2. Meta tags -> 3. DOM price selectors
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
    if (metaPrices.length > 0) return metaPrices;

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
    const escSymbol = symbol
      ? symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      : '';
    const beforeRe = escSymbol
      ? new RegExp(`${escSymbol}\\s*(\\d{1,4}(?:[.,]\\d{1,2})?)`)
      : null;
    const afterRe = escSymbol
      ? new RegExp(`(\\d{1,4}(?:[.,]\\d{1,2})?)\\s*${escSymbol}`)
      : null;
    const codeRe = new RegExp(
      `\\b${curCode}\\s*(\\d{1,4}(?:[.,]\\d{1,2})?)`,
      'i'
    );

    for (const sel of priceSelectors) {
      const elements = Array.from(document.querySelectorAll(sel));
      for (const el of elements) {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length > 60) continue;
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
        if (mCode) visiblePrices.push(mCode[1]);
      }
      if (visiblePrices.length > 0) break;
    }
    return visiblePrices;
  }, targetCur);

  const validDomPrices = domCandidates
    .map((candidate) => parseNumericPrice(candidate))
    .filter((val) => val !== null);

  return validDomPrices.length > 0 ? Math.min(...validDomPrices) : null;
}

async function extractPageSnapshot(page) {
  return page.evaluate(() => {
    const title = (document.title || '').trim();
    const h1 = (document.querySelector('h1')?.innerText || '').trim();
    const canonicalHref =
      document.querySelector('link[rel="canonical"]')?.getAttribute('href') ||
      '';
    const bodySample = (document.body?.innerText || '').slice(0, 2000);

    // Top 3 result cards + candidate product links
    const cardSelectors = [
      'article',
      '[data-test-id*="activity-card"]',
      '[data-testid*="activity-card"]',
      '[data-test-id*="product-card"]',
      '[data-testid*="product-card"]',
      '[data-test-id*="search-result"]',
      '.activity-card',
      '.product-card',
      '.vertical-activity-card',
      '.experience-card',
      '.card',
    ];
    const seenCardText = new Set();
    const topCards = [];
    for (const sel of cardSelectors) {
      const nodes = Array.from(document.querySelectorAll(sel));
      for (const node of nodes) {
        if (topCards.length >= 3) break;
        const text = (node.innerText || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 280);
        if (!text || text.length < 15 || seenCardText.has(text)) continue;
        seenCardText.add(text);
        const link = node.matches('a[href]')
          ? node
          : node.querySelector('a[href]');
        const href = link?.href || '';
        topCards.push({ text, href });
      }
      if (topCards.length >= 3) break;
    }

    // Gather up to 40 links for product discovery
    const links = [];
    const seenHref = new Set();
    for (const a of Array.from(document.querySelectorAll('a[href]'))) {
      const href = a.href || '';
      if (!href || seenHref.has(href)) continue;
      seenHref.add(href);
      const text = (a.innerText || a.getAttribute('aria-label') || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 180);
      links.push({ href, text });
      if (links.length >= 40) break;
    }

    return {
      title,
      h1,
      canonicalHref,
      bodySample,
      topCards,
      links,
    };
  });
}

// Per-domain limiter with polite delays between same-domain requests
class DomainRateLimiter {
  constructor(maxPerDomain) {
    this.maxPerDomain = maxPerDomain;
    this.active = new Map();
    this.queues = new Map();
    this.lastDone = new Map();
  }

  async run(domain, fn) {
    await new Promise((resolve) => {
      const current = this.active.get(domain) || 0;
      if (current < this.maxPerDomain) {
        this.active.set(domain, current + 1);
        resolve();
      } else {
        if (!this.queues.has(domain)) this.queues.set(domain, []);
        this.queues.get(domain).push(resolve);
      }
    });

    try {
      const last = this.lastDone.get(domain) || 0;
      const waitMs = Math.max(0, last + randomDelayMs() - Date.now());
      if (waitMs > 0) await sleep(waitMs);
      return await fn();
    } finally {
      this.lastDone.set(domain, Date.now());
      const q = this.queues.get(domain);
      if (q && q.length > 0) {
        const next = q.shift();
        next();
      } else {
        const current = this.active.get(domain) || 1;
        this.active.set(domain, Math.max(0, current - 1));
      }
    }
  }
}

async function navigateWithRetries(page, url, domainLimiter) {
  const domain = getDomainKey(url);
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const outcome = await domainLimiter.run(domain, async () => {
        const response = await page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: REQUEST_TIMEOUT_MS,
        });
        await page.waitForTimeout(1200);
        const finalUrl = page.url();
        const statusCode = response ? response.status() : null;
        const snapshot = await extractPageSnapshot(page);
        return { finalUrl, statusCode, snapshot };
      });
      return { ok: true, ...outcome };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (attempt < MAX_RETRIES) {
        await sleep(1500 * (attempt + 1));
      }
    }
  }

  return {
    ok: false,
    error: lastError || 'navigation failed after retries',
  };
}

/**
 * Classifies any URL (product page or search URL) as OK, BROKEN, or UNKNOWN.
 * Compares final URL, <title>, <h1>, and top 3 result cards against BOTH
 * attraction name AND city.
 */
async function classifySingleNavigation(
  page,
  rawUrl,
  {
    partnerId,
    attractionTitle,
    cityLabel,
    expectedCurrency,
    isWidgetCheck = false,
  },
  domainLimiter
) {
  const probeUrl = buildProbeUrl(rawUrl);
  const nav = await navigateWithRetries(page, probeUrl, domainLimiter);

  if (!nav.ok) {
    return {
      classification: 'UNKNOWN',
      reason: `timeout/navigation error (${nav.error})`,
      finalUrl: probeUrl,
      canonicalHref: '',
      livePrice: null,
      snapshot: null,
    };
  }

  const { finalUrl, statusCode, snapshot } = nav;
  const antiBotReason = isAntiBotResponse(
    statusCode,
    finalUrl,
    snapshot.title,
    snapshot.bodySample
  );
  if (antiBotReason) {
    return {
      classification: 'UNKNOWN',
      reason: antiBotReason,
      finalUrl,
      canonicalHref: '',
      livePrice: null,
      snapshot,
    };
  }

  if (typeof statusCode === 'number' && BROKEN_STATUS_CODES.has(statusCode)) {
    return {
      classification: 'BROKEN',
      reason: `HTTP ${statusCode} (${finalUrl})`,
      finalUrl,
      canonicalHref: '',
      livePrice: null,
      snapshot,
    };
  }

  const soft404Reason = detectSoft404(snapshot.title, snapshot.bodySample);
  if (soft404Reason) {
    return {
      classification: 'BROKEN',
      reason: `${soft404Reason} (${finalUrl})`,
      finalUrl,
      canonicalHref: '',
      livePrice: null,
      snapshot,
    };
  }

  const genericCheck = isGenericCityCategoryOrHomepage(
    probeUrl,
    finalUrl,
    partnerId
  );
  if (genericCheck.generic) {
    return {
      classification: 'BROKEN',
      reason: genericCheck.reason,
      finalUrl,
      canonicalHref: '',
      livePrice: null,
      snapshot,
    };
  }

  // Doubt check: empty title & empty body usually means blocked/unrendered page -> UNKNOWN
  if (!snapshot.title && snapshot.bodySample.trim().length < 50) {
    return {
      classification: 'UNKNOWN',
      reason: 'empty or unrendered response (doubtful)',
      finalUrl,
      canonicalHref: '',
      livePrice: null,
      snapshot,
    };
  }

  const isSearchPage = isSearchListingUrl(finalUrl) || isWidgetCheck;
  let livePrice = null;

  if (isSearchPage) {
    const cards = snapshot.topCards.slice(0, 3);
    if (cards.length === 0) {
      // Fallback: check top links matching product URL structure
      const topProductLinks = snapshot.links
        .filter((l) => isLikelyProductUrl(l.href, partnerId))
        .slice(0, 3);
      if (topProductLinks.length === 0) {
        return {
          classification: 'UNKNOWN',
          reason: 'no readable result cards on search page (doubtful)',
          finalUrl,
          canonicalHref: '',
          livePrice: null,
          snapshot,
        };
      }
      const anyMatch = topProductLinks.some((l) =>
        evaluateAttractionAndCityMatch(
          `${l.href} ${l.text}`,
          attractionTitle,
          cityLabel
        ).matched
      );
      if (!anyMatch) {
        return {
          classification: 'BROKEN',
          reason: `top 3 search links do not match "${attractionTitle}" (${cityLabel})`,
          finalUrl,
          canonicalHref: '',
          livePrice: null,
          snapshot,
        };
      }
    } else {
      const cardMatches = cards.some((card) =>
        evaluateAttractionAndCityMatch(
          `${card.href} ${card.text}`,
          attractionTitle,
          cityLabel
        ).matched
      );
      const headerMatch = evaluateAttractionAndCityMatch(
        `${finalUrl} ${snapshot.title} ${snapshot.h1}`,
        attractionTitle,
        cityLabel
      );
      if (!cardMatches && !(headerMatch.matched && cards.some((c) => evaluateAttractionAndCityMatch(`${c.href} ${c.text}`, attractionTitle, cityLabel).titleMatched))) {
        return {
          classification: 'BROKEN',
          reason: `top 3 result cards do not match "${attractionTitle}" (${cityLabel})`,
          finalUrl,
          canonicalHref: '',
          livePrice: null,
          snapshot,
        };
      }
    }
  } else {
    // Product page: compare final URL, <title>, and <h1> against attraction AND city
    let decodedPath = '';
    try {
      decodedPath = decodeURIComponent(new URL(finalUrl).pathname);
    } catch {
      decodedPath = finalUrl;
    }
    const check = evaluateAttractionAndCityMatch(
      `${decodedPath} ${snapshot.title} ${snapshot.h1}`,
      attractionTitle,
      cityLabel
    );
    if (!check.matched) {
      // If attraction title matched >= 2 words strongly but city wasn't found, treat as UNKNOWN if ambiguous
      if (check.titleMatched && check.titleHits >= 2 && !check.cityMatched) {
        return {
          classification: 'UNKNOWN',
          reason: `title matches but city "${cityLabel}" not confirmed on page ("${snapshot.title.slice(0, 70)}")`,
          finalUrl,
          canonicalHref: snapshot.canonicalHref || '',
          livePrice: null,
          snapshot,
        };
      }
      return {
        classification: 'BROKEN',
        reason: `page does not match "${attractionTitle}" (${cityLabel}) — title: "${snapshot.title.slice(0, 70)}"`,
        finalUrl,
        canonicalHref: '',
        livePrice: null,
        snapshot,
      };
    }

    try {
      livePrice = await extractLivePrice(page, expectedCurrency);
    } catch {
      // non-fatal
    }
  }

  return {
    classification: 'OK',
    reason: '',
    finalUrl,
    canonicalHref: snapshot.canonicalHref || '',
    livePrice,
    snapshot,
  };
}

/**
 * Confirms BROKEN with an independent second check before acting.
 */
async function verifyUrlWithConfirmation(page, rawUrl, opts, domainLimiter) {
  const first = await classifySingleNavigation(page, rawUrl, opts, domainLimiter);
  if (first.classification !== 'BROKEN') {
    return first;
  }

  // Second check confirmation before declaring BROKEN
  await sleep(2000 + Math.floor(Math.random() * 1500));
  const second = await classifySingleNavigation(page, rawUrl, opts, domainLimiter);
  if (second.classification === 'OK') {
    return second;
  }
  if (second.classification === 'UNKNOWN') {
    return {
      ...second,
      reason: `second check inconclusive (${second.reason}) after initial: ${first.reason}`,
    };
  }
  return {
    ...second,
    reason: `confirmed broken (2/2): ${second.reason}`,
  };
}

/**
 * Searches ONLY the other ACTIVE partners to replace a confirmed BROKEN item.
 * Prefers a verified product page; accepts a search URL only if its top 3
 * result cards clearly match both attraction AND city.
 * Returns { status: 'FOUND' | 'NONE' | 'UNKNOWN', ... }.
 */
async function findReplacementOnActivePartners(
  page,
  activePartners,
  excludedPartnerIds,
  { attractionTitle, cityLabel, expectedCurrency },
  domainLimiter
) {
  const candidates = activePartners.filter(
    (p) => !excludedPartnerIds.has(p.id)
  );
  let anyPartnerUnknown = false;
  const unknownPartners = [];

  for (const partner of candidates) {
    const searchUrl = buildPartnerSearchUrl(partner, attractionTitle, cityLabel);
    if (!searchUrl) continue;

    const searchResult = await classifySingleNavigation(
      page,
      searchUrl,
      {
        partnerId: partner.id,
        attractionTitle,
        cityLabel,
        expectedCurrency,
        isWidgetCheck: false,
      },
      domainLimiter
    );

    if (searchResult.classification === 'UNKNOWN') {
      anyPartnerUnknown = true;
      unknownPartners.push(`${partner.id}: ${searchResult.reason}`);
      continue;
    }

    if (searchResult.classification === 'BROKEN') {
      // Partner had no matching results; continue trying other active partners
      continue;
    }

    // Search page's top 3 results matched attraction + city!
    // Step A: Prefer a verified direct product page from the results
    const productLinks = (searchResult.snapshot?.links || [])
      .filter((l) => isLikelyProductUrl(l.href, partner.id))
      .map((l) => ({
        ...l,
        match: evaluateAttractionAndCityMatch(
          `${l.href} ${l.text}`,
          attractionTitle,
          cityLabel
        ),
      }))
      .filter((l) => l.match.matched)
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 3);

    for (const prod of productLinks) {
      const verified = await classifySingleNavigation(
        page,
        prod.href,
        {
          partnerId: partner.id,
          attractionTitle,
          cityLabel,
          expectedCurrency,
          isWidgetCheck: false,
        },
        domainLimiter
      );
      if (verified.classification === 'OK') {
        const preferredRaw =
          verified.canonicalHref &&
          isLikelyProductUrl(verified.canonicalHref, partner.id)
            ? verified.canonicalHref
            : verified.finalUrl;
        const cleanCanonical = cleanCanonicalDirectProductUrl(
          preferredRaw,
          false,
          true
        );
        if (cleanCanonical && isLikelyProductUrl(cleanCanonical, partner.id)) {
          const trackedUrl = appendPartnerTrackingUrl(cleanCanonical, partner);
          return {
            status: 'FOUND',
            partner,
            matchType: 'product',
            canonicalUrl: cleanCanonical,
            trackedUrl,
            livePrice: verified.livePrice,
            reason: `verified product page on ${partner.name} (matched attraction + city)`,
          };
        }
      }
    }

    // Step B: Accept the search URL since its top 3 result cards matched attraction AND city
    const cleanSearch = buildPartnerSearchUrl(partner, attractionTitle, cityLabel);
    const trackedSearch = appendPartnerTrackingUrl(cleanSearch, partner);
    return {
      status: 'FOUND',
      partner,
      matchType: 'search',
      canonicalUrl: '',
      trackedUrl: trackedSearch,
      livePrice: null,
      reason: `verified search URL on ${partner.name} (top 3 cards matched attraction + city)`,
    };
  }

  if (anyPartnerUnknown) {
    return {
      status: 'UNKNOWN',
      reason: `could not search all active partners (${unknownPartners.join('; ')})`,
    };
  }

  return {
    status: 'NONE',
    reason: 'no verified match on any active partner',
  };
}

function resolveUpdatedCanonicalUrl(
  rawDirectUrl,
  fullUrl,
  partnerId,
  finalUrl,
  canonicalHref
) {
  const isRelativeRaw =
    rawDirectUrl.startsWith('/') && !rawDirectUrl.startsWith('//');
  const originalProductId = extractProductId(fullUrl, partnerId);

  const normalizeComparablePath = (u) => {
    try {
      const p = new URL(u);
      return `${p.hostname.replace(/^www\./i, '').toLowerCase()}${p.pathname.replace(/\/+$/, '')}/`;
    } catch {
      return '';
    }
  };
  const originalComparable = normalizeComparablePath(fullUrl);
  if (!originalComparable) return '';

  const candidates = [];
  if (canonicalHref && isLikelyProductUrl(canonicalHref, partnerId)) {
    candidates.push(canonicalHref);
  }
  if (finalUrl && isLikelyProductUrl(finalUrl, partnerId)) {
    candidates.push(finalUrl);
  }

  for (const candidate of candidates) {
    const candidateProductId = extractProductId(candidate, partnerId);
    if (
      originalProductId &&
      candidateProductId &&
      originalProductId !== candidateProductId
    ) {
      continue;
    }
    try {
      const origHost = new URL(fullUrl).hostname
        .replace(/^www\./i, '')
        .toLowerCase();
      const candHost = new URL(candidate).hostname
        .replace(/^www\./i, '')
        .toLowerCase();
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
        return new URL(cleanedFull).pathname;
      } catch {
        continue;
      }
    }
    return cleanedFull;
  }

  return '';
}

function loadProgressFile() {
  if (DRY_RUN || LIMIT > 0 || !fs.existsSync(PROGRESS_PATH)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(PROGRESS_PATH, 'utf8'));
    if (!data?.startedAt || Date.now() - Date.parse(data.startedAt) > PROGRESS_TTL_MS) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function saveProgressFile(progress) {
  if (DRY_RUN) return;
  try {
    fs.writeFileSync(PROGRESS_PATH, JSON.stringify(progress), 'utf8');
  } catch {
    // non-fatal
  }
}

function removeProgressFile() {
  if (DRY_RUN) return;
  try {
    if (fs.existsSync(PROGRESS_PATH)) fs.unlinkSync(PROGRESS_PATH);
  } catch {
    // non-fatal
  }
}

function writeGithubEnv(hasChanges) {
  const envFile = process.env.GITHUB_ENV;
  const line = `HAS_CHANGES=${hasChanges ? 'true' : 'false'}\n`;
  if (envFile) {
    fs.appendFileSync(envFile, line, 'utf8');
  } else {
    console.log(line.trim());
  }
}

function buildPrimaryLinkCandidates(ticket, activePartnerIds) {
  const list = [];
  const topDirect =
    typeof ticket.directProductUrl === 'string'
      ? ticket.directProductUrl.trim()
      : '';
  const preferredId =
    typeof ticket.preferredPartnerId === 'string'
      ? ticket.preferredPartnerId.trim().toLowerCase()
      : '';

  if (topDirect) {
    const fullUrl = resolveFullUrl(topDirect);
    if (fullUrl) {
      let partnerId = preferredId || 'getyourguide';
      try {
        const host = new URL(fullUrl).hostname.toLowerCase();
        if (host.includes('viator.com')) partnerId = 'viator';
        else if (host.includes('klook.com')) partnerId = 'klook';
        else if (host.includes('feverup.com') || host.includes('pxf.io'))
          partnerId = 'fever';
        else if (host.includes('raynatours.com')) partnerId = 'raynatours';
        else if (host.includes('getyourguide.com')) partnerId = 'getyourguide';
      } catch {
        // keep fallback
      }
      list.push({
        scope: 'ticket',
        offerIndex: -1,
        partnerId,
        rawDirectUrl: topDirect,
        fullUrl,
      });
    }
  }

  if (Array.isArray(ticket.offers)) {
    ticket.offers.forEach((offer, offerIndex) => {
      if (!offer || typeof offer !== 'object') return;
      const partnerId = String(offer.partnerId || '').trim().toLowerCase();
      if (!activePartnerIds.has(partnerId)) return;
      const rawDirect =
        typeof offer.directProductUrl === 'string'
          ? offer.directProductUrl.trim()
          : '';
      const rawUrl =
        typeof offer.url === 'string' ? offer.url.trim() : '';
      const chosenRaw = rawDirect || rawUrl;
      if (!chosenRaw) return;
      const fullUrl = resolveFullUrl(chosenRaw);
      if (!fullUrl) return;
      // Skip exact duplicate URL already added at ticket level with same partner
      if (list.some((item) => item.fullUrl === fullUrl && item.partnerId === partnerId)) {
        return;
      }
      list.push({
        scope: 'offer',
        offerIndex,
        partnerId,
        rawDirectUrl: rawDirect,
        fullUrl,
      });
    });
  }

  return list;
}

function writeReports({
  circuitBreaker,
  needsDecisionRows,
  counts,
  staleBlockedCount,
}) {
  const now = new Date();
  const timestamp = `${now.toISOString()} (${formatCyprusTimestamp(now)})`;

  const mdLines = [
    '# Daily Partner Monitor Report',
    '',
    `_Last run: ${timestamp}_`,
    '',
  ];

  if (circuitBreaker.triggered) {
    mdLines.push(
      '## ⚠️ SAFETY STOP — Probable Checker Problem',
      '',
      `More than 10% of checked items (${circuitBreaker.brokenCount}/${circuitBreaker.checkedCount}, **${circuitBreaker.ratioPct}%**) appeared \`BROKEN\`.`,
      'No links were changed in `src/data/tickets.json` during this run. Please inspect the run log to confirm whether partner markup or bot protection changed.',
      ''
    );
  }

  mdLines.push(
    '## Run Summary (Counts Only)',
    '',
    `- **Checked items:** ${counts.checked}`,
    `- **Automatic fixes (replaced / canonicalized / restored):** ${counts.autoFixed}`,
    `- **Indicative price updates (>= 0.50):** ${counts.priceUpdates}`,
    `- **UNKNOWN (bot block / timeout / inconclusive — kept unchanged):** ${counts.unknown}`,
    `- **Blocked >${STALE_BLOCKED_DAYS} days (tracked via \`blockedSince\`):** ${staleBlockedCount}`,
    `- **Needs your decision (no active alternative):** ${needsDecisionRows.length}`,
    '',
    '_Full details of automatic fixes (old URL, new URL, reason) and UNKNOWN items are in the GitHub Actions run log._',
    '',
    `## Needs your decision (${needsDecisionRows.length})`,
    ''
  );

  if (needsDecisionRows.length === 0) {
    mdLines.push(
      '_No items currently require manual decision._',
      ''
    );
  } else {
    mdLines.push(
      'Only items where every active partner was searched and **no verified match** was found are listed here. Their buy buttons are hidden on the site until restored or updated manually.',
      '',
      '| City | Ticket ID | Ticket Title | Reason |',
      '| --- | --- | --- | --- |',
      ...needsDecisionRows
        .slice(0, MAX_DECISION_ROWS_IN_REPORT)
        .map(
          (row) =>
            `| ${escapeMdCell(row.city)} | \`${escapeMdCell(row.id)}\` | ${escapeMdCell(row.title)} | ${escapeMdCell(row.reason)} |`
        ),
      ''
    );
    if (needsDecisionRows.length > MAX_DECISION_ROWS_IN_REPORT) {
      mdLines.push(
        `_…and ${needsDecisionRows.length - MAX_DECISION_ROWS_IN_REPORT} more items omitted._`,
        ''
      );
    }
  }

  if (!DRY_RUN) {
    fs.writeFileSync(UNCHECKED_PATH, mdLines.join('\n'), 'utf8');
    fs.writeFileSync(
      NEEDS_DECISION_PATH,
      JSON.stringify(
        {
          generatedAt: now.toISOString(),
          circuitBreakerTriggered: circuitBreaker.triggered,
          circuitBreaker,
          items: needsDecisionRows,
        },
        null,
        2
      ),
      'utf8'
    );
  }

  const txtLines = [
    `BuySmartTickets — Daily Partner Monitor (${formatCyprusTimestamp(now)})`,
    ...(circuitBreaker.triggered
      ? [
          '',
          `WARNING: SAFETY STOP (>10% BROKEN: ${circuitBreaker.brokenCount}/${circuitBreaker.checkedCount} = ${circuitBreaker.ratioPct}%). NO LINKS WERE CHANGED.`,
        ]
      : []),
    '',
    `Checked: ${counts.checked} | Auto-fixes: ${counts.autoFixed} | Price updates: ${counts.priceUpdates} | UNKNOWN: ${counts.unknown} | Blocked >${STALE_BLOCKED_DAYS}d: ${staleBlockedCount} | Needs your decision: ${needsDecisionRows.length}`,
    'Full replacement and UNKNOWN details are available in the GitHub Actions run log.',
    '',
    `=== Needs your decision (${needsDecisionRows.length}) ===`,
    ...(needsDecisionRows.length === 0
      ? ['None.']
      : needsDecisionRows.map(
          (row) => `- [${row.city}] ${row.title} (${row.id}): ${row.reason}`
        )),
    '',
  ];

  const hasChanges =
    !DRY_RUN &&
    (circuitBreaker.triggered ||
      needsDecisionRows.length > 0 ||
      counts.autoFixed > 0 ||
      counts.priceUpdates > 0 ||
      counts.ticketsJsonModified);

  if (!DRY_RUN) {
    if (hasChanges) {
      fs.writeFileSync(REPORT_PATH, txtLines.join('\n'), 'utf8');
    } else if (fs.existsSync(REPORT_PATH)) {
      fs.unlinkSync(REPORT_PATH);
    }
  }

  return hasChanges;
}

async function main() {
  if (!fs.existsSync(TICKETS_PATH)) {
    console.error(`Tickets file not found: ${TICKETS_PATH}`);
    writeGithubEnv(false);
    return;
  }

  const ticketsData = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
  const { activePartners } = loadActivePartnersFromConfig(ticketsData);
  const activePartnerIds = new Set(activePartners.map((p) => p.id));
  const { cityNames, attractionTitles } = loadDisplayMetadata(ticketsData);

  const allEntries = Object.entries(ticketsData?.tickets || {});
  const ticketEntries = LIMIT > 0 ? allEntries.slice(0, LIMIT) : allEntries;

  console.log(
    `Monitor starting | DRY_RUN=${DRY_RUN} | LIMIT=${LIMIT || 'ALL'} | tickets=${ticketEntries.length}/${allEntries.length} | concurrency=${MAX_CONCURRENCY} (perDomain=${PER_DOMAIN_CONCURRENCY})`
  );
  console.log(
    `Active partners for discovery: ${activePartners.map((p) => p.id).join(', ')}`
  );

  const savedProgress = loadProgressFile();
  const completedResults = new Map(
    Object.entries(savedProgress?.results || {})
  );
  const progressMeta = {
    startedAt: savedProgress?.startedAt || new Date().toISOString(),
    results: Object.fromEntries(completedResults.entries()),
  };
  if (completedResults.size > 0) {
    console.log(
      `Resumed ${completedResults.size} previously checked item(s) from progress checkpoint.`
    );
  }

  const domainLimiter = new DomainRateLimiter(PER_DOMAIN_CONCURRENCY);
  let browser;
  const pendingEntries = ticketEntries.filter(
    ([ticketId]) => !completedResults.has(ticketId)
  );

  try {
    if (pendingEntries.length > 0) {
      browser = await chromium.launch({ headless: true });
      const context = await browser.newContext({
        userAgent: DESKTOP_USER_AGENT,
        locale: 'en-US',
        viewport: { width: 1440, height: 900 },
        extraHTTPHeaders: { 'Accept-Language': 'en-US,en;q=0.9' },
      });

      // Block images, fonts, and media for faster & lighter checks
      await context.route('**/*', (route) => {
        const type = route.request().resourceType();
        if (type === 'image' || type === 'font' || type === 'media') {
          return route.abort();
        }
        return route.continue();
      });

      let cursor = 0;
      let processedSinceSave = 0;

      const worker = async (workerId) => {
        const page = await context.newPage();
        try {
          while (true) {
            const idx = cursor++;
            if (idx >= pendingEntries.length) break;
            const [ticketId, ticket] = pendingEntries[idx];
            if (!ticket || typeof ticket !== 'object') continue;

            const cityId = ticket.cityId || ticketId.split('-')[0] || '';
            const cityLabel =
              cityNames.get(cityId) || titleCaseFromSlug(cityId);
            const ticketLabel =
              attractionTitles.get(ticketId) ||
              titleCaseFromSlug(ticket.slug || ticketId);
            const expectedCurrency = String(
              ticket.currency || 'EUR'
            ).toUpperCase();

            const record = {
              ticketId,
              cityLabel,
              ticketLabel,
              expectedCurrency,
              overallStatus: 'OK', // 'OK' | 'BROKEN' | 'UNKNOWN'
              candidateChecks: [],
              livePrices: [],
              replacement: null, // { status, partnerId, partnerName, matchType, canonicalUrl, trackedUrl, reason }
              widgetStatus: null, // 'ok' | 'broken' | 'unknown' | null
              brokenReason: '',
              unknownReason: '',
            };

            const candidates = buildPrimaryLinkCandidates(
              ticket,
              activePartnerIds
            );

            // Check existing active links
            let okFound = false;
            let anyUnknown = false;
            const brokenCandidates = [];
            const testedPartnerIds = new Set();

            for (const cand of candidates) {
              testedPartnerIds.add(cand.partnerId);
              const res = await verifyUrlWithConfirmation(
                page,
                cand.fullUrl,
                {
                  partnerId: cand.partnerId,
                  attractionTitle: ticketLabel,
                  cityLabel,
                  expectedCurrency,
                  isWidgetCheck: false,
                },
                domainLimiter
              );

              let canonicalized = '';
              if (res.classification === 'OK' && cand.rawDirectUrl) {
                canonicalized = resolveUpdatedCanonicalUrl(
                  cand.rawDirectUrl,
                  cand.fullUrl,
                  cand.partnerId,
                  res.finalUrl,
                  res.canonicalHref
                );
              }

              record.candidateChecks.push({
                ...cand,
                classification: res.classification,
                reason: res.reason,
                finalUrl: res.finalUrl,
                canonicalized,
                livePrice: res.livePrice,
              });

              if (res.classification === 'OK') {
                okFound = true;
                if (
                  typeof res.livePrice === 'number' &&
                  res.livePrice > MIN_VALID_EUR_PRICE
                ) {
                  record.livePrices.push(res.livePrice);
                }
              } else if (res.classification === 'UNKNOWN') {
                anyUnknown = true;
                record.unknownReason = res.reason;
              } else {
                brokenCandidates.push({ ...cand, reason: res.reason });
              }
            }

            // Check the GetYourGuide widget target query when applicable
            const isExclusiveRaynaDubai =
              cityId === 'dubai' &&
              Array.isArray(ticket.offers) &&
              ticket.offers.length > 0 &&
              ticket.offers.every((o) => o.partnerId === 'raynatours');
            if (!isExclusiveRaynaDubai) {
              const widgetQuery = buildCleanLandmarkQuery(
                ticketLabel,
                cityLabel
              );
              if (widgetQuery) {
                const widgetUrl = `https://www.getyourguide.com/s/?q=${encodeURIComponent(widgetQuery)}`;
                const widgetRes = await classifySingleNavigation(
                  page,
                  widgetUrl,
                  {
                    partnerId: 'getyourguide',
                    attractionTitle: ticketLabel,
                    cityLabel,
                    expectedCurrency,
                    isWidgetCheck: true,
                  },
                  domainLimiter
                );
                record.widgetStatus = widgetRes.classification.toLowerCase();
              }
            }

            // Determine ticket health & search other active partners ONLY if broken
            if (candidates.length === 0) {
              // No active link yet -> search active partners
              const repl = await findReplacementOnActivePartners(
                page,
                activePartners,
                new Set(),
                { attractionTitle: ticketLabel, cityLabel, expectedCurrency },
                domainLimiter
              );
              record.overallStatus = 'BROKEN';
              record.brokenReason = 'no active partner link configured';
              record.replacement = repl.status === 'FOUND'
                ? {
                    status: 'FOUND',
                    partnerId: repl.partner.id,
                    partnerName: repl.partner.name,
                    matchType: repl.matchType,
                    canonicalUrl: repl.canonicalUrl,
                    trackedUrl: repl.trackedUrl,
                    reason: repl.reason,
                  }
                : { status: repl.status, reason: repl.reason };
              if (
                repl.status === 'FOUND' &&
                typeof repl.livePrice === 'number' &&
                repl.livePrice > MIN_VALID_EUR_PRICE
              ) {
                record.livePrices.push(repl.livePrice);
              }
            } else if (okFound && brokenCandidates.length === 0) {
              record.overallStatus = 'OK';
            } else if (!okFound && anyUnknown && brokenCandidates.length === 0) {
              record.overallStatus = 'UNKNOWN';
            } else if (brokenCandidates.length > 0 && !okFound) {
              if (anyUnknown) {
                // Never replace when another link was UNKNOWN (bot-block/timeout/doubt)
                record.overallStatus = 'UNKNOWN';
              } else {
                record.overallStatus = 'BROKEN';
                record.brokenReason = brokenCandidates[0].reason;
                const repl = await findReplacementOnActivePartners(
                  page,
                  activePartners,
                  testedPartnerIds,
                  { attractionTitle: ticketLabel, cityLabel, expectedCurrency },
                  domainLimiter
                );
                record.replacement = repl.status === 'FOUND'
                  ? {
                      status: 'FOUND',
                      partnerId: repl.partner.id,
                      partnerName: repl.partner.name,
                      matchType: repl.matchType,
                      canonicalUrl: repl.canonicalUrl,
                      trackedUrl: repl.trackedUrl,
                      reason: repl.reason,
                    }
                  : { status: repl.status, reason: repl.reason };
                if (
                  repl.status === 'FOUND' &&
                  typeof repl.livePrice === 'number' &&
                  repl.livePrice > MIN_VALID_EUR_PRICE
                ) {
                  record.livePrices.push(repl.livePrice);
                }
              }
            } else if (okFound && brokenCandidates.length > 0) {
              // At least one active link is OK while another is BROKEN -> mark broken ones, keep working OK link
              record.overallStatus = 'OK';
            } else {
              record.overallStatus = anyUnknown ? 'UNKNOWN' : 'OK';
            }

            completedResults.set(ticketId, record);
            progressMeta.results[ticketId] = record;
            processedSinceSave += 1;

            console.log(
              `[W${workerId} ${completedResults.size}/${ticketEntries.length}] ${ticketId} -> ${record.overallStatus}${
                record.replacement?.status === 'FOUND'
                  ? ` (replaced -> ${record.replacement.partnerId} [${record.replacement.matchType}])`
                  : record.replacement?.status === 'NONE'
                    ? ' (NO ALTERNATIVE)'
                    : record.replacement?.status === 'UNKNOWN'
                      ? ' (discovery UNKNOWN)'
                      : ''
              }`
            );

            if (processedSinceSave >= 10) {
              processedSinceSave = 0;
              saveProgressFile(progressMeta);
            }
          }
        } finally {
          await page.close().catch(() => {});
        }
      };

      const workers = Array.from(
        { length: Math.min(MAX_CONCURRENCY, pendingEntries.length) },
        (_, i) => worker(i + 1)
      );
      await Promise.all(workers);
      saveProgressFile(progressMeta);
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
  }

  // Evaluate 10% safety circuit breaker before touching ANY links in tickets.json
  const checkedRecords = Array.from(completedResults.values());
  const confirmedBrokenCount = checkedRecords.filter(
    (r) =>
      r.overallStatus === 'BROKEN' ||
      r.candidateChecks.some((c) => c.classification === 'BROKEN')
  ).length;
  const brokenRatio =
    checkedRecords.length > 0
      ? confirmedBrokenCount / checkedRecords.length
      : 0;
  const circuitBreaker = {
    triggered:
      checkedRecords.length > 0 && brokenRatio > CIRCUIT_BREAKER_RATIO,
    checkedCount: checkedRecords.length,
    brokenCount: confirmedBrokenCount,
    ratioPct: (brokenRatio * 100).toFixed(1),
  };

  if (circuitBreaker.triggered) {
    console.warn(
      `⚠️ SAFETY CIRCUIT BREAKER TRIGGERED: ${circuitBreaker.brokenCount}/${circuitBreaker.checkedCount} (${circuitBreaker.ratioPct}%) appeared BROKEN (>10%). NO LINKS WILL BE CHANGED in tickets.json.`
    );
  }

  let ticketsJsonModified = false;
  let autoFixedCount = 0;
  let priceUpdatesCount = 0;
  let unknownCount = 0;
  let staleBlockedCount = 0;
  const needsDecisionRows = [];
  const nowIso = new Date().toISOString();

  for (const record of checkedRecords) {
    const ticket = ticketsData?.tickets?.[record.ticketId];
    if (!ticket || typeof ticket !== 'object') continue;

    // Track UNKNOWN & 7-day blockedSince logic
    const isUnknownOutcome =
      record.overallStatus === 'UNKNOWN' ||
      record.replacement?.status === 'UNKNOWN';
    if (isUnknownOutcome) {
      unknownCount += 1;
      console.log(
        `  [UNKNOWN] ${record.ticketId} (${record.cityLabel}): ${record.unknownReason || record.replacement?.reason || 'blocked/timeout/doubt'}`
      );
      if (!circuitBreaker.triggered) {
        if (
          !ticket.blockedSince ||
          Number.isNaN(Date.parse(ticket.blockedSince))
        ) {
          ticket.blockedSince = nowIso;
          ticketsJsonModified = true;
        }
        const staleDays = Math.floor(
          (Date.parse(nowIso) - Date.parse(ticket.blockedSince)) /
            (24 * 60 * 60 * 1000)
        );
        if (staleDays >= STALE_BLOCKED_DAYS) {
          staleBlockedCount += 1;
        }
      }
      continue;
    }

    // Clear blockedSince when verified OK or resolved
    if (!circuitBreaker.triggered && ticket.blockedSince) {
      delete ticket.blockedSince;
      ticketsJsonModified = true;
    }

    if (circuitBreaker.triggered) {
      // Circuit breaker active: DO NOT modify links or unavailable flags
      continue;
    }

    // Update widget health status
    if (
      record.widgetStatus &&
      ticket.widgetStatus !== record.widgetStatus
    ) {
      ticket.widgetStatus = record.widgetStatus;
      ticketsJsonModified = true;
    }

    // Clean tracking params on stored directProductUrl (never from offer.url!)
    for (const cand of record.candidateChecks) {
      if (cand.rawDirectUrl) {
        const isRel =
          cand.rawDirectUrl.startsWith('/') &&
          !cand.rawDirectUrl.startsWith('//');
        const cleaned = cleanCanonicalDirectProductUrl(
          cand.rawDirectUrl,
          isRel,
          false
        );
        if (cleaned && cleaned !== cand.rawDirectUrl) {
          if (cand.scope === 'ticket') {
            ticket.directProductUrl = cleaned;
            ticketsJsonModified = true;
          } else if (
            cand.scope === 'offer' &&
            Array.isArray(ticket.offers) &&
            ticket.offers[cand.offerIndex]
          ) {
            ticket.offers[cand.offerIndex].directProductUrl = cleaned;
            ticketsJsonModified = true;
          }
        }
      }

      // Canonical slug updates (CANONICALIZED)
      if (cand.classification === 'OK' && cand.canonicalized) {
        if (cand.scope === 'ticket') {
          if (ticket.directProductUrl !== cand.canonicalized) {
            console.log(
              `  [CANONICALIZED] ${record.ticketId} (ticket): ${ticket.directProductUrl} -> ${cand.canonicalized}`
            );
            ticket.directProductUrl = cand.canonicalized;
            ticket.urlStatus = 'active';
            ticketsJsonModified = true;
            autoFixedCount += 1;
          }
        } else if (
          cand.scope === 'offer' &&
          Array.isArray(ticket.offers) &&
          ticket.offers[cand.offerIndex]
        ) {
          const offer = ticket.offers[cand.offerIndex];
          if (offer.directProductUrl !== cand.canonicalized) {
            console.log(
              `  [CANONICALIZED] ${record.ticketId} (${cand.partnerId}): ${offer.directProductUrl} -> ${cand.canonicalized}`
            );
            offer.directProductUrl = cand.canonicalized;
            offer.urlStatus = 'active';
            ticketsJsonModified = true;
            autoFixedCount += 1;
          }
        }
      }

      // Flag individual broken offers when another offer is OK
      if (
        record.overallStatus === 'OK' &&
        cand.classification === 'BROKEN'
      ) {
        if (
          cand.scope === 'offer' &&
          Array.isArray(ticket.offers) &&
          ticket.offers[cand.offerIndex]
        ) {
          const offer = ticket.offers[cand.offerIndex];
          if (offer.urlStatus !== 'expired') {
            offer.urlStatus = 'expired';
            ticketsJsonModified = true;
            console.log(
              `  [BROKEN_OFFER_EXPIRED] ${record.ticketId} (${cand.partnerId}): ${cand.fullUrl} | reason: ${cand.reason}`
            );
          }
        }
      }
    }

    // Auto-restore previously unavailable tickets that now pass
    if (record.overallStatus === 'OK' && ticket.urlStatus === 'unavailable') {
      ticket.urlStatus = 'active';
      delete ticket.unavailableReason;
      ticketsJsonModified = true;
      autoFixedCount += 1;
      console.log(
        `  [RESTORED] ${record.ticketId}: previously unavailable item passed verification again.`
      );
    }

    // Handle BROKEN tickets
    if (record.overallStatus === 'BROKEN') {
      const oldUrlSample =
        record.candidateChecks[0]?.fullUrl ||
        ticket.directProductUrl ||
        '(none)';

      if (record.replacement?.status === 'FOUND') {
        const repl = record.replacement;
        // Mark old broken offers as expired (keep old URLs intact for history)
        for (const cand of record.candidateChecks) {
          if (
            cand.scope === 'offer' &&
            cand.classification === 'BROKEN' &&
            Array.isArray(ticket.offers) &&
            ticket.offers[cand.offerIndex]
          ) {
            ticket.offers[cand.offerIndex].urlStatus = 'expired';
          }
        }

        // Update or append replacement active offer
        if (!Array.isArray(ticket.offers)) ticket.offers = [];
        let replOffer = ticket.offers.find(
          (o) => String(o.partnerId || '').toLowerCase() === repl.partnerId
        );
        if (!replOffer) {
          replOffer = {
            partnerId: repl.partnerId,
            priceEur:
              typeof ticket.lowestPrice === 'number' ? ticket.lowestPrice : 0,
            originalPriceEur:
              typeof ticket.originalPrice === 'number'
                ? ticket.originalPrice
                : ticket.lowestPrice || 0,
            url: repl.trackedUrl,
            directProductUrl: repl.canonicalUrl || '',
            urlStatus: 'active',
            skipTheLine: true,
            instantMobile: true,
            freeCancellation: true,
            availability: 'Available',
          };
          ticket.offers.push(replOffer);
        } else {
          replOffer.url = repl.trackedUrl;
          if (repl.canonicalUrl) {
            replOffer.directProductUrl = repl.canonicalUrl;
          }
          replOffer.urlStatus = 'active';
        }

        ticket.preferredPartnerId = repl.partnerId;
        ticket.directProductUrl = repl.canonicalUrl || '';
        ticket.urlStatus = 'active';
        delete ticket.unavailableReason;
        ticketsJsonModified = true;
        autoFixedCount += 1;

        console.log(
          `  [REPLACED] ${record.ticketId} (${record.cityLabel}) | OLD: ${oldUrlSample} | NEW: ${repl.trackedUrl} | REASON: ${record.brokenReason} -> ${repl.reason}`
        );
      } else if (record.replacement?.status === 'NONE') {
        // Keep ALL old data intact, mark unavailable, hide buy button on site
        if (
          ticket.urlStatus !== 'unavailable' ||
          ticket.unavailableReason !== record.replacement.reason
        ) {
          ticket.urlStatus = 'unavailable';
          ticket.unavailableReason = record.replacement.reason;
          ticketsJsonModified = true;
        }
        needsDecisionRows.push({
          city: record.cityLabel,
          id: record.ticketId,
          title: record.ticketLabel,
          reason: `${record.brokenReason}; ${record.replacement.reason}`,
        });
        console.log(
          `  [UNAVAILABLE] ${record.ticketId} (${record.cityLabel}): kept old data, marked unavailable (${record.brokenReason})`
        );
      }
    }

    // Indicative price updates (lowestPrice when diff >= 0.50)
    if (
      record.livePrices.length > 0 &&
      typeof ticket.lowestPrice === 'number'
    ) {
      const bestLivePrice = Number(Math.min(...record.livePrices).toFixed(2));
      if (bestLivePrice > MIN_VALID_EUR_PRICE) {
        const diff = Math.abs(bestLivePrice - ticket.lowestPrice);
        if (diff >= PRICE_DIFF_THRESHOLD_EUR - 1e-9) {
          const oldPrice = ticket.lowestPrice;
          ticket.lowestPrice = bestLivePrice;
          ticketsJsonModified = true;
          priceUpdatesCount += 1;
          console.log(
            `  [PRICE_UPDATE] ${record.ticketId} (${record.expectedCurrency}): ${oldPrice.toFixed(2)} -> ${bestLivePrice.toFixed(2)}`
          );
        }
      }
    }
  }

  // Write tickets.json atomically only when NOT dry-run and modified
  if (!DRY_RUN && ticketsJsonModified) {
    const tmpPath = `${TICKETS_PATH}.tmp`;
    fs.writeFileSync(
      tmpPath,
      `${JSON.stringify(ticketsData, null, 2)}\n`,
      'utf8'
    );
    fs.renameSync(tmpPath, TICKETS_PATH);
    console.log(`Updated ${TICKETS_PATH}`);
  } else if (DRY_RUN) {
    console.log(
      `DRY_RUN enabled: skipped writing tickets.json, UNCHECKED_TICKETS.md, and price-report.txt. Would modify tickets.json=${ticketsJsonModified}.`
    );
  } else {
    console.log('No changes needed in src/data/tickets.json.');
  }

  const hasChanges = writeReports({
    circuitBreaker,
    needsDecisionRows,
    counts: {
      checked: checkedRecords.length,
      autoFixed: autoFixedCount,
      priceUpdates: priceUpdatesCount,
      unknown: unknownCount,
      ticketsJsonModified,
    },
    staleBlockedCount,
  });

  if (!DRY_RUN && pendingEntries.length >= 0) {
    removeProgressFile();
  }

  writeGithubEnv(hasChanges);
  console.log(
    `Monitor complete | checked=${checkedRecords.length} | autoFixes=${autoFixedCount} | priceUpdates=${priceUpdatesCount} | unknown=${unknownCount} | needsDecision=${needsDecisionRows.length} | circuitBreaker=${circuitBreaker.triggered}`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error('Daily partner monitor failed:', err);
  writeGithubEnv(false);
  process.exit(0);
});
