#!/usr/bin/env node
/**
 * BuySmartTickets Universal Auto-QA Gatekeeper & Daily Email Report Generator
 *
 * Dynamically scans ALL cities (scales automatically from 36 to 300+ cities)
 * across ALL 6 locales (en, el, fr, de, es, it) without touching assets/images/,
 * node_modules/, .git/, lockfiles, or external partner sites.
 *
 * Outputs:
 *   - Formatted morning QA review report to stdout AND `audit-report.txt`
 *   - Structured JSON report to `audit-report.json`
 *   - Single-line email subject to `audit-subject.txt`
 *
 * Exit codes:
 *   - 0 when 0 ERROR findings (WARNING findings are still reported in the email)
 *   - 1 when >= 1 ERROR finding
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TICKETS_PATH = path.join(ROOT, 'src', 'data', 'tickets.json');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const CONFIG_DIR = path.join(ROOT, 'src', 'config');
const LOCALES_DIR = path.join(ROOT, 'src', 'i18n', 'locales');
const LOCALIZE_CITY_PATH = path.join(ROOT, 'src', 'i18n', 'localizeCity.ts');
const CITY_DETAIL_VIEW_PATH = path.join(ROOT, 'src', 'components', 'CityDetailView.tsx');
const PARTNER_SETTINGS_PATH = path.join(CONFIG_DIR, 'partnerSettings.ts');
const AFFILIATE_PARTNERS_PATH = path.join(CONFIG_DIR, 'affiliatePartners.ts');

const REPORT_TXT_PATH = path.join(ROOT, 'audit-report.txt');
const REPORT_JSON_PATH = path.join(ROOT, 'audit-report.json');
const SUBJECT_TXT_PATH = path.join(ROOT, 'audit-subject.txt');

const NON_EN_LOCALES = ['el', 'fr', 'de', 'es', 'it'];
const ALL_LOCALES = ['en', ...NON_EN_LOCALES];

// Cities locked to strict 16-card count & explicit searchQuery enforcement
const STRICT_CARD_COUNT_CITIES = new Set(['athens', 'rome', 'paris', 'london', 'barcelona', 'dubai']);
const STRICT_EXPLICIT_SQ_CITIES = new Set(['athens', 'rome', 'paris', 'london', 'barcelona', 'dubai']);
const STRICT_IMAGE_CITIES = new Set(['athens', 'rome', 'paris', 'london', 'barcelona', 'dubai']);

const ACTIVE_PARTNERS = new Set([
  'getyourguide',
  'viator',
  'klook',
  'fever',
  'raynatours',
]);

const EXPECTED_AFFILIATE_TOKENS = [
  { id: 'getyourguide', label: 'GetYourGuide partner_id=JZDJSIG', pattern: /'JZDJSIG'/, source: 'partnerSettings' },
  { id: 'viator', label: 'Viator pid=P00337266', pattern: /'P00337266'/, source: 'partnerSettings' },
  { id: 'viator', label: 'Viator mcid=42383', pattern: /'42383'/, source: 'partnerSettings' },
  { id: 'klook', label: 'Klook aid=148136', pattern: /'148136'/, source: 'partnerSettings' },
  { id: 'raynatours', label: 'Rayna promo=LEONIDAS10', pattern: /'LEONIDAS10'/, source: 'affiliatePartners' },
  { id: 'fever', label: 'Fever Impact wrapper fever.pxf.io/L0QrPY', pattern: /fever\.pxf\.io\/L0QrPY/, source: 'affiliatePartners' },
];

const DEPRECATED_IDS = [
  'athens-kerameikos-cemetery',
  'athens-lycabettus-cable-car',
];

const REQUIRED_IDS_BY_CITY = {
  athens: [
    'athens-epidaurus-mycenae-nafplio',
    'athens-meteora-monasteries-day-trip',
    'athens-benaki-museum',
    'athens-cycladic-art-museum',
    'athens-delphi-day-trip',
  ],
  rome: [
    'rome-colosseum-arena',
    'rome-vatican-sistine',
    'rome-borghese-gallery',
    'rome-pantheon-rome',
    'rome-domus-aurea',
    'rome-baths-of-caracalla',
    'rome-roman-catacombs',
    'rome-tivoli-villas-day',
  ],
  paris: [
    'paris-louvre-priority',
    'paris-eiffel-tower-summit',
    'paris-versailles-palace',
    'paris-musee-dorsay',
    'paris-sainte-chapelle',
    'paris-paris-catacombs',
    'paris-disneyland-paris',
  ],
  london: [
    'london-tower-of-london',
    'london-westminster-abbey',
    'london-st-pauls-cathedral',
    'london-churchill-war-rooms',
    'london-british-museum-highlights',
    'london-hampton-court-palace',
  ],
  barcelona: [
    'barcelona-sagrada-familia',
    'barcelona-park-guell',
    'barcelona-picasso-museum',
    'barcelona-fc-barcelona-museum',
    'barcelona-sant-pau-modernista',
    'barcelona-miro-foundation',
  ],
  dubai: [
    'dubai-burj-khalifa-124',
    'dubai-dubai-frame',
    'dubai-miracle-garden',
    'dubai-global-village',
    'dubai-aya-universe',
    'dubai-img-worlds-of-adventure',
    'dubai-ski-dubai-snow-park',
    'dubai-sky-views-observatory',
    'dubai-dubai-marina-dhow-cruise',
  ],
};

const BOILERPLATE_PATTERNS = [
  { re: /expect memorable views/i, label: 'Expect memorable views' },
  { re: /expect memorable/i, label: 'Expect memorable' },
  { re: /attendez-vous\s+à/i, label: 'Attendez-vous à' },
  { re: /designed around/i, label: 'Designed around' },
  { re: /this pass covers/i, label: 'This pass covers' },
  { re: /key highlights include/i, label: 'Key highlights include' },
  { re: /unforgettable look at/i, label: 'unforgettable look at' },
  { re: /instant smartphone qr access/i, label: 'instant smartphone QR access' },
  { re: /απολαύστε εντυπωσιακές εικόνες/i, label: 'Απολαύστε εντυπωσιακές εικόνες' },
  { re: /conçu autour/i, label: 'Conçu autour' },
  { re: /freuen sie sich auf/i, label: 'Freuen Sie sich auf' },
  { re: /diseñado en torno/i, label: 'Diseñado en torno' },
  { re: /progettato attorno/i, label: 'Progettato attorno' },
  { re: /\b8\s+stops\b/i, label: '8 stops (inaccurate Rome HOHO count)' },
  { re: /\b8\s+στάσεις\b/i, label: '8 στάσεις (inaccurate Rome HOHO count)' },
  { re: /\b8\s+paradas\b/i, label: '8 paradas (inaccurate Rome HOHO count)' },
  { re: /\b8\s+haltestellen\b/i, label: '8 Haltestellen (inaccurate Rome HOHO count)' },
  { re: /\b8\s+arrêts\b/i, label: '8 arrêts (inaccurate Rome HOHO count)' },
  { re: /\b8\s+fermate\b/i, label: '8 fermate (inaccurate Rome HOHO count)' },
];

const BAD_PREPOSITION_PATTERNS = {
  el: [
    { re: /\bσε\s+Αθήνα\b/, label: 'σε Αθήνα' },
    { re: /\bσε\s+Ρώμη\b/, label: 'σε Ρώμη' },
    { re: /\bσε\s+Παρίσι\b/, label: 'σε Παρίσι' },
    { re: /\bσε\s+Λονδίνο\b/, label: 'σε Λονδίνο' },
    { re: /\bσε\s+Βαρκελώνη\b/, label: 'σε Βαρκελώνη' },
    { re: /\bσε\s+Ντουμπάι\b/, label: 'σε Ντουμπάι' },
  ],
  fr: [
    { re: /\ben\s+Athènes\b/i, label: 'en Athènes' },
    { re: /\ben\s+Rome\b/i, label: 'en Rome' },
    { re: /\ben\s+Paris\b/i, label: 'en Paris' },
    { re: /\ben\s+Londres\b/i, label: 'en Londres' },
    { re: /\ben\s+Barcelone\b/i, label: 'en Barcelone' },
    { re: /\ben\s+Dubaï\b/i, label: 'en Dubaï' },
  ],
};

const DUPLICATE_TICKET_RE =
  /\b(ticket tickets|tickets tickets|εισιτήρια εισιτήρια|billet billets|billets billets|biglietti biglietti|entradas entradas)\b/i;
const DUPLICATE_SKIP_RE =
  /(?:skip-the-line|χωρίς αναμονή|sin colas|ohne anstehen|coupe-file|salta la fila)\s*[·|]\s*(?:[^·|\n]{0,30})?(?:skip-the-line|χωρίς αναμονή|sin colas|ohne anstehen|coupe-file|salta la fila)/i;
const NON_ASCII_RE = /[^\x00-\x7F]/;
const NON_ENGLISH_SCRIPT_RE = /[\u0370-\u03FF\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF]/;
const RAW_HRS_RE = /\bhrs\b/i;
const MAX_DESCRIPTION_LENGTH = 160;

const GREEK_CITY_LOCATIVE = {
  'Αθήνα': 'στην Αθήνα',
  'Ρώμη': 'στη Ρώμη',
  'Παρίσι': 'στο Παρίσι',
  'Λονδίνο': 'στο Λονδίνο',
  'Βαρκελώνη': 'στη Βαρκελώνη',
  'Μαδρίτη': 'στη Μαδρίτη',
  'Βενετία': 'στη Βενετία',
  'Φλωρεντία': 'στη Φλωρεντία',
  'Μιλάνο': 'στο Μιλάνο',
  'Νάπολη': 'στη Νάπολη',
  'Βιέννη': 'στη Βιέννη',
  'Λισαβόνα': 'στη Λισαβόνα',
  'Μόναχο': 'στο Μόναχο',
  'Πράγα': 'στην Πράγα',
  'Βερολίνο': 'στο Βερολίνο',
  'Άμστερνταμ': 'στο Άμστερνταμ',
  'Βουδαπέστη': 'στη Βουδαπέστη',
  'Ντουμπρόβνικ': 'στο Ντουμπρόβνικ',
  'Κωνσταντινούπολη': 'στην Κωνσταντινούπολη',
  'Κρακοβία': 'στην Κρακοβία',
  'Δουβλίνο': 'στο Δουβλίνο',
  'Εδιμβούργο': 'στο Εδιμβούργο',
  'Κοπεγχάγη': 'στην Κοπεγχάγη',
  'Σεβίλλη': 'στη Σεβίλλη',
  'Νέα Υόρκη': 'στη Νέα Υόρκη',
  'Τόκιο': 'στο Τόκιο',
  'Ντουμπάι': 'στο Ντουμπάι',
  'Σιγκαπούρη': 'στη Σιγκαπούρη',
  'Μπανγκόκ': 'στην Μπανγκόκ',
  'Κάιρο': 'στο Κάιρο',
  'Σίδνεϊ': 'στο Σίδνεϊ',
  'Ρίο ντε Τζανέιρο': 'στο Ρίο ντε Τζανέιρο',
  'Μαρακές': 'στο Μαρακές',
  'Κιότο': 'στο Κιότο',
  'Λος Άντζελες': 'στο Λος Άντζελες',
  'Τορόντο': 'στο Τορόντο',
};

const normalizePartner = (p) => {
  const s = String(p || '').toLowerCase();
  if (s === 'gyg') return 'getyourguide';
  if (s === 'rayna') return 'raynatours';
  return s;
};

const getCyprusDate = () => {
  if (process.env.REPORT_DATE && /^\d{4}-\d{2}-\d{2}$/.test(process.env.REPORT_DATE)) {
    return process.env.REPORT_DATE;
  }
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Nicosia',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

const getCyprusTimestamp = () =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Nicosia',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());

const stripTrailingModifiers = (title) =>
  String(title || '')
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .replace(/\s*[–—-]\s*(skip[- ]the[- ]line|fast[- ]track|timed entry|tickets?).*$/i, '')
    .trim();

const truncateAtWordBoundary = (text, maxLength) => {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const slice = cleaned.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).replace(/[\s,;:–—-]+$/, '')}…`;
};

const buildMetaDescription = (locale, title, cityName, year) => {
  const coreName = stripTrailingModifiers(title);
  const shortSeg = coreName.split(/[,:–—]/)[0]?.trim() || coreName;
  const elCity = GREEK_CITY_LOCATIVE[cityName] || `σε ${cityName}`;
  const candidatesByLocale = {
    en: [
      `Book ${coreName} tickets in ${cityName} (${year}). Skip-the-line access, official partner booking & instant mobile confirmation with QR entry.`,
      `Book ${shortSeg} tickets in ${cityName} (${year}). Skip-the-line access, official partner booking & instant mobile confirmation with QR entry.`,
      `Book ${shortSeg} tickets (${year}) in ${cityName}: skip-the-line access, official partner booking & instant mobile confirmation.`,
    ],
    el: [
      `Κλείστε εισιτήρια ${coreName} ${elCity} (${year}). Είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση στο κινητό με QR.`,
      `Κλείστε εισιτήρια ${shortSeg} ${elCity} (${year}). Είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση στο κινητό με QR.`,
      `Εισιτήρια ${shortSeg} (${year}) ${elCity}: χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση στο κινητό.`,
    ],
    es: [
      `Reserva entradas ${coreName} en ${cityName} (${year}). Acceso sin colas, reserva con socio oficial y confirmación móvil instantánea con código QR.`,
      `Reserva entradas ${shortSeg} en ${cityName} (${year}). Acceso sin colas, reserva con socio oficial y confirmación móvil instantánea con código QR.`,
      `Entradas ${shortSeg} (${year}) en ${cityName}: acceso sin colas, socio oficial y confirmación móvil instantánea con QR.`,
    ],
    de: [
      `${coreName} Tickets in ${cityName} (${year}): Einlass ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung als QR-Ticket.`,
      `${shortSeg} Tickets in ${cityName} (${year}): Einlass ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung als QR-Ticket.`,
      `${shortSeg} Tickets (${year}) in ${cityName}: ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung.`,
    ],
    fr: [
      `Réservez ${coreName} à ${cityName} (${year}) : accès coupe-file, réservation partenaire officiel et confirmation mobile immédiate par billet QR.`,
      `Réservez ${shortSeg} à ${cityName} (${year}) : accès coupe-file, réservation partenaire officiel et confirmation mobile immédiate par billet QR.`,
      `Billets ${shortSeg} (${year}) à ${cityName} : accès coupe-file, partenaire officiel et confirmation mobile immédiate.`,
    ],
    it: [
      `Prenota biglietti ${coreName} a ${cityName} (${year}): ingresso salta la fila, prenotazione partner ufficiale e conferma mobile immediata con QR.`,
      `Prenota biglietti ${shortSeg} a ${cityName} (${year}): ingresso salta la fila, prenotazione partner ufficiale e conferma mobile immediata con QR.`,
      `Biglietti ${shortSeg} (${year}) a ${cityName}: salta la fila, partner ufficiale e conferma mobile immediata su smartphone.`,
    ],
  };
  for (const candidate of candidatesByLocale[locale] || candidatesByLocale.en) {
    if (candidate.length <= MAX_DESCRIPTION_LENGTH) return candidate;
  }
  const arr = candidatesByLocale[locale] || candidatesByLocale.en;
  return truncateAtWordBoundary(arr[arr.length - 1], MAX_DESCRIPTION_LENGTH);
};

/**
 * Extracts `{ id -> { title, subtitle, description, imageAlt } }` from locale `attractions*.ts`
 * Supports both tuple format `id: ['title', 'subtitle', 'description']` and object format.
 */
function parseLocaleAttractionEntries(fileContent) {
  const map = new Map();
  // Tuple format: 'id': [ 'title', 'subtitle', 'description' ]
  const tupleRe =
    /['"]([a-z0-9-]+)['"]\s*:\s*\[\s*(['"`])((?:\\.|(?!\2)[\s\S])*?)\2\s*,\s*(['"`])((?:\\.|(?!\4)[\s\S])*?)\4\s*,\s*(['"`])((?:\\.|(?!\6)[\s\S])*?)\6\s*,?\s*\]/g;
  let tm;
  while ((tm = tupleRe.exec(fileContent)) !== null) {
    map.set(tm[1], {
      title: tm[3],
      subtitle: tm[5],
      description: tm[7],
      imageAlt: '',
    });
  }
  // Object format fallback: 'id': { title: ..., subtitle: ..., description: ... }
  const objRe = /['"]([a-z0-9-]+)['"]\s*:\s*\{([\s\S]*?)\n\s*\},?/g;
  let m;
  while ((m = objRe.exec(fileContent)) !== null) {
    const id = m[1];
    if (map.has(id)) continue;
    const body = m[2];
    const titleMatch = body.match(/title\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const subtitleMatch = body.match(/subtitle\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const descMatch = body.match(/description\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const altMatch = body.match(/imageAlt\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    if (titleMatch) {
      map.set(id, {
        title: titleMatch[2],
        subtitle: subtitleMatch ? subtitleMatch[2] : '',
        description: descMatch ? descMatch[2] : '',
        imageAlt: altMatch ? altMatch[2] : '',
      });
    }
  }
  return map;
}

/**
 * Extracts `{ cityId -> localizedCityName }` from locale `cities.ts`
 */
function parseLocaleCities(fileContent) {
  const map = new Map();
  const entryRe = /['"]?([a-z0-9-]+)['"]?\s*:\s*\{[\s\S]{0,180}?name\s*:\s*(['"])((?:\\.|(?!\2).)*)\2/g;
  let m;
  while ((m = entryRe.exec(fileContent)) !== null) {
    map.set(m[1], m[3]);
  }
  return map;
}

/**
 * Scans English catalog files (`src/data/cities*.ts`, `src/data/extraCityAttractions.ts`)
 * for durations, titles, `imageAlt`, and `offers` minimum prices to cross-check vs `tickets.json`.
 */
function parseEnglishCatalog(dataDir, knownTicketIds) {
  const catalogFiles = fs
    .readdirSync(dataDir)
    .filter((f) => /^(cities|extraCityAttractions).*\.ts$/.test(f));

  const usedDurations = new Set();
  const attractions = new Map(); // id -> { id, title, subtitle, description, imageAlt, minOfferPrice, cityName, file }
  const cityNames = new Map();

  for (const file of catalogFiles) {
    const content = fs.readFileSync(path.join(dataDir, file), 'utf8');

    const durRe = /duration\s*:\s*'([^']+)'/g;
    let dm;
    while ((dm = durRe.exec(content)) !== null) usedDurations.add(dm[1]);

    // First extract blocks with `createCityAttractions('<city>', [ ... ])` slug entries
    const cityCallRe = /createCityAttractions\(\s*'([a-z0-9-]+)'\s*,/g;
    const cityCalls = [];
    let cm;
    while ((cm = cityCallRe.exec(content)) !== null) {
      cityCalls.push({ cityId: cm[1], index: cm.index });
    }
    const findCityForOffset = (offset) => {
      let matched = null;
      for (const cc of cityCalls) {
        if (cc.index <= offset) matched = cc.cityId;
        else break;
      }
      return matched;
    };

    // Match both `id: '<city-slug>'` and `slug: '<slug>'` entries
    const entryRe = /\b(id|slug)\s*:\s*'([a-z0-9-]+)'/g;
    const matches = [];
    let im;
    while ((im = entryRe.exec(content)) !== null) {
      matches.push({ kind: im[1], raw: im[2], index: im.index });
    }

    for (let i = 0; i < matches.length; i++) {
      const curr = matches[i];
      const cityPrefix = curr.kind === 'slug' ? findCityForOffset(curr.index) : null;
      const candidateId =
        curr.kind === 'slug' && cityPrefix ? `${cityPrefix}-${curr.raw}` : curr.raw;

      if (!knownTicketIds.has(candidateId)) {
        if (curr.kind === 'id') {
          const slice = content.slice(curr.index, matches[i + 1]?.index ?? curr.index + 500);
          const nameMatch = slice.match(/\bname\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
          if (nameMatch && !cityNames.has(curr.raw)) {
            cityNames.set(curr.raw, nameMatch[2]);
          }
        }
        continue;
      }

      const endIdx = matches[i + 1]?.index ?? content.length;
      const chunk = content.slice(curr.index, Math.min(endIdx, curr.index + 3200));

      const titleMatch = chunk.match(/\btitle\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const subtitleMatch = chunk.match(/\bsubtitle\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const descMatch = chunk.match(/\bdescription\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const altMatch = chunk.match(/\bimageAlt\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const imageMatch = chunk.match(/\bimage\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);

      // Parse offer prices inside `offers: [ ... ]`
      const offersPrices = [];
      const priceEurRe = /\bpriceEur\s*:\s*(\d+(?:\.\d+)?)/g;
      let pm;
      while ((pm = priceEurRe.exec(chunk)) !== null) {
        offersPrices.push(Number(pm[1]));
      }
      const offerHelperRe = /\bmakeOffer\([^,]+,\s*(\d+(?:\.\d+)?)/g;
      while ((pm = offerHelperRe.exec(chunk)) !== null) {
        offersPrices.push(Number(pm[1]));
      }

      if (!attractions.has(candidateId)) {
        attractions.set(candidateId, {
          id: candidateId,
          title: titleMatch ? titleMatch[2] : '',
          subtitle: subtitleMatch ? subtitleMatch[2] : '',
          description: descMatch ? descMatch[2] : '',
          imageAlt: altMatch ? altMatch[2] : '',
          image: imageMatch ? imageMatch[2] : '',
          minOfferPrice: offersPrices.length ? Math.min(...offersPrices) : null,
          file,
        });
      }
    }
  }

  return { usedDurations, attractions, cityNames };
}

// =====================================================================
// FINDINGS COLLECTOR
// =====================================================================
const findings = [];
const addFinding = (severity, category, city, attractionId, locale, detail) => {
  findings.push({ severity, category, city, attractionId, locale, detail });
};

const reportDate = getCyprusDate();
const reportTimestamp = getCyprusTimestamp();
const seoYear = String(Math.max(2027, Number(reportDate.slice(0, 4)) || 2027));

const parsedTickets = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
const rawTickets =
  parsedTickets.tickets && typeof parsedTickets.tickets === 'object'
    ? parsedTickets.tickets
    : parsedTickets;
const entries = Object.entries(rawTickets);
const knownTicketIds = new Set(entries.map(([id]) => id));

const byCity = new Map();
for (const [id, data] of entries) {
  const city = data.cityId || data.city || id.split('-')[0];
  if (!byCity.has(city)) byCity.set(city, []);
  byCity.get(city).push([id, data]);
}

const { usedDurations, attractions: enCatalog, cityNames: enCityNames } =
  parseEnglishCatalog(DATA_DIR, knownTicketIds);

// Build combined image usage map (tickets.json `image` OR base catalog TS `image`)
const imageUsage = new Map();
for (const [id, data] of entries) {
  const img = String(data.image || enCatalog.get(id)?.image || '').trim();
  if (img) {
    if (!imageUsage.has(img)) imageUsage.set(img, []);
    imageUsage.get(img).push(id);
  }
}

// Check dynamic imageAlt fallback hooks exist in codebase
const localizeCityCode = fs.existsSync(LOCALIZE_CITY_PATH)
  ? fs.readFileSync(LOCALIZE_CITY_PATH, 'utf8')
  : '';
const hasDynamicLocalizedAlt = localizeCityCode.includes('imageAlt: `${title} – ${localizedCityName}`');
const cityDetailCode = fs.existsSync(CITY_DETAIL_VIEW_PATH)
  ? fs.readFileSync(CITY_DETAIL_VIEW_PATH, 'utf8')
  : '';
const hasEnFallbackAlt = cityDetailCode.includes('attraction.imageAlt || `${attraction.title} – ${city.name}`');

// =====================================================================
// 1. AFFILIATE TRACKING PARAMETERS INTEGRITY
// =====================================================================
const partnerSettingsText = fs.existsSync(PARTNER_SETTINGS_PATH)
  ? fs.readFileSync(PARTNER_SETTINGS_PATH, 'utf8')
  : '';
const affiliatePartnersText = fs.existsSync(AFFILIATE_PARTNERS_PATH)
  ? fs.readFileSync(AFFILIATE_PARTNERS_PATH, 'utf8')
  : '';

for (const token of EXPECTED_AFFILIATE_TOKENS) {
  const sourceText =
    token.source === 'partnerSettings' ? partnerSettingsText : affiliatePartnersText;
  if (!token.pattern.test(sourceText)) {
    addFinding(
      'ERROR',
      'PARTNER_MISMATCH',
      'global',
      token.id,
      'all',
      `Missing expected affiliate tracking parameter: ${token.label} in src/config/${token.source}.ts`
    );
  }
}

if (!/618575/.test(partnerSettingsText) && !/618575/.test(affiliatePartnersText)) {
  addFinding(
    'WARNING',
    'PARTNER_MISMATCH',
    'global',
    'travelpayouts',
    'all',
    'Travelpayouts marker=618575 is not configured in src/config/partnerSettings.ts (repo currently uses direct Viator pid=P00337266 & Klook aid=148136)'
  );
}

// =====================================================================
// 2. CARD COUNT & DEPRECATED / REQUIRED ATTRACTIONS
// =====================================================================
for (const depId of DEPRECATED_IDS) {
  if (rawTickets[depId]) {
    const city = rawTickets[depId].cityId || depId.split('-')[0];
    addFinding('ERROR', 'CARD_COUNT', city, depId, 'all', `Deprecated attraction still active in tickets.json`);
  }
}

for (const [city, reqIds] of Object.entries(REQUIRED_IDS_BY_CITY)) {
  for (const reqId of reqIds) {
    if (!rawTickets[reqId]) {
      addFinding('ERROR', 'CARD_COUNT', city, reqId, 'all', `Required attraction missing from tickets.json`);
    }
  }
}

for (const [city, items] of [...byCity.entries()].sort()) {
  const ids = new Set();
  for (const [id] of items) {
    if (ids.has(id)) {
      addFinding('ERROR', 'CARD_COUNT', city, id, 'all', `Duplicate attraction ID in city '${city}'`);
    }
    ids.add(id);
  }

  if (items.length !== 16) {
    const severity = STRICT_CARD_COUNT_CITIES.has(city) ? 'ERROR' : 'WARNING';
    addFinding(
      severity,
      'CARD_COUNT',
      city,
      `${city}/_city`,
      'all',
      `City has ${items.length} cards (strict target: 16 unique cards)`
    );
  }
}

// =====================================================================
// 3. IMAGES & ALT TEXT (UNIQUE .WEBP + PRESENCE)
// =====================================================================
for (const [imgPath, ids] of imageUsage.entries()) {
  if (ids.length > 1) {
    for (const id of ids) {
      const city = rawTickets[id]?.cityId || id.split('-')[0];
      addFinding(
        'ERROR',
        'IMAGE_ALT',
        city,
        id,
        'all',
        `Duplicate .webp image '${imgPath}' shared across: ${ids.join(', ')}`
      );
    }
  }
}

// =====================================================================
// 4. PER-PRODUCT PARTNER, LINK, PRICE PARITY & IMAGE CHECKS
// =====================================================================
let legacyFallbackSqCount = 0;
let coreImageTotal = 0;
let coreImagePassed = 0;
const coreImageHashes = new Map();

for (const [id, data] of entries) {
  const city = data.cityId || data.city || id.split('-')[0];
  const offers = Array.isArray(data.offers) ? data.offers : [];
  const allowed = Array.isArray(data.allowedPartners)
    ? data.allowedPartners.map(normalizePartner)
    : null;
  const isRestricted = Boolean(data.excludeGyg || allowed);
  const catalogEntry = enCatalog.get(id);

  // Image .webp reference check (strict ERROR on audited cities or non-.webp values; WARNING for legacy fallback)
  const resolvedImage = String(data.image || catalogEntry?.image || '').trim();
  const isStrictImgCity = STRICT_IMAGE_CITIES.has(city);
  let strictImgOk = true;
  if (isStrictImgCity) coreImageTotal++;

  if (!resolvedImage) {
    strictImgOk = false;
    addFinding(
      isStrictImgCity ? 'ERROR' : 'WARNING',
      'IMAGE_ALT',
      city,
      id,
      'all',
      `Missing per-attraction .webp image reference (uses city hero fallback)`
    );
  } else if (!resolvedImage.endsWith('.webp')) {
    strictImgOk = false;
    addFinding(
      'ERROR',
      'IMAGE_ALT',
      city,
      id,
      'all',
      `Non-.webp image reference: '${resolvedImage}'`
    );
  } else if (isStrictImgCity) {
    if (/(?:^|\/)city_[^/]*$/i.test(resolvedImage)) {
      strictImgOk = false;
      addFinding(
        'ERROR',
        'IMAGE_ALT',
        city,
        id,
        'all',
        `Generic city hero fallback forbidden on core attraction: '${resolvedImage}'`
      );
    }
    const sharedIds = imageUsage.get(resolvedImage) || [];
    if (sharedIds.length > 1) {
      strictImgOk = false;
    }
    const absImg = path.join(ROOT, resolvedImage.replace(/^\//, ''));
    if (!fs.existsSync(absImg)) {
      strictImgOk = false;
      addFinding(
        'ERROR',
        'IMAGE_ALT',
        city,
        id,
        'all',
        `Dedicated .webp image missing on disk: '${resolvedImage}'`
      );
    } else {
      const buf = fs.readFileSync(absImg);
      if (buf.length === 0) {
        strictImgOk = false;
        addFinding(
          'ERROR',
          'IMAGE_ALT',
          city,
          id,
          'all',
          `Dedicated .webp image file is empty: '${resolvedImage}'`
        );
      } else {
        const hash = crypto.createHash('sha256').update(buf).digest('hex');
        if (coreImageHashes.has(hash)) {
          strictImgOk = false;
          addFinding(
            'ERROR',
            'IMAGE_ALT',
            city,
            id,
            'all',
            `Duplicate .webp file content (SHA-256) shared with '${coreImageHashes.get(hash)}'`
          );
        } else {
          coreImageHashes.set(hash, id);
        }
      }
    }
  }
  if (isStrictImgCity && strictImgOk) coreImagePassed++;

  // English imageAlt check (error only if neither explicit nor UI fallback hook exists)
  if (!catalogEntry?.imageAlt && !hasEnFallbackAlt) {
    addFinding('ERROR', 'IMAGE_ALT', city, id, 'en', `Missing imageAlt and no fallback in CityDetailView.tsx`);
  }

  // excludeGyg & excludeViator compliance
  if (data.excludeGyg) {
    for (const offer of offers) {
      const pid = normalizePartner(offer.partnerId || offer.partner);
      if (pid === 'getyourguide') {
        addFinding(
          'ERROR',
          'PARTNER_MISMATCH',
          city,
          id,
          'all',
          `excludeGyg=true violation: getyourguide offer still present`
        );
      }
    }
  }
  if (data.excludeViator) {
    for (const offer of offers) {
      const pid = normalizePartner(offer.partnerId || offer.partner);
      if (pid === 'viator') {
        addFinding(
          'ERROR',
          'PARTNER_MISMATCH',
          city,
          id,
          'all',
          `excludeViator=true violation: viator offer still present`
        );
      }
    }
  }

  // allowedPartners compliance
  if (allowed) {
    for (const offer of offers) {
      const pid = normalizePartner(offer.partnerId || offer.partner);
      if (!allowed.includes(pid)) {
        addFinding(
          'ERROR',
          'PARTNER_MISMATCH',
          city,
          id,
          'all',
          `allowedPartners violation: disallowed partner '${pid}' (allowed: ${allowed.join(', ')})`
        );
      }
    }
  }

  // Active Primary Booking Partner resolution
  const activeOffers = offers.filter((o) => {
    const pid = normalizePartner(o.partnerId || o.partner);
    if (data.excludeGyg && pid === 'getyourguide') return false;
    if (data.excludeViator && pid === 'viator') return false;
    if (allowed && !allowed.includes(pid)) return false;
    return ACTIVE_PARTNERS.has(pid);
  });
  if (activeOffers.length === 0) {
    addFinding(
      isRestricted ? 'ERROR' : 'WARNING',
      'PARTNER_MISMATCH',
      city,
      id,
      'all',
      isRestricted
        ? `No active primary booking partner resolves among allowed offers`
        : `Zero direct active offers configured (relies on runtime dynamic fallback partner)`
    );
  }

  // Canonical English searchQuery check
  if (!data.searchQuery || !String(data.searchQuery).trim()) {
    if (STRICT_EXPLICIT_SQ_CITIES.has(city) || isRestricted) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Missing explicit canonical English searchQuery override in tickets.json`
      );
    } else {
      legacyFallbackSqCount++;
      if (catalogEntry?.title && NON_ENGLISH_SCRIPT_RE.test(catalogEntry.title)) {
        addFinding(
          'ERROR',
          'PARTNER_MISMATCH',
          city,
          id,
          'en',
          `Dynamic searchQuery fallback title contains non-English script: '${catalogEntry.title}'`
        );
      }
    }
  } else if (NON_ASCII_RE.test(data.searchQuery)) {
    addFinding(
      'ERROR',
      'PARTNER_MISMATCH',
      city,
      id,
      'all',
      `searchQuery contains non-English/non-ASCII characters: '${data.searchQuery}'`
    );
  } else if (String(data.searchQuery).trim().split(/\s+/).length > 4) {
    addFinding(
      'ERROR',
      'PARTNER_MISMATCH',
      city,
      id,
      'all',
      `searchQuery exceeds 4-word short query rule: '${data.searchQuery}'`
    );
  }

  const AFFILIATE_HOST_RE = /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|cliomusetours\.com|pariscityvision\.com|goldentours\.com|todaytix\.com|visitbritainshop\.com|bigbustours\.com|gocity\.com|citypass\.com|hellotickets\.com|turbopass\.com|voxcity\.com|keytours\.gr|istanbultouristpass\.com|istanbulwelcomecard\.com|weekendinitaly\.com|italyxp\.com|amigostours\.com|barcelonaturisme\.com|toursandtickets\.com|viennapass\.com|praguevisitorpass\.eu|lisboacard\.org|berlinwelcomecard\.de|budapestinfo\.hu|krakowdirect\.com|dubrovnikpass\.com|copenhagencard\.com|rakuten\.com|pelago\.com|experienceoz\.com\.au|memphistours\.com|paineirascorcovado\.com\.br|stubhub\.com|francebillet\.com)$/i;
  const checkAffiliateOnly = (label, rawUrl) => {
    const s = String(rawUrl || '').trim();
    if (!s || s.startsWith('/')) return;
    let host = '';
    try {
      host = new URL(s).hostname;
    } catch {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Invalid ${label} URL: '${s}'`);
      return;
    }
    if (!AFFILIATE_HOST_RE.test(host)) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Non-affiliate external URL forbidden in ${label}: '${s}'`
      );
    }
  };
  checkAffiliateOnly('directProductUrl', data.directProductUrl);
  checkAffiliateOnly('partnerUrl', data.partnerUrl);
  for (const [p, u] of Object.entries(data.partnerLinks || {})) {
    checkAffiliateOnly(`partnerLinks.${p}`, u);
  }
  for (const opt of data.options || []) {
    checkAffiliateOnly(`options.${opt?.id}.directProductUrl`, opt?.directProductUrl);
  }
  for (const off of offers) {
    checkAffiliateOnly(`offers.${off?.partnerId}.url`, off?.url);
    checkAffiliateOnly(`offers.${off?.partnerId}.directProductUrl`, off?.directProductUrl);
  }

  if (id === 'athens-benaki-museum') {
    const gygOffer = offers.find((o) => normalizePartner(o.partnerId || o.partner) === 'getyourguide');
    const tiqetsOffer = offers.find((o) => normalizePartner(o.partnerId || o.partner) === 'tiqets');
    if (data.excludeGyg) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Benaki Museum 3-Museum Pass must NOT set excludeGyg=true`
      );
    }
    if (!data.excludeViator) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Benaki Museum 3-Museum Pass must set excludeViator=true`
      );
    }
    if (Number(data.lowestPrice) !== 39) {
      addFinding(
        'ERROR',
        'PRICE_SYNC',
        city,
        id,
        'all',
        `Benaki Museum 3-Museum Pass lowestPrice must be €39 (got €${data.lowestPrice})`
      );
    }
    if (data.searchQuery !== 'Athens Museum Pass Benaki') {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Benaki Museum 3-Museum Pass searchQuery must be "Athens Museum Pass Benaki"`
      );
    }
    if (
      !gygOffer ||
      !String(gygOffer.url || '').includes('partner_id=JZDJSIG') ||
      !String(gygOffer.url || '').includes('Athens%20Museum%20Pass%20Benaki')
    ) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Benaki Museum 3-Museum Pass must route through tracked GetYourGuide (partner_id=JZDJSIG) with Athens Museum Pass Benaki query`
      );
    }
    if (
      !tiqetsOffer ||
      !String(tiqetsOffer.url || '').includes('tiqets.com') ||
      !String(tiqetsOffer.url || '').includes('Athens%20Museum%20Pass%20Benaki')
    ) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Benaki Museum 3-Museum Pass must include Tiqets offer with Athens Museum Pass Benaki query`
      );
    }
    if (/benaki\.org/i.test(JSON.stringify(data))) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Benaki Museum must NOT reference non-affiliate benaki.org`
      );
    }
  }

  if (id === 'rome-borghese-gallery') {
    const viatorOffer = offers.find((o) => normalizePartner(o.partnerId || o.partner) === 'viator');
    const tiqetsOffer = offers.find((o) => normalizePartner(o.partnerId || o.partner) === 'tiqets');
    if (!data.excludeGyg) {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Borghese Gallery must set excludeGyg=true`);
    }
    if (Number(data.lowestPrice) !== 25) {
      addFinding('ERROR', 'PRICE_SYNC', city, id, 'all', `Borghese Gallery lowestPrice must be €25 (got €${data.lowestPrice})`);
    }
    if (data.searchQuery !== 'Borghese Gallery Rome') {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Borghese Gallery searchQuery must be "Borghese Gallery Rome"`);
    }
    if (!viatorOffer || !String(viatorOffer.url || '').includes('pid=P00337266')) {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Borghese Gallery must route through tracked Viator (pid=P00337266)`);
    }
    if (!tiqetsOffer || !String(tiqetsOffer.url || '').includes('tiqets.com')) {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Borghese Gallery must include Tiqets offer`);
    }
  }

  if (id === 'milan-last-supper-guaranteed') {
    const viatorOffer = offers.find((o) => normalizePartner(o.partnerId || o.partner) === 'viator');
    const tiqetsOffer = offers.find((o) => normalizePartner(o.partnerId || o.partner) === 'tiqets');
    if (!data.excludeGyg) {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Milan Last Supper must set excludeGyg=true`);
    }
    if (Number(data.lowestPrice) !== 48) {
      addFinding('ERROR', 'PRICE_SYNC', city, id, 'all', `Milan Last Supper lowestPrice must be €48 (got €${data.lowestPrice})`);
    }
    if (data.searchQuery !== 'Last Supper Milan') {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Milan Last Supper searchQuery must be "Last Supper Milan"`);
    }
    if (!viatorOffer || !String(viatorOffer.url || '').includes('pid=P00337266')) {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Milan Last Supper must route through tracked Viator (pid=P00337266)`);
    }
    if (!tiqetsOffer || !String(tiqetsOffer.url || '').includes('tiqets.com')) {
      addFinding('ERROR', 'PARTNER_MISMATCH', city, id, 'all', `Milan Last Supper must include Tiqets offer`);
    }
  }

  // Partner URL checks (non-ASCII localized leaks + Hop-On Hop-Off mismatch)
  const isHopOnAttraction =
    /hop[- ]?on/i.test(id) || /hop[- ]?on/i.test(data.slug || '');
  for (const offer of offers) {
    const url = String(offer.url || '');
    if (url && NON_ASCII_RE.test(url)) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Partner URL (${offer.partnerId}) contains non-ASCII/localized characters`
      );
    }
    if (!isHopOnAttraction && url && /hop[- ]?on[- ]?hop[- ]?off/i.test(url)) {
      addFinding(
        'ERROR',
        'PARTNER_MISMATCH',
        city,
        id,
        'all',
        `Hop-On Hop-Off URL assigned to non-Hop-On attraction (${offer.partnerId})`
      );
    }
  }

  // Price parity: tickets.json lowestPrice vs min(offer.priceEur)
  const offerPrices = offers
    .map((o) => Number(o.priceEur ?? o.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (offerPrices.length === 0) {
    addFinding('ERROR', 'PRICE_SYNC', city, id, 'all', `No valid positive offer prices in tickets.json`);
  } else {
    const minOffer = Math.min(...offerPrices);
    if (Number(data.lowestPrice) !== minOffer) {
      addFinding(
        'ERROR',
        'PRICE_SYNC',
        city,
        id,
        'all',
        `tickets.json lowestPrice (€${data.lowestPrice}) !== min offer price (€${minOffer})`
      );
    }

    // Cross-check base catalog card/product price vs tickets.json lowestPrice
    if (
      catalogEntry &&
      catalogEntry.minOfferPrice !== null &&
      Number(catalogEntry.minOfferPrice) !== Number(data.lowestPrice)
    ) {
      const msg = `Catalog card/product price (€${catalogEntry.minOfferPrice} in ${catalogEntry.file}) !== tickets.json lowestPrice (€${data.lowestPrice})`;
      addFinding(
        STRICT_CARD_COUNT_CITIES.has(city) || isRestricted ? 'ERROR' : 'WARNING',
        'PRICE_SYNC',
        city,
        id,
        'en',
        msg
      );
    }
    const isMultiDayOrPremium = /(?:pass|go-city|citypass|turbopass|omnia|day-trip|-day$|tour|balloon|disney|universal|safari|cruise|show|concert|vip)/i.test(
      `${id} ${data.slug || ''}`
    );
    if (!isMultiDayOrPremium && Number(data.lowestPrice) > 150) {
      addFinding(
        'ERROR',
        'PRICE_SANITY',
        city,
        id,
        'all',
        `Standard entry price €${data.lowestPrice} exceeds €150 PRICE_SANITY cap`
      );
    }
  }
}

if (legacyFallbackSqCount > 0) {
  addFinding(
    'WARNING',
    'PARTNER_MISMATCH',
    'global',
    'legacy-searchQuery',
    'all',
    `${legacyFallbackSqCount} legacy attractions omit explicit tickets.json searchQuery and rely on dynamic canonicalEnglishTitle fallback in CityDetailView.tsx`
  );
}

// =====================================================================
// 5. ENGLISH SEO, DUPLICATE TITLES, METAS & BOILERPLATE
// =====================================================================
for (const file of fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.ts'))) {
  const content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
  for (const bp of BOILERPLATE_PATTERNS) {
    if (bp.re.test(content)) {
      addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', file, 'en', `Boilerplate phrase found: '${bp.label}'`);
    }
  }
  if (DUPLICATE_TICKET_RE.test(content)) {
    addFinding('ERROR', 'SEO_META', 'global', file, 'en', `Duplicate 'Ticket Tickets' text found`);
  }
  if (DUPLICATE_SKIP_RE.test(content)) {
    addFinding('ERROR', 'SEO_META', 'global', file, 'en', `Duplicate 'Skip-the-Line · Skip-the-Line' badge found`);
  }
}

const enTitlesByCity = new Map();
const enMetasByCity = new Map();
for (const [id, item] of enCatalog.entries()) {
  const city = rawTickets[id]?.cityId;
  if (!city || !item.title) continue;
  const cityName = enCityNames.get(city) || city;

  if (!enTitlesByCity.has(city)) enTitlesByCity.set(city, new Map());
  const cTitles = enTitlesByCity.get(city);
  if (cTitles.has(item.title)) {
    addFinding('ERROR', 'SEO_META', city, id, 'en', `Duplicate title '${item.title}' (also used by ${cTitles.get(item.title)})`);
  } else {
    cTitles.set(item.title, id);
  }

  const meta = buildMetaDescription('en', item.title, cityName, seoYear);
  if (!enMetasByCity.has(city)) enMetasByCity.set(city, new Map());
  const cMetas = enMetasByCity.get(city);
  if (cMetas.has(meta)) {
    addFinding('ERROR', 'SEO_META', city, id, 'en', `Duplicate meta description (matches ${cMetas.get(meta)}): "${meta}"`);
  } else {
    cMetas.set(meta, id);
  }
}

// =====================================================================
// 6. ALL 5 NON-ENGLISH LOCALES: SEO, META, GRAMMAR, BOILERPLATE, ALT
// =====================================================================
for (const lang of NON_EN_LOCALES) {
  const dir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(dir)) {
    addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', lang, lang, `Missing locale directory: src/i18n/locales/${lang}`);
    continue;
  }

  const citiesFilePath = path.join(dir, 'cities.ts');
  const locCityNames = fs.existsSync(citiesFilePath)
    ? parseLocaleCities(fs.readFileSync(citiesFilePath, 'utf8'))
    : new Map();

  const localeFiles = fs.readdirSync(dir).filter((f) => f.endsWith('.ts'));
  const titlesByCity = new Map();
  const metasByCity = new Map();
  const localizedAttractionIds = new Set();

  for (const file of localeFiles) {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');

    for (const bp of BOILERPLATE_PATTERNS) {
      if (bp.re.test(content)) {
        addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/${file}`, lang, `Untranslated boilerplate phrase found: '${bp.label}'`);
      }
    }

    for (const rule of BAD_PREPOSITION_PATTERNS[lang] || []) {
      if (rule.re.test(content)) {
        addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/${file}`, lang, `Incorrect city preposition found: '${rule.label}'`);
      }
    }

    if (DUPLICATE_TICKET_RE.test(content)) {
      addFinding('ERROR', 'SEO_META', 'global', `${lang}/${file}`, lang, `Duplicate 'Ticket Tickets' equivalent found`);
    }
    if (DUPLICATE_SKIP_RE.test(content)) {
      addFinding('ERROR', 'SEO_META', 'global', `${lang}/${file}`, lang, `Duplicate 'Skip-the-Line · Skip-the-Line' badge found`);
    }

    if (/^attractions.*\.ts$/.test(file)) {
      const attrMap = parseLocaleAttractionEntries(content);
      for (const [id, item] of attrMap.entries()) {
        localizedAttractionIds.add(id);
        const city = rawTickets[id]?.cityId || id.split('-')[0];
        const textBlob = `${item.title} ${item.subtitle} ${item.description}`;

        if (RAW_HRS_RE.test(textBlob)) {
          addFinding('ERROR', 'TRANSLATION_GRAMMAR', city, id, lang, `Raw English 'hrs' found in localized text`);
        }

        if (!item.imageAlt && !hasDynamicLocalizedAlt) {
          addFinding('ERROR', 'IMAGE_ALT', city, id, lang, `Missing localized imageAlt and no dynamic generator in localizeCity.ts`);
        }

        if (!rawTickets[id]) continue;
        const cityName = locCityNames.get(city) || enCityNames.get(city) || city;

        if (!titlesByCity.has(city)) titlesByCity.set(city, new Map());
        const cTitles = titlesByCity.get(city);
        if (cTitles.has(item.title)) {
          addFinding('ERROR', 'SEO_META', city, id, lang, `Duplicate title '${item.title}' (also used by ${cTitles.get(item.title)})`);
        } else {
          cTitles.set(item.title, id);
        }

        const meta = buildMetaDescription(lang, item.title, cityName, seoYear);
        if (!metasByCity.has(city)) metasByCity.set(city, new Map());
        const cMetas = metasByCity.get(city);
        if (cMetas.has(meta)) {
          addFinding('ERROR', 'SEO_META', city, id, lang, `Duplicate meta description (matches ${cMetas.get(meta)}): "${meta}"`);
        } else {
          cMetas.set(meta, id);
        }
      }
    }
  }

  // Flag any attraction missing localized entry (would fall back to English imageAlt/copy)
  for (const [id, data] of entries) {
    if (!localizedAttractionIds.has(id)) {
      const city = data.cityId || id.split('-')[0];
      addFinding('WARNING', 'IMAGE_ALT', city, id, lang, `No localized entry in ${lang}/attractions*.ts (falls back to English title/imageAlt)`);
    }
  }

  // UI duration maps & entryTypes checks
  const uiPath = path.join(dir, 'ui.ts');
  if (!fs.existsSync(uiPath)) {
    addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/ui.ts`, lang, `Missing ui.ts file`);
    continue;
  }
  const uiText = fs.readFileSync(uiPath, 'utf8');
  if (!uiText.includes("'Guided Tour / Audio Guide':")) {
    addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/ui.ts`, lang, `Missing 'Guided Tour / Audio Guide' entryTypes mapping`);
  }
  for (const requiredDur of ['10–11 hrs', '13–14 hrs', '14 hours', '24–48 hrs']) {
    const matches = uiText.split(`'${requiredDur}':`).length - 1;
    if (matches < 3) {
      addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/ui.ts`, lang, `Incomplete duration map for '${requiredDur}' (${matches}/3 maps)`);
    }
  }
  const durValRe = /'[^']+'\s*:\s*'([^']*)'/g;
  let dvm;
  while ((dvm = durValRe.exec(uiText)) !== null) {
    if (RAW_HRS_RE.test(dvm[1])) {
      addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/ui.ts`, lang, `Translated UI string leaks raw 'hrs': '${dvm[1]}'`);
    }
  }
  for (const dur of usedDurations) {
    if (!uiText.includes(`'${dur}':`)) {
      addFinding('ERROR', 'TRANSLATION_GRAMMAR', 'global', `${lang}/ui.ts`, lang, `Unmapped catalog duration '${dur}'`);
    }
  }
}

// =====================================================================
// BUILD STRUCTURED REPORT (TEXT + JSON + EMAIL SUBJECT)
// =====================================================================
const errorFindings = findings.filter((f) => f.severity === 'ERROR');
const warningFindings = findings.filter((f) => f.severity === 'WARNING');

const subjectStatus =
  errorFindings.length === 0
    ? 'PASS: 0 Issues'
    : `ALERT: ${errorFindings.length} Issues Found`;
const subject = `[BuySmartTickets Daily Audit - ${reportDate}] ${subjectStatus}`;

const countByCategory = {};
for (const f of findings) {
  const key = `${f.severity}:${f.category}`;
  countByCategory[key] = (countByCategory[key] || 0) + 1;
}

// Group findings by City -> Locale
const grouped = new Map();
for (const f of findings) {
  const key = `${f.city} | ${f.locale}`;
  if (!grouped.has(key)) grouped.set(key, []);
  grouped.get(key).push(f);
}

const lines = [];
lines.push('====================================================================');
lines.push(`BUYSMARTTICKETS.COM — DAILY AUTOMATED QA & AFFILIATE AUDIT REPORT`);
lines.push('====================================================================');
lines.push(`Subject       : ${subject}`);
lines.push(`Run Timestamp : ${reportTimestamp} (Asia/Nicosia)`);
lines.push(`Status        : ${errorFindings.length === 0 ? 'PASS' : 'ALERT'}`);
lines.push('');
lines.push('EXECUTIVE SUMMARY');
lines.push('--------------------------------------------------------------------');
const coreImgStatus =
  coreImagePassed === coreImageTotal && coreImageTotal === 96 ? 'PASS' : 'FAIL';
lines.push(`Total Cities Audited       : ${byCity.size}`);
lines.push(`Total Attractions Audited  : ${entries.length}`);
lines.push(`Core Dedicated Images      : ${coreImagePassed}/${coreImageTotal} dedicated images ${coreImgStatus}`);
lines.push(`Locales Audited            : ${ALL_LOCALES.join(', ')} (${ALL_LOCALES.length} locales)`);
lines.push(`Total Localized Pages      : ${entries.length * ALL_LOCALES.length}`);
lines.push(`Errors (Blocking Issues)   : ${errorFindings.length}`);
lines.push(`Warnings (Advisory Items)  : ${warningFindings.length}`);
lines.push('');
lines.push('ISSUE COUNTS BY CATEGORY');
lines.push('--------------------------------------------------------------------');
const categories = [
  'PARTNER_MISMATCH',
  'PRICE_SYNC',
  'PRICE_SANITY',
  'CARD_COUNT',
  'SEO_META',
  'TRANSLATION_GRAMMAR',
  'IMAGE_ALT',
];
for (const cat of categories) {
  const e = countByCategory[`ERROR:${cat}`] || 0;
  const w = countByCategory[`WARNING:${cat}`] || 0;
  lines.push(`  ${cat.padEnd(22)} Errors: ${String(e).padStart(3)} | Warnings: ${String(w).padStart(3)}`);
}
lines.push('');
lines.push('CHECK COVERAGE');
lines.push('--------------------------------------------------------------------');
lines.push('  [1] Partner & Link Integrity : canonical English searchQuery, excludeGyg, allowedPartners, active primary partner, Hop-On mismatch, tracking IDs');
lines.push('  [2] Card Count & Price Sync  : 16 unique cards per city, tickets.json lowestPrice === min(offer) === base catalog card price');
lines.push('  [3] SEO & Meta Hygiene       : duplicate titles, duplicate meta descriptions per city/locale, Ticket Tickets, Skip-the-Line duplicates');
lines.push('  [4] Grammar & Boilerplate    : raw English "hrs", boilerplate copy, Greek/French prepositions, entryTypes & duration maps');
lines.push('  [5] Images & Alt Text        : unique .webp paths, missing image refs, localized imageAlt across all 6 languages');
lines.push('');

if (findings.length === 0) {
  lines.push('ITEMIZED BREAKDOWN');
  lines.push('--------------------------------------------------------------------');
  lines.push('  No errors or warnings found across all cities and all 6 locales.');
} else {
  lines.push('ITEMIZED BREAKDOWN (GROUPED BY CITY & LOCALE)');
  lines.push('--------------------------------------------------------------------');
  for (const [groupKey, items] of [...grouped.entries()].sort()) {
    const [city, locale] = groupKey.split(' | ');
    lines.push(`\n[${city}] (locale: ${locale}) — ${items.length} item(s)`);
    for (const item of items) {
      lines.push(`  - [${item.severity}] [${item.category}] attractionId=${item.attractionId} | locale=${item.locale} | ${item.detail}`);
    }
  }
}

lines.push('');
lines.push('====================================================================');
lines.push('END OF DAILY AUDIT REPORT — Ready to paste into morning QA review.');
lines.push('====================================================================');

const reportText = `${lines.join('\n')}\n`;

fs.writeFileSync(SUBJECT_TXT_PATH, `${subject}\n`, 'utf8');
fs.writeFileSync(REPORT_TXT_PATH, reportText, 'utf8');
fs.writeFileSync(
  REPORT_JSON_PATH,
  JSON.stringify(
    {
      subject,
      reportDate,
      timestampNicosia: reportTimestamp,
      status: errorFindings.length === 0 ? 'PASS' : 'ALERT',
      summary: {
        cities: byCity.size,
        attractions: entries.length,
        coreDedicatedImages: `${coreImagePassed}/${coreImageTotal} ${coreImgStatus}`,
        locales: ALL_LOCALES,
        localizedPages: entries.length * ALL_LOCALES.length,
        errors: errorFindings.length,
        warnings: warningFindings.length,
      },
      countsByCategory: countByCategory,
      findings,
    },
    null,
    2
  ),
  'utf8'
);

console.log(reportText);
if (errorFindings.length > 0 || coreImgStatus !== 'PASS') {
  process.exit(1);
}
