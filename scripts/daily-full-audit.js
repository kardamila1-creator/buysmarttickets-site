import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PUBLIC_SITE_URL = (process.env.SITE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const BASE_URL = (process.env.BASE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const BASE_ORIGIN = new URL(BASE_URL).origin;
const BASE_HOST = new URL(BASE_URL).hostname.replace(/^www\./, '').toLowerCase();
const PUBLIC_ORIGIN = new URL(PUBLIC_SITE_URL).origin;
const PUBLIC_HOST = new URL(PUBLIC_SITE_URL).hostname.replace(/^www\./, '').toLowerCase();
const IS_LOCAL_AUDIT = BASE_ORIGIN !== PUBLIC_ORIGIN;
const REPORT_DIR = path.resolve(process.env.REPORT_DIR || './audit-report');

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

function toDisplayText(text) {
  if (!text || !IS_LOCAL_AUDIT) return text;
  return String(text).replaceAll(BASE_ORIGIN, PUBLIC_ORIGIN);
}

const PAGE_CONCURRENCY = Math.max(1, Number.parseInt(process.env.PAGE_CONCURRENCY || '6', 10) || 6);
const LINK_CONCURRENCY = Math.max(4, Number.parseInt(process.env.LINK_CONCURRENCY || process.env.CONCURRENCY || '8', 10) || 8);
const MAX_PAGES = Math.max(50, Number.parseInt(process.env.MAX_PAGES || '10000', 10) || 10000);
const PAGE_TIMEOUT_MS = Math.max(6000, Number.parseInt(process.env.PAGE_TIMEOUT_MS || '15000', 10) || 15000);
const LINK_TIMEOUT_MS = Math.max(4000, Number.parseInt(process.env.LINK_TIMEOUT_MS || '10000', 10) || 10000);

const LT_ENDPOINT = process.env.LANGUAGETOOL_URL || 'https://api.languagetool.org/v2/check';
const LT_BATCH_MAX_CHARS = 1500;
const LT_DELAY_MS = Math.max(1500, Number.parseInt(process.env.LT_DELAY_MS || '3100', 10) || 3100);
const LT_MAX_BATCHES_PER_LANG = Math.max(1, Number.parseInt(process.env.LT_MAX_BATCHES_PER_LANG || '25', 10) || 25);

const RUN_LANGUAGE_AUDIT = process.env.RUN_LANGUAGE_AUDIT === 'true';
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT || '';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';

const BLOCKED_RESOURCE_TYPES = new Set(['image', 'media', 'font', 'stylesheet']);

const BLOCKED_TRACKER_HOST_RE =
  /(?:googletagmanager\.com|google-analytics\.com|doubleclick\.net|googlesyndication\.com|hotjar\.com|clarity\.ms|connect\.facebook\.net|analytics\.tiktok\.com|sentry\.io|intercom\.io|crisp\.chat)/i;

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
  /^(?:book\s*now|buy\s*(?:now|tickets?)|check\s*(?:live\s*)?(?:price|prices|rates?|availability)|view\s*(?:live\s*)?(?:rates?|prices?|availability|tickets?|details?|more|all|offers?)|see\s*(?:live\s*)?(?:tickets?|prices?|rates?|availability|details?|more)|get\s*tickets?|reserve(?:\s*now)?|learn\s*more|read\s*more|more\s*info|details|official\s*tickets?|select|continue|open|visit\s*site|live[\s-]*(?:rates?|prices?|preise)(?:\s*(?:&|and|\/|\+)\s*(?:availability|verfügbarkeit))?|κλείστε|αγοράστε|έλεγχος\s*(?:live\s*)?(?:τιμής|τιμών|διαθεσιμότητας)|δείτε\s*(?:live\s*)?(?:εισιτήρια|τιμές|διαθεσιμότητα|λεπτομέρειες)|περισσότερα|λεπτομέρειες|réserver|acheter|voir(?:\s*(?:les\s*)?(?:tarifs?|prix|disponibilités?))?|buchen|kaufen|mehr|verfügbarkeit|reservar|comprar|ver(?:\s*(?:precios?|tarifas?|disponibilidad|ofertas?))?|prenota|acquista|verifica\s*(?:prezzi|disponibilità)|vedi(?:\s*(?:prezzi|biglietti|dettagli))?|prezzi\s*live|controlla\s*disponibilità|boeken|bekijk|rezerwuj|kup|забронировать|купить|подробнее)[!.\s→›»]*$/i;

const CTA_SUBSTRING_RE =
  /(?:view\s+live\s+rates|live\s+rates\s*(?:&|and)\s*availability|check\s+live\s+(?:price|rates)|check\s+availability|έλεγχος\s+live\s+τιμ|δείτε\s+live\s+τιμ|ver\s+precios|voir\s+tarifs|live[\s-]+preise|verifica\s+prezzi|prezzi\s+live|controlla\s+disponibilit)/i;

const NO_RESULTS_RE =
  /(?:no\s+results?\s+found|no\s+results?\s+for\b|0\s+results?\s+found|we\s+couldn['’]t\s+find\s+any|couldn['’]t\s+find\s+any\s+(?:results?|activities|tours|tickets)|no\s+(?:activities|tours|tickets|experiences)\s+found|δεν\s+βρέθηκαν\s+αποτελέσματα|no\s+se\s+encontraron\s+resultados|sin\s+resultados|aucun\s+r[eé]sultat|keine\s+ergebnisse|nessun\s+risultato)/i;

function isCtaLikeText(raw) {
  const text = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!text) return true;
  if (GENERIC_CTA_RE.test(text)) return true;
  if (text.length <= 65 && CTA_SUBSTRING_RE.test(text)) return true;
  return false;
}

function slugToHumanTitle(urlStr) {
  try {
    const u = new URL(urlStr);
    const parts = u.pathname.split('/').filter(Boolean);
    const nonLang = parts.filter((seg, idx) => !(idx === 0 && normalizeLangCode(seg)));
    const rawSlug = nonLang[nonLang.length - 1] || '';
    if (!rawSlug) return '';
    return decodeURIComponent(rawSlug)
      .replace(/\.(?:html?|php)$/i, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  } catch {
    return '';
  }
}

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
  /(?:^|[^\p{L}\p{N}])(?:buysmarttickets|tiqets|getyourguide|viator|headout|klook|musement|civitatis|booking\.com|tripadvisor|whatsapp|paypal|apple\s*pay|google\s*pay|visa|mastercard|maestro|amex|euro|eur|usd|gbp|pdf|qr|wifi|wi-fi|faq|faqs|unesco|hop-on|hop-off|covid|gps|schönbrunn|schonbrunn|gaudí|gaudi|keukenhof|citypass|turbopass|gocity|go\s*city|museumpass|vienna\s*pass|paris\s*pass|rome\s*pass|barcelona\s*card|omnipass|i\s*amsterdam|teamlab|matcha|alla|del|dell|do|dos|ji|mudéjar|mudejar|manuelina|waterbus|aperitivos|stained\s+glass|e-ticket|voucher|street|mobile|show)(?:$|[^\p{L}\p{N}])/iu;

const LANGUAGE_AUDIT_IGNORE_TERMS = new Set([
  'teamlab',
  'matcha',
  'alla',
  'del',
  'dell',
  'do',
  'dos',
  'ji',
  'mudéjar',
  'mudejar',
  'manuelina',
  'waterbus',
  'aperitivos',
  'stained glass',
  'e-ticket',
  'voucher',
  'street',
  'mobile',
  'show',
  'd',
  'de',
  'of',
  'the',
  'at',
  'im',
  'γευσιγνωσίες',
  'métro et musées',
  'jetée',
]);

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

const PLACEHOLDER_BUG_RE =
  /(?:\{\{[^}]+\}\}|\[\[[^\]]+\]\]|\bundefined\b|\bNaN\b|\[object\s+Object\]|\blorem\s+ipsum\b|\bTODO:|\bFIXME:)/i;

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
  vangogh: ['van', 'gogh', 'gkogk'],
  pompeii: ['pompiia', 'pompei', 'pompeya', 'pompeji'],
  doge: ['doges', 'ducale', 'dogen'],
  sainte: ['chapelle', 'ste'],
  notre: ['dame'],
  hermitage: ['ermitaz', 'ermitage'],
  duomo: ['ntouomo', 'dom'],
  topkapi: ['topkap'],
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

function inferLangFromUrl(urlStr, fallback = 'en') {
  try {
    const u = new URL(urlStr);
    const first = u.pathname.split('/').filter(Boolean)[0] || '';
    const code = normalizeLangCode(first);
    if (code) return code;
    const qp = normalizeLangCode(u.searchParams.get('lang') || u.searchParams.get('locale'));
    if (qp) return qp;
  } catch {
    // ignore
  }
  return fallback;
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

function normalizeAffiliateCacheKey(rawUrl) {
  try {
    const u = new URL(rawUrl);
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) {
      if (STRIP_CACHE_PARAMS.has(key.toLowerCase())) {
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
    return String(rawUrl).trim();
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

function extractSearchQueryFromUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    const params = parsed.searchParams;
    const queryKeys = ['query', 'q', 'text', 'search', 'keyword', 'keywords', 'searchterm', 'term', 's'];
    for (const k of queryKeys) {
      const val = params.get(k);
      if (val && val.trim()) {
        return { isSearchUrl: true, query: val.trim() };
      }
    }
    const isSearchPath = /(?:\/search\b|\/srp\b|\/find\b)/i.test(parsed.pathname);
    return { isSearchUrl: isSearchPath, query: '' };
  } catch {
    return { isSearchUrl: false, query: '' };
  }
}

const KLOOK_SLUG_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'your', 'that', 'this',
  'ticket', 'tickets', 'pass', 'passes', 'tour', 'tours', 'day', 'days',
  'hour', 'hours', 'entry', 'entrance', 'admission', 'fast', 'track', 'skip',
  'line', 'lines', 'timed', 'priority', 'access', 'guided', 'audio', 'guide',
  'free', 'mobile', 'voucher', 'official', 'booking', 'book', 'buy', 'best',
  'half', 'full', 'private', 'small', 'group', 'combo', 'bundle', 'visit',
  'explore', 'experience', 'view', 'views', 'city', 'card', 'plus', 'all',
  'one', 'two', 'three', 'top', 'new', 'old', 'of', 'in', 'at', 'on', 'to',
  'de', 'del', 'la', 'le', 'les', 'des', 'aux', 'du', 'van', 'het', 'een',
  'der', 'die', 'das', 'und', 'mit', 'von', 'zum', 'zur', 'las', 'los', 'con',
  'por', 'para', 'gli', 'per',
]);

function isKlookUrl(urlStr) {
  if (!urlStr) return false;
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return host === 'klook.com' || host.endsWith('.klook.com');
  } catch {
    return false;
  }
}

function extractSlugKeywords(urlStr, stopWords = KLOOK_SLUG_STOP_WORDS, minLen = 3) {
  if (!urlStr) return [];
  try {
    const u = new URL(urlStr);
    const parts = u.pathname.split('/').filter(Boolean);
    const rawSlug = parts[parts.length - 1] || '';
    if (!rawSlug) return [];
    const tokens = decodeURIComponent(rawSlug)
      .replace(/\.(?:html?|php)$/i, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= minLen && !/^\d+$/.test(t) && !stopWords.has(t));
    return [...new Set(tokens)];
  } catch {
    return [];
  }
}

function checkKeywordMismatch(attractionTitle, finalUrl, destTitle, destHasNoResults = false, rawUrl = '', pageUrl = '') {
  const effectiveTitle = String(attractionTitle || '').trim();
  const titleIsUsable = effectiveTitle.length >= 4 && !isCtaLikeText(effectiveTitle) && !containsNonLatinScript(effectiveTitle);
  const titleKeywords = titleIsUsable ? extractKeywords(effectiveTitle) : [];
  const isKlook = isKlookUrl(finalUrl) || isKlookUrl(rawUrl);

  const finalSearch = extractSearchQueryFromUrl(finalUrl);
  const rawSearch = rawUrl ? extractSearchQueryFromUrl(rawUrl) : { isSearchUrl: false, query: '' };
  const isSearchUrl = finalSearch.isSearchUrl || rawSearch.isSearchUrl;
  const searchQuery = finalSearch.query || rawSearch.query;

  let urlPath = '';
  try {
    const parsed = new URL(finalUrl);
    urlPath = `${parsed.hostname} ${decodeURIComponent(parsed.pathname)}`;
  } catch {
    urlPath = finalUrl;
  }

  // Search URL handling: check HTTP 200 without "No results found" and query= match
  if (isSearchUrl) {
    if (destHasNoResults && !BOT_BLOCK_RE.test(destTitle || '')) {
      const noResKeywords = isKlook ? extractSlugKeywords(pageUrl) : titleKeywords;
      return {
        isNoResults: true,
        reason: `Search URL returned "No results found"${searchQuery ? ` for query="${searchQuery}"` : ''}`,
        titleKeywords: noResKeywords.slice(0, 5),
        destSample: `${urlPath}${searchQuery ? `?query=${searchQuery}` : ''}${destTitle ? ` | ${destTitle}` : ''}`.slice(0, 180),
      };
    }

    if (searchQuery) {
      const targetKeywords = isKlook ? extractSlugKeywords(pageUrl) : titleKeywords;
      if (targetKeywords.length === 0) return null;
      const queryHaystack = transliterateToLatin(searchQuery).replace(/[^a-z0-9]+/g, ' ');
      const queryCompact = queryHaystack.replace(/\s+/g, '');

      let matchCount = 0;
      for (const kw of targetKeywords) {
        let matched = queryHaystack.includes(kw) || queryCompact.includes(kw);
        if (!matched) {
          const stem = kw.length >= 6 ? kw.slice(0, 5) : kw.slice(0, 4);
          if (stem.length >= 4 && queryCompact.includes(stem)) matched = true;
        }
        if (!matched) {
          for (const [canonical, variants] of Object.entries(ATTRACTIONS_SYNONYMS)) {
            const group = [canonical, ...variants];
            if (group.some((g) => kw.includes(g) || g.includes(kw))) {
              if (group.some((g) => queryCompact.includes(g))) {
                matched = true;
                break;
              }
            }
          }
        }
        if (matched) matchCount++;
      }

      const overlap = matchCount / targetKeywords.length;
      if (isKlook ? matchCount >= 1 || overlap >= 0.4 : matchCount >= 1) {
        return null;
      }

      return {
        isNoResults: false,
        reason: `Search query "${searchQuery}" does not match ${isKlook ? 'URL slug' : 'attraction'} keywords [${targetKeywords.slice(0, 5).join(', ')}]`,
        titleKeywords: targetKeywords.slice(0, 5),
        destSample: `${urlPath}?query=${searchQuery}`.slice(0, 180),
      };
    }
  }

  if (titleKeywords.length === 0) return null;

  const destHaystack = transliterateToLatin(`${urlPath} ${destTitle || ''}`).replace(/[^a-z0-9]+/g, ' ');
  const destCompact = destHaystack.replace(/\s+/g, '');

  if (!destCompact || BOT_BLOCK_RE.test(destTitle || '')) return null;

  for (const kw of titleKeywords) {
    if (destHaystack.includes(kw) || destCompact.includes(kw)) return null;
    const stem = kw.length >= 6 ? kw.slice(0, 5) : kw.slice(0, 4);
    if (stem.length >= 4 && destCompact.includes(stem)) return null;
    for (const [canonical, variants] of Object.entries(ATTRACTIONS_SYNONYMS)) {
      const group = [canonical, ...variants];
      if (group.some((g) => kw.includes(g) || g.includes(kw))) {
        if (group.some((g) => destCompact.includes(g))) return null;
      }
    }
  }

  return {
    isNoResults: false,
    reason: `No keyword match for [${titleKeywords.slice(0, 5).join(', ')}] in destination`,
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

function detectNoResultsInHtml(html) {
  if (!html) return false;
  // Strip script/style/noscript tags before slicing so large inline bundles don't push body text out of range
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .slice(0, 400_000);
  return NO_RESULTS_RE.test(visible);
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
    let hasNoResults = false;
    if (readBody) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html') || contentType.includes('xhtml')) {
        const text = await res.text();
        title = extractTitleFromHtml(text.slice(0, 180_000));
        hasNoResults = detectNoResultsInHtml(text);
      } else {
        await res.body?.cancel?.().catch(() => {});
      }
    } else {
      await res.body?.cancel?.().catch(() => {});
    }
    return {
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      finalUrl: res.url || url,
      title,
      hasNoResults,
      error: null,
    };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || /timeout|aborted/i.test(String(err?.message));
    return {
      ok: false,
      status: 0,
      finalUrl: url,
      title: '',
      hasNoResults: false,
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
      const current = nextIndex++;
      if (current >= items.length) return;
      await worker(items[current], current);
    }
  });
  await Promise.all(workers);
}

async function fetchSitemapUrlsRecursive(entryUrl = `${BASE_URL}/sitemap.xml`, seenSitemaps = new Set(), outUrls = new Set()) {
  const localEntryUrl = toLocalUrl(entryUrl);
  if (seenSitemaps.has(localEntryUrl)) return outUrls;
  seenSitemaps.add(localEntryUrl);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let xml = '';
  try {
    const res = await fetch(localEntryUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return outUrls;
    xml = await res.text();
  } catch {
    return outUrls;
  } finally {
    clearTimeout(timer);
  }

  // Handle sitemapindex recursively
  if (/<sitemapindex/i.test(xml)) {
    const subMatches = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)];
    for (const m of subMatches) {
      const subUrl = m[1].trim();
      try {
        if (isSameSiteHost(new URL(subUrl, BASE_ORIGIN).hostname)) {
          await fetchSitemapUrlsRecursive(toLocalUrl(subUrl), seenSitemaps, outUrls);
        }
      } catch {
        // ignore malformed sub-sitemap URL
      }
    }
    return outUrls;
  }

  for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const norm = normalizeCrawlUrl(m[1].trim());
    if (norm) outUrls.add(norm);
  }
  return outUrls;
}

async function createFastPage(context) {
  const page = await context.newPage();
  page.setDefaultTimeout(PAGE_TIMEOUT_MS);
  return page;
}

async function waitForReactRender(page) {
  await page
    .waitForFunction(
      () => {
        const root = document.querySelector('#root') || document.querySelector('main') || document.body;
        return root && (root.innerText || '').trim().length > 20;
      },
      { timeout: 8000 }
    )
    .catch(() => {});
  await sleep(80);
}

async function extractDomAuditData(page, pageUrl, collectSnippets) {
  const pageSlug = slugToHumanTitle(pageUrl);
  return page.evaluate(
    ({ currentUrl, skipHostsArr, siteHost, publicHost, genericCtaPattern, ctaSubstringPattern, fallbackSlug, wantSnippets }) => {
      const skipHosts = new Set(skipHostsArr);
      const genericCtaRe = new RegExp(genericCtaPattern, 'i');
      const ctaSubstringRe = new RegExp(ctaSubstringPattern, 'i');

      function cleanText(s) {
        return String(s || '').replace(/\s+/g, ' ').trim();
      }

      function isCtaText(s) {
        const t = cleanText(s);
        if (!t) return true;
        if (genericCtaRe.test(t)) return true;
        if (t.length <= 65 && ctaSubstringRe.test(t)) return true;
        return false;
      }

      // 1) SEO metadata
      const title = (document.title || '').trim();
      const descEl = document.querySelector('meta[name="description"]');
      const description = descEl ? (descEl.getAttribute('content') || '').trim() : '';
      const h1Els = Array.from(document.querySelectorAll('h1'));
      const h1Text = h1Els.length === 1 ? cleanText(h1Els[0].innerText || '') : '';
      const primaryH1 = h1Els[0] ? cleanText(h1Els[0].innerText || '') : '';
      const canonicalEls = Array.from(document.querySelectorAll('link[rel="canonical"]')).map((el) =>
        (el.getAttribute('href') || '').trim()
      );
      const hreflangEls = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map((el) => ({
        hreflang: (el.getAttribute('hreflang') || '').trim(),
        href: (el.getAttribute('href') || '').trim(),
      }));
      const htmlLang = (document.documentElement.lang || '').trim();

      // 2) Internal links (for fallback discovery when sitemap is small/absent)
      const internalLinks = [];
      const seenInt = new Set();
      document.querySelectorAll('a[href]').forEach((a) => {
        try {
          const u = new URL(a.href, window.location.origin);
          if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
          const bareHost = u.hostname.replace(/^www\./, '').toLowerCase();
          if (u.origin === window.location.origin || bareHost === siteHost || bareHost === publicHost) {
            u.hash = '';
            const s = `${window.location.origin}${u.pathname}${u.search}`;
            if (!seenInt.has(s)) {
              seenInt.add(s);
              internalLinks.push(s);
            }
          }
        } catch {
          // ignore
        }
      });

      // 3) Ticket / Affiliate links (never use CTA button text as attraction name)
      const ticketCards = [];
      const seenExt = new Set();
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
        if (bareHost === siteHost || bareHost === publicHost || host === window.location.hostname.toLowerCase()) return;
        if (skipHosts.has(host) || skipHosts.has(bareHost)) return;
        if (host.endsWith('google.com') && u.pathname.startsWith('/maps')) return;

        const key = u.toString();
        if (seenExt.has(key)) return;
        seenExt.add(key);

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
            if (node.querySelectorAll('h1, h2, h3, h4, h5').length <= 2) {
              card = node;
              break;
            }
          }
          node = node.parentElement;
        }

        // Derive real attraction name from page <h1> or URL slug (never CTA button text);
        // only inspect card heading on listing/hub pages where multiple attractions appear on one page.
        let pathParts = [];
        try {
          pathParts = new URL(currentUrl).pathname.split('/').filter(Boolean);
        } catch {
          pathParts = [];
        }
        const nonLangParts = pathParts.filter((seg, idx) => !(idx === 0 && /^[a-z]{2}(?:-[a-z]{2})?$/i.test(seg)));
        const isAttractionDetailPage = nonLangParts.length >= 2;

        let attractionTitle = '';
        if (isAttractionDetailPage) {
          if (primaryH1 && !isCtaText(primaryH1)) {
            attractionTitle = primaryH1;
          } else if (fallbackSlug && !isCtaText(fallbackSlug)) {
            attractionTitle = fallbackSlug;
          }
        }
        if (!attractionTitle && card) {
          const heading = card.querySelector('h2, h3, h4, h5, [class*="title" i], [class*="name" i]');
          if (heading) {
            const candidate = cleanText(heading.innerText);
            if (candidate && !isCtaText(candidate)) attractionTitle = candidate;
          }
          if (!attractionTitle) {
            const img = card.querySelector('img[alt]');
            if (img) {
              const altCandidate = cleanText(img.getAttribute('alt'));
              if (altCandidate && !isCtaText(altCandidate)) attractionTitle = altCandidate;
            }
          }
        }
        if (!attractionTitle) {
          if (primaryH1 && !isCtaText(primaryH1)) {
            attractionTitle = primaryH1;
          } else if (fallbackSlug && !isCtaText(fallbackSlug)) {
            attractionTitle = fallbackSlug;
          } else {
            const attrCandidates = [
              a.getAttribute('title') || '',
              a.getAttribute('aria-label') || '',
              a.querySelector('img[alt]')?.getAttribute('alt') || '',
            ].map(cleanText);
            attractionTitle = attrCandidates.find((c) => c && !isCtaText(c)) || '';
          }
        }

        ticketCards.push({
          pageUrl: currentUrl,
          rawUrl: key,
          attractionTitle,
        });
      });

      // 4) Text blocks (only when RUN_LANGUAGE_AUDIT is enabled)
      const snippets = [];
      if (wantSnippets) {
        const seenText = new Set();
        const selector =
          'h1, h2, h3, h4, p, li, summary, button, dt, dd, blockquote, [role="tab"], [class*="tip" i], [class*="faq" i]';
        document.querySelectorAll(selector).forEach((el) => {
          if (el.closest('[hidden], script, style, noscript, svg, code, pre')) return;
          if (el.children.length > 6 && el.tagName.toLowerCase() !== 'p') return;
          const text = cleanText(el.innerText || '');
          if (!text || text.length < 6 || text.length > 900) return;
          if (/^[\d€$£¥.,:;\-+%/\s()★☆•→›»|]+$/.test(text)) return;
          if (/^https?:\/\//i.test(text) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return;
          if (seenText.has(text)) return;
          seenText.add(text);
          snippets.push(text);
        });
      }

      return {
        seo: {
          title,
          description,
          h1Count: h1Els.length,
          h1Text,
          canonicalEls,
          hreflangEls,
          htmlLang,
        },
        primaryH1,
        pageSlug: fallbackSlug,
        internalLinks,
        ticketCards,
        snippets,
      };
    },
    {
      currentUrl: pageUrl,
      skipHostsArr: [...SKIP_EXTERNAL_HOSTS],
      siteHost: BASE_HOST,
      publicHost: PUBLIC_HOST,
      genericCtaPattern: GENERIC_CTA_RE.source,
      ctaSubstringPattern: CTA_SUBSTRING_RE.source,
      fallbackSlug: pageSlug,
      wantSnippets: collectSnippets,
    }
  );
}

async function expandFastTabsAndTips(page) {
  // Fast DOM expansion for hidden tab/accordion/FAQ/tip panels without slow scrolling
  try {
    const controls = page.locator(
      'summary, [role="tab"][aria-selected="false"], button[aria-expanded="false"]'
    );
    const count = Math.min(await controls.count().catch(() => 0), 12);
    for (let i = 0; i < count; i++) {
      await controls.nth(i).click({ timeout: 500, force: true }).catch(() => {});
    }
    if (count > 0) await sleep(50);
  } catch {
    // ignore
  }
}

function evaluateSeoIssues(pageUrl, langCode, seoMeta, detectedLangCodes) {
  const issues = [];
  const canonicalsToCheck = [];

  if (!seoMeta.title) {
    issues.push({ lang: langCode, pageUrl, check: 'Title', severity: 'HIGH', details: 'Missing or empty <title>.' });
  } else if (seoMeta.title.length < 30 || seoMeta.title.length > 65) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Title Length',
      severity: 'MEDIUM',
      details: `<title> length is ${seoMeta.title.length} chars (expected 30-65): "${seoMeta.title}"`,
    });
  }

  if (!seoMeta.description) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Meta Description',
      severity: 'HIGH',
      details: 'Missing or empty meta[name="description"].',
    });
  } else if (seoMeta.description.length < 70 || seoMeta.description.length > 160) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Meta Description Length',
      severity: 'MEDIUM',
      details: `meta[name="description"] length is ${seoMeta.description.length} chars (expected 70-160): "${seoMeta.description.slice(0, 140)}"`,
    });
  }

  if (seoMeta.h1Count !== 1) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'H1 Count',
      severity: 'HIGH',
      details: `Found ${seoMeta.h1Count} <h1> elements (expected exactly 1).`,
    });
  } else if (!seoMeta.h1Text) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'H1 Empty',
      severity: 'HIGH',
      details: 'Single <h1> element is empty.',
    });
  }

  if (seoMeta.canonicalEls.length === 0) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Canonical',
      severity: 'HIGH',
      details: 'Missing <link rel="canonical">.',
    });
  } else if (seoMeta.canonicalEls.length > 1) {
    issues.push({
      lang: langCode,
      pageUrl,
      check: 'Canonical',
      severity: 'HIGH',
      details: `Multiple canonical tags found (${seoMeta.canonicalEls.length}): ${seoMeta.canonicalEls.join(', ')}`,
    });
  } else {
    const rawCanonical = seoMeta.canonicalEls[0];
    if (!rawCanonical) {
      issues.push({ lang: langCode, pageUrl, check: 'Canonical', severity: 'HIGH', details: 'Canonical href is empty.' });
    } else {
      try {
        const parsed = new URL(rawCanonical);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('Invalid protocol');
        canonicalsToCheck.push(parsed.toString());
      } catch {
        issues.push({
          lang: langCode,
          pageUrl,
          check: 'Canonical',
          severity: 'HIGH',
          details: `Canonical is not a valid absolute URL: "${rawCanonical}"`,
        });
      }
    }
  }

  if (seoMeta.hreflangEls.length === 0) {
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

    for (const h of seoMeta.hreflangEls) {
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
        if (normalizedTarget && normalizedTarget === normalizedCurrent) hasSelf = true;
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

  return { issues, canonicalsToCheck };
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
    const timer = setTimeout(() => controller.abort(), 18000);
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
        await sleep(LT_DELAY_MS * attempt * 1.4);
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
        const flaggedTrimmed = flagged.trim();
        const cleanedFlaggedToken = flaggedTrimmed
          .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
          .replace(/\s+/g, ' ')
          .toLowerCase();
        if (LANGUAGE_AUDIT_IGNORE_TERMS.has(cleanedFlaggedToken)) continue;
        const ruleId = match.rule?.id || '';
        const issueType = (match.rule?.issueType || '').toLowerCase();
        const categoryId = (match.rule?.category?.id || '').toUpperCase();

        // Keep only real grammar/syntax/agreement/spelling issues (drop pure style/typography/casing noise)
        if (
          issueType === 'style' ||
          issueType === 'typographical' ||
          issueType === 'whitespace' ||
          issueType === 'inconsistency' ||
          issueType === 'locale-violation' ||
          categoryId === 'TYPOGRAPHY' ||
          categoryId === 'STYLE' ||
          categoryId === 'PUNCTUATION' ||
          categoryId === 'CASING'
        ) {
          continue;
        }

        const isTypoRule =
          issueType === 'misspelling' ||
          categoryId === 'TYPOS' ||
          /MORFOLOGIK_RULE|HUNSPELL|SPELLER|TYPO/i.test(ruleId);

        if (isTypoRule) {
          // Ignore proper nouns (capitalized words, even inside quotes/brackets), allowlisted brands, or title/slug terms
          const cleanedFlagged = flaggedTrimmed.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
          if (!cleanedFlagged) continue;
          if (/^\p{Lu}/u.test(cleanedFlagged)) continue;
          if (BRAND_ALLOWLIST_RE.test(cleanedFlagged)) continue;

          const normFlagged = cleanedFlagged
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          const latinFlagged = transliterateToLatin(cleanedFlagged).replace(/[^a-z0-9]+/g, '');
          const normH1 = String(range.item.pageH1 || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          const normSlug = String(range.item.pageSlug || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          const slugUrl = String(range.item.pageUrl || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          const latinContext = transliterateToLatin(
            `${range.item.pageH1 || ''} ${range.item.pageSlug || ''} ${range.item.pageUrl || ''}`
          ).replace(/[^a-z0-9]+/g, '');

          if (
            (normFlagged.length >= 3 &&
              (normH1.includes(normFlagged) || normSlug.includes(normFlagged) || slugUrl.includes(normFlagged))) ||
            (latinFlagged.length >= 4 && latinContext.includes(latinFlagged))
          ) {
            continue;
          }
        }

        const suggestions = (match.replacements || []).slice(0, 3).map((r) => r.value).join(', ');
        issues.push({
          lang: range.item.lang,
          pageUrl: range.item.pageUrl,
          category: match.rule?.category?.name || match.rule?.issueType || 'Grammar/Syntax',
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

    const ordered = [...items]
      .filter((it) => it.text.length >= 12)
      .sort((a, b) => b.text.length - a.text.length);

    const batches = [];
    let currentBatch = [];
    let currentLen = 0;
    for (const item of ordered) {
      const sliceText = item.text.slice(0, LT_BATCH_MAX_CHARS - 10);
      const addLen = sliceText.length + 2;
      if (currentBatch.length > 0 && currentLen + addLen > LT_BATCH_MAX_CHARS) {
        batches.push(currentBatch);
        currentBatch = [];
        currentLen = 0;
      }
      if (batches.length >= LT_MAX_BATCHES_PER_LANG) break;
      currentBatch.push({ ...item, text: sliceText });
      currentLen += addLen;
    }
    if (currentBatch.length > 0 && batches.length < LT_MAX_BATCHES_PER_LANG) {
      batches.push(currentBatch);
    }

    console.log(`LanguageTool [${lang} -> ${ltLang}]: checking ${batches.length} batch(es) (max ${LT_BATCH_MAX_CHARS} chars/req)...`);
    for (let i = 0; i < batches.length; i++) {
      if (i > 0) await sleep(LT_DELAY_MS);
      const res = await checkLanguageToolBatch(batches[i], ltLang);
      if (res.unsupported) {
        console.warn(`LanguageTool rejected "${ltLang}"; skipping remaining batches.`);
        break;
      }
      if (res.error) {
        console.warn(`LanguageTool warning (${lang} #${i + 1}): ${res.error}`);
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

  const seoTotalOccurrences = stats.counts?.seoTotal ?? seoIssues.reduce((sum, g) => sum + (g.count || 1), 0);
  const seoRows = seoIssues.length
    ? seoIssues
        .map((g) => {
          const examples = (g.exampleUrls || [])
            .slice(0, 5)
            .map(
              (u) =>
                `<div style="margin-top:2px;"><a href="${escapeHtml(u)}" style="color:#1d4ed8;word-break:break-all;">${escapeHtml(u)}</a></div>`
            )
            .join('');
          const moreCount = Math.max(0, (g.count || 0) - (g.exampleUrls || []).length);
          const moreHtml =
            moreCount > 0
              ? `<div style="margin-top:3px;color:#64748b;font-style:italic;">… and ${moreCount} more page(s)</div>`
              : '';
          return `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(g.lang.toUpperCase())}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;vertical-align:top;font-weight:600;color:${g.severity === 'HIGH' ? '#b91c1c' : g.severity === 'MEDIUM' ? '#b45309' : '#475569'};">${escapeHtml(g.severity)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;vertical-align:top;font-weight:600;">${escapeHtml(g.check)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;vertical-align:top;text-align:center;font-weight:600;">${g.count}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;vertical-align:top;">
          <div>${escapeHtml(g.sampleDetails)}</div>
          <div style="margin-top:6px;font-size:11px;">${examples}${moreHtml}</div>
        </td>
      </tr>`;
        })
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
      Duration: <strong>${escapeHtml(stats.durationSec)}s</strong> &nbsp;|&nbsp;
      Languages: <strong>${escapeHtml(stats.languages.join(', ').toUpperCase())}</strong> &nbsp;|&nbsp;
      Pages audited: <strong>${stats.pagesAudited}</strong> &nbsp;|&nbsp;
      Unique affiliate destinations checked: <strong>${stats.uniqueAffiliateUrls}</strong> &nbsp;|&nbsp;
      Language audit: <strong>${stats.runLanguageAudit ? `ENABLED (${stats.uniqueSnippets} unique snippets)` : 'SKIPPED (Links + SEO fast mode)'}</strong> &nbsp;|&nbsp;
      Total issues: <strong style="color:#b91c1c;">${totalIssues}</strong> (SEO: ${seoIssues.length} grouped type(s), ${seoTotalOccurrences} total page issue(s))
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

    <h2 style="font-size:17px;margin:28px 0 10px 0;color:#1e293b;">3. SEO Issues — Grouped Summary (${seoIssues.length} type(s) / ${seoTotalOccurrences} affected occurrence(s))</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:8px;border:1px solid #e2e8f0;">Lang</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Severity</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Issue Type</th>
          <th style="padding:8px;border:1px solid #e2e8f0;text-align:center;">Affected Pages</th>
          <th style="padding:8px;border:1px solid #e2e8f0;">Sample Details &amp; Example URLs (up to 5)</th>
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
  const startMs = Date.now();
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const timestamp = new Date().toISOString();

  console.log(
    `Starting Fast Site Audit: ${BASE_URL}${IS_LOCAL_AUDIT ? ` (reporting as ${PUBLIC_SITE_URL})` : ''} | pageTabs=${PAGE_CONCURRENCY} | linkConcurrency=${LINK_CONCURRENCY} | runLanguageAudit=${RUN_LANGUAGE_AUDIT}`
  );

  // 1) Collect all sitemap URLs (including sitemapindex children if any)
  const sitemapUrls = await fetchSitemapUrlsRecursive(`${BASE_URL}/sitemap.xml`);
  console.log(`Loaded ${sitemapUrls.size} URL(s) from sitemap.xml.`);

  const urlQueue = [];
  const queuedSet = new Set();
  const enqueue = (raw) => {
    if (queuedSet.size >= MAX_PAGES) return;
    const norm = normalizeCrawlUrl(raw);
    if (!norm || queuedSet.has(norm)) return;
    queuedSet.add(norm);
    urlQueue.push(norm);
  };

  enqueue(BASE_URL);
  for (const sUrl of sitemapUrls) enqueue(sUrl);

  const detectedLangs = new Set();
  for (const u of urlQueue) {
    const seg = new URL(u).pathname.split('/').filter(Boolean)[0] || '';
    const code = normalizeLangCode(seg);
    if (code) detectedLangs.add(code);
  }

  // Launch Chromium with heavy asset blocking across all tabs
  const browser = await chromium.launch({
    headless: true,
    args: ['--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu'],
  });

  const context = await browser.newContext({
    userAgent: USER_AGENT,
    viewport: { width: 1280, height: 800 },
  });

  await context.route('**/*', async (route) => {
    const req = route.request();
    const type = req.resourceType();
    const reqUrl = req.url();
    if (BLOCKED_RESOURCE_TYPES.has(type) || BLOCKED_TRACKER_HOST_RE.test(reqUrl)) {
      return route.abort();
    }
    if (IS_LOCAL_AUDIT) {
      try {
        const parsed = new URL(reqUrl);
        if (parsed.origin !== BASE_ORIGIN && isSameSiteHost(parsed.hostname)) {
          const response = await route.fetch({ url: toLocalUrl(reqUrl) });
          return route.fulfill({ response });
        }
      } catch {
        // ignore invalid or non-http URLs
      }
    }
    return route.continue();
  });

  const knownRenderedOk = new Set();
  const allTicketCards = [];
  const seenCardKeys = new Set();
  const uniqueSnippetsByLang = new Map();
  const pageSeoEntries = [];
  const pendingCanonicals = new Set();
  const renderErrors = [];

  let pagesAudited = 0;
  let queueCursor = 0;
  const useDiscoveryFallback = sitemapUrls.size < 20;

  try {
    // Worker pool with PAGE_CONCURRENCY (6) parallel tabs
    const workerCount = Math.min(PAGE_CONCURRENCY, Math.max(1, urlQueue.length));
    const workers = Array.from({ length: workerCount }, async (_, workerId) => {
      let page = await createFastPage(context);
      try {
        while (true) {
          const idx = queueCursor++;
          if (idx >= urlQueue.length) break;
          const targetUrl = urlQueue[idx];

          try {
            const resp = await page.goto(targetUrl, {
              waitUntil: 'domcontentloaded',
              timeout: PAGE_TIMEOUT_MS,
            });
            const status = resp?.status?.() || 0;
            if (status >= 400) {
              renderErrors.push({
                lang: inferLangFromUrl(targetUrl, 'en'),
                pageUrl: targetUrl,
                check: 'Page HTTP Error',
                severity: 'HIGH',
                details: `Page returned HTTP ${status}.`,
              });
              continue;
            }

            await waitForReactRender(page);

            // Fast interactive expansion only when language audit runs (captures hidden Tips/FAQs/Tabs)
            if (RUN_LANGUAGE_AUDIT) {
              await expandFastTabsAndTips(page);
            }

            const data = await extractDomAuditData(page, targetUrl, RUN_LANGUAGE_AUDIT);
            const langCode = normalizeLangCode(data.seo.htmlLang) || inferLangFromUrl(targetUrl, 'en');
            detectedLangs.add(langCode);
            for (const h of data.seo.hreflangEls) {
              const hc = normalizeLangCode(h.hreflang);
              if (hc) detectedLangs.add(hc);
            }

            const normCurrent = normalizeCrawlUrl(targetUrl);
            if (normCurrent) knownRenderedOk.add(normCurrent);

            pageSeoEntries.push({
              pageUrl: targetUrl,
              lang: langCode,
              seo: data.seo,
            });

            // Collect affiliate ticket cards deduplicated by normalized destination + page
            for (const card of data.ticketCards) {
              const cacheKey = normalizeAffiliateCacheKey(card.rawUrl);
              const cardKey = `${langCode}|${cacheKey}|${card.attractionTitle}`;
              if (!seenCardKeys.has(cardKey)) {
                seenCardKeys.add(cardKey);
                allTicketCards.push({
                  lang: langCode,
                  pageUrl: targetUrl,
                  rawUrl: card.rawUrl,
                  cacheKey,
                  attractionTitle: card.attractionTitle,
                });
              }
            }

            // Collect unique text snippets per language when language audit is enabled
            if (RUN_LANGUAGE_AUDIT && data.snippets.length > 0) {
              let langMap = uniqueSnippetsByLang.get(langCode);
              if (!langMap) {
                langMap = new Map();
                uniqueSnippetsByLang.set(langCode, langMap);
              }
              for (const text of data.snippets) {
                if (!langMap.has(text)) {
                  langMap.set(text, {
                    lang: langCode,
                    pageUrl: targetUrl,
                    pageH1: data.primaryH1 || '',
                    pageSlug: data.pageSlug || '',
                    text,
                  });
                }
              }
            }

            // Fallback crawl if sitemap had very few URLs
            if (useDiscoveryFallback) {
              for (const intUrl of data.internalLinks) enqueue(intUrl);
            }
          } catch (err) {
            renderErrors.push({
              lang: inferLangFromUrl(targetUrl, 'en'),
              pageUrl: targetUrl,
              check: 'Page Render',
              severity: 'HIGH',
              details: `Worker ${workerId + 1} failed to render page: ${String(err?.message || err)}`,
            });
            // Recreate tab if it got closed or stuck
            if (page.isClosed()) {
              page = await createFastPage(context);
            }
          } finally {
            pagesAudited++;
            if (pagesAudited % 100 === 0 || pagesAudited === urlQueue.length) {
              const elapsed = ((Date.now() - startMs) / 1000).toFixed(1);
              console.log(`[Progress] ${pagesAudited}/${urlQueue.length} pages audited in ${elapsed}s`);
            }
          }
        }
      } finally {
        await page.close().catch(() => {});
      }
    });

    await Promise.all(workers);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  // 2) Evaluate SEO rules across all audited pages & check only unverified canonical URLs
  const detectedLangCodes = [...detectedLangs];
  if (detectedLangCodes.length === 0) detectedLangCodes.push('en');

  const seoIssues = [...renderErrors];
  for (const entry of pageSeoEntries) {
    const { issues, canonicalsToCheck } = evaluateSeoIssues(
      entry.pageUrl,
      entry.lang,
      entry.seo,
      detectedLangCodes
    );
    seoIssues.push(...issues);
    for (const cUrl of canonicalsToCheck) {
      const normC = normalizeCrawlUrl(cUrl);
      if (normC && knownRenderedOk.has(normC)) continue;
      pendingCanonicals.add(cUrl);
    }
  }

  if (pendingCanonicals.size > 0) {
    console.log(`Checking ${pendingCanonicals.size} unvisited canonical URL(s)...`);
    const canonicalStatus = new Map();
    await runPool([...pendingCanonicals], LINK_CONCURRENCY, async (cUrl) => {
      const localCanonicalUrl = toLocalUrl(cUrl);
      let res = await fetchUrlCheck(localCanonicalUrl, LINK_TIMEOUT_MS, false);
      if (res.status === 405 || res.status === 403) {
        res = await fetchUrlCheck(localCanonicalUrl, LINK_TIMEOUT_MS, true);
      }
      canonicalStatus.set(cUrl, res);
    });
    for (const entry of pageSeoEntries) {
      if (entry.seo.canonicalEls.length === 1) {
        const cUrl = entry.seo.canonicalEls[0];
        const st = canonicalStatus.get(cUrl);
        if (st && !st.ok) {
          seoIssues.push({
            lang: entry.lang,
            pageUrl: entry.pageUrl,
            check: 'Canonical Broken',
            severity: 'HIGH',
            details: `Canonical URL returned ${st.status || st.error}: ${cUrl}`,
          });
        }
      }
    }
  }

  // 3) Check unique normalized affiliate destinations once (fast cache + concurrency)
  const uniqueAffiliateMap = new Map();
  for (const card of allTicketCards) {
    if (!uniqueAffiliateMap.has(card.cacheKey)) {
      uniqueAffiliateMap.set(card.cacheKey, card.rawUrl);
    }
  }
  const uniqueCacheKeys = [...uniqueAffiliateMap.keys()];
  const affiliateResults = new Map();

  console.log(
    `Checking ${uniqueCacheKeys.length} unique normalized affiliate destination(s) (from ${allTicketCards.length} unique card entries, concurrency=${LINK_CONCURRENCY})...`
  );
  await runPool(uniqueCacheKeys, LINK_CONCURRENCY, async (cacheKey) => {
    const sampleUrl = uniqueAffiliateMap.get(cacheKey);
    const result = await fetchUrlCheck(sampleUrl, LINK_TIMEOUT_MS, true);
    affiliateResults.set(cacheKey, result);
  });

  const linkIssues = [];
  const seenLinkIssues = new Set();
  for (const card of allTicketCards) {
    const res = affiliateResults.get(card.cacheKey);
    if (!res) continue;

    const isHardBroken =
      res.status === 404 ||
      res.status === 410 ||
      res.status >= 500 ||
      (res.status === 0 && Boolean(res.error));

    if (isHardBroken) {
      const issueKey = `BROKEN|${card.lang}|${card.cacheKey}`;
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
      const mismatch = checkKeywordMismatch(
        card.attractionTitle,
        res.finalUrl,
        res.title,
        res.hasNoResults,
        card.rawUrl,
        card.pageUrl
      );
      if (mismatch) {
        const issueType = mismatch.isNoResults ? 'BROKEN' : 'MISMATCH';
        const issueKey = `${issueType}|${card.lang}|${card.cacheKey}|${card.attractionTitle}`;
        if (!seenLinkIssues.has(issueKey)) {
          seenLinkIssues.add(issueKey);
          linkIssues.push({
            type: issueType,
            lang: card.lang,
            pageUrl: card.pageUrl,
            attractionTitle: card.attractionTitle,
            rawUrl: card.rawUrl,
            finalUrl: res.finalUrl,
            details: `${mismatch.reason} (${mismatch.destSample})`,
          });
        }
      }
    }
  }

  // 4) Language, Grammar, Syntax & Tourism Terminology audit (Sundays or manual dispatch only)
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

  // Deduplicate & group SEO issues by issue type (affected page count + up to 5 example URLs)
  const uniqueSeoIssues = [];
  const seenSeoIssues = new Set();
  for (const issue of seoIssues) {
    const key = `${issue.lang}|${issue.pageUrl}|${issue.check}|${issue.details}`;
    if (!seenSeoIssues.has(key)) {
      seenSeoIssues.add(key);
      uniqueSeoIssues.push(issue);
    }
  }

  const seoGroupMap = new Map();
  for (const issue of uniqueSeoIssues) {
    const groupKey = `${issue.lang}|${issue.check}|${issue.severity}`;
    let group = seoGroupMap.get(groupKey);
    if (!group) {
      group = {
        lang: issue.lang,
        check: issue.check,
        severity: issue.severity,
        pageSet: new Set(),
        exampleUrls: [],
        sampleDetails: String(issue.details || '').slice(0, 220),
      };
      seoGroupMap.set(groupKey, group);
    }
    if (!group.pageSet.has(issue.pageUrl)) {
      group.pageSet.add(issue.pageUrl);
      if (group.exampleUrls.length < 5) {
        group.exampleUrls.push(issue.pageUrl);
      }
    }
  }

  const severityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const groupedSeoIssues = [...seoGroupMap.values()]
    .map((g) => ({
      lang: g.lang,
      check: g.check,
      severity: g.severity,
      count: g.pageSet.size,
      sampleDetails: g.sampleDetails,
      exampleUrls: g.exampleUrls,
    }))
    .sort((a, b) => {
      const sa = severityOrder[a.severity] ?? 9;
      const sb = severityOrder[b.severity] ?? 9;
      if (sa !== sb) return sa - sb;
      if (b.count !== a.count) return b.count - a.count;
      return a.lang.localeCompare(b.lang) || a.check.localeCompare(b.check);
    });

  const durationSec = ((Date.now() - startMs) / 1000).toFixed(1);
  const hasIssues = linkIssues.length > 0 || languageIssues.length > 0 || groupedSeoIssues.length > 0;
  const displayLinkIssues = linkIssues.map((i) => ({
    ...i,
    pageUrl: toDisplayUrl(i.pageUrl),
  }));
  const displayLanguageIssues = languageIssues.map((i) => ({
    ...i,
    pageUrl: toDisplayUrl(i.pageUrl),
  }));
  const displayGroupedSeoIssues = groupedSeoIssues.map((g) => ({
    ...g,
    sampleDetails: toDisplayText(g.sampleDetails),
    exampleUrls: (g.exampleUrls || []).map(toDisplayUrl),
  }));

  const stats = {
    timestamp,
    durationSec,
    siteUrl: PUBLIC_SITE_URL,
    runLanguageAudit: RUN_LANGUAGE_AUDIT,
    languages: detectedLangCodes,
    pagesAudited,
    uniqueAffiliateUrls: uniqueCacheKeys.length,
    uniqueSnippets: totalUniqueSnippets,
    counts: {
      links: displayLinkIssues.length,
      language: displayLanguageIssues.length,
      seo: displayGroupedSeoIssues.length,
      seoTotal: uniqueSeoIssues.length,
    },
  };

  const jsonPath = path.join(REPORT_DIR, 'report.json');
  const htmlPath = path.join(REPORT_DIR, 'report.html');
  fs.writeFileSync(
    jsonPath,
    JSON.stringify(
      {
        stats,
        linkIssues: displayLinkIssues,
        languageIssues: displayLanguageIssues,
        seoIssues: displayGroupedSeoIssues,
      },
      null,
      2
    ),
    'utf8'
  );
  fs.writeFileSync(
    htmlPath,
    buildHtmlReport({
      linkIssues: displayLinkIssues,
      languageIssues: displayLanguageIssues,
      seoIssues: displayGroupedSeoIssues,
      stats,
    }),
    'utf8'
  );

  setGithubOutput('has_issues', hasIssues ? 'true' : 'false');
  setGithubOutput('report_html', htmlPath);
  setGithubOutput('report_json', jsonPath);

  console.log(
    `Audit complete in ${durationSec}s: pages=${pagesAudited}, affiliate_checked=${uniqueCacheKeys.length}, links=${linkIssues.length}, language=${languageIssues.length}, seoGroups=${groupedSeoIssues.length} (seoTotal=${uniqueSeoIssues.length}), has_issues=${hasIssues}`
  );
}

main().catch((err) => {
  console.error('Fatal audit error:', err);
  process.exit(1);
});
