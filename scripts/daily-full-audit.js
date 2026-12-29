import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const SITE_URL = (process.env.SITE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const SITE_ORIGIN = new URL(SITE_URL).origin;
const SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./, '').toLowerCase();
const REPORT_DIR = path.resolve(process.env.REPORT_DIR || './audit-report');
const CONCURRENCY = Math.min(5, Math.max(4, Number.parseInt(process.env.CONCURRENCY || '5', 10) || 5));
const MAX_PAGES_PER_LANG = Math.max(10, Number.parseInt(process.env.MAX_PAGES_PER_LANG || '120', 10) || 120);
const LINK_TIMEOUT_MS = Math.max(5000, Number.parseInt(process.env.LINK_TIMEOUT_MS || '15000', 10) || 15000);
const LT_ENDPOINT = process.env.LANGUAGETOOL_URL || 'https://api.languagetool.org/v2/check';
const LT_DELAY_MS = Math.max(1500, Number.parseInt(process.env.LT_DELAY_MS || '3200', 10) || 3200);
const LT_MAX_BATCHES_PER_LANG = Math.max(1, Number.parseInt(process.env.LT_MAX_BATCHES_PER_LANG || '18', 10) || 18);
const LT_BATCH_MAX_CHARS = 3200;
const RUN_LANGUAGE_AUDIT = process.env.RUN_LANGUAGE_AUDIT === 'true';
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT || '';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';

const SKIP_EXTERNAL_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'instagram.com',
  'www.instagram.com',
  'twitter.com',
  'x.com',
  'tiktok.com',
  'www.tiktok.com',
  'youtube.com',
  'www.youtube.com',
  'linkedin.com',
  'www.linkedin.com',
  'pinterest.com',
  'www.pinterest.com',
  'wa.me',
  'whatsapp.com',
  't.me',
  'play.google.com',
  'apps.apple.com',
  'schema.org',
  'www.w3.org',
  'creativecommons.org',
  'policies.google.com',
  'support.google.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'firebase.google.com',
  'cloudflare.com',
]);

const STRIP_CACHE_PARAMS = new Set([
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

const STATIC_EXT_RE =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|cjs|json|xml|txt|pdf|zip|woff2?|ttf|eot|mp4|webm|mp3|wav)$/i;

const GENERIC_CTA_RE =
  /^(?:book\s*now|buy\s*(?:now|tickets?)|check\s*availability|view\s*(?:tickets?|details?|more|all|offers?)|see\s*(?:tickets?|prices?|details?|more)|get\s*tickets?|reserve|learn\s*more|read\s*more|more\s*info|details|official\s*tickets?|select|continue|open|visit\s*site|κλείστε|αγοράστε|δείτε\s*(?:εισιτήρια|τιμές|λεπτομέρειες)|περισσότερα|λεπτομέρειες|réserver|acheter|voir|buchen|kaufen|mehr|reservar|comprar|ver|prenota|acquista|vedi|boeken|bekijk|rezerwuj|kup|забронировать|купить|подробнее)[!.\s→›»]*$/i;

const INTERACTIVE_ALLOW_RE =
  /(?:tips?|details?|faq|accordion|expand|more|info|guide|highlights?|itinerary|included|what'?s\s*included|know\s*before|good\s*to\s*know|opening\s*hours|directions?|tickets?\s*info|compare|show|read|view|overview|about|rules?|reviews?|συμβουλ|λεπτομέρ|ερωτήσ|πληροφορ|περισσότερ|δείτε|διαβάστε|οδηγ|ώρες|περιλαμβάν|conseil|détail|astuce|hinweis|tipp|detalle|consejo|consigli|dettagl|dica|detalhe|wstęp|wskazówk|совет|подробн|вопрос)/i;

const INTERACTIVE_SKIP_RE =
  /(?:accept|reject|decline|consent|cookie|privacy|close|dismiss|cancel|submit|send|subscribe|newsletter|sign\s*in|log\s*in|login|logout|share|copy|print|download|language|locale|currency|switch\s*lang|dark\s*mode|light\s*mode|theme|back\s*to\s*top|scroll\s*to|menu|hamburger|search|clear|reset|αποδοχ|απόρριψ|κλείσιμο|ακύρωση|αποστολή|σύνδεση|κοινοποίηση|αντιγραφή|γλώσσα|νόμισμα|αναζήτηση)/i;

const KNOWN_LANG_CODES = new Set([
  'en', 'el', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl', 'ru', 'tr', 'ar', 'ja', 'zh', 'ko',
  'sv', 'da', 'no', 'fi', 'cs', 'hu', 'ro', 'bg', 'hr', 'sk', 'sl', 'uk', 'he', 'th', 'vi',
  'id', 'ca', 'sr', 'et', 'lv', 'lt',
]);

const LT_LANG_MAP = {
  en: 'en-US',
  el: 'el-GR',
  fr: 'fr',
  de: 'de-DE',
  es: 'es',
  it: 'it',
  pt: 'pt-PT',
  nl: 'nl',
  pl: 'pl-PL',
  ru: 'ru-RU',
  ca: 'ca-ES',
  ro: 'ro-RO',
  sv: 'sv',
  da: 'da-DK',
  sk: 'sk-SK',
  sl: 'sl-SI',
  uk: 'uk-UA',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ar: 'ar',
  tr: 'auto',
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
  'και', 'του', 'της', 'των', 'τον', 'την', 'στο', 'στη', 'στην', 'στον', 'στα', 'στις', 'στους',
  'από', 'για', 'με', 'εισιτήριο', 'εισιτήρια', 'ξενάγηση', 'πρόσβαση', 'ουρά', 'ουρές', 'χωρίς',
  'les', 'des', 'aux', 'pour', 'avec', 'dans', 'sur', 'par', 'billet', 'billets', 'visite', 'coupe', 'file',
  'der', 'die', 'das', 'und', 'mit', 'für', 'von', 'zum', 'zur', 'eintritt', 'führung', 'ohne', 'anstehen',
  'los', 'las', 'del', 'con', 'para', 'por', 'entrada', 'entradas', 'visita', 'sin', 'colas', 'cola',
  'gli', 'delle', 'degli', 'per', 'con', 'biglietto', 'biglietti', 'salta', 'fila', 'ingresso',
  'van', 'het', 'een', 'voor', 'met', 'naar', 'kaartjes', 'toegang', 'zonder', 'wachtrij',
]);

const BRAND_ALLOWLIST_RE =
  /\b(?:buysmarttickets|tiqets|getyourguide|viator|headout|klook|musement|civitatis|booking\.com|tripadvisor|whatsapp|paypal|apple\s*pay|google\s*pay|visa|mastercard|maestro|amex|euro|eur|usd|gbp|pdf|qr|wifi|wi-fi|faq|faqs|unesco|hop-on|hop-off|covid|gps)\b/gi;

const UNTRANSLATED_EN_PHRASES = [
  'skip-the-line',
  'skip the line',
  'timed entry',
  'free cancellation',
  'mobile voucher',
  'audio guide',
  'instant confirmation',
  'book now',
  'buy tickets',
  'check availability',
  'frequently asked questions',
  'opening hours',
  'best time to visit',
  'meeting point',
  'what is included',
  "what's included",
  'know before you go',
  'good to know',
  'read more',
  'show more',
  'view details',
  'learn more',
  'official ticket',
  'small group',
  'guided tour',
  'customer reviews',
  'refundable',
  'available daily',
  'wheelchair accessible',
  'print voucher',
  'flash your phone',
];

const BAD_TOURISM_TRANSLATIONS = {
  el: [
    { pattern: /παραλείψτε\s+τη\s+γραμμή|πήδημα\s+γραμμής|παράκαμψη\s+γραμμής/i, term: 'Skip-the-line', hint: 'Χρησιμοποιήστε "Χωρίς αναμονή στην ουρά" / "Παράκαμψη ουράς".' },
    { pattern: /χρονομετρημένη\s+είσοδος|είσοδος\s+με\s+χρονόμετρο/i, term: 'Timed entry', hint: 'Χρησιμοποιήστε "Είσοδος σε καθορισμένη ώρα".' },
    { pattern: /κινητό\s+κουπόνι|κουπόνι\s+κινητού/i, term: 'Mobile voucher', hint: 'Χρησιμοποιήστε "Ηλεκτρονικό εισιτήριο / voucher στο κινητό".' },
    { pattern: /ελεύθερη\s+ακύρωση/i, term: 'Free cancellation', hint: 'Χρησιμοποιήστε "Δωρεάν ακύρωση".' },
    { pattern: /οδηγός\s+ήχου(?!ς)/i, term: 'Audio guide', hint: 'Προτιμήστε "Ηχητικός οδηγός" / "Ακουστική ξενάγηση".' },
  ],
  fr: [
    { pattern: /sauter\s+la\s+ligne|saut\s+de\s+ligne/i, term: 'Skip-the-line', hint: 'Utilisez "coupe-file" / "accès prioritaire".' },
    { pattern: /entrée\s+chronométrée|entrée\s+minuté/i, term: 'Timed entry', hint: 'Utilisez "entrée à créneau horaire" / "entrée horodatée".' },
    { pattern: /bon\s+de\s+mobile|voucher\s+mobile\s+de/i, term: 'Mobile voucher', hint: 'Utilisez "billet mobile" / "bon d\'échange sur mobile".' },
    { pattern: /annulation\s+libre/i, term: 'Free cancellation', hint: 'Utilisez "annulation gratuite".' },
  ],
  de: [
    { pattern: /überspringen\s+sie\s+die\s+linie|linie\s+überspringen/i, term: 'Skip-the-line', hint: 'Nutzen Sie "ohne Anstehen" / "Schnelleinlass".' },
    { pattern: /kostenlose\s+stornierungsmöglichkeit\s+frei|freie\s+stornierung/i, term: 'Free cancellation', hint: 'Nutzen Sie "kostenlose Stornierung".' },
    { pattern: /mobiler\s+gutscheinschein|handy-bon/i, term: 'Mobile voucher', hint: 'Nutzen Sie "Mobile-Voucher" / "Handy-Ticket".' },
    { pattern: /zeitgesteuerter\s+eintrag/i, term: 'Timed entry', hint: 'Nutzen Sie "Zeitfenster-Ticket" / "Einlass mit Zeitfenster".' },
  ],
  es: [
    { pattern: /saltar\s+la\s+línea|salta\s+la\s+línea/i, term: 'Skip-the-line', hint: 'Usa "sin colas" / "acceso prioritario".' },
    { pattern: /entrada\s+cronometrada/i, term: 'Timed entry', hint: 'Usa "entrada con horario reservado" / "franja horaria".' },
    { pattern: /cancelación\s+libre/i, term: 'Free cancellation', hint: 'Usa "cancelación gratuita".' },
    { pattern: /vale\s+de\s+móvil/i, term: 'Mobile voucher', hint: 'Usa "entrada digital" / "voucher en el móvil".' },
  ],
  it: [
    { pattern: /saltare\s+la\s+linea|salta\s+la\s+linea/i, term: 'Skip-the-line', hint: 'Usa "salta la fila" / "salta-fila".' },
    { pattern: /ingresso\s+cronometrato/i, term: 'Timed entry', hint: 'Usa "ingresso a orario prestabilito" / "fascia oraria".' },
    { pattern: /cancellazione\s+libera/i, term: 'Free cancellation', hint: 'Usa "cancellazione gratuita".' },
    { pattern: /buono\s+del\s+cellulare/i, term: 'Mobile voucher', hint: 'Usa "voucher mobile" / "biglietto digitale".' },
  ],
  pt: [
    { pattern: /pular\s+a\s+linha|saltar\s+a\s+linha/i, term: 'Skip-the-line', hint: 'Use "sem filas" / "fura-fila".' },
    { pattern: /entrada\s+cronometrada/i, term: 'Timed entry', hint: 'Use "entrada com hora marcada".' },
    { pattern: /cancelamento\s+livre/i, term: 'Free cancellation', hint: 'Use "cancelamento gratuito".' },
  ],
  nl: [
    { pattern: /sla\s+de\s+lijn\s+over/i, term: 'Skip-the-line', hint: 'Gebruik "zonder wachtrij" / "snelle toegang".' },
    { pattern: /vrije\s+annulering/i, term: 'Free cancellation', hint: 'Gebruik "gratis annuleren".' },
    { pattern: /getimede\s+invoer/i, term: 'Timed entry', hint: 'Gebruik "toegang met tijdslot".' },
  ],
};

const PLACEHOLDER_BUG_RE = /(?:\{\{[^}]+\}\}|\[\[[^\]]+\]\]|\bundefined\b|\bNaN\b|\[object\s+Object\]|\blorem\s+ipsum\b|\bTODO:|\bFIXME:)/i;

const BOT_BLOCK_RE =
  /(?:just\s+a\s+moment|attention\s+required|access\s+denied|verify\s+you\s+are\s+human|security\s+check|cloudflare|perimeterx|datadome|robot\s+or\s+human|captcha|enable\s+javascript\s+and\s+cookies)/i;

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

const ATTRACTIONS_SYNONYMS = {
  acropolis: ['akropoli', 'akropolis', 'acropoli', 'acropole', 'akropol', 'parthenon'],
  colosseum: ['kolossaio', 'colosseo', 'colisee', 'coliseo', 'kolosseum', 'kolizey'],
  louvre: ['louvro', 'luvr', 'louvru'],
  eiffel: ['aifel', 'eifelturm', 'eyfelev'],
  vatican: ['vatikano', 'vaticano', 'vatikan', 'vatikana'],
  sagrada: ['familia', 'sagradas'],
  uffizi: ['oufitsi', 'ufitsi', 'uffits'],
  pantheon: ['pantheo', 'panteon', 'panteono'],
  alhambra: ['alambra', 'alhambras'],
  versailles: ['versallies', 'versal', 'versalles', 'versaglia'],
  rijksmuseum: ['rijks', 'raiksmuseum'],
  anne: ['frank'],
  vangogh: ['van', 'gogh', 'gkogk'],
  pompeii: ['pompiia', 'pompei', 'pompeya', 'pompeji'],
  doge: ['doges', 'ducale', 'dogen'],
  sainte: ['chapelle', 'ste'],
  notre: ['dame'],
  hermitage: ['ermitaz', 'ermitage'],
  prado: ['pranto'],
  duomo: ['ntouomo', 'dom'],
  tivoli: ['tivoli'],
  topkap: ['topkapi'],
  hagia: ['sophia', 'sofia', 'agia', 'ayasofya'],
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
    const u = new URL(rawUrl, SITE_ORIGIN);
    if (u.origin !== SITE_ORIGIN) return null;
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
    return u.toString();
  } catch {
    return null;
  }
}

function normalizeAffiliateCacheKey(rawUrl) {
  try {
    const u = new URL(rawUrl);
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) {
      if (STRIP_CACHE_PARAMS.has(key.toLowerCase())) {
        u.searchParams.delete(key);
      }
    }
    const sorted = [...u.searchParams.entries()].sort(([a, b]) => a.localeCompare(b));
    u.search = '';
    for (const [k, v] of sorted) u.searchParams.append(k, v);
    if (u.pathname.length > 1) {
      u.pathname = u.pathname.replace(/\/+$/, '');
    }
    return u.toString();
  } catch {
    return String(rawUrl).trim();
  }
}

function transliterateToLatin(input) {
  let out = String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // Greek digraphs before single letters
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

function extractKeywords(text) {
  const latin = transliterateToLatin(text);
  const tokens = latin
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 4 && !/^\d+$/.test(t) && !STOP_WORDS.has(t));
  return [...new Set(tokens)];
}

function containsNonLatinScript(text) {
  return /[\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0E00-\u0E7F\u0590-\u05FF]/.test(
    String(text || '')
  );
}

function checkKeywordMismatch(attractionTitle, finalUrl, destTitle) {
  if (!attractionTitle || attractionTitle.length < 4) return null;
  if (GENERIC_CTA_RE.test(attractionTitle.trim())) return null;
  // Skip mismatch heuristic for scripts without Latin transliteration (Arabic, CJK, Thai, Hebrew)
  if (containsNonLatinScript(attractionTitle)) return null;

  const titleKeywords = extractKeywords(attractionTitle);
  if (titleKeywords.length === 0) return null;

  let urlPath = '';
  try {
    const parsed = new URL(finalUrl);
    urlPath = `${parsed.hostname} ${decodeURIComponent(parsed.pathname)}`;
  } catch {
    urlPath = finalUrl;
  }

  const destHaystack = transliterateToLatin(`${urlPath} ${destTitle || ''}`).replace(/[^a-z0-9]+/g, ' ');
  const destCompact = destHaystack.replace(/\s+/g, '');

  // If destination returned a generic homepage or affiliate search root with no product slug, check title carefully
  if (!destCompact || BOT_BLOCK_RE.test(destTitle || '')) return null;

  for (const kw of titleKeywords) {
    if (destHaystack.includes(kw) || destCompact.includes(kw)) return null;
    // Check 4+ char prefix stem match for inflections/translations (e.g., acropoli/acropolis, colosseo/colosseum)
    const stem = kw.length >= 6 ? kw.slice(0, 5) : kw.slice(0, 4);
    if (stem.length >= 4 && destCompact.includes(stem)) return null;
    // Check curated attraction synonym map
    for (const [canonical, variants] of Object.entries(ATTRACTIONS_SYNONYMS)) {
      const group = [canonical, ...variants];
      if (group.some((g) => kw.includes(g) || g.includes(kw))) {
        if (group.some((g) => destCompact.includes(g))) return null;
      }
    }
  }

  return {
    titleKeywords: titleKeywords.slice(0, 5),
    destSample: `${urlPath}${destTitle ? ` | ${destTitle}` : ''}`.slice(0, 180),
  };
}

function extractTitleFromHtml(html) {
  if (!html) return '';
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = match ? match[1] : '';
  const ogMatch = !title.trim()
    ? html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
    : null;
  const raw = (title || (ogMatch ? ogMatch[1] : '')).replace(/\s+/g, ' ').trim();
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

async function fetchUrlCheck(url, timeoutMs = LINK_TIMEOUT_MS, readBody = true) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: readBody ? 'GET' : 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    let title = '';
    if (readBody) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html') || contentType.includes('xhtml')) {
        const text = await res.text();
        title = extractTitleFromHtml(text.slice(0, 200_000));
      } else {
        await res.body?.cancel?.().catch(() => {});
      }
    }
    return {
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      finalUrl: res.url || url,
      title,
      error: null,
    };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || /timeout|aborted/i.test(String(err?.message));
    return {
      ok: false,
      status: 0,
      finalUrl: url,
      title: '',
      error: isTimeout ? `Timeout after ${timeoutMs}ms` : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runner() {
    while (true) {
      const current = nextIndex++;
      if (current >= items.length) return;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runner());
  await Promise.all(workers);
  return results;
}

async function waitForSpaReady(page) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
  await page
    .waitForFunction(
      () => {
        const root = document.querySelector('#root') || document.querySelector('main') || document.body;
        return root && (root.innerText || '').trim().length > 40;
      },
      { timeout: 15000 }
    )
    .catch(() => {});
  await sleep(600);
}

async function scrollFullPage(page) {
  await page.evaluate(async () => {
    const maxHeight = Math.min(document.body.scrollHeight || 0, 25000);
    const step = Math.max(400, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y <= maxHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await sleep(350);
}

async function fetchSitemapUrls() {
  const urls = new Set();
  const res = await fetchUrlCheck(`${SITE_URL}/sitemap.xml`, 10000, false);
  if (!res.ok) return urls;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const xmlRes = await fetch(`${SITE_URL}/sitemap.xml`, { signal: controller.signal });
    if (!xmlRes.ok) return urls;
    const xml = await xmlRes.text();
    const matches = xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi);
    for (const m of matches) {
      const normalized = normalizeCrawlUrl(m[1].trim());
      if (normalized) urls.add(normalized);
    }
  } catch {
    // Ignore sitemap read errors
  } finally {
    clearTimeout(timer);
  }
  return urls;
}

async function detectLanguages(page) {
  const detected = new Map(); // code -> { code, entryUrl, label, switchStrategy }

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

  // 1) hreflang alternate tags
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

  // 2) <select> language selector
  const selects = await page.evaluate(() => {
    const list = [];
    document.querySelectorAll('select').forEach((sel, idx) => {
      const meta = `${sel.id} ${sel.name} ${sel.getAttribute('aria-label') || ''} ${sel.className || ''}`.toLowerCase();
      const options = Array.from(sel.options).map((o) => ({
        value: o.value,
        text: (o.textContent || '').trim(),
      }));
      const looksLikeLang =
        /lang|locale|idioma|sprache|langue|lingua|γλώσσα/.test(meta) ||
        options.filter((o) => /^[a-z]{2}(?:-[a-z]{2})?$/i.test(o.value)).length >= 2;
      if (looksLikeLang) {
        list.push({ idx, options });
      }
    });
    return list;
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

  // 3) Interactive language switcher dropdown/buttons in header/nav/footer
  const switcherCandidates = await page.evaluate(() => {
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
      const looksLikeSwitcher =
        /lang|locale|language|γλώσσ|sprache|langue|idioma|lingua/.test(meta) ||
        /^[A-Z]{2}$/.test(text) ||
        (text.length <= 24 && el.querySelector('svg') && /english|ελληνικά|français|deutsch|español|italiano|português|nederlands|polski|русский/i.test(text));
      if (looksLikeSwitcher) {
        out.push({
          text: text.slice(0, 40),
          ariaLabel: el.getAttribute('aria-label') || '',
          title: el.getAttribute('title') || '',
        });
      }
    });
    return out.slice(0, 6);
  });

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

  function guessCodeFromLabel(label) {
    const clean = String(label || '').trim().toLowerCase();
    if (!clean) return '';
    const direct = normalizeLangCode(clean);
    if (direct) return direct;
    const tokenMatch = clean.match(/\b([a-z]{2})\b/);
    if (tokenMatch && KNOWN_LANG_CODES.has(tokenMatch[1]) && clean.length <= 8) {
      return tokenMatch[1];
    }
    for (const [name, code] of Object.entries(LANG_NAME_TO_CODE)) {
      if (clean.includes(name)) return code;
    }
    return '';
  }

  for (const cand of switcherCandidates) {
    try {
      const locator = cand.ariaLabel
        ? page.locator(`[aria-label="${cand.ariaLabel.replace(/"/g, '\\"')}"]`).first()
        : cand.title
          ? page.locator(`[title="${cand.title.replace(/"/g, '\\"')}"]`).first()
          : page.locator('header button, nav button, footer button').filter({ hasText: cand.text }).first();
      if ((await locator.count()) === 0) continue;
      await locator.click({ timeout: 2500 }).catch(() => {});
      await sleep(300);

      const options = await page.evaluate(() => {
        const items = Array.from(
          document.querySelectorAll(
            '[role="menu"] a, [role="menu"] button, [role="listbox"] [role="option"], [class*="lang" i] a, [class*="lang" i] button, [class*="dropdown" i] a, [class*="dropdown" i] button'
          )
        );
        return items
          .map((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return null;
            return {
              tag: el.tagName.toLowerCase(),
              text: (el.innerText || '').trim().slice(0, 50),
              href: el.tagName.toLowerCase() === 'a' ? el.href : '',
              dataLang: el.getAttribute('data-lang') || el.getAttribute('lang') || el.getAttribute('hreflang') || '',
            };
          })
          .filter(Boolean);
      });

      for (const opt of options) {
        const code =
          normalizeLangCode(opt.dataLang) ||
          guessCodeFromLabel(opt.text) ||
          (opt.href ? normalizeLangCode(new URL(opt.href, SITE_ORIGIN).pathname.split('/').filter(Boolean)[0]) : '');
        if (!code) continue;
        if (opt.href && opt.href.startsWith(SITE_ORIGIN)) {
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

  // 4) Direct language links visible in header/nav/footer (e.g. /en, /el, /fr)
  const navLangLinks = await page.evaluate((origin) => {
    const out = [];
    document.querySelectorAll('a[href]').forEach((a) => {
      if (!a.href.startsWith(origin)) return;
      const hreflang = a.getAttribute('hreflang') || '';
      const dataLang = a.getAttribute('data-lang') || '';
      const pathSeg = new URL(a.href).pathname.split('/').filter(Boolean)[0] || '';
      const text = (a.innerText || '').trim();
      if (hreflang || dataLang || (/^[a-z]{2}(?:-[a-z]{2})?$/i.test(pathSeg) && new URL(a.href).pathname.split('/').filter(Boolean).length === 1)) {
        out.push({ href: a.href, hreflang, dataLang, pathSeg, text });
      }
    });
    return out;
  }, SITE_ORIGIN);
  for (const link of navLangLinks) {
    const code = normalizeLangCode(link.hreflang) || normalizeLangCode(link.dataLang) || normalizeLangCode(link.pathSeg);
    if (code) register(code, link.href, link.text || code.toUpperCase(), null);
  }

  // 5) Fallback to current <html lang>
  const htmlLang = await page.evaluate(() => document.documentElement.lang || '');
  const currentCode = normalizeLangCode(htmlLang) || 'en';
  if (!detected.has(currentCode)) {
    register(currentCode, SITE_URL, currentCode.toUpperCase(), null);
  } else if (!detected.get(currentCode).entryUrl) {
    detected.get(currentCode).entryUrl = SITE_URL;
  }

  return [...detected.values()];
}

async function switchToLanguage(page, langObj) {
  if (langObj.entryUrl) {
    await page.goto(langObj.entryUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForSpaReady(page);
    return langObj.entryUrl;
  }
  await page.goto(SITE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForSpaReady(page);

  const strat = langObj.switchStrategy;
  if (!strat) return SITE_URL;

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
  return normalizeCrawlUrl(page.url()) || SITE_URL;
}

async function extractPageData(page, pageUrl, langCode) {
  return page.evaluate(
    ({ currentUrl, lang, skipHostsArr, siteHost, genericCtaPattern }) => {
      const skipHosts = new Set(skipHostsArr);
      const genericCtaRe = new RegExp(genericCtaPattern, 'i');

      function cleanText(s) {
        return String(s || '').replace(/\s+/g, ' ').trim();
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
          // ignore invalid URLs
        }
      });

      // 2) External / Affiliate ticket cards
      const ticketCards = [];
      const seenLinks = new Set();
      document.querySelectorAll('a[href]').forEach((a) => {
        let u;
        try {
          u = new URL(a.href, window.location.origin);
        } catch {
          return;
        }
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
        const host = u.hostname.toLowerCase();
        const bareHost = host.replace(/^www\./, '');
        if (bareHost === siteHost || host === window.location.hostname.toLowerCase()) return;
        if (skipHosts.has(host) || skipHosts.has(bareHost)) return;
        if (host.endsWith('google.com') && u.pathname.startsWith('/maps')) return;

        // Deduplicate per page extraction
        const key = u.toString();
        if (seenLinks.has(key)) return;
        seenLinks.add(key);

        // Locate closest card container
        let card = null;
        let node = a;
        for (let depth = 0; depth < 7 && node && node !== document.body; depth++) {
          const tag = (node.tagName || '').toLowerCase();
          const cls = typeof node.className === 'string' ? node.className.toLowerCase() : '';
          if (
            tag === 'article' ||
            tag === 'li' ||
            /card|ticket|tour|offer|product|attraction|experience|listing|item/.test(cls)
          ) {
            const headingCount = node.querySelectorAll('h1, h2, h3, h4, h5').length;
            if (headingCount <= 2) {
              card = node;
              break;
            }
          }
          node = node.parentElement;
        }

        const linkText = cleanText(a.innerText || a.getAttribute('aria-label') || '');
        let attractionTitle = '';
        if (card) {
          const heading = card.querySelector('h2, h3, h4, h5, [class*="title" i], [class*="name" i]');
          if (heading) attractionTitle = cleanText(heading.innerText);
          if (!attractionTitle) {
            const img = card.querySelector('img[alt]');
            if (img) attractionTitle = cleanText(img.getAttribute('alt'));
          }
        }
        if (!attractionTitle || genericCtaRe.test(attractionTitle)) {
          const alt = a.querySelector('img[alt]')?.getAttribute('alt') || '';
          const aria = a.getAttribute('aria-label') || '';
          const titleAttr = a.getAttribute('title') || '';
          const candidates = [titleAttr, aria, alt, linkText].map(cleanText);
          attractionTitle = candidates.find((c) => c && !genericCtaRe.test(c)) || '';
        }

        ticketCards.push({
          pageUrl: currentUrl,
          lang,
          rawUrl: key,
          attractionTitle,
          linkText: linkText.slice(0, 80),
        });
      });

      // 3) Unique visible text snippets for language/grammar/terminology checks
      const snippets = [];
      const seenText = new Set();
      const selector = 'h1, h2, h3, h4, p, li, summary, button, a, dt, dd, blockquote, [role="tab"], [class*="tip" i], [class*="faq" i]';
      document.querySelectorAll(selector).forEach((el) => {
        if (el.closest('script, style, noscript, svg, code, pre')) return;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return;
        // Skip large wrapper containers whose text just aggregates children
        if (el.children.length > 6 && el.tagName.toLowerCase() !== 'p') return;
        const text = cleanText(el.innerText || '');
        if (!text || text.length < 4 || text.length > 1200) return;
        // Skip pure numbers, prices, symbols, URLs, emails
        if (/^[\d€$£¥.,:;\-+%/\s()★☆•→›»|]+$/.test(text)) return;
        if (/^https?:\/\//i.test(text) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return;
        if (seenText.has(text)) return;
        seenText.add(text);
        snippets.push({
          tag: el.tagName.toLowerCase(),
          text,
        });
      });

      return {
        internalLinks: [...internalLinks],
        ticketCards,
        snippets,
      };
    },
    {
      currentUrl: pageUrl,
      lang: langCode,
      skipHostsArr: [...SKIP_EXTERNAL_HOSTS],
      siteHost: SITE_HOST,
      genericCtaPattern: GENERIC_CTA_RE.source,
    }
  );
}

async function auditSeoOnPage(page, pageUrl, langCode, detectedLangCodes, urlStatusCache) {
  const issues = [];
  const meta = await page.evaluate(() => {
    const title = (document.title || '').trim();
    const descEl = document.querySelector('meta[name="description"]');
    const description = descEl ? (descEl.getAttribute('content') || '').trim() : '';
    const h1Els = Array.from(document.querySelectorAll('h1'));
    const h1Texts = h1Els.map((el) => (el.innerText || '').trim());
    const canonicalEls = Array.from(document.querySelectorAll('link[rel="canonical"]')).map((el) =>
      (el.getAttribute('href') || '').trim()
    );
    const hreflangEls = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map((el) => ({
      hreflang: (el.getAttribute('hreflang') || '').trim(),
      href: (el.getAttribute('href') || '').trim(),
    }));
    const htmlLang = (document.documentElement.lang || '').trim();
    return { title, description, h1Count: h1Els.length, h1Texts, canonicalEls, hreflangEls, htmlLang };
  });

  // <title> check (30-65 chars)
  if (!meta.title) {
    issues.push({ lang: langCode, pageUrl, check: 'Title', severity: 'HIGH', details: 'Missing or empty <title>.' });
  } else if (meta.title.length < 30 || meta.title.length > 65) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Title Length',
      severity: 'MEDIUM',
      details: `<title> length is ${meta.title.length} chars (expected 30-65): "${meta.title}"`,
    });
  }

  // meta description check (70-160 chars)
  if (!meta.description) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Meta Description',
      severity: 'HIGH',
      details: 'Missing or empty meta[name="description"].',
    });
  } else if (meta.description.length < 70 || meta.description.length > 160) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Meta Description Length',
      severity: 'MEDIUM',
      details: `meta[name="description"] length is ${meta.description.length} chars (expected 70-160): "${meta.description.slice(0, 140)}"`,
    });
  }

  // Exactly one <h1>
  if (meta.h1Count !== 1) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'H1 Count',
      severity: 'HIGH',
      details: `Found ${meta.h1Count} <h1> elements (expected exactly 1).`,
    });
  } else if (!meta.h1Texts[0]) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'H1 Empty',
      severity: 'HIGH',
      details: 'Single <h1> element is empty.',
    });
  }

  // Canonical check
  if (meta.canonicalEls.length === 0) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Canonical',
      severity: 'HIGH',
      details: 'Missing <link rel="canonical">.',
    });
  } else if (meta.canonicalEls.length > 1) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Canonical',
      severity: 'HIGH',
      details: `Multiple canonical tags found (${meta.canonicalEls.length}): ${meta.canonicalEls.join(', ')}`,
    });
  } else {
    const rawCanonical = meta.canonicalEls[0];
    if (!rawCanonical) {
      issues.push({ lang: langCode, pageUrl, check: 'Canonical', severity: 'HIGH', details: 'Canonical href is empty.' });
    } else {
      let canonicalUrl = '';
      try {
        const parsed = new URL(rawCanonical);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('Invalid protocol');
        canonicalUrl = parsed.toString();
      } catch {
        issues.push({
          lang: langCode,
          pageUrl,
          check: 'Canonical',
          severity: 'HIGH',
          details: `Canonical is not a valid absolute URL: "${rawCanonical}"`,
        });
      }
      if (canonicalUrl) {
        let statusEntry = urlStatusCache.get(canonicalUrl);
        if (!statusEntry) {
          statusEntry = await fetchUrlCheck(canonicalUrl, 10000, false);
          if (statusEntry.status === 405 || statusEntry.status === 403) {
            statusEntry = await fetchUrlCheck(canonicalUrl, 10000, true);
          }
          urlStatusCache.set(canonicalUrl, statusEntry);
        }
        if (!statusEntry.ok) {
          issues.push({
            lang: langCode,
            pageUrl,
            check: 'Canonical Broken',
            severity: 'HIGH',
            details: `Canonical URL returned ${statusEntry.status || statusEntry.error}: ${canonicalUrl}`,
          });
        }
      }
    }
  }

  // hreflang check
  if (meta.hreflangEls.length === 0) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Hreflang',
      severity: 'MEDIUM',
      details: 'No <link rel="alternate" hreflang="..."> tags found.',
    });
  } else {
    const seenHreflangs = new Set();
    let hasXDefault = false;
    let hasSelf = false;
    const normalizedCurrent = normalizeCrawlUrl(pageUrl);
    const coveredLangs = new Set();

    for (const h of meta.hreflangEls) {
      const code = h.hreflang.toLowerCase();
      if (!code || (code !== 'x-default' && !/^[a-z]{2}(?:-[a-z0-9]{2,4})?$/.test(code))) {
        issues.push({
          lang: langCode,
          pageUrl,
          check: 'Hreflang Invalid Code',
          severity: 'MEDIUM',
          details: `Invalid hreflang value: "${h.hreflang}" -> ${h.href}`,
        });
        continue;
      }
      if (seenHreflangs.has(code)) {
        issues.push({
          lang: langCode,
          pageUrl,
          check: 'Hreflang Duplicate',
          severity: 'MEDIUM',
          details: `Duplicate hreflang="${h.hreflang}" tag.`,
        });
      }
      seenHreflangs.add(code);

      if (code === 'x-default') hasXDefault = true;
      else coveredLangs.add(code.split('-')[0]);

      try {
        const parsed = new URL(h.href);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('Invalid protocol');
        const normalizedTarget = normalizeCrawlUrl(parsed.toString());
        if (normalizedTarget && normalizedTarget === normalizedCurrent) {
          hasSelf = true;
        }
      } catch {
        issues.push({
          lang: langCode,
          pageUrl,
          check: 'Hreflang Invalid URL',
          severity: 'HIGH',
          details: `Invalid absolute hreflang URL for "${h.hreflang}": "${h.href}"`,
        });
      }
    }

    if (!hasXDefault) {
      issues.push({
        lang: langCode,
        pageUrl,
        check: 'Hreflang x-default',
        severity: 'LOW',
        details: 'Missing hreflang="x-default" alternate tag.',
      });
    }
    if (!hasSelf) {
      issues.push({
        lang: langCode,
        pageUrl,
        check: 'Hreflang Self-Reference',
        severity: 'MEDIUM',
        details: `No self-referencing hreflang tag pointing back to ${normalizedCurrent || pageUrl}.`,
      });
    }
    for (const expectedLang of detectedLangCodes) {
      if (!coveredLangs.has(expectedLang)) {
        issues.push({
          lang: langCode,
          pageUrl,
          check: 'Hreflang Coverage',
          severity: 'MEDIUM',
          details: `Missing hreflang alternate for detected language "${expectedLang}".`,
        });
      }
    }
  }

  return issues;
}

async function interactWithPageControls(page, pageUrl, langCode, collectedCards, collectedSnippets, collectedLinks) {
  const candidates = await page.evaluate(
    ({ allowPattern, skipPattern }) => {
      const allowRe = new RegExp(allowPattern, 'i');
      const skipRe = new RegExp(skipPattern, 'i');
      const selector = 'button, summary, [role="tab"], [data-tab], [aria-expanded="false"], [data-accordion-trigger]';
      const nodes = Array.from(document.querySelectorAll(selector));
      const targets = [];
      nodes.forEach((el, domIndex) => {
        if (el.closest('a[href]')) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
        const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
        const aria = el.getAttribute('aria-label') || '';
        const title = el.getAttribute('title') || '';
        const cls = typeof el.className === 'string' ? el.className : '';
        const combined = `${text} ${aria} ${title} ${cls}`.trim();
        if (skipRe.test(`${text} ${aria} ${title}`)) return;
        const isSemantic =
          el.tagName.toLowerCase() === 'summary' ||
          el.getAttribute('role') === 'tab' ||
          el.getAttribute('aria-expanded') === 'false' ||
          el.hasAttribute('data-tab') ||
          el.hasAttribute('data-accordion-trigger');
        if (isSemantic || allowRe.test(combined)) {
          targets.push({ domIndex, key: `${el.tagName}:${text.slice(0, 60)}:${aria.slice(0, 40)}`, label: (text || aria || title).slice(0, 50) });
        }
      });
      return targets.slice(0, 45);
    },
    {
      allowPattern: INTERACTIVE_ALLOW_RE.source,
      skipPattern: INTERACTIVE_SKIP_RE.source,
    }
  );

  const clickedKeys = new Set();
  for (const target of candidates) {
    if (clickedKeys.has(target.key)) continue;
    clickedKeys.add(target.key);
    try {
      const selector = 'button, summary, [role="tab"], [data-tab], [aria-expanded="false"], [data-accordion-trigger]';
      const el = page.locator(selector).nth(target.domIndex);
      if ((await el.count()) === 0) continue;
      if (!(await el.isVisible().catch(() => false))) continue;

      const beforeUrl = page.url();
      await el.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
      await el.click({ timeout: 2500 }).catch(() => {});
      await sleep(260);

      // If click triggered an unexpected navigation away from current page, restore
      if (normalizeCrawlUrl(page.url()) !== normalizeCrawlUrl(beforeUrl)) {
        await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
        await waitForSpaReady(page);
        continue;
      }

      const delta = await extractPageData(page, pageUrl, langCode);
      for (const link of delta.internalLinks) collectedLinks.add(link);
      for (const card of delta.ticketCards) collectedCards.push(card);
      for (const snip of delta.snippets) collectedSnippets.push(snip);

      // Close modal/dialog if one opened so remaining controls stay clickable
      const hasDialog = (await page.locator('[role="dialog"]:visible').count().catch(() => 0)) > 0;
      if (hasDialog) {
        await page.keyboard.press('Escape').catch(() => {});
        await sleep(150);
      }
    } catch {
      // Ignore transient click errors on detached/animated elements
    }
  }
}

async function checkLanguageToolBatch(batchItems, ltLang) {
  const separator = '\n\n';
  let combined = '';
  const ranges = [];
  for (const item of batchItems) {
    const start = combined.length;
    combined += item.text;
    const end = combined.length;
    ranges.push({ start, end, item });
    combined += separator;
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const body = new URLSearchParams({
        text: combined,
        language: ltLang,
        disabledRules: 'WHITESPACE_RULE,EN_QUOTES,UPPERCASE_SENTENCE_START',
      });
      const res = await fetch(LT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal: controller.signal,
      });
      if (res.status === 429 || res.status >= 500) {
        await sleep(LT_DELAY_MS * attempt * 1.5);
        continue;
      }
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        return { unsupported: res.status === 400 && /language/i.test(errText), issues: [], error: `HTTP ${res.status}` };
      }
      const data = await res.json();
      const issues = [];
      for (const match of data.matches || []) {
        const offset = match.offset ?? 0;
        const length = match.length ?? 0;
        const range = ranges.find((r) => offset >= r.start && offset < r.end);
        if (!range) continue;

        const localOffset = offset - range.start;
        const flagged = range.item.text.slice(localOffset, localOffset + length);
        // Ignore allowlisted travel/brand tokens flagged as spelling errors
        if (
          (match.rule?.issueType === 'misspelling' || /MORFOLOGIK|HUNSPELL|SPELLER/i.test(match.rule?.id || '')) &&
          BRAND_ALLOWLIST_RE.test(flagged)
        ) {
          BRAND_ALLOWLIST_RE.lastIndex = 0;
          continue;
        }
        BRAND_ALLOWLIST_RE.lastIndex = 0;

        // Ignore single capitalized proper nouns flagged as misspellings in non-English text if they look like foreign names
        const suggestions = (match.replacements || []).slice(0, 3).map((r) => r.value).join(', ');
        issues.push({
          lang: range.item.lang,
          pageUrl: range.item.pageUrl,
          category: match.rule?.category?.name || match.rule?.issueType || 'Grammar/Spelling',
          excerpt: flagged || range.item.text.slice(Math.max(0, localOffset - 20), localOffset + 35),
          message: match.message || 'Language issue detected.',
          suggestion: suggestions || '—',
        });
      }
      return { unsupported: false, issues, error: null };
    } catch (err) {
      if (attempt === 3) {
        return { unsupported: false, issues: [], error: String(err?.message || err) };
      }
      await sleep(LT_DELAY_MS * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  return { unsupported: false, issues: [], error: 'Max retries exceeded' };
}

function runLocalLinguisticChecks(uniqueSnippetsByLang) {
  const issues = [];
  for (const [lang, items] of uniqueSnippetsByLang.entries()) {
    for (const item of items) {
      const text = item.text;
      // 1) Placeholder / broken interpolation tokens
      const phMatch = text.match(PLACEHOLDER_BUG_RE);
      if (phMatch) {
        issues.push({
          lang,
          pageUrl: item.pageUrl,
          category: 'Broken Text / Placeholder',
          excerpt: phMatch[0],
          message: 'Unresolved template variable or placeholder detected in rendered text.',
          suggestion: 'Fix translation key or data binding.',
        });
      }

      if (lang === 'en') continue;

      // 2) Untranslated English UI/tourism phrases on non-English pages
      const lower = text.toLowerCase();
      for (const phrase of UNTRANSLATED_EN_PHRASES) {
        const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(?:^|[^a-zA-Z])${escaped}(?:$|[^a-zA-Z])`, 'i');
        if (re.test(lower)) {
          issues.push({
            lang,
            pageUrl: item.pageUrl,
            category: 'Untranslated English',
            excerpt: phrase,
            message: `English phrase "${phrase}" appears on a "${lang.toUpperCase()}" page.`,
            suggestion: `Translate "${phrase}" into ${lang.toUpperCase()}.`,
          });
        }
      }

      // 3) Known awkward/literal tourism terminology translations
      const rules = BAD_TOURISM_TRANSLATIONS[lang] || [];
      for (const rule of rules) {
        const m = text.match(rule.pattern);
        if (m) {
          issues.push({
            lang,
            pageUrl: item.pageUrl,
            category: `Terminology (${rule.term})`,
            excerpt: m[0],
            message: `Awkward or literal translation for "${rule.term}".`,
            suggestion: rule.hint,
          });
        }
      }
    }
  }
  return issues;
}

async function runLanguageToolChecks(uniqueSnippetsByLang) {
  const issues = [];
  for (const [lang, items] of uniqueSnippetsByLang.entries()) {
    const ltLang = LT_LANG_MAP[lang];
    if (!ltLang) {
      console.log(`Skipping LanguageTool for unsupported language "${lang}".`);
      continue;
    }

    // Prioritize longer descriptive text, tips, FAQs, and headings first
    const ordered = [...items]
      .filter((it) => it.text.length >= 12)
      .sort((a, b) => b.text.length - a.text.length);

    const batches = [];
    let currentBatch = [];
    let currentLen = 0;
    for (const item of ordered) {
      const addLen = item.text.length + 2;
      if (currentBatch.length > 0 && currentLen + addLen > LT_BATCH_MAX_CHARS) {
        batches.push(currentBatch);
        currentBatch = [];
        currentLen = 0;
      }
      currentBatch.push(item);
      currentLen += addLen;
      if (batches.length >= LT_MAX_BATCHES_PER_LANG) break;
    }
    if (currentBatch.length > 0 && batches.length < LT_MAX_BATCHES_PER_LANG) {
      batches.push(currentBatch);
    }

    console.log(`LanguageTool [${lang} -> ${ltLang}]: checking ${batches.length} batch(es)...`);
    for (let i = 0; i < batches.length; i++) {
      if (i > 0) await sleep(LT_DELAY_MS);
      const res = await checkLanguageToolBatch(batches[i], ltLang);
      if (res.unsupported) {
        console.warn(`LanguageTool rejected language code "${ltLang}"; skipping remaining batches.`);
        break;
      }
      if (res.error) {
        console.warn(`LanguageTool batch warning (${lang} #${i + 1}): ${res.error}`);
      }
      issues.push(...res.issues);
    }
  }
  return issues;
}

function buildHtmlReport({ linkIssues, languageIssues, seoIssues, stats }) {
  const totalIssues = linkIssues.length + languageIssues.length + seoIssues.length;

  const linkRows = linkIssues.length
    ? linkIssues
        .map(
          (i) => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;color:${i.type === 'BROKEN' ? '#b91c1c' : '#b45309'};">${escapeHtml(i.type)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.lang.toUpperCase())}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;"><a href="${escapeHtml(i.pageUrl)}" style="color:#1d4ed8;">${escapeHtml(i.pageUrl)}</a></td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.attractionTitle || '—')}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;word-break:break-all;"><a href="${escapeHtml(i.finalUrl || i.rawUrl)}" style="color:#1d4ed8;">${escapeHtml(i.finalUrl || i.rawUrl)}</a></td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.details)}</td>
      </tr>`
        )
        .join('')
    : `<tr><td colspan="6" style="padding:12px;border:1px solid #e2e8f0;color:#15803d;">✅ No broken links or keyword mismatches found.</td></tr>`;

  const languageRows = !stats.runLanguageAudit
    ? `<tr><td colspan="6" style="padding:12px;border:1px solid #e2e8f0;color:#475569;">⏭️ Skipped on weekday fast run (runs every Sunday at 04:30 EET or on manual dispatch).</td></tr>`
    : languageIssues.length
      ? languageIssues
          .map(
            (i) => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.lang.toUpperCase())}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">${escapeHtml(i.category)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;"><a href="${escapeHtml(i.pageUrl)}" style="color:#1d4ed8;">${escapeHtml(i.pageUrl)}</a></td>
        <td style="padding:8px;border:1px solid #e2e8f0;"><code>${escapeHtml(i.excerpt)}</code></td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.message)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;color:#0f766e;">${escapeHtml(i.suggestion)}</td>
      </tr>`
          )
          .join('')
      : `<tr><td colspan="6" style="padding:12px;border:1px solid #e2e8f0;color:#15803d;">✅ No language, grammar, or terminology issues found.</td></tr>`;

  const seoRows = seoIssues.length
    ? seoIssues
        .map(
          (i) => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.lang.toUpperCase())}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;color:${i.severity === 'HIGH' ? '#b91c1c' : i.severity === 'MEDIUM' ? '#b45309' : '#475569'};">${escapeHtml(i.severity)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.check)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;"><a href="${escapeHtml(i.pageUrl)}" style="color:#1d4ed8;">${escapeHtml(i.pageUrl)}</a></td>
        <td style="padding:8px;border:1px solid #e2e8f0;">${escapeHtml(i.details)}</td>
      </tr>`
        )
        .join('')
    : `<tr><td colspan="5" style="padding:12px;border:1px solid #e2e8f0;color:#15803d;">✅ No SEO issues found.</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Daily Full Site Audit Report - BuySmartTickets.com</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:24px;">
  <div style="max-width:1100px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:24px;">
    <h1 style="margin:0 0 8px 0;font-size:22px;color:#0f172a;">🚨 Daily Full Site Audit Report - BuySmartTickets.com</h1>
    <p style="margin:0 0 18px 0;font-size:13px;color:#475569;">
      Run time (UTC): <strong>${escapeHtml(stats.timestamp)}</strong> &nbsp;|&nbsp;
      Languages: <strong>${escapeHtml(stats.languages.join(', ').toUpperCase())}</strong> &nbsp;|&nbsp;
      Pages audited: <strong>${stats.pagesAudited}</strong> &nbsp;|&nbsp;
      Unique affiliate destinations checked: <strong>${stats.uniqueAffiliateUrls}</strong> &nbsp;|&nbsp;
      Language audit: <strong>${stats.runLanguageAudit ? `ENABLED (${stats.uniqueSnippets} unique snippets)` : 'SKIPPED (Links + SEO fast mode)'}</strong> &nbsp;|&nbsp;
      Total issues: <strong style="color:#b91c1c;">${totalIssues}</strong>
    </p>

    <h2 style="font-size:17px;margin:24px 0 10px 0;color:#1e293b;">1. Broken / Mismatch Links (${linkIssues.length})</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:8px;border:1px solid #e2e8f0;">Type</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Lang</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Source Page</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Attraction</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Destination URL</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Details</th>
        </tr>
      </thead>
      <tbody>${linkRows}</tbody>
    </table>

    <h2 style="font-size:17px;margin:28px 0 10px 0;color:#1e293b;">2. Language / Grammar / Terminology Issues (${languageIssues.length})</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:8px;border:1px solid #e2e8f0;">Lang</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Category</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Page</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Flagged Text</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Issue</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Suggestion</th>
        </tr>
      </thead>
      <tbody>${languageRows}</tbody>
    </table>

    <h2 style="font-size:17px;margin:28px 0 10px 0;color:#1e293b;">3. SEO Issues (${seoIssues.length})</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:8px;border:1px solid #e2e8f0;">Lang</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Severity</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Check</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Page</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Details</th>
        </tr>
      </thead>
      <tbody>${seoRows}</tbody>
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
    `Starting Daily Full Site Audit for ${SITE_URL} (concurrency=${CONCURRENCY}, runLanguageAudit=${RUN_LANGUAGE_AUDIT})`
  );

  const sitemapUrls = await fetchSitemapUrls();
  console.log(`Discovered ${sitemapUrls.size} URL(s) from sitemap.xml.`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: USER_AGENT,
    viewport: { width: 1440, height: 900 },
  });

  const urlStatusCache = new Map(); // canonical / SEO URL -> status entry
  const affiliateCache = new Map(); // normalized affiliate URL -> check result
  const allTicketCards = [];
  const uniqueSnippetsByLang = new Map(); // lang -> Map<text, snippetObj>
  const seoIssues = [];
  const visitedGlobal = new Set(); // `${lang}::${url}`
  let pagesAudited = 0;
  let languages = [];

  try {
    const page = await context.newPage();
    await page.goto(SITE_URL, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await waitForSpaReady(page);

    languages = await detectLanguages(page);
    const detectedLangCodes = languages.map((l) => l.code);
    console.log(`Detected languages (${languages.length}): ${detectedLangCodes.join(', ')}`);

    for (const langObj of languages) {
      const lang = langObj.code;
      if (!uniqueSnippetsByLang.has(lang)) uniqueSnippetsByLang.set(lang, new Map());
      const langSnippetMap = uniqueSnippetsByLang.get(lang);

      const entryUrl = await switchToLanguage(page, langObj);
      const queue = [entryUrl];
      const queued = new Set([entryUrl]);

      // Seed sitemap URLs matching this language prefix (or unprefixed default pages)
      for (const sUrl of sitemapUrls) {
        const seg = new URL(sUrl).pathname.split('/').filter(Boolean)[0] || '';
        const segLang = normalizeLangCode(seg);
        if (segLang === lang || (!segLang && lang === (languages[0]?.code || 'en'))) {
          if (!queued.has(sUrl)) {
            queued.add(sUrl);
            queue.push(sUrl);
          }
        }
      }

      let langPageCount = 0;
      while (queue.length > 0 && langPageCount < MAX_PAGES_PER_LANG) {
        const targetUrl = queue.shift();
        const visitKey = `${lang}::${targetUrl}`;
        if (visitedGlobal.has(visitKey)) continue;
        visitedGlobal.add(visitKey);
        langPageCount++;
        pagesAudited++;

        console.log(`[${lang.toUpperCase()}] (${langPageCount}) Auditing ${targetUrl}`);
        try {
          if (normalizeCrawlUrl(page.url()) !== targetUrl) {
            await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
            await waitForSpaReady(page);
          }

          // 1) SEO Audit on rendered page
          const pageSeoIssues = await auditSeoOnPage(page, targetUrl, lang, detectedLangCodes, urlStatusCache);
          seoIssues.push(...pageSeoIssues);

          // 2) Full scroll to trigger lazy-loaded sections
          await scrollFullPage(page);

          // 3) Collect baseline content & interactive content
          const discoveredLinks = new Set();
          const pageCards = [];
          const pageSnippets = [];

          const baseData = await extractPageData(page, targetUrl, lang);
          for (const l of baseData.internalLinks) discoveredLinks.add(l);
          pageCards.push(...baseData.ticketCards);
          pageSnippets.push(...baseData.snippets);

          await interactWithPageControls(page, targetUrl, lang, pageCards, pageSnippets, discoveredLinks);

          // Deduplicate cards per page
          const pageCardSeen = new Set();
          for (const card of pageCards) {
            const cKey = `${card.pageUrl}|${card.rawUrl}|${card.attractionTitle}`;
            if (!pageCardSeen.has(cKey)) {
              pageCardSeen.add(cKey);
              allTicketCards.push(card);
            }
          }

          // Deduplicate text snippets per language only when language audit is enabled
          if (RUN_LANGUAGE_AUDIT) {
            for (const snip of pageSnippets) {
              if (!langSnippetMap.has(snip.text)) {
                langSnippetMap.set(snip.text, {
                  lang,
                  pageUrl: targetUrl,
                  tag: snip.tag,
                  text: snip.text,
                });
              }
            }
          }

          // Enqueue newly discovered internal links belonging to the same language scope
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
          console.warn(`[${lang.toUpperCase()}] Page error on ${targetUrl}: ${err?.message || err}`);
          seoIssues.push({
            lang,
            pageUrl: targetUrl,
            check: 'Page Render',
            severity: 'HIGH',
            details: `Failed to render page in headless Chromium: ${String(err?.message || err)}`,
          });
        }
      }
    }
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  // 1) Affiliate / External Link Checks with normalized cache & concurrency 4-5
  const uniqueCacheKeys = [];
  const cacheKeyToSampleUrl = new Map();
  for (const card of allTicketCards) {
    const key = normalizeAffiliateCacheKey(card.rawUrl);
    if (!cacheKeyToSampleUrl.has(key)) {
      cacheKeyToSampleUrl.set(key, card.rawUrl);
      uniqueCacheKeys.push(key);
    }
  }

  console.log(
    `Checking ${uniqueCacheKeys.length} unique normalized affiliate destination(s) from ${allTicketCards.length} card link(s) (concurrency=${CONCURRENCY})...`
  );
  await runPool(uniqueCacheKeys, CONCURRENCY, async (cacheKey) => {
    const sampleUrl = cacheKeyToSampleUrl.get(cacheKey);
    const result = await fetchUrlCheck(sampleUrl, LINK_TIMEOUT_MS, true);
    affiliateCache.set(cacheKey, result);
  });

  const linkIssues = [];
  const seenLinkIssues = new Set();
  for (const card of allTicketCards) {
    const cacheKey = normalizeAffiliateCacheKey(card.rawUrl);
    const res = affiliateCache.get(cacheKey);
    if (!res) continue;

    // Report hard failures (404, 410, 5xx, timeout, network error); skip benign 403/429 bot shields
    const isHardBroken =
      res.status === 404 ||
      res.status === 410 ||
      res.status >= 500 ||
      (res.status === 0 && Boolean(res.error));

    if (isHardBroken) {
      const issueKey = `BROKEN|${card.lang}|${card.pageUrl}|${cacheKey}`;
      if (!seenLinkIssues.has(issueKey)) {
        seenLinkIssues.add(issueKey);
        linkIssues.push({
          type: 'BROKEN',
          lang: card.lang,
          pageUrl: card.pageUrl,
          attractionTitle: card.attractionTitle,
          rawUrl: card.rawUrl,
          finalUrl: res.finalUrl,
          details: res.status ? `HTTP ${res.status}` : res.error,
        });
      }
      continue;
    }

    if (res.ok) {
      const mismatch = checkKeywordMismatch(card.attractionTitle, res.finalUrl, res.title);
      if (mismatch) {
        const issueKey = `MISMATCH|${card.lang}|${card.pageUrl}|${cacheKey}|${card.attractionTitle}`;
        if (!seenLinkIssues.has(issueKey)) {
          seenLinkIssues.add(issueKey);
          linkIssues.push({
            type: 'MISMATCH',
            lang: card.lang,
            pageUrl: card.pageUrl,
            attractionTitle: card.attractionTitle,
            rawUrl: card.rawUrl,
            finalUrl: res.finalUrl,
            details: `No keyword match for [${mismatch.titleKeywords.join(', ')}] in destination (${mismatch.destSample})`,
          });
        }
      }
    }
  }

  // 2) Language, Grammar, Syntax & Tourism Terminology checks (Sundays or manual dispatch only)
  let totalUniqueSnippets = 0;
  const languageIssues = [];
  if (RUN_LANGUAGE_AUDIT) {
    const snippetArraysByLang = new Map();
    for (const [lang, map] of uniqueSnippetsByLang.entries()) {
      const arr = [...map.values()];
      totalUniqueSnippets += arr.length;
      snippetArraysByLang.set(lang, arr);
    }

    const localLangIssues = runLocalLinguisticChecks(snippetArraysByLang);
    const ltIssues = await runLanguageToolChecks(snippetArraysByLang);

    const seenLangIssues = new Set();
    for (const issue of [...localLangIssues, ...ltIssues]) {
      const key = `${issue.lang}|${issue.category}|${issue.excerpt}|${issue.message}`;
      if (!seenLangIssues.has(key)) {
        seenLangIssues.add(key);
        languageIssues.push(issue);
      }
    }
  } else {
    console.log('RUN_LANGUAGE_AUDIT is false — skipping LanguageTool and linguistic checks.');
  }

  // Deduplicate SEO issues
  const uniqueSeoIssues = [];
  const seenSeoIssues = new Set();
  for (const issue of seoIssues) {
    const key = `${issue.lang}|${issue.pageUrl}|${issue.check}|${issue.details}`;
    if (!seenSeoIssues.has(key)) {
      seenSeoIssues.add(key);
      uniqueSeoIssues.push(issue);
    }
  }

  const hasIssues = linkIssues.length > 0 || languageIssues.length > 0 || uniqueSeoIssues.length > 0;
  const stats = {
    timestamp,
    siteUrl: SITE_URL,
    runLanguageAudit: RUN_LANGUAGE_AUDIT,
    languages: languages.map((l) => l.code),
    pagesAudited,
    uniqueAffiliateUrls: uniqueCacheKeys.length,
    uniqueSnippets: totalUniqueSnippets,
    counts: {
      links: linkIssues.length,
      language: languageIssues.length,
      seo: uniqueSeoIssues.length,
    },
  };

  const jsonPath = path.join(REPORT_DIR, 'report.json');
  const htmlPath = path.join(REPORT_DIR, 'report.html');
  fs.writeFileSync(
    jsonPath,
    JSON.stringify({ stats, linkIssues, languageIssues, seoIssues: uniqueSeoIssues }, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    htmlPath,
    buildHtmlReport({ linkIssues, languageIssues, seoIssues: uniqueSeoIssues, stats }),
    'utf8'
  );

  setGithubOutput('has_issues', hasIssues ? 'true' : 'false');
  setGithubOutput('report_html', htmlPath);
  setGithubOutput('report_json', jsonPath);

  console.log(
    `Audit complete: pages=${pagesAudited}, links=${linkIssues.length}, language=${languageIssues.length}, seo=${uniqueSeoIssues.length}, has_issues=${hasIssues}`
  );
}

main().catch((err) => {
  console.error('Fatal audit error:', err);
  process.exit(1);
});
