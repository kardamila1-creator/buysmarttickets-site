import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { chromium } from 'playwright';

const PUBLIC_SITE_URL = (process.env.SITE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const BASE_URL = (process.env.BASE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const BASE_ORIGIN = new URL(BASE_URL).origin;
const BASE_HOST = new URL(BASE_URL).hostname.replace(/^www\./, '').toLowerCase();
const PUBLIC_ORIGIN = new URL(PUBLIC_SITE_URL).origin;
const PUBLIC_HOST = new URL(PUBLIC_SITE_URL).hostname.replace(/^www\./, '').toLowerCase();
const IS_LOCAL_AUDIT = BASE_ORIGIN !== PUBLIC_ORIGIN;
const REPORT_DIR = path.resolve(process.env.REPORT_DIR || './image-audit-report');
const VISION_CACHE_PATH = path.resolve(
  process.env.VISION_CACHE_PATH || path.join('scripts', '.image-vision-cache.json')
);
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const VISION_MODEL = process.env.GEMINI_VISION_MODEL || 'gemini-2.5-flash';
const VISION_CONCURRENCY = Math.min(4, Math.max(1, Number.parseInt(process.env.VISION_CONCURRENCY || '2', 10) || 2));

function isSameSiteHost(hostname) {
  const bare = String(hostname || '').replace(/^www\./, '').toLowerCase();
  return bare === BASE_HOST || bare === PUBLIC_HOST;
}

function toLocalUrl(rawUrl) {
  if (!rawUrl || !IS_LOCAL_AUDIT) return rawUrl;
  try {
    const u = new URL(rawUrl, BASE_ORIGIN);
    if (isSameSiteHost(u.hostname)) {
      return `${BASE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

function toDisplayUrl(rawUrl) {
  if (!rawUrl || !IS_LOCAL_AUDIT) return rawUrl;
  try {
    const u = new URL(rawUrl);
    const bare = u.hostname.replace(/^www\./, '').toLowerCase();
    if (bare === BASE_HOST) {
      return `${PUBLIC_ORIGIN}${u.pathname}${u.search}${u.hash}`;
    }
    return rawUrl;
  } catch {
    return String(rawUrl).replaceAll(BASE_ORIGIN, PUBLIC_ORIGIN);
  }
}
const CONCURRENCY = Math.min(12, Math.max(1, Number.parseInt(process.env.CONCURRENCY || '6', 10) || 6));
const MAX_PAGES_PER_LANG = Math.max(10, Number.parseInt(process.env.MAX_PAGES_PER_LANG || '120', 10) || 120);
const IMG_TIMEOUT_MS = Math.max(5000, Number.parseInt(process.env.IMG_TIMEOUT_MS || '15000', 10) || 15000);
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT || '';

// Minimal 1x1 transparent PNG returned instantaneously for already-verified cached image URLs
// so subsequent languages validate <img> presence, URL consistency, and translated alt text without re-downloading bytes.
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';

const STATIC_EXT_RE =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|cjs|json|xml|txt|pdf|zip|woff2?|ttf|eot|mp4|webm|mp3|wav)$/i;

const PLACEHOLDER_URL_RE =
  /(?:placeholder|no[-_]?image|no[-_]?photo|default[-_]?(?:img|image|photo|thumb|cover|hero)|dummy|fallback|blank|spacer|transparent|1x1|coming[-_]?soon|missing[-_]?image|image[-_]?not[-_]?found)/i;

const GENERIC_ALT_RE =
  /^(?:image|img|photo|picture|thumbnail|thumb|banner|hero|cover|background|bg|card|ticket|icon|logo|photo\s*\d+|img[-_\s]*\d+|ει(?:κ[όο]να|σόδου)|φωτογραφ[ίι]α|imagen|foto|bild|image\s+du|immagine|afbeelding|zdjęcie|изображение)$/i;

const STRIP_CRAWL_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'msclkid',
]);

const STRIP_AFFILIATE_LANG_PARAMS = new Set([
  'lang',
  'locale',
  'hl',
  'currency',
  'curr',
  'language',
  'selected_currency',
  'selectedcurrency',
  'set_currency',
  'setlang',
  'ui_language',
  'mkt',
  'region',
  'l',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'msclkid',
]);

const KNOWN_LANG_CODES = new Set([
  'en', 'el', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl', 'ru', 'tr', 'ar', 'ja', 'zh', 'ko',
  'sv', 'da', 'no', 'fi', 'cs', 'hu', 'ro', 'bg', 'hr', 'sk', 'sl', 'uk', 'he', 'th', 'vi',
  'id', 'ca', 'sr', 'et', 'lv', 'lt',
]);

const LANG_NAME_TO_CODE = {
  english: 'en',
  ελληνικά: 'el',
  greek: 'el',
  français: 'fr',
  francais: 'fr',
  french: 'fr',
  deutsch: 'de',
  german: 'de',
  español: 'es',
  espanol: 'es',
  spanish: 'es',
  italiano: 'it',
  italian: 'it',
  português: 'pt',
  portugues: 'pt',
  portuguese: 'pt',
  nederlands: 'nl',
  dutch: 'nl',
  polski: 'pl',
  polish: 'pl',
  русский: 'ru',
  russian: 'ru',
  türkçe: 'tr',
  turkish: 'tr',
  العربية: 'ar',
  arabic: 'ar',
  日本語: 'ja',
  chinese: 'zh',
  中文: 'zh',
  한국어: 'ko',
  svenska: 'sv',
  dansk: 'da',
  norsk: 'no',
  suomi: 'fi',
  čeština: 'cs',
  magyar: 'hu',
  română: 'ro',
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'your', 'that', 'this', 'tour', 'tours',
  'ticket', 'tickets', 'pass', 'entry', 'skip', 'line', 'fast', 'track', 'timed', 'priority',
  'access', 'guided', 'audio', 'guide', 'free', 'cancellation', 'mobile', 'voucher', 'online',
  'official', 'booking', 'book', 'buy', 'best', 'price', 'prices', 'cheap', 'discount', 'day',
  'days', 'hour', 'hours', 'half', 'full', 'private', 'small', 'group', 'combo', 'bundle',
  'includes', 'included', 'instant', 'confirmation', 'visit', 'explore', 'experience', 'view',
  'museum', 'museums', 'attraction', 'attractions', 'city', 'card', 'plus', 'all', 'one', 'top',
  'live', 'walking', 'bus', 'boat', 'cruise', 'evening', 'morning', 'night', 'sunset', 'area',
  'photo', 'image', 'picture', 'hero', 'banner', 'cover', 'webp', 'jpg', 'jpeg', 'png', 'avif',
  'και', 'του', 'της', 'των', 'τον', 'την', 'στο', 'στη', 'στην', 'στον', 'στα', 'στις', 'στους',
  'από', 'για', 'με', 'εισιτήριο', 'εισιτήρια', 'ξενάγηση', 'πρόσβαση', 'ουρά', 'χωρίς',
  'les', 'des', 'aux', 'pour', 'avec', 'dans', 'sur', 'par', 'billet', 'billets', 'visite',
  'der', 'die', 'das', 'und', 'mit', 'für', 'von', 'zum', 'zur', 'eintritt', 'führung',
  'los', 'las', 'del', 'con', 'para', 'por', 'entrada', 'entradas', 'visita',
  'gli', 'delle', 'degli', 'per', 'con', 'biglietto', 'biglietti', 'ingresso',
  'van', 'het', 'een', 'voor', 'met', 'naar', 'kaartjes', 'toegang',
]);

const ENGLISH_ALT_HINT_RE =
  /\b(?:tickets?|skip[- ]the[- ]line|timed[- ]entry|guided[- ]tour|audio[- ]guide|free[- ]cancellation|entrance|admission|view\s+of|visit|museum|palace|tower|cathedral|city\s+pass|official|booking|experience|walking\s+tour|boat\s+cruise|fast[- ]track)\b/i;

const PROPER_NOUN_ALT_WHITELIST = new Map([
  ['toronto — cn tower & royal ontario museum', new Set(['de', 'it'])],
  ['fc barcelona museum & immersive tour – barcelona', new Set(['de', 'it'])],
]);

function isWhitelistedUntranslatedAlt(lang, alt) {
  const normalized = String(alt || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const allowedLangs = PROPER_NOUN_ALT_WHITELIST.get(normalized);
  return Boolean(allowedLangs && allowedLangs.has(lang));
}

const GREEK_TRANSLIT = {
  α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l',
  μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f',
  χ: 'ch', ψ: 'ps', ω: 'o',
};

const CYRILLIC_TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ы: 'y', э: 'e', ю: 'yu', я: 'ya', ь: '', ъ: '',
};

const ATTRACTION_SYNONYMS = {
  acropolis: ['akropoli', 'akropolis', 'acropoli', 'acropole', 'akropol', 'parthenon', 'athens', 'athina'],
  colosseum: ['kolossaio', 'colosseo', 'colisee', 'coliseo', 'kolosseum', 'kolizey', 'rome', 'roma', 'romi'],
  louvre: ['louvro', 'luvr', 'louvru', 'paris', 'parisi'],
  eiffel: ['aifel', 'eifelturm', 'eyfelev', 'paris'],
  vatican: ['vatikano', 'vaticano', 'vatikan', 'vatikana', 'sistine', 'rome'],
  sagrada: ['familia', 'sagradas', 'barcelona', 'varkeloni'],
  uffizi: ['oufitsi', 'ufitsi', 'uffits', 'florence', 'firenze'],
  pantheon: ['pantheo', 'panteon', 'panteono', 'rome'],
  alhambra: ['alambra', 'alhambras', 'granada'],
  versailles: ['versallies', 'versal', 'versalles', 'versaglia'],
  rijksmuseum: ['rijks', 'raiksmuseum', 'amsterdam'],
  vangogh: ['van', 'gogh', 'gkogk', 'amsterdam'],
  pompeii: ['pompiia', 'pompei', 'pompeya', 'pompeji', 'naples'],
  doge: ['doges', 'ducale', 'dogen', 'venice', 'venezia', 'venetia'],
  notre: ['dame', 'paris'],
  sainte: ['chapelle', 'ste', 'paris'],
  prado: ['madrid', 'madriti'],
  duomo: ['ntouomo', 'dom', 'milan', 'milano', 'florence'],
  hagia: ['sophia', 'sofia', 'agia', 'ayasofya', 'istanbul'],
  topkapi: ['topkap', 'istanbul'],
  hermitage: ['ermitaz', 'ermitage'],
  barcelona: ['varkeloni', 'parkguell', 'guell', 'batllo', 'mila', 'pedrera'],
  london: ['londino', 'londres', 'eye', 'tower', 'buckingham', 'westminster'],
  amsterdam: ['anne', 'frank', 'heineken', 'canal'],
  rome: ['roma', 'romi', 'borghese', 'trevi', 'santangelo', 'forum'],
  florence: ['firenze', 'florentia', 'accademia', 'david', 'pitti'],
  venice: ['venezia', 'venetia', 'sanmarco', 'gondola', 'murano'],
  madrid: ['madriti', 'bernabeu', 'reina', 'retiro'],
  berlin: ['verolino', 'pergamon', 'reichstag', 'brandenburg'],
  vienna: ['vienni', 'wien', 'schonbrunn', 'belvedere', 'prater'],
  prague: ['praga', 'praha', 'castle', 'charles'],
  lisbon: ['lisavona', 'lisboa', 'belem', 'jeronimos', 'sintra'],
  budapest: ['voudapesti', 'szechenyi', 'parliament', 'danube'],
  dubai: ['burj', 'khalifa', 'miracle', 'desert'],
  newyork: ['nyc', 'empire', 'statue', 'liberty', 'met', 'moma', 'topoftherock', 'summit'],
  tokyo: ['shibuya', 'skytree', 'teamlab', 'sensoji'],
  athens: ['athina', 'athenes', 'athen', 'atenas', 'plaka', 'agora', 'olympeion'],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeLangCode(raw) {
  if (!raw) return '';
  const cleaned = String(raw).trim().toLowerCase().replace('_', '-');
  const primary = cleaned.split('-')[0];
  return KNOWN_LANG_CODES.has(primary) ? primary : '';
}

function normalizeCrawlUrl(rawUrl) {
  try {
    const u = new URL(rawUrl, BASE_ORIGIN);
    if (u.origin !== BASE_ORIGIN && !isSameSiteHost(u.hostname)) return null;
    if (STATIC_EXT_RE.test(u.pathname)) return null;
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) {
      if (STRIP_CRAWL_PARAMS.has(key.toLowerCase())) {
        u.searchParams.delete(key);
      }
    }
    const sorted = [...u.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b));
    u.search = '';
    for (const [k, v] of sorted) u.searchParams.append(k, v);
    if (u.pathname.length > 1) {
      u.pathname = u.pathname.replace(/\/+$/, '');
    }
    return `${BASE_ORIGIN}${u.pathname}${u.search}`;
  } catch {
    return null;
  }
}

function normalizeImageUrlForCompare(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('data:')) return rawUrl.slice(0, 64);
  try {
    const u = new URL(toLocalUrl(rawUrl), BASE_ORIGIN);
    u.hash = '';
    // Keep path & host consistent while ignoring ephemeral CDN cache-busting query params
    for (const key of [...u.searchParams.keys()]) {
      if (/^(?:v|t|cb|cachebust|utm_.*|lang|locale)$/i.test(key)) {
        u.searchParams.delete(key);
      }
    }
    u.search = '';
    return u.toString().toLowerCase();
  } catch {
    return String(rawUrl).trim().toLowerCase();
  }
}

function getImageCacheKey(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('data:')) return rawUrl;
  try {
    const u = new URL(toLocalUrl(rawUrl), BASE_ORIGIN);
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) {
      if (/^(?:v|t|cb|cachebust|utm_.*|lang|locale)$/i.test(key)) {
        u.searchParams.delete(key);
      }
    }
    const sorted = [...u.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b));
    u.search = '';
    for (const [k, v] of sorted) u.searchParams.append(k, v);
    return u.toString().toLowerCase();
  } catch {
    return String(rawUrl).trim().toLowerCase();
  }
}

function stripLangFromPath(pageUrl) {
  try {
    const u = new URL(pageUrl);
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length > 0 && normalizeLangCode(parts[0])) {
      parts.shift();
    }
    return `/${parts.join('/')}`.replace(/\/+$/, '') || '/';
  } catch {
    return '/';
  }
}

function normalizeAffiliateSlugKey(rawUrl) {
  if (!rawUrl) return '';
  try {
    const u = new URL(rawUrl);
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) {
      if (STRIP_AFFILIATE_LANG_PARAMS.has(key.toLowerCase())) {
        u.searchParams.delete(key);
      }
    }
    const sorted = [...u.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b));
    u.search = '';
    for (const [k, v] of sorted) u.searchParams.append(k, v);
    if (u.pathname.length > 1) {
      u.pathname = u.pathname.replace(/\/+$/, '');
    }
    return u.toString().toLowerCase();
  } catch {
    return String(rawUrl).trim().toLowerCase();
  }
}

function transliterateToLatin(input) {
  let out = String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  out = out
    .replace(/ου/g, 'ou')
    .replace(/αι/g, 'e')
    .replace(/ει/g, 'i')
    .replace(/οι/g, 'i')
    .replace(/μπ/g, 'b')
    .replace(/ντ/g, 'd')
    .replace(/γκ/g, 'g')
    .replace(/τσ/g, 'ts')
    .replace(/τζ/g, 'tz');

  let mapped = '';
  for (const ch of out) {
    if (GREEK_TRANSLIT[ch] !== undefined) mapped += GREEK_TRANSLIT[ch];
    else if (CYRILLIC_TRANSLIT[ch] !== undefined) mapped += CYRILLIC_TRANSLIT[ch];
    else mapped += ch;
  }
  return mapped;
}

function extractKeywords(text, minLen = 4) {
  const latin = transliterateToLatin(text);
  const tokens = latin
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= minLen && !/^\d+$/.test(t) && !STOP_WORDS.has(t));
  return [...new Set(tokens)];
}

function hasOtherScriptMismatch(lang, text) {
  if (!text) return null;
  const hasGreek = /[\u0370-\u03FF]/.test(text);
  const hasCyrillic = /[\u0400-\u04FF]/.test(text);
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  const hasCjk = /[\u3040-\u30FF\u4E00-\u9FFF]/.test(text);

  if (lang !== 'el' && hasGreek) return 'Greek characters appear in non-Greek alt text.';
  if (!['ru', 'uk', 'bg', 'sr'].includes(lang) && hasCyrillic) return 'Cyrillic characters appear in alt text.';
  if (lang !== 'ar' && hasArabic) return 'Arabic characters appear in alt text.';
  if (!['ja', 'zh', 'ko'].includes(lang) && hasCjk) return 'CJK characters appear in alt text.';
  return null;
}

function hasKeywordOverlap(subjectKeywords, haystackRaw) {
  if (!subjectKeywords.length || !haystackRaw) return false;
  const haystack = transliterateToLatin(haystackRaw).replace(/[^a-z0-9]+/g, ' ');
  const compact = haystack.replace(/\s+/g, '');
  if (!compact) return false;

  for (const kw of subjectKeywords) {
    if (haystack.includes(kw) || compact.includes(kw)) return true;
    const stem = kw.length >= 6 ? kw.slice(0, 5) : kw.slice(0, 4);
    if (stem.length >= 4 && compact.includes(stem)) return true;
    for (const [canonical, variants] of Object.entries(ATTRACTION_SYNONYMS)) {
      const group = [canonical, ...variants];
      if (group.some((g) => kw.includes(g) || g.includes(kw))) {
        if (group.some((g) => compact.includes(g))) return true;
      }
    }
  }
  return false;
}

function getImageFilenamePart(imgUrl) {
  if (!imgUrl || imgUrl.startsWith('data:')) return '';
  try {
    const u = new URL(imgUrl, BASE_ORIGIN);
    const decodedPath = decodeURIComponent(u.pathname);
    return decodedPath.replace(/[/._-]+/g, ' ').trim();
  } catch {
    return String(imgUrl).replace(/[/._-]+/g, ' ').trim();
  }
}

function isOpaqueImageFilename(filenamePart) {
  // Detect random hashes / UUID / CDN opaque IDs (e.g. "images 8a7d9c2e1b3f4a5b6c") so we don't produce noisy false positives on filename alone
  const tokens = filenamePart
    .split(/\s+/)
    .filter((t) => t.length >= 4 && !/^(?:images?|img|media|assets|uploads|static|photos?|cdn|webp|jpg|jpeg|png|avif|resize|fit|crop|auto|format|quality)$/i.test(t));
  if (tokens.length === 0) return true;
  const meaningful = tokens.filter((t) => !/^[a-f0-9]{10,}$/i.test(t) && !/^\d+$/.test(t));
  return meaningful.length === 0;
}

async function fetchImageStatus(url, timeoutMs = IMG_TIMEOUT_MS) {
  if (!url || url.startsWith('data:')) {
    const isTinyData = !url || url.length < 200;
    return { ok: !isTinyData, status: isTinyData ? 0 : 200, error: isTinyData ? 'Tiny/placeholder data URI' : null };
  }
  const targetUrl = toLocalUrl(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res = await fetch(targetUrl, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });
    if (res.status === 405 || res.status === 403 || res.status === 400) {
      res = await fetch(targetUrl, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          Range: 'bytes=0-1024',
        },
      });
    }
    await res.body?.cancel?.().catch(() => {});
    return {
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      error: res.status >= 400 ? `HTTP ${res.status}` : null,
    };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || /timeout|aborted/i.test(String(err?.message));
    return {
      ok: false,
      status: 0,
      error: isTimeout ? `Timeout after ${timeoutMs}ms` : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runPool(items, concurrency, worker) {
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = nextIndex++;
      if (idx >= items.length) return;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(workers);
}

async function waitForSpaReady(page) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page
    .waitForFunction(
      () => {
        const root = document.querySelector('#root') || document.querySelector('main') || document.body;
        return root && (root.innerText || '').trim().length > 40;
      },
      { timeout: 10000 }
    )
    .catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
  await sleep(150);
}

async function scrollAndWaitForImages(page) {
  await page.evaluate(async () => {
    // Force eager loading on lazy images so Chromium triggers image requests immediately
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.setAttribute('loading', 'eager');
    });
    const maxHeight = Math.min(document.body.scrollHeight || 0, 20000);
    const step = Math.max(800, Math.floor(window.innerHeight * 1.2));
    for (let y = 0; y <= maxHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });

  // Wait up to 3.5s for any uncached images still loading (cached stubbed images resolve instantaneously)
  await page
    .evaluate(async () => {
      const pending = Array.from(document.querySelectorAll('img')).filter((img) => {
        if (img.complete) return false;
        const rect = img.getBoundingClientRect();
        return rect.width > 0 || rect.height > 0 || Boolean(img.getAttribute('src'));
      });
      if (pending.length === 0) return;
      await Promise.race([
        Promise.all(
          pending.map(
            (img) =>
              new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
              })
          )
        ),
        new Promise((resolve) => setTimeout(resolve, 3500)),
      ]);
    })
    .catch(() => {});
  await sleep(50);
}

async function fetchSitemapUrls() {
  const urls = new Set();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${BASE_URL}/sitemap.xml`, { signal: controller.signal });
    if (!res.ok) return urls;
    const xml = await res.text();
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
      const normalized = normalizeCrawlUrl(m[1].trim());
      if (normalized) urls.add(normalized);
    }
  } catch {
    // Ignore missing sitemap
  } finally {
    clearTimeout(timer);
  }
  return urls;
}

async function detectLanguages(page) {
  const detected = new Map();

  const register = (codeRaw, entryUrl, label = '', switchStrategy = null) => {
    const code = normalizeLangCode(codeRaw);
    if (!code) return;
    const existing = detected.get(code);
    if (!existing) {
      detected.set(code, {
        code,
        entryUrl: entryUrl ? normalizeCrawlUrl(entryUrl) : null,
        label: label || code.toUpperCase(),
        switchStrategy,
      });
    } else if (!existing.entryUrl && entryUrl) {
      existing.entryUrl = normalizeCrawlUrl(entryUrl);
    } else if (!existing.switchStrategy && switchStrategy) {
      existing.switchStrategy = switchStrategy;
    }
  };

  // 1) hreflang links
  const hreflangs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map((el) => ({
      hreflang: el.getAttribute('hreflang') || '',
      href: el.href || el.getAttribute('href') || '',
    }))
  );
  for (const h of hreflangs) {
    if (!h.hreflang || h.hreflang.toLowerCase() === 'x-default') continue;
    register(h.hreflang, h.href, h.hreflang.toUpperCase(), null);
  }

  // 2) <select> language picker
  const selects = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('select').forEach((sel, idx) => {
      const meta = `${sel.id} ${sel.name} ${sel.getAttribute('aria-label') || ''} ${sel.className || ''}`.toLowerCase();
      const options = Array.from(sel.options).map((o) => ({
        value: o.value,
        text: (o.textContent || '').trim(),
      }));
      if (
        /lang|locale|idioma|sprache|langue|lingua|γλώσσα/.test(meta) ||
        options.filter((o) => /^[a-z]{2}(?:-[a-z]{2})?$/i.test(o.value)).length >= 2
      ) {
        out.push({ idx, options });
      }
    });
    return out;
  });
  for (const s of selects) {
    for (const opt of s.options) {
      const code = normalizeLangCode(opt.value) || normalizeLangCode(opt.text);
      if (code) {
        register(code, null, opt.text || code.toUpperCase(), {
          type: 'select',
          selectIndex: s.idx,
          value: opt.value,
        });
      }
    }
  }

  // 3) Interactive dropdown language switchers
  const switchers = await page.evaluate(() => {
    const els = Array.from(
      document.querySelectorAll(
        'header button, nav button, footer button, [data-testid*="lang" i], [aria-label*="lang" i], [aria-label*="γλώσσα" i], [class*="lang" i] button, [role="combobox"]'
      )
    );
    const out = [];
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const text = (el.innerText || '').trim();
      const meta = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.getAttribute('data-testid') || ''} ${el.className || ''}`.toLowerCase();
      if (
        /lang|locale|language|γλώσσ|sprache|langue|idioma|lingua/.test(meta) ||
        /^[A-Z]{2}$/.test(text)
      ) {
        out.push({
          text: text.slice(0, 40),
          ariaLabel: el.getAttribute('aria-label') || '',
          title: el.getAttribute('title') || '',
        });
      }
    });
    return out.slice(0, 6);
  });

  function guessCodeFromLabel(label) {
    const clean = String(label || '').trim().toLowerCase();
    if (!clean) return '';
    const direct = normalizeLangCode(clean);
    if (direct) return direct;
    const shortMatch = clean.match(/\b([a-z]{2})\b/);
    if (shortMatch && KNOWN_LANG_CODES.has(shortMatch[1]) && clean.length <= 8) return shortMatch[1];
    for (const [name, code] of Object.entries(LANG_NAME_TO_CODE)) {
      if (clean.includes(name)) return code;
    }
    return '';
  }

  for (const cand of switchers) {
    try {
      const locator = cand.ariaLabel
        ? page.locator(`[aria-label="${cand.ariaLabel.replace(/"/g, '\\"')}"]`).first()
        : cand.title
          ? page.locator(`[title="${cand.title.replace(/"/g, '\\"')}"]`).first()
          : page.locator('header button, nav button, footer button').filter({ hasText: cand.text }).first();
      if ((await locator.count()) === 0) continue;
      await locator.click({ timeout: 2500 }).catch(() => {});
      await sleep(300);

      const options = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            '[role="menu"] a, [role="menu"] button, [role="listbox"] [role="option"], [class*="lang" i] a, [class*="lang" i] button, [class*="dropdown" i] a, [class*="dropdown" i] button'
          )
        )
          .map((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return null;
            return {
              text: (el.innerText || '').trim().slice(0, 50),
              href: el.tagName.toLowerCase() === 'a' ? el.href : '',
              dataLang: el.getAttribute('data-lang') || el.getAttribute('lang') || el.getAttribute('hreflang') || '',
            };
          })
          .filter(Boolean)
      );

      for (const opt of options) {
        const code =
          normalizeLangCode(opt.dataLang) ||
          guessCodeFromLabel(opt.text) ||
          (opt.href ? normalizeLangCode(new URL(opt.href, BASE_ORIGIN).pathname.split('/').filter(Boolean)[0]) : '');
        if (!code) continue;
        if (opt.href && (opt.href.startsWith(BASE_ORIGIN) || opt.href.startsWith(PUBLIC_ORIGIN))) {
          register(code, opt.href, opt.text, null);
        } else {
          register(code, null, opt.text, {
            type: 'dropdown',
            triggerAriaLabel: cand.ariaLabel,
            triggerTitle: cand.title,
            triggerText: cand.text,
            optionText: opt.text,
          });
        }
      }
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(200);
    } catch {
      await page.keyboard.press('Escape').catch(() => {});
    }
  }

  // 4) Language prefix links
  const navLinks = await page.evaluate(
    ({ baseOrigin, publicOrigin }) => {
      const out = [];
      document.querySelectorAll('a[href]').forEach((a) => {
        if (!a.href.startsWith(baseOrigin) && !a.href.startsWith(publicOrigin)) return;
        const hreflang = a.getAttribute('hreflang') || '';
        const dataLang = a.getAttribute('data-lang') || '';
        const seg = new URL(a.href).pathname.split('/').filter(Boolean)[0] || '';
        if (hreflang || dataLang || (/^[a-z]{2}(?:-[a-z]{2})?$/i.test(seg) && new URL(a.href).pathname.split('/').filter(Boolean).length === 1)) {
          out.push({ href: a.href, hreflang, dataLang, seg, text: (a.innerText || '').trim() });
        }
      });
      return out;
    },
    { baseOrigin: BASE_ORIGIN, publicOrigin: PUBLIC_ORIGIN }
  );
  for (const l of navLinks) {
    const code = normalizeLangCode(l.hreflang) || normalizeLangCode(l.dataLang) || normalizeLangCode(l.seg);
    if (code) register(code, l.href, l.text || code.toUpperCase(), null);
  }

  // 5) Fallback to <html lang>
  const htmlLang = await page.evaluate(() => document.documentElement.lang || '');
  const currentCode = normalizeLangCode(htmlLang) || 'en';
  if (!detected.has(currentCode)) {
    register(currentCode, BASE_URL, currentCode.toUpperCase(), null);
  } else if (!detected.get(currentCode).entryUrl) {
    detected.get(currentCode).entryUrl = BASE_URL;
  }

  return [...detected.values()];
}

async function switchToLanguage(page, langObj) {
  if (langObj.entryUrl) {
    await page.goto(langObj.entryUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForSpaReady(page);
    return langObj.entryUrl;
  }
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForSpaReady(page);

  const strat = langObj.switchStrategy;
  if (!strat) return BASE_URL;

  try {
    if (strat.type === 'select') {
      await page.locator('select').nth(strat.selectIndex).selectOption(strat.value);
      await waitForSpaReady(page);
    } else if (strat.type === 'dropdown') {
      const trigger = strat.triggerAriaLabel
        ? page.locator(`[aria-label="${strat.triggerAriaLabel.replace(/"/g, '\\"')}"]`).first()
        : strat.triggerTitle
          ? page.locator(`[title="${strat.triggerTitle.replace(/"/g, '\\"')}"]`).first()
          : page.locator('header button, nav button, footer button').filter({ hasText: strat.triggerText }).first();
      await trigger.click({ timeout: 4000 });
      await sleep(300);
      await page
        .locator('[role="menu"] button, [role="listbox"] [role="option"], [class*="lang" i] button, [class*="dropdown" i] button')
        .filter({ hasText: strat.optionText })
        .first()
        .click({ timeout: 4000 });
      await waitForSpaReady(page);
    }
  } catch (err) {
    console.warn(`Language switch warning (${langObj.code}): ${err?.message || err}`);
  }
  return normalizeCrawlUrl(page.url()) || BASE_URL;
}

async function extractImagesAndLinks(page, pageUrl, langCode) {
  return page.evaluate(
    ({ currentUrl, lang, siteHost, publicHost }) => {
      function cleanText(s) {
        return String(s || '').replace(/\s+/g, ' ').trim();
      }

      function extractBgUrl(el) {
        const bg = window.getComputedStyle(el).backgroundImage || '';
        const match = bg.match(/url\(["']?([^"')]+)["']?\)/i);
        if (!match || !match[1]) return '';
        const raw = match[1].trim();
        if (raw.startsWith('data:') || raw.startsWith('#')) return raw;
        try {
          return new URL(raw, window.location.href).toString();
        } catch {
          return raw;
        }
      }

      function findContainerBg(container) {
        const direct = extractBgUrl(container);
        if (direct) return direct;
        const candidates = container.querySelectorAll('div, figure, section, span, a');
        for (const child of candidates) {
          const rect = child.getBoundingClientRect();
          if (rect.width < 120 || rect.height < 80) continue;
          const bg = extractBgUrl(child);
          if (bg) return bg;
        }
        return '';
      }

      function isVisible(el) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        const st = window.getComputedStyle(el);
        return st.display !== 'none' && st.visibility !== 'hidden' && Number.parseFloat(st.opacity || '1') > 0;
      }

      // 1) Internal links
      const internalLinks = new Set();
      document.querySelectorAll('a[href]').forEach((a) => {
        try {
          const u = new URL(a.href, window.location.origin);
          if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
          if (u.origin === window.location.origin) {
            u.hash = '';
            internalLinks.add(u.toString());
          }
        } catch {
          // ignore
        }
      });

      const pageHeading = cleanText(document.querySelector('h1')?.innerText || document.title || '');
      const records = [];
      const seenContainers = new Set();

      // 2) Hero sections
      const heroSelectors = [
        '[class*="hero" i]',
        '[data-hero]',
        '[data-testid*="hero" i]',
        'main > section:first-of-type',
      ];
      const heroEls = [];
      for (const sel of heroSelectors) {
        document.querySelectorAll(sel).forEach((el) => {
          if (!isVisible(el)) return;
          const rect = el.getBoundingClientRect();
          if (rect.height < 140 || rect.width < 300) return;
          if (seenContainers.has(el)) return;
          // Avoid nested hero wrappers duplicating the same section
          if (heroEls.some((h) => h.contains(el) || el.contains(h))) return;
          seenContainers.add(el);
          heroEls.push(el);
        });
      }

      heroEls.forEach((hero, heroIdx) => {
        const title = cleanText(hero.querySelector('h1, h2')?.innerText || pageHeading);
        const imgs = Array.from(hero.querySelectorAll('img')).filter((img) => {
          const rect = img.getBoundingClientRect();
          return rect.width >= 100 || rect.height >= 80 || img.getAttribute('src');
        });
        // Pick largest visible hero image if present
        imgs.sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return rb.width * rb.height - ra.width * ra.height;
        });
        const img = imgs[0] || null;
        const bgUrl = img ? '' : findContainerBg(hero);

        if (img) {
          const rawSrc = img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src') || '';
          let absSrc = rawSrc;
          if (rawSrc && !rawSrc.startsWith('data:')) {
            try {
              absSrc = new URL(rawSrc, window.location.href).toString();
            } catch {
              absSrc = rawSrc;
            }
          }
          records.push({
            kind: 'hero',
            lang,
            pageUrl: currentUrl,
            pageHeading,
            attractionTitle: title || pageHeading || 'Hero Section',
            slotIndex: heroIdx,
            slugKey: '',
            hasMedia: Boolean(absSrc),
            mediaType: 'img',
            imageUrl: absSrc,
            alt: cleanText(img.getAttribute('alt') || ''),
            complete: img.complete,
            naturalWidth: img.naturalWidth || 0,
            naturalHeight: img.naturalHeight || 0,
            ariaLabel: cleanText(img.getAttribute('aria-label') || ''),
          });
        } else if (bgUrl) {
          records.push({
            kind: 'hero',
            lang,
            pageUrl: currentUrl,
            pageHeading,
            attractionTitle: title || pageHeading || 'Hero Section',
            slotIndex: heroIdx,
            slugKey: '',
            hasMedia: true,
            mediaType: 'background-image',
            imageUrl: bgUrl,
            alt: cleanText(hero.getAttribute('aria-label') || ''),
            complete: true,
            naturalWidth: 999,
            naturalHeight: 999,
            ariaLabel: cleanText(hero.getAttribute('aria-label') || ''),
          });
        } else {
          records.push({
            kind: 'hero',
            lang,
            pageUrl: currentUrl,
            pageHeading,
            attractionTitle: title || pageHeading || 'Hero Section',
            slotIndex: heroIdx,
            slugKey: '',
            hasMedia: false,
            mediaType: 'none',
            imageUrl: '',
            alt: '',
            complete: false,
            naturalWidth: 0,
            naturalHeight: 0,
            ariaLabel: '',
          });
        }
      });

      // 3) Ticket / Attraction cards
      const cardSelectors = [
        'article',
        '[data-ticket]',
        '[data-attraction]',
        '[data-testid*="card" i]',
        '[data-testid*="ticket" i]',
        '[class*="ticket-card" i]',
        '[class*="attraction-card" i]',
        '[class*="city-card" i]',
        '[class*="offer-card" i]',
        '[class*="product-card" i]',
        '[class*="card" i]',
      ];

      const cardEls = [];
      for (const sel of cardSelectors) {
        document.querySelectorAll(sel).forEach((el) => {
          if (seenContainers.has(el) || !isVisible(el)) return;
          if (el.closest('header, nav, footer')) return;
          const rect = el.getBoundingClientRect();
          if (rect.width < 150 || rect.height < 120) return;
          const headingCount = el.querySelectorAll('h2, h3, h4, h5').length;
          if (headingCount === 0 || headingCount > 3) return;
          // Exclude giant container wrappers that hold multiple cards
          if (el.querySelectorAll('article').length > 1) return;
          // Must look like a ticket/attraction/city card (has a link or button)
          const hasLink = el.querySelector('a[href]') !== null;
          if (!hasLink) return;
          // Skip if it wraps an already-chosen card
          if (cardEls.some((c) => el.contains(c))) return;
          // Skip if inside an already-chosen smaller card
          if (cardEls.some((c) => c.contains(el))) return;

          seenContainers.add(el);
          cardEls.push(el);
        });
      }

      cardEls.forEach((card, cardIdx) => {
        const headingEl = card.querySelector('h2, h3, h4, h5, [class*="title" i], [class*="name" i]');
        const attractionTitle = cleanText(headingEl?.innerText || '');
        if (!attractionTitle) return;

        // Extract identity clue (external affiliate link OR internal card link)
        const links = Array.from(card.querySelectorAll('a[href]'));
        const extLink = links.find((a) => {
          try {
            const u = new URL(a.href, window.location.href);
            const bareHost = u.hostname.replace(/^www\./, '').toLowerCase();
            return (
              (u.protocol === 'http:' || u.protocol === 'https:') &&
              bareHost !== siteHost &&
              bareHost !== publicHost
            );
          } catch {
            return false;
          }
        });
        const intLink = links.find((a) => {
          try {
            const u = new URL(a.href, window.location.href);
            const bareHost = u.hostname.replace(/^www\./, '').toLowerCase();
            return u.origin === window.location.origin || bareHost === siteHost || bareHost === publicHost;
          } catch {
            return false;
          }
        });

        const dataId =
          card.getAttribute('data-slug') ||
          card.getAttribute('data-id') ||
          card.getAttribute('data-attraction-id') ||
          card.getAttribute('data-ticket-id') ||
          '';

        const imgs = Array.from(card.querySelectorAll('img')).filter((img) => {
          const rect = img.getBoundingClientRect();
          // Exclude tiny icons/badges/partner logos
          return rect.width >= 60 || rect.height >= 60 || (!rect.width && img.getAttribute('src'));
        });
        imgs.sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return rb.width * rb.height - ra.width * ra.height;
        });

        const img = imgs[0] || null;
        const bgUrl = img ? '' : findContainerBg(card);

        if (img) {
          const rawSrc = img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src') || '';
          let absSrc = rawSrc;
          if (rawSrc && !rawSrc.startsWith('data:')) {
            try {
              absSrc = new URL(rawSrc, window.location.href).toString();
            } catch {
              absSrc = rawSrc;
            }
          }
          records.push({
            kind: 'card',
            lang,
            pageUrl: currentUrl,
            pageHeading,
            attractionTitle,
            slotIndex: cardIdx,
            dataId,
            externalUrl: extLink ? extLink.href : '',
            internalUrl: intLink ? intLink.href : '',
            hasMedia: Boolean(absSrc),
            mediaType: 'img',
            imageUrl: absSrc,
            alt: cleanText(img.getAttribute('alt') || ''),
            complete: img.complete,
            naturalWidth: img.naturalWidth || 0,
            naturalHeight: img.naturalHeight || 0,
            ariaLabel: cleanText(img.getAttribute('aria-label') || ''),
          });
        } else if (bgUrl) {
          records.push({
            kind: 'card',
            lang,
            pageUrl: currentUrl,
            pageHeading,
            attractionTitle,
            slotIndex: cardIdx,
            dataId,
            externalUrl: extLink ? extLink.href : '',
            internalUrl: intLink ? intLink.href : '',
            hasMedia: true,
            mediaType: 'background-image',
            imageUrl: bgUrl,
            alt: cleanText(card.getAttribute('aria-label') || ''),
            complete: true,
            naturalWidth: 999,
            naturalHeight: 999,
            ariaLabel: cleanText(card.getAttribute('aria-label') || ''),
          });
        } else {
          records.push({
            kind: 'card',
            lang,
            pageUrl: currentUrl,
            pageHeading,
            attractionTitle,
            slotIndex: cardIdx,
            dataId,
            externalUrl: extLink ? extLink.href : '',
            internalUrl: intLink ? intLink.href : '',
            hasMedia: false,
            mediaType: 'none',
            imageUrl: '',
            alt: '',
            complete: false,
            naturalWidth: 0,
            naturalHeight: 0,
            ariaLabel: '',
          });
        }
      });

      return {
        internalLinks: [...internalLinks],
        records,
      };
    },
    {
      currentUrl: pageUrl,
      lang: langCode,
      siteHost: BASE_HOST,
      publicHost: PUBLIC_HOST,
    }
  );
}

function computeCanonicalTicketKey(record) {
  const basePath = stripLangFromPath(record.pageUrl);
  if (record.kind === 'hero') {
    return `hero::${basePath}::${record.slotIndex}`;
  }
  if (record.dataId) {
    return `id::${String(record.dataId).toLowerCase().trim()}`;
  }
  if (record.externalUrl) {
    const extKey = normalizeAffiliateSlugKey(record.externalUrl);
    if (extKey) return `ext::${extKey}`;
  }
  if (record.internalUrl) {
    const intSlug = stripLangFromPath(record.internalUrl);
    if (intSlug && intSlug !== '/') return `int::${intSlug}`;
  }
  return `pos::${basePath}::${record.slotIndex}`;
}

function loadVisionCache() {
  try {
    if (!fs.existsSync(VISION_CACHE_PATH)) return {};
    const raw = fs.readFileSync(VISION_CACHE_PATH, 'utf8').trim();
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (err) {
    console.warn(`Warning: Failed to read vision cache at ${VISION_CACHE_PATH}: ${err?.message || err}`);
    return {};
  }
}

function saveVisionCache(cache) {
  try {
    const sorted = {};
    for (const key of Object.keys(cache).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = cache[key];
    }
    fs.mkdirSync(path.dirname(VISION_CACHE_PATH), { recursive: true });
    fs.writeFileSync(VISION_CACHE_PATH, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
  } catch (err) {
    console.warn(`Warning: Failed to save vision cache at ${VISION_CACHE_PATH}: ${err?.message || err}`);
  }
}

function getMimeTypeFromExt(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.webp':
      return 'image/webp';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.gif':
      return 'image/gif';
    case '.avif':
      return 'image/avif';
    default:
      return 'image/webp';
  }
}

function resolveLocalImageFile(imageUrl) {
  if (!imageUrl || imageUrl.startsWith('data:')) return null;
  let pathname = '';
  try {
    const u = new URL(imageUrl, BASE_ORIGIN);
    if (!isSameSiteHost(u.hostname)) return null;
    pathname = decodeURIComponent(u.pathname).replace(/^\/+/, '');
  } catch {
    pathname = String(imageUrl).replace(/^\/+/, '');
  }
  if (!pathname) return null;

  const baseName = path.basename(pathname);
  const candidates = [
    path.resolve('.', pathname),
    path.resolve('dist', pathname),
    path.resolve('public', pathname),
    path.resolve('src/assets/images', baseName),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return {
        filePath: candidate,
        filename: baseName,
        mimeType: getMimeTypeFromExt(candidate),
      };
    }
  }
  return null;
}

function computeFileHash(filePath) {
  const buffer = fs.readFileSync(filePath);
  return {
    hash: crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16),
    buffer,
  };
}

function slugifyToken(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function extractAttractionSlug(record) {
  if (record.dataId) {
    const slug = slugifyToken(record.dataId);
    if (slug) return slug;
  }
  if (record.internalUrl) {
    const intPath = stripLangFromPath(record.internalUrl);
    const parts = intPath.split('/').filter(Boolean);
    if (parts.length >= 2) return parts.join('/').toLowerCase();
  }
  const pagePath = stripLangFromPath(record.pageUrl);
  const pageParts = pagePath.split('/').filter(Boolean);
  if (pageParts.length >= 2) return pageParts.join('/').toLowerCase();
  return slugifyToken(record.attractionTitle) || 'unknown-attraction';
}

function isSpecificAttractionSlot(record) {
  if (!record.hasMedia || !record.imageUrl || record.mediaType !== 'img') return false;
  const basePath = stripLangFromPath(record.pageUrl);
  const pathParts = basePath.split('/').filter(Boolean);

  // Attraction detail page hero image (e.g. /paris/louvre-priority)
  if (record.kind === 'hero') {
    return pathParts.length >= 2;
  }

  // Specific attraction card image (skip city-only links like /rome or /paris)
  if (record.kind === 'card') {
    if (record.dataId) return true;
    if (record.internalUrl) {
      const intParts = stripLangFromPath(record.internalUrl).split('/').filter(Boolean);
      return intParts.length >= 2;
    }
    return pathParts.length >= 1;
  }

  return false;
}

function parseJsonResponseText(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('Empty JSON response from Gemini Vision');
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(unfenced);
}

async function verifyAttractionImageWithGemini(ai, { buffer, mimeType, attractionTitle, attractionSlug, pageUrl }) {
  const citySlug = attractionSlug.includes('/') ? attractionSlug.split('/')[0] : '';
  const promptText = [
    `Inspect this image used for the travel ticket listing below:`,
    `- Attraction: "${attractionTitle}"`,
    `- Attraction slug: "${attractionSlug}"`,
    citySlug ? `- City: "${citySlug}"` : '',
    `- Page URL: "${toDisplayUrl(pageUrl)}"`,
    '',
    'STRICT VISUAL MATCH RULES:',
    '1. Mark matches=true ONLY if this image unambiguously depicts THIS exact named attraction (e.g., actual roller coasters/park plaza for a theme park like Parque Warner Madrid, actual stadium facade/interior for a stadium tour like Santiago Bernabeu, exact named ruins/monument/museum for landmarks and museums).',
    '2. Mark matches=false AND isGenericCityFallback=true if the image only shows a generic city skyline, random street, or broad city panorama instead of the specific named attraction (allow skyline views ONLY if the attraction itself IS a city pass, hop-on hop-off bus, or skyline observation deck).',
    '3. Mark matches=false immediately if the image shows a DIFFERENT landmark in the same city or wrong city (for example: REJECT Madrid Royal Palace on Parque Warner Madrid, REJECT Colosseum on Baths of Caracalla, REJECT Eiffel Tower on Louvre Museum).',
    '4. When in doubt between a generic/wrong landmark and the exact named attraction, be strict and mark matches=false.',
    'Return strictly valid JSON matching the schema.',
  ]
    .filter(Boolean)
    .join('\n');

  const maxAttempts = 3;
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: VISION_MODEL,
        store: false,
        system_instruction:
          'You are a zero-tolerance travel catalog QA inspector. Strictly reject any image showing a generic city skyline, unrelated attraction, or a DIFFERENT landmark than the exact attraction title (e.g. reject Madrid Royal Palace on Parque Warner Madrid). Keep reason concise and actionable.',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: buffer.toString('base64'),
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              matches: {
                type: 'boolean',
                description: 'True if the image visually depicts the specified attraction, tour, or pass.',
              },
              isGenericCityFallback: {
                type: 'boolean',
                description: 'True if the image is only a generic city skyline or overview instead of the specific attraction.',
              },
              detectedSubject: {
                type: 'string',
                description: 'Concise description of what landmark or scene is actually visible.',
              },
              confidence: {
                type: 'string',
                enum: ['high', 'medium', 'low'],
              },
              reason: {
                type: 'string',
                description: 'Brief explanation of why the image matches, is generic, or mismatches.',
              },
            },
            required: ['matches', 'isGenericCityFallback', 'detectedSubject', 'confidence', 'reason'],
          },
        },
      });

      const parsed = parseJsonResponseText(interaction.output_text);
      return {
        matches: Boolean(parsed.matches),
        isGenericCityFallback: Boolean(parsed.isGenericCityFallback),
        detectedSubject: String(parsed.detectedSubject || '').trim(),
        confidence: ['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'medium',
        reason: String(parsed.reason || '').trim(),
        model: VISION_MODEL,
        checkedAt: new Date().toISOString(),
      };
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || err);
      const isRetryable = /\b(?:429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|deadline|timeout)\b/i.test(msg);
      if (!isRetryable || attempt === maxAttempts) break;
      const backoffMs = 1500 * Math.pow(2, attempt - 1);
      await sleep(backoffMs);
    }
  }
  throw lastError;
}

function buildHtmlReport({ issues, stats }) {
  const visionSummary = stats.visionEnabled
    ? `Vision (${escapeHtml(stats.visionModel)}): <strong>${stats.visionApiCalls} new</strong> / <strong>${stats.visionCacheHits} cached</strong> / <strong style="color:${stats.visionIssues > 0 ? '#b91c1c' : '#15803d'};">${stats.visionIssues} visual mismatches</strong>`
    : `Vision: <strong>skipped (GEMINI_API_KEY not set)</strong>${stats.visionCacheHits > 0 ? ` (${stats.visionCacheHits} cached checked)` : ''}`;

  const rows = issues
    .map(
      (i) => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;white-space:nowrap;">${escapeHtml(i.lang.toUpperCase())}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;word-break:break-word;"><a href="${escapeHtml(i.pageUrl)}" style="color:#1d4ed8;">${escapeHtml(i.pageUrl)}</a></td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.attraction || '—')}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;color:#b91c1c;font-weight:600;">${escapeHtml(i.issue)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;word-break:break-all;">${
          i.imageUrl
            ? `<a href="${escapeHtml(i.imageUrl)}" style="color:#1d4ed8;">${escapeHtml(i.imageUrl)}</a>`
            : '—'
        }</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Biweekly Image Audit Report - BuySmartTickets.com</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:24px;">
  <div style="max-width:1100px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:24px;">
    <h1 style="margin:0 0 8px 0;font-size:22px;color:#0f172a;">🖼️ Biweekly Image Audit Report - BuySmartTickets.com</h1>
    <p style="margin:0 0 18px 0;font-size:13px;color:#475569;line-height:1.6;">
      Run time (UTC): <strong>${escapeHtml(stats.timestamp)}</strong> &nbsp;|&nbsp;
      Languages: <strong>${escapeHtml(stats.languages.join(', ').toUpperCase())}</strong> &nbsp;|&nbsp;
      Pages audited: <strong>${stats.pagesAudited}</strong> &nbsp;|&nbsp;
      Hero &amp; card slots checked: <strong>${stats.slotsChecked}</strong> &nbsp;|&nbsp;
      Unique image URLs verified: <strong>${stats.uniqueImageUrls}</strong> &nbsp;|&nbsp;
      ${visionSummary} &nbsp;|&nbsp;
      Total image issues: <strong style="color:#b91c1c;">${issues.length}</strong>
    </p>

    <table style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:8px;border:1px solid #e2e8f0;">Γλώσσα</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Σελίδα / Πόλη</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Αξιοθέατο</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Πρόβλημα Εικόνας</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">URL Εικόνας</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
</body>
</html>`;
}

function setGithubOutput(name, value) {
  if (!GITHUB_OUTPUT) return;
  fs.appendFileSync(GITHUB_OUTPUT, `${name}=${value}\n`, 'utf8');
}

async function main() {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const timestamp = new Date().toISOString();
  console.log(
    `Starting Biweekly Image Audit for ${BASE_URL}${IS_LOCAL_AUDIT ? ` (reporting as ${PUBLIC_SITE_URL})` : ''} (concurrency=${CONCURRENCY})`
  );

  const sitemapUrls = await fetchSitemapUrls();
  console.log(`Discovered ${sitemapUrls.size} URL(s) from sitemap.xml.`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: USER_AGENT,
    viewport: { width: 1440, height: 900 },
  });

  const allRecords = [];
  const recordDedupeKeys = new Set();
  const visitedGlobal = new Set();
  const imageCache = new Map();
  const inFlightHttpChecks = new Map();
  let pagesAudited = 0;
  let cacheHits = 0;
  let languages = [];

  const getOrCreateCacheEntry = (rawUrl) => {
    const key = getImageCacheKey(rawUrl);
    if (!key) return null;
    let entry = imageCache.get(key);
    if (!entry) {
      entry = {
        key,
        httpChecked: false,
        httpOk: false,
        status: 0,
        error: null,
        browserVerified: false,
        naturalWidth: 0,
        naturalHeight: 0,
        verified: false,
      };
      imageCache.set(key, entry);
    }
    return entry;
  };

  const ensureHttpStatusCached = async (rawUrl) => {
    const entry = getOrCreateCacheEntry(rawUrl);
    if (!entry) return null;
    if (entry.httpChecked) return entry;

    let pending = inFlightHttpChecks.get(entry.key);
    if (!pending) {
      pending = fetchImageStatus(rawUrl, IMG_TIMEOUT_MS)
        .then((res) => {
          entry.httpChecked = true;
          entry.httpOk = res.ok;
          entry.status = res.status;
          entry.error = res.error;
          entry.verified = entry.httpOk && entry.browserVerified && entry.naturalWidth > 100;
          return entry;
        })
        .finally(() => {
          inFlightHttpChecks.delete(entry.key);
        });
      inFlightHttpChecks.set(entry.key, pending);
    }
    return pending;
  };

  const recordExtractedBatch = (records) => {
    const toVerify = [];
    for (const rec of records) {
      const dedupeKey = `${rec.lang}|${rec.pageUrl}|${rec.kind}|${rec.attractionTitle}|${rec.imageUrl}`;
      if (recordDedupeKeys.has(dedupeKey)) continue;
      recordDedupeKeys.add(dedupeKey);
      allRecords.push({ ...rec, canonicalKey: computeCanonicalTicketKey(rec) });

      if (rec.imageUrl) {
        const entry = getOrCreateCacheEntry(rec.imageUrl);
        if (entry) {
          if (rec.mediaType === 'img' && rec.complete && rec.naturalWidth > 100 && !entry.browserVerified) {
            entry.browserVerified = true;
            entry.naturalWidth = rec.naturalWidth;
            entry.naturalHeight = rec.naturalHeight;
            entry.verified = entry.httpChecked && entry.httpOk;
          }
          if (!entry.httpChecked && !inFlightHttpChecks.has(entry.key)) {
            toVerify.push(rec.imageUrl);
          }
        }
      }
    }
    if (toVerify.length > 0) {
      const uniqueBatch = [...new Set(toVerify)];
      return runPool(uniqueBatch, CONCURRENCY, (url) => ensureHttpStatusCached(url));
    }
    return Promise.resolve();
  };

  // Intercept already-verified image URLs across all worker tabs so subsequent languages skip re-downloading
  await context.route('**/*', async (route) => {
    const req = route.request();
    const resType = req.resourceType();
    const url = req.url();
    if (resType === 'media') {
      return route.abort().catch(() => {});
    }
    if (resType === 'image') {
      if (!url.startsWith('data:')) {
        const cached = imageCache.get(getImageCacheKey(url));
        if (cached) {
          if (cached.verified) {
            cacheHits++;
            return route
              .fulfill({
                status: 200,
                contentType: 'image/png',
                body: TINY_PNG_BUFFER,
              })
              .catch(() => {});
          }
          if (cached.httpChecked && !cached.httpOk) {
            cacheHits++;
            return route.abort('failed').catch(() => {});
          }
        }
      }
    }
    if (IS_LOCAL_AUDIT) {
      try {
        const parsed = new URL(url);
        if (parsed.origin !== BASE_ORIGIN && isSameSiteHost(parsed.hostname)) {
          const response = await route.fetch({ url: toLocalUrl(url) });
          return route.fulfill({ response }).catch(() => {});
        }
      } catch {
        // ignore invalid or non-http URLs
      }
    }
    return route.continue().catch(() => {});
  });

  const scanSinglePage = async (page, lang, targetUrl, alreadyAtUrl) => {
    if (!alreadyAtUrl && normalizeCrawlUrl(page.url()) !== targetUrl) {
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await waitForSpaReady(page);
    }

    await scrollAndWaitForImages(page);

    const extracted = await extractImagesAndLinks(page, targetUrl, lang);
    const verifyPromises = [recordExtractedBatch(extracted.records)];
    const discoveredLinks = new Set(extracted.internalLinks);

    // Click up to 6 visible tabs to reveal lazy-mounted card images without redundant full re-scrolls
    const tabLocators = page.locator('[role="tab"]:visible, [data-tab]:visible');
    const tabCount = Math.min(await tabLocators.count().catch(() => 0), 6);

    for (let t = 0; t < tabCount; t++) {
      try {
        const beforeUrl = page.url();
        await tabLocators.nth(t).click({ timeout: 1500 }).catch(() => {});
        await sleep(120);
        if (normalizeCrawlUrl(page.url()) !== normalizeCrawlUrl(beforeUrl)) {
          await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
          await waitForSpaReady(page);
          continue;
        }
        const deltaCheck = await extractImagesAndLinks(page, targetUrl, lang);
        const hasNewRecords = deltaCheck.records.some((rec) => {
          const dedupeKey = `${rec.lang}|${rec.pageUrl}|${rec.kind}|${rec.attractionTitle}|${rec.imageUrl}`;
          return !recordDedupeKeys.has(dedupeKey);
        });
        if (hasNewRecords) {
          await scrollAndWaitForImages(page);
          const delta = await extractImagesAndLinks(page, targetUrl, lang);
          for (const l of delta.internalLinks) discoveredLinks.add(l);
          verifyPromises.push(recordExtractedBatch(delta.records));
        } else {
          for (const l of deltaCheck.internalLinks) discoveredLinks.add(l);
        }
      } catch {
        // ignore transient tab errors
      }
    }

    await Promise.all(verifyPromises);
    return discoveredLinks;
  };

  const crawlLanguageWithPool = async (workerPages, langObj, isPrimaryLang) => {
    const lang = langObj.code;
    let entryUrl = langObj.entryUrl || BASE_URL;
    let firstPagePreloaded = false;

    if (!langObj.entryUrl) {
      entryUrl = await switchToLanguage(workerPages[0], langObj);
      firstPagePreloaded = true;
    }

    const queue = [entryUrl];
    const queued = new Set([entryUrl]);

    for (const sUrl of sitemapUrls) {
      const seg = new URL(sUrl).pathname.split('/').filter(Boolean)[0] || '';
      const segLang = normalizeLangCode(seg);
      if (segLang === lang || (!segLang && isPrimaryLang)) {
        if (!queued.has(sUrl)) {
          queued.add(sUrl);
          queue.push(sUrl);
        }
      }
    }

    let langPageCount = 0;
    let activeWorkers = 0;
    const poolSize = Math.min(workerPages.length, Math.max(1, MAX_PAGES_PER_LANG));

    const runWorker = async (workerPage, workerIdx) => {
      let canUsePreloaded = workerIdx === 0 && firstPagePreloaded;
      while (true) {
        let targetUrl = null;
        while (queue.length > 0 && langPageCount < MAX_PAGES_PER_LANG) {
          const candidate = queue.shift();
          const visitKey = `${lang}::${candidate}`;
          if (visitedGlobal.has(visitKey)) continue;
          visitedGlobal.add(visitKey);
          langPageCount++;
          pagesAudited++;
          targetUrl = candidate;
          break;
        }

        if (!targetUrl) {
          if (langPageCount >= MAX_PAGES_PER_LANG || activeWorkers === 0) return;
          await sleep(60);
          continue;
        }

        activeWorkers++;
        const currentCount = langPageCount;
        console.log(`[${lang.toUpperCase()}] (W${workerIdx + 1} #${currentCount}) Scanning images on ${targetUrl}`);
        try {
          const alreadyAtUrl = canUsePreloaded && normalizeCrawlUrl(workerPage.url()) === targetUrl;
          canUsePreloaded = false;
          const discoveredLinks = await scanSinglePage(workerPage, lang, targetUrl, alreadyAtUrl);
          for (const rawLink of discoveredLinks) {
            const norm = normalizeCrawlUrl(rawLink);
            if (!norm || queued.has(norm)) continue;
            const seg = new URL(norm).pathname.split('/').filter(Boolean)[0] || '';
            const segLang = normalizeLangCode(seg);
            if (segLang && segLang !== lang) continue;
            queued.add(norm);
            queue.push(norm);
          }
        } catch (err) {
          console.warn(`[${lang.toUpperCase()}] Render error on ${targetUrl}: ${err?.message || err}`);
        } finally {
          activeWorkers--;
        }
      }
    };

    await Promise.all(workerPages.slice(0, poolSize).map((p, idx) => runWorker(p, idx)));
  };

  const workerPages = [];
  try {
    const bootPage = await context.newPage();
    workerPages.push(bootPage);
    await bootPage.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await waitForSpaReady(bootPage);

    languages = await detectLanguages(bootPage);
    console.log(`Detected languages (${languages.length}): ${languages.map((l) => l.code).join(', ')}`);

    // Open remaining worker tabs for the parallel concurrency pool (default 6 tabs total)
    while (workerPages.length < CONCURRENCY) {
      workerPages.push(await context.newPage());
    }
    console.log(`Initialized concurrency pool with ${workerPages.length} worker tabs.`);

    // Scan primary language first to populate the shared image URL cache (HTTP status + naturalWidth > 100),
    // then scan remaining languages in parallel so cached images skip re-downloading instantaneously.
    for (let i = 0; i < languages.length; i++) {
      await crawlLanguageWithPool(workerPages, languages[i], i === 0);
    }
  } finally {
    await Promise.all(workerPages.map((p) => p.close().catch(() => {})));
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  // Ensure any image URL not yet HTTP-checked during the crawl is checked once (in parallel)
  const uniqueImageUrls = [...new Set(allRecords.map((r) => r.imageUrl).filter(Boolean))];
  const uncheckedUrls = uniqueImageUrls.filter((url) => {
    const entry = imageCache.get(getImageCacheKey(url));
    return !entry || !entry.httpChecked;
  });
  if (uncheckedUrls.length > 0) {
    console.log(`Checking HTTP status for ${uncheckedUrls.length} remaining uncached image URL(s)...`);
    await runPool(uncheckedUrls, CONCURRENCY, (url) => ensureHttpStatusCached(url));
  }
  console.log(
    `Image URL cache summary: unique=${uniqueImageUrls.length}, cached_entries=${imageCache.size}, intercepted_cache_hits=${cacheHits}`
  );

  const issues = [];
  const seenIssues = new Set();
  const pushIssue = (lang, pageUrl, attraction, issue, imageUrl) => {
    const key = `${lang}|${pageUrl}|${attraction}|${issue}|${imageUrl}`;
    if (seenIssues.has(key)) return;
    seenIssues.add(key);
    issues.push({ lang, pageUrl, attraction, issue, imageUrl });
  };

  // CHECK 1: Missing / Broken / Low-Width Images + Placeholder detection
  // CHECK 2: Image Relevance (alt text & filename/URL keyword match with attraction or city)
  for (const rec of allRecords) {
    const label = rec.kind === 'hero' ? `[Hero] ${rec.attractionTitle}` : rec.attractionTitle;

    if (!rec.hasMedia || !rec.imageUrl) {
      pushIssue(
        rec.lang,
        rec.pageUrl,
        label,
        rec.kind === 'hero' ? 'Missing hero image (no <img> or background-image).' : 'Missing ticket card image.',
        ''
      );
      continue;
    }

    if (PLACEHOLDER_URL_RE.test(rec.imageUrl)) {
      pushIssue(rec.lang, rec.pageUrl, label, 'Generic placeholder image detected in URL/filename.', rec.imageUrl);
    }

    const cachedEntry = imageCache.get(getImageCacheKey(rec.imageUrl));
    if (rec.mediaType === 'img') {
      const verifiedInCache = cachedEntry?.browserVerified && cachedEntry.naturalWidth > 100;
      if (!verifiedInCache && (!rec.complete || rec.naturalWidth <= 100)) {
        pushIssue(
          rec.lang,
          rec.pageUrl,
          label,
          `Image failed to load properly in browser (complete=${rec.complete}, naturalWidth=${rec.naturalWidth}px).`,
          rec.imageUrl
        );
      }
    }

    if (cachedEntry && cachedEntry.httpChecked && !cachedEntry.httpOk) {
      pushIssue(
        rec.lang,
        rec.pageUrl,
        label,
        `Image URL returned error (${cachedEntry.error || `HTTP ${cachedEntry.status}`}).`,
        rec.imageUrl
      );
    }

    // Alt text & relevance checks (for <img> elements)
    if (rec.mediaType === 'img') {
      if (!rec.alt) {
        pushIssue(rec.lang, rec.pageUrl, label, 'Missing alt text on image.', rec.imageUrl);
      } else if (GENERIC_ALT_RE.test(rec.alt)) {
        pushIssue(rec.lang, rec.pageUrl, label, `Generic non-descriptive alt text: "${rec.alt}".`, rec.imageUrl);
      }
    }

    const basePath = stripLangFromPath(rec.pageUrl);
    const isHomepageCard = rec.kind === 'card' && basePath === '/';
    const subjectKeywords = isHomepageCard
      ? extractKeywords(rec.attractionTitle, 3)
      : extractKeywords(`${rec.attractionTitle} ${rec.pageHeading} ${basePath}`);
    if (subjectKeywords.length > 0 && !/[\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(rec.attractionTitle)) {
      const filenamePart = getImageFilenamePart(rec.imageUrl);
      const filenameOpaque = isOpaqueImageFilename(filenamePart);
      const filenameMatches = !filenameOpaque && hasKeywordOverlap(subjectKeywords, filenamePart);
      const altMatches = rec.alt ? hasKeywordOverlap(subjectKeywords, rec.alt) : false;

      if (!altMatches && !filenameMatches) {
        if (!filenameOpaque && rec.alt) {
          pushIssue(
            rec.lang,
            rec.pageUrl,
            label,
            `Image mismatch: neither alt ("${rec.alt.slice(0, 60)}") nor filename ("${filenamePart.slice(0, 60)}") match [${subjectKeywords.slice(0, 4).join(', ')}].`,
            rec.imageUrl
          );
        } else if (rec.alt && rec.mediaType === 'img') {
          pushIssue(
            rec.lang,
            rec.pageUrl,
            label,
            `Alt text mismatch: "${rec.alt.slice(0, 70)}" does not match attraction/city keywords [${subjectKeywords.slice(0, 4).join(', ')}].`,
            rec.imageUrl
          );
        } else if (!filenameOpaque) {
          pushIssue(
            rec.lang,
            rec.pageUrl,
            label,
            `Image filename mismatch: "${filenamePart.slice(0, 70)}" does not match attraction/city keywords [${subjectKeywords.slice(0, 4).join(', ')}].`,
            rec.imageUrl
          );
        }
      }
    }
  }

  // CHECK 3: Cross-Language Image Consistency & Alt Translation
  const byCanonicalKey = new Map();
  for (const rec of allRecords) {
    if (!rec.hasMedia || !rec.imageUrl) continue;
    if (!byCanonicalKey.has(rec.canonicalKey)) byCanonicalKey.set(rec.canonicalKey, []);
    byCanonicalKey.get(rec.canonicalKey).push(rec);
  }

  for (const [canonKey, group] of byCanonicalKey.entries()) {
    const uniqueLangs = [...new Set(group.map((g) => g.lang))];
    if (uniqueLangs.length < 2) continue;

    // Pick majority (or English) image URL as reference
    const freq = new Map();
    for (const g of group) {
      const normImg = normalizeImageUrlForCompare(g.imageUrl);
      freq.set(normImg, (freq.get(normImg) || 0) + 1);
    }
    const enItem = group.find((g) => g.lang === 'en');
    const referenceNorm =
      [...freq.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ||
      (enItem ? normalizeImageUrlForCompare(enItem.imageUrl) : '');

    for (const g of group) {
      const normImg = normalizeImageUrlForCompare(g.imageUrl);
      const label = g.kind === 'hero' ? `[Hero] ${g.attractionTitle}` : g.attractionTitle;

      if (normImg !== referenceNorm) {
        pushIssue(
          g.lang,
          g.pageUrl,
          label,
          `Cross-language image mismatch for "${canonKey}": uses different image than other languages (expected: ${referenceNorm}).`,
          g.imageUrl
        );
      }

      if (g.mediaType === 'img' && g.alt) {
        // Script mismatch inside alt text
        const scriptIssue = hasOtherScriptMismatch(g.lang, g.alt);
        if (scriptIssue) {
          pushIssue(g.lang, g.pageUrl, label, `Alt translation issue: ${scriptIssue} ("${g.alt.slice(0, 70)}")`, g.imageUrl);
        }

        // Identical untranslated English alt text copied onto a non-English page
        if (
          g.lang !== 'en' &&
          enItem &&
          enItem.alt &&
          g.alt.toLowerCase() === enItem.alt.toLowerCase() &&
          g.alt.split(/\s+/).length >= 3 &&
          ENGLISH_ALT_HINT_RE.test(g.alt) &&
          !isWhitelistedUntranslatedAlt(g.lang, g.alt)
        ) {
          pushIssue(
            g.lang,
            g.pageUrl,
            label,
            `Untranslated alt text (identical to EN): "${g.alt.slice(0, 80)}".`,
            g.imageUrl
          );
        }
      }
    }
  }

  // CHECK 4: Automated Gemini Vision Verification (with persistent JSON cache)
  const visionCache = loadVisionCache();
  let visionCacheDirty = false;
  let visionCacheHits = 0;
  let visionApiCalls = 0;
  let visionIssues = 0;
  let visionErrors = 0;

  const visionTargetsByKey = new Map();
  const fileHashCache = new Map();
  for (const rec of allRecords) {
    if (!isSpecificAttractionSlot(rec)) continue;
    const localFile = resolveLocalImageFile(rec.imageUrl);
    if (!localFile) continue;

    let fileInfo = fileHashCache.get(localFile.filePath);
    if (!fileInfo) {
      fileInfo = computeFileHash(localFile.filePath);
      fileHashCache.set(localFile.filePath, fileInfo);
    }

    const attractionSlug = extractAttractionSlug(rec);
    const cacheKey = `${localFile.filename}::${fileInfo.hash}::${attractionSlug}`;
    const existing = visionTargetsByKey.get(cacheKey);
    if (!existing) {
      visionTargetsByKey.set(cacheKey, {
        cacheKey,
        localFile,
        buffer: fileInfo.buffer,
        attractionSlug,
        record: rec,
      });
    } else if (existing.record.lang !== 'en' && rec.lang === 'en') {
      existing.record = rec;
    } else if (existing.record.kind !== 'hero' && rec.kind === 'hero' && rec.lang === existing.record.lang) {
      existing.record = rec;
    }
  }

  const visionTargets = [...visionTargetsByKey.values()];
  const uncachedTargets = [];

  for (const target of visionTargets) {
    const cached = visionCache[target.cacheKey];
    if (cached && typeof cached.matches === 'boolean') {
      visionCacheHits++;
      target.verdict = cached;
    } else {
      uncachedTargets.push(target);
    }
  }

  if (uncachedTargets.length > 0 && !GEMINI_API_KEY) {
    console.log(
      `GEMINI_API_KEY not set — skipping Gemini Vision verification for ${uncachedTargets.length} uncached image/attraction pair(s) (reused ${visionCacheHits} cached verdict(s)).`
    );
  } else if (uncachedTargets.length > 0) {
    console.log(
      `Running Gemini Vision (${VISION_MODEL}) on ${uncachedTargets.length} uncached attraction image(s) (${visionCacheHits} cache hit(s), concurrency=${VISION_CONCURRENCY})...`
    );
    const ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    await runPool(uncachedTargets, VISION_CONCURRENCY, async (target) => {
      try {
        const verdict = await verifyAttractionImageWithGemini(ai, {
          buffer: target.buffer,
          mimeType: target.localFile.mimeType,
          attractionTitle: target.record.attractionTitle,
          attractionSlug: target.attractionSlug,
          pageUrl: target.record.pageUrl,
        });
        visionCache[target.cacheKey] = verdict;
        target.verdict = verdict;
        visionCacheDirty = true;
        visionApiCalls++;
        if (visionApiCalls % 10 === 0) {
          saveVisionCache(visionCache);
        }
      } catch (err) {
        visionErrors++;
        console.warn(
          `Gemini Vision error for ${target.cacheKey}: ${err?.message || err}`
        );
      }
    });
  } else {
    console.log(
      `Gemini Vision cache covered all ${visionCacheHits} attraction image pair(s) — 0 API calls needed.`
    );
  }

  if (visionCacheDirty) {
    saveVisionCache(visionCache);
    console.log(`Updated vision cache saved to ${VISION_CACHE_PATH}.`);
  }

  for (const target of visionTargets) {
    const verdict = target.verdict;
    if (!verdict) continue;
    if (verdict.matches && !verdict.isGenericCityFallback) continue;

    visionIssues++;
    const rec = target.record;
    const label = rec.kind === 'hero' ? `[Hero] ${rec.attractionTitle}` : rec.attractionTitle;
    const mismatchKind = verdict.isGenericCityFallback
      ? 'Generic city skyline/fallback detected'
      : 'Visual attraction mismatch detected';
    const actionHint = `Action: Replace "${target.localFile.filename}" with a verified photo of "${rec.attractionTitle}".`;
    const details = `${mismatchKind} (${verdict.confidence} confidence): Image depicts "${verdict.detectedSubject || 'unknown subject'}". ${verdict.reason || ''} ${actionHint}`.replace(
      /\s+/g,
      ' '
    );
    pushIssue(rec.lang, rec.pageUrl, label, `[Vision AI] ${details}`, rec.imageUrl);
  }

  const displayIssues = issues.map((i) => ({
    ...i,
    pageUrl: toDisplayUrl(i.pageUrl),
    imageUrl: i.imageUrl ? toDisplayUrl(i.imageUrl) : i.imageUrl,
  }));

  const hasIssues = displayIssues.length > 0;
  const stats = {
    timestamp,
    siteUrl: PUBLIC_SITE_URL,
    languages: languages.map((l) => l.code),
    pagesAudited,
    slotsChecked: allRecords.length,
    uniqueImageUrls: uniqueImageUrls.length,
    visionEnabled: Boolean(GEMINI_API_KEY),
    visionModel: VISION_MODEL,
    visionPairsTotal: visionTargets.length,
    visionCacheHits,
    visionApiCalls,
    visionErrors,
    visionIssues,
    totalIssues: displayIssues.length,
  };

  const jsonPath = path.join(REPORT_DIR, 'image-report.json');
  const htmlPath = path.join(REPORT_DIR, 'image-report.html');
  fs.writeFileSync(jsonPath, JSON.stringify({ stats, issues: displayIssues }, null, 2), 'utf8');
  fs.writeFileSync(htmlPath, buildHtmlReport({ issues: displayIssues, stats }), 'utf8');

  setGithubOutput('has_issues', hasIssues ? 'true' : 'false');
  setGithubOutput('report_html', htmlPath);
  setGithubOutput('report_json', jsonPath);

  console.log(
    `Image audit complete: pages=${pagesAudited}, slots=${allRecords.length}, unique_images=${uniqueImageUrls.length}, vision_new=${visionApiCalls}, vision_cached=${visionCacheHits}, vision_issues=${visionIssues}, vision_errors=${visionErrors}, issues=${issues.length}, has_issues=${hasIssues}`
  );
}

main().catch((err) => {
  console.error('Fatal image audit error:', err);
  process.exit(1);
});
