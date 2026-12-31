#!/usr/bin/env node
/**
 * BuySmartTickets — Prebuild Auto-Heal Catalog Pipeline
 *
 * Idempotently verifies and heals catalog hygiene across all cities and all 6
 * locales (en, el, fr, de, es, it) without touching any protected file or
 * external partner domain:
 *   1. Strips duplicate phrases ("Ticket Tickets", "Skip-the-Line · Skip-the-Line", etc.)
 *   2. Fixes incorrect Greek & French city prepositions ("σε Ντουμπάι" -> "στο Ντουμπάι", etc.)
 *   3. Syncs tickets.json `lowestPrice` === min(offer.priceEur) (1:1 parity)
 *   4. Removes disallowed GetYourGuide offers wherever `excludeGyg: true`
 *   5. Populates empty offer URLs with canonical English tracked search URLs
 *   6. Upgrades .jpg/.png image refs to .webp whenever the .webp sibling exists
 *   7. Audits the 6 core cities (athens, rome, paris, london, barcelona, dubai = 96 cards)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TICKETS_PATH = path.join(ROOT, 'src', 'data', 'tickets.json');
const CORE_CITIES = ['athens', 'rome', 'paris', 'london', 'barcelona', 'dubai'];
const NON_EN_LOCALES = ['el', 'fr', 'de', 'es', 'it'];

const PROTECTED_FILENAMES = new Set([
  'SeoHead.tsx',
  'ProductFaq.tsx',
  'GetYourGuideWidget.tsx',
  'routing.ts',
  'currency.ts',
  'RaynaPromoPill.tsx',
  'ClarityTracker.tsx',
  'firebase.json',
  '.firebaserc',
  'firebase-deploy.yml',
]);

const TEXT_FIXES_GLOBAL = [
  [/\bTicket Tickets\b/gi, 'Ticket'],
  [/\bBillet Billets\b/gi, 'Billet'],
  [/\bEntrada Entradas\b/gi, 'Entrada'],
  [/\bBiglietto Biglietti\b/gi, 'Biglietto'],
  [/\bΕισιτήριο Εισιτήρια\b/g, 'Εισιτήριο'],
  [/\bΕισιτήρια Εισιτήρια\b/g, 'Εισιτήρια'],
  [/Skip-the-Line\s*[·|]\s*Skip-the-Line/gi, 'Skip-the-Line'],
];

const TEXT_FIXES_BY_LOCALE = {
  el: [
    [/\bσε\s+Αθήνα\b/g, 'στην Αθήνα'],
    [/\bσε\s+Ρώμη\b/g, 'στη Ρώμη'],
    [/\bσε\s+Παρίσι\b/g, 'στο Παρίσι'],
    [/\bσε\s+Λονδίνο\b/g, 'στο Λονδίνο'],
    [/\bσε\s+Βαρκελώνη\b/g, 'στη Βαρκελώνη'],
    [/\bσε\s+Ντουμπάι\b/g, 'στο Ντουμπάι'],
  ],
  fr: [
    [/\ben\s+Athènes\b/gi, 'à Athènes'],
    [/\ben\s+Rome\b/gi, 'à Rome'],
    [/\ben\s+Paris\b/gi, 'à Paris'],
    [/\ben\s+Londres\b/gi, 'à Londres'],
    [/\ben\s+Barcelone\b/gi, 'à Barcelone'],
    [/\ben\s+Dubaï\b/gi, 'à Dubaï'],
  ],
};

function normalizePartner(pid) {
  const s = String(pid || '').trim().toLowerCase();
  if (s === 'gyg') return 'getyourguide';
  if (s === 'rayna') return 'raynatours';
  return s;
}

const CITY_DISPLAY_NAMES = {
  athens: 'Athens',
  istanbul: 'Istanbul',
  london: 'London',
  paris: 'Paris',
  rome: 'Rome',
  barcelona: 'Barcelona',
  amsterdam: 'Amsterdam',
  venice: 'Venice',
  florence: 'Florence',
  madrid: 'Madrid',
  lisbon: 'Lisbon',
  prague: 'Prague',
  vienna: 'Vienna',
  berlin: 'Berlin',
  munich: 'Munich',
  budapest: 'Budapest',
  milan: 'Milan',
  naples: 'Naples',
  seville: 'Seville',
  dublin: 'Dublin',
  edinburgh: 'Edinburgh',
  copenhagen: 'Copenhagen',
  krakow: 'Krakow',
  dubrovnik: 'Dubrovnik',
  santorini: 'Santorini',
  'new-york': 'New York',
  tokyo: 'Tokyo',
  dubai: 'Dubai',
  singapore: 'Singapore',
  bangkok: 'Bangkok',
  cairo: 'Cairo',
  sydney: 'Sydney',
  'rio-de-janeiro': 'Rio de Janeiro',
  marrakech: 'Marrakech',
  kyoto: 'Kyoto',
  'los-angeles': 'Los Angeles',
  toronto: 'Toronto',
};

const SHORT_QUERY_OVERRIDES = {
  'athens-benaki-museum': 'Athens Museum Pass Benaki',
  'athens-acropolis-parthenon': 'Acropolis Athens',
  'athens-cycladic-art-museum': 'Cycladic Museum Athens',
  'athens-national-archaeological-museum': 'Archaeological Museum Athens',
  'athens-epidaurus-mycenae-nafplio': 'Mycenae Epidaurus Athens',
  'athens-meteora-monasteries-day-trip': 'Meteora Athens',
  'athens-hop-on-hop-off': 'Athens Hop On Bus',
  'paris-louvre-priority': 'Louvre Museum Paris',
  'paris-eiffel-tower-summit': 'Eiffel Tower Paris',
  'paris-paris-catacombs': 'Paris Catacombs',
  'paris-disneyland-paris': 'Disneyland Paris',
  'rome-domus-aurea': 'Domus Aurea Rome',
  'rome-baths-of-caracalla': 'Baths Caracalla Rome',
  'rome-colosseum-arena': 'Colosseum Rome',
  'rome-omnia-rome-pass': 'Omnia Pass Rome',
  'rome-hop-on-bus': 'Rome Hop On Bus',
  'london-churchill-war-rooms': 'Churchill War Rooms London',
  'london-british-museum-highlights': 'British Museum London',
  'london-tower-of-london': 'Tower of London',
  'barcelona-sagrada-familia': 'Sagrada Familia Barcelona',
  'barcelona-park-guell': 'Park Guell Barcelona',
  'barcelona-picasso-museum': 'Picasso Museum Barcelona',
  'dubai-burj-khalifa-124': 'Burj Khalifa Dubai',
  'dubai-dubai-frame': 'Dubai Frame',
  'dubai-miracle-garden': 'Dubai Miracle Garden',
  'dubai-global-village': 'Global Village Dubai',
  'dubai-museum-of-the-future': 'Museum of Future Dubai',
  'amsterdam-royal-palace-amsterdam': 'Royal Palace Amsterdam',
  'madrid-liria-palace': 'Palacio Liria Madrid',
  'munich-bmw-museum': 'BMW Museum Munich',
  'rio-de-janeiro-rio-highlights-pass': 'Rio City Pass',
  'rio-de-janeiro-rio-botanical-garden': 'Botanical Garden Rio',
  'tokyo-teamlab-planets': 'teamLab Planets Tokyo',
  'tokyo-shibuya-sky': 'Shibuya Sky Tokyo',
  'tokyo-teamlab-borderless': 'teamLab Borderless Tokyo',
  'new-york-statue-liberty-ellis': 'Statue Liberty New York',
  'new-york-ny-citypass': 'New York CityPASS',
  'new-york-guggenheim-timed': 'Guggenheim Museum New York',
  'london-st-pauls-cathedral': 'St Pauls Cathedral London',
  'paris-musee-dorsay': 'Musee Orsay Paris',
  'rome-tivoli-villas-day': 'Villa Este Tivoli Rome',
  'venice-doges-palace-skip': 'Doges Palace Venice',
  'venice-st-marks-basilica': 'St Marks Basilica Venice',
  'venice-st-marks-campanile': 'St Marks Campanile Venice',
  'venice-vivaldi-concert': 'Vivaldi Concert Venice',
  'madrid-madrid-art-pass': 'Madrid Art Pass',
  'vienna-st-stephens-cathedral': 'St Stephens Cathedral Vienna',
  'milan-last-supper-guaranteed': 'Last Supper Milan',
  'dublin-st-patricks-cathedral': 'St Patricks Cathedral Dublin',
  'budapest-st-stephens-basilica': 'St Stephens Basilica Budapest',
  'krakow-schindler-factory': 'Schindler Factory Krakow',
  'krakow-st-marys-basilica': 'St Marys Basilica Krakow',
  'dubrovnik-rectors-palace': 'Rectors Palace Dubrovnik',
  'dubrovnik-got-walking-tour': 'Game Thrones Tour Dubrovnik',
  'singapore-sea-aquarium-sentosa': 'SEA Aquarium Singapore',
  'singapore-singapore-go-city': 'Singapore Go City',
  'bangkok-bangkok-go-city': 'Bangkok Go City',
  'sydney-sydney-go-city': 'Sydney Go City',
  'toronto-ripleys-aquarium': 'Ripleys Aquarium Toronto',
  'toronto-toronto-harbour-cruise': 'Toronto Harbour Cruise',
  'toronto-toronto-hop-on-bus': 'Toronto Hop On Bus',
  'toronto-niagara-falls-day': 'Niagara Falls Toronto',
  'toronto-casa-loma': 'Casa Loma Toronto',
  'toronto-little-canada': 'Little Canada Toronto',
  'toronto-gardiner-ceramic-museum': 'Gardiner Museum Toronto',
  'toronto-distillery-district-walk': 'Distillery District Toronto',
};

const SHORT_QUERY_FILLER_PATTERNS = [
  /\([^)]*\)/g,
  /\bfrom\s+(?:the\s+)?[a-z]+(?:\s+[a-z]+)?\b/gi,
  /\bof\s+greek\s+culture\b/gi,
  /\bskip[- ]the[- ]line\b/gi,
  /\bfast[- ]track\b/gi,
  /\btimed\s+(?:entry|entrance|admission|access|tickets?)\b/gi,
  /\breserved\s+(?:entry|entrance|admission|access|tickets?)\b/gi,
  /\bgeneral\s+(?:entry|entrance|admission|access)\b/gi,
  /\bpriority\s+(?:entry|entrance|admission|access|tickets?)\b/gi,
  /\bhosted\s+(?:entry|entrance|access|tours?)\b/gi,
  /\b(?:entrance|entry|admission|combo|all[- ]inclusive|classic|roundtrip|round[- ]trip|1[- ]day|2[- ]day|3[- ]day|24h|48h|72h|72[- ]hour|24[- ]hour|48[- ]hour)\s+(?:tickets?|pass(?:es)?|card)\b/gi,
  /\b(?:entrance|entry|admission|tickets?|pass(?:es)?)\b/gi,
  /\b(?:guided|self[- ]guided|small[- ]group|private|walking|immersive|panoramic|live|sunset|evening|night|morning|express)\s+(?:tours?|walks?|visits?|experiences?|guides?|cruises?)\b/gi,
  /\b(?:audio\s+guides?|audio|day\s+trips?|full[- ]day\s+trips?|full[- ]day|half[- ]day|highlights?|guided|tour|tours|walk|vr|4d)\b/gi,
  /\b(?:level\s+\d+(?:\s*(?:&|and|\+|\/|-)?\s*\d+)*|\d+(?:st|nd|rd|th)\s+floor|at\s+the\s+top|summit\s+elevator|elevator|observatory\s+deck|observation\s+deck|sky\s+deck)\b/gi,
  /\b(?:standard|flexible|official|mobile|digital|qr|instant|direct|exclusive|unlimited|unlimited\s+access)\b/gi,
];

const SHORT_QUERY_CONNECTORS = new Set([
  'and', '&', 'with', 'plus', 'by', 'the', 'of', 'for', 'to', 'in', 'at', 'on', 'from',
  'de', 'del', 'la', 'le', 'les', 'des', 'du', 'van', 'der', 'di', 'da', 'e', 'y', 'a', 'an',
]);

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toAsciiEnglish(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/[-–—:,;|/+()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeShortAffiliateQuery(rawTitle, rawCity = '', id = '') {
  if (id && SHORT_QUERY_OVERRIDES[id]) {
    return SHORT_QUERY_OVERRIDES[id];
  }
  const city = toAsciiEnglish(rawCity);
  let cleaned = toAsciiEnglish(rawTitle);
  for (const pattern of SHORT_QUERY_FILLER_PATTERNS) {
    cleaned = cleaned.replace(pattern, ' ');
  }
  const seenTokens = new Set();
  cleaned = cleaned
    .split(/\s+/)
    .filter((tok) => {
      if (!tok) return false;
      const lower = tok.toLowerCase();
      if (SHORT_QUERY_CONNECTORS.has(lower)) return false;
      if (seenTokens.has(lower)) return false;
      seenTokens.add(lower);
      return true;
    })
    .join(' ')
    .trim();

  if (!cleaned) return city;
  if (!city) return cleaned.split(/\s+/).slice(0, 4).join(' ');

  const cityWordCount = city.split(/\s+/).filter(Boolean).length;
  const maxWords = 4;
  const cityMatches = new RegExp(`\\b${escapeRegex(city)}\\b`, 'gi').test(cleaned);
  const startsWithCity = new RegExp(`^${escapeRegex(city)}\\b`, 'i').test(cleaned);

  if (startsWithCity) {
    const words = cleaned.replace(/\s+/g, ' ').trim().split(/\s+/);
    const deduped = [];
    for (const w of words) {
      if (deduped.length > 0 && deduped[deduped.length - 1].toLowerCase() === w.toLowerCase()) continue;
      deduped.push(w);
    }
    if (deduped.length > cityWordCount) {
      return deduped.slice(0, maxWords).join(' ');
    }
  }

  const withoutCity = cleaned
    .replace(new RegExp(`\\b${escapeRegex(city)}\\b`, 'gi'), ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!withoutCity) return city;
  const maxCoreWords = Math.max(1, maxWords - cityWordCount);
  const core = withoutCity.split(/\s+/).filter(Boolean).slice(0, maxCoreWords).join(' ');
  if (cityMatches && core.toLowerCase().includes(city.toLowerCase())) return core;
  return `${core} ${city}`.replace(/\s+/g, ' ').trim();
}

function isPartnerSearchUrl(urlStr) {
  return (
    /getyourguide\.com\/s(?:\/|\?)/i.test(urlStr) ||
    /viator\.com\/searchResults/i.test(urlStr) ||
    /klook\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search\/result/i.test(urlStr) ||
    /tiqets\.com\/(?:[a-z]{2}\/)?search/i.test(urlStr) ||
    /raynatours\.com\/search/i.test(urlStr) ||
    /fever\.pxf\.io\/L0QrPY/i.test(urlStr)
  );
}

function buildCanonicalPartnerUrl(partnerId, searchQuery) {
  const q = toAsciiEnglish(searchQuery);
  if (!q) return '';
  const enc = encodeURIComponent(q);
  const pid = normalizePartner(partnerId);
  if (pid === 'getyourguide') return `https://www.getyourguide.com/s/?q=${enc}&partner_id=JZDJSIG`;
  if (pid === 'viator') return `https://www.viator.com/searchResults/all?text=${enc}&pid=P00337266&mcid=42383&medium=link`;
  if (pid === 'klook') return `https://www.klook.com/search/result/?query=${enc}&aid=148136`;
  if (pid === 'tiqets') return `https://www.tiqets.com/en/search/?q=${enc}`;
  if (pid === 'raynatours') return `https://www.raynatours.com/search?q=${enc}&promo=LEONIDAS10`;
  if (pid === 'fever') return `https://fever.pxf.io/L0QrPY?u=${encodeURIComponent(`https://feverup.com/en/search?q=${enc}`)}`;
  return '';
}

function healTextFiles(dirPath, localeKey) {
  if (!fs.existsSync(dirPath)) return 0;
  let fixedFiles = 0;
  for (const name of fs.readdirSync(dirPath)) {
    if (!name.endsWith('.ts') || PROTECTED_FILENAMES.has(name)) continue;
    const filePath = path.join(dirPath, name);
    const original = fs.readFileSync(filePath, 'utf8');
    let next = original;
    for (const [re, replacement] of TEXT_FIXES_GLOBAL) {
      next = next.replace(re, replacement);
    }
    for (const [re, replacement] of TEXT_FIXES_BY_LOCALE[localeKey] || []) {
      next = next.replace(re, replacement);
    }
    if (next !== original) {
      fs.writeFileSync(filePath, next, 'utf8');
      fixedFiles++;
    }
  }
  return fixedFiles;
}

// 1. Heal text & preposition rules in src/data + all non-English locales
let healedTextFiles = healTextFiles(path.join(ROOT, 'src', 'data'), 'en');
for (const lang of NON_EN_LOCALES) {
  healedTextFiles += healTextFiles(path.join(ROOT, 'src', 'i18n', 'locales', lang), lang);
}

// 2. Heal tickets.json
const rawJson = fs.readFileSync(TICKETS_PATH, 'utf8');
const catalog = JSON.parse(rawJson);
const tickets = catalog.tickets || catalog;

let priceSynced = 0;
let excludedGygRemoved = 0;
let urlsHealed = 0;
let imagesUpgraded = 0;
let sqNormalized = 0;
let benakiEnforced = 0;

for (const [id, entry] of Object.entries(tickets)) {
  if (!entry || typeof entry !== 'object') continue;
  const cityId = entry.cityId || id.split('-')[0];
  const cityName = CITY_DISPLAY_NAMES[cityId] || cityId.replace(/-/g, ' ');

  // Upgrade .jpg/.png -> .webp if sibling .webp exists
  if (typeof entry.image === 'string' && /\.(jpg|jpeg|png)$/i.test(entry.image)) {
    const webpRel = entry.image.replace(/\.(jpg|jpeg|png)$/i, '.webp');
    const webpAbs = path.join(ROOT, webpRel.replace(/^\//, ''));
    if (fs.existsSync(webpAbs)) {
      entry.image = webpRel;
      imagesUpgraded++;
    }
  }

  // Enforce short ASCII searchQuery (2-4 words: <Core Landmark> <English City>)
  const seedSq =
    (typeof entry.searchQuery === 'string' && entry.searchQuery.trim()) ||
    String(entry.slug || id).replace(/-/g, ' ');
  const shortSq = sanitizeShortAffiliateQuery(seedSq, cityName, id);
  if (shortSq && shortSq !== entry.searchQuery) {
    entry.searchQuery = shortSq;
    sqNormalized++;
  }

  // Permanent Benaki Museum routing: Benaki Museum & Athens 3-Museum Cultural Pass (€39) routed strictly to GetYourGuide (partner_id=JZDJSIG) & Tiqets
  if (id === 'athens-benaki-museum') {
    const prevSnapshot = JSON.stringify({
      excludeGyg: entry.excludeGyg,
      excludeViator: entry.excludeViator,
      allowedPartners: entry.allowedPartners,
      directProductUrl: entry.directProductUrl,
      offers: entry.offers,
      lowestPrice: entry.lowestPrice,
      originalPrice: entry.originalPrice,
      image: entry.image,
      searchQuery: entry.searchQuery,
      options: entry.options,
    });
    delete entry.excludeGyg;
    entry.excludeViator = true;
    entry.allowedPartners = ['getyourguide', 'tiqets'];
    entry.directProductUrl = '';
    entry.lowestPrice = 39;
    entry.originalPrice = 46;
    entry.searchQuery = 'Athens Museum Pass Benaki';
    entry.image = '/src/assets/images/ticket_athens_benaki_pass_1798453904662.webp';
    entry.closedNotice = 'Closed on Tuesdays';
    entry.options = [
      {
        id: 'benaki-3-museum-pass',
        label: 'Benaki Museum & Athens 3-Museum Cultural Pass',
        summary: 'Official multi-museum digital pass covering Benaki Museum, Museum of Cycladic Art, and Acropolis Museum. Closed on Tuesdays.',
        priceDeltaEur: 0,
        freeCancellation: true,
        directProductUrl: '',
      },
      {
        id: 'benaki-3-museum-pass-audio',
        label: '3-Museum Pass + Multilingual Audio Guide',
        summary: 'Includes Benaki Museum, Museum of Cycladic Art, and Acropolis Museum plus curated audio commentary. Closed on Tuesdays.',
        priceDeltaEur: 6,
        freeCancellation: true,
        directProductUrl: '',
      },
    ];
    entry.offers = [
      {
        partnerId: 'getyourguide',
        priceEur: 39,
        originalPriceEur: 46,
        url: 'https://www.getyourguide.com/s/?q=Athens%20Museum%20Pass%20Benaki&partner_id=JZDJSIG',
        skipTheLine: true,
        instantMobile: true,
        freeCancellation: true,
        availability: 'Available',
      },
      {
        partnerId: 'tiqets',
        priceEur: 41,
        originalPriceEur: 46,
        url: 'https://www.tiqets.com/en/search/?q=Athens%20Museum%20Pass%20Benaki',
        skipTheLine: true,
        instantMobile: true,
        freeCancellation: true,
        availability: 'Available',
      },
    ];
    if (
      JSON.stringify({
        excludeGyg: entry.excludeGyg,
        excludeViator: entry.excludeViator,
        allowedPartners: entry.allowedPartners,
        directProductUrl: entry.directProductUrl,
        offers: entry.offers,
        lowestPrice: entry.lowestPrice,
        originalPrice: entry.originalPrice,
        image: entry.image,
        searchQuery: entry.searchQuery,
        options: entry.options,
      }) !== prevSnapshot
    ) {
      benakiEnforced++;
    }
  }

  // Permanent Borghese Gallery routing: excludeGyg=true (hides €900 GYG private tour widget) -> route strictly to Viator & Tiqets at €25
  if (id === 'rome-borghese-gallery') {
    entry.excludeGyg = true;
    delete entry.excludeViator;
    entry.allowedPartners = ['viator', 'tiqets'];
    entry.directProductUrl = '';
    entry.lowestPrice = 25;
    entry.originalPrice = 30;
    entry.searchQuery = 'Borghese Gallery Rome';
    entry.closedWeekdays = [1];
    entry.closedNotice = 'Closed on Mondays';
    entry.offers = [
      {
        partnerId: 'viator',
        priceEur: 25,
        originalPriceEur: 30,
        url: 'https://www.viator.com/searchResults/all?text=Borghese%20Gallery%20Rome&pid=P00337266&mcid=42383&medium=link',
        skipTheLine: true,
        instantMobile: true,
        freeCancellation: true,
        availability: 'Available',
      },
      {
        partnerId: 'tiqets',
        priceEur: 25,
        originalPriceEur: 30,
        url: 'https://www.tiqets.com/en/search/?q=Borghese%20Gallery%20Rome',
        skipTheLine: true,
        instantMobile: true,
        freeCancellation: true,
        availability: 'Available',
      },
    ];
  }

  // Permanent Milan Last Supper routing: excludeGyg=true (avoids inflated VIP tours) -> route strictly to Viator & Tiqets at €48
  if (id === 'milan-last-supper-guaranteed') {
    entry.excludeGyg = true;
    delete entry.excludeViator;
    entry.allowedPartners = ['viator', 'tiqets'];
    entry.directProductUrl = '';
    entry.lowestPrice = 48;
    entry.originalPrice = 56;
    entry.searchQuery = 'Last Supper Milan';
    entry.offers = [
      {
        partnerId: 'viator',
        priceEur: 48,
        originalPriceEur: 56,
        url: 'https://www.viator.com/searchResults/all?text=Last%20Supper%20Milan&pid=P00337266&mcid=42383&medium=link',
        skipTheLine: true,
        instantMobile: true,
        freeCancellation: true,
        availability: 'Available',
      },
      {
        partnerId: 'tiqets',
        priceEur: 48,
        originalPriceEur: 56,
        url: 'https://www.tiqets.com/en/search/?q=Last%20Supper%20Milan',
        skipTheLine: true,
        instantMobile: true,
        freeCancellation: true,
        availability: 'Available',
      },
    ];
  }

  // Strip any non-affiliate external URLs globally so 100% of attractions route strictly to commission-paying partners
  const isAllowedAffiliateUrl = (raw) => {
    const s = String(raw || '').trim();
    if (!s || s.startsWith('/')) return true;
    try {
      const host = new URL(s).hostname;
      return /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|cliomusetours\.com|pariscityvision\.com|goldentours\.com|todaytix\.com|visitbritainshop\.com|bigbustours\.com|gocity\.com|citypass\.com|hellotickets\.com|turbopass\.com|voxcity\.com|keytours\.gr|istanbultouristpass\.com|istanbulwelcomecard\.com|weekendinitaly\.com|italyxp\.com|amigostours\.com|barcelonaturisme\.com|toursandtickets\.com|viennapass\.com|praguevisitorpass\.eu|lisboacard\.org|berlinwelcomecard\.de|budapestinfo\.hu|krakowdirect\.com|dubrovnikpass\.com|copenhagencard\.com|rakuten\.com|pelago\.com|experienceoz\.com\.au|memphistours\.com|paineirascorcovado\.com\.br|stubhub\.com|francebillet\.com)$/i.test(host);
    } catch {
      return false;
    }
  };
  if (entry.directProductUrl && !isAllowedAffiliateUrl(entry.directProductUrl)) {
    entry.directProductUrl = '';
    urlsHealed++;
  }
  if (entry.partnerUrl && !isAllowedAffiliateUrl(entry.partnerUrl)) {
    entry.partnerUrl = '';
    urlsHealed++;
  }
  if (Array.isArray(entry.options)) {
    for (const opt of entry.options) {
      if (opt && opt.directProductUrl && !isAllowedAffiliateUrl(opt.directProductUrl)) {
        opt.directProductUrl = '';
        urlsHealed++;
      }
    }
  }
  if (Array.isArray(entry.offers)) {
    for (const offer of entry.offers) {
      if (offer && offer.directProductUrl && !isAllowedAffiliateUrl(offer.directProductUrl)) {
        delete offer.directProductUrl;
        urlsHealed++;
      }
      if (offer && offer.url && !isAllowedAffiliateUrl(offer.url)) {
        offer.url = buildCanonicalPartnerUrl(offer.partnerId, entry.searchQuery) || '';
        urlsHealed++;
      }
    }
  }

  // Enforce excludeGyg & excludeViator compliance globally
  if (entry.excludeGyg && Array.isArray(entry.offers)) {
    const before = entry.offers.length;
    entry.offers = entry.offers.filter(
      (o) => normalizePartner(o.partnerId) !== 'getyourguide'
    );
    excludedGygRemoved += before - entry.offers.length;
  }
  if (entry.excludeViator && Array.isArray(entry.offers)) {
    const before = entry.offers.length;
    entry.offers = entry.offers.filter(
      (o) => normalizePartner(o.partnerId) !== 'viator'
    );
    excludedGygRemoved += before - entry.offers.length;
  }

  // Rebuild empty, non-ASCII, or stale search URLs so ALL partner URLs use the locked short ASCII searchQuery
  if (Array.isArray(entry.offers) && entry.searchQuery) {
    for (const offer of entry.offers) {
      const currentUrl = String(offer.url || '').trim();
      const expected = buildCanonicalPartnerUrl(offer.partnerId, entry.searchQuery);
      if (
        expected &&
        (!currentUrl ||
          /[^\x00-\x7F]/.test(currentUrl) ||
          (isPartnerSearchUrl(currentUrl) && currentUrl !== expected))
      ) {
        offer.url = expected;
        urlsHealed++;
      }
    }
  }

  // Sync lowestPrice === min(offer.priceEur)
  if (Array.isArray(entry.offers) && entry.offers.length > 0) {
    const prices = entry.offers
      .map((o) => Number(o.priceEur))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (prices.length > 0) {
      const minPrice = Math.min(...prices);
      if (Number(entry.lowestPrice) !== minPrice) {
        entry.lowestPrice = minPrice;
        priceSynced++;
      }
    }
  }
}

const nextJson = `${JSON.stringify(catalog, null, 2)}\n`;
if (nextJson !== rawJson) {
  fs.writeFileSync(TICKETS_PATH, nextJson, 'utf8');
}

// 3. Verify ALL cities & ALL attractions (strict 16-card + short query check across all 36 cities)
const allCityIds = Array.from(
  new Set(Object.entries(tickets).map(([id, data]) => data.cityId || id.split('-')[0]))
).sort();
const activePartners = new Set(['getyourguide', 'viator', 'klook', 'fever', 'raynatours']);
let totalPassed = 0;
let totalChecked = 0;
let corePassed = 0;
let coreTotal = 0;
let coreImagesPassed = 0;
let coreImagesTotal = 0;
const coreImagePaths = new Map();
const coreImageHashes = new Map();
const failures = [];

for (const city of allCityIds) {
  const items = Object.entries(tickets).filter(
    ([id, data]) => (data.cityId || id.split('-')[0]) === city
  );
  const expectedCount = city === 'santorini' ? 33 : 16;
  if (items.length !== expectedCount) {
    failures.push(`${city}: expected ${expectedCount} cards, got ${items.length}`);
  }
  const isCore = CORE_CITIES.includes(city);
  for (const [id, data] of items) {
    totalChecked++;
    if (isCore) coreTotal++;
    const issues = [];
    const imgPath = String(data.image || '').trim();
    if (imgPath && !isCore) {
      const baseName = path.basename(imgPath);
      if (/^city_/i.test(baseName)) {
        issues.push(`generic city hero fallback forbidden (${imgPath})`);
      } else if (!/^ticket_.*\.webp$/i.test(baseName)) {
        issues.push(`non-ticket_*.webp image forbidden (${imgPath})`);
      } else if (!fs.existsSync(path.join(ROOT, imgPath.replace(/^\//, '')))) {
        issues.push(`image file missing on disk (${imgPath})`);
      }
    }
    if (isCore) {
      coreImagesTotal++;
      const imgIssues = [];
      if (!imgPath) {
        imgIssues.push('missing dedicated image');
      } else {
        const baseName = path.basename(imgPath);
        if (!imgPath.endsWith('.webp')) {
          imgIssues.push(`non-.webp image (${imgPath})`);
        }
        if (/^city_/i.test(baseName)) {
          imgIssues.push(`generic city hero fallback forbidden (${imgPath})`);
        } else if (!/^ticket_.*\.webp$/i.test(baseName)) {
          imgIssues.push(`non-ticket_*.webp image forbidden (${imgPath})`);
        }
        const absImg = path.join(ROOT, imgPath.replace(/^\//, ''));
        if (!fs.existsSync(absImg)) {
          imgIssues.push(`image file missing on disk (${imgPath})`);
        } else {
          const buf = fs.readFileSync(absImg);
          if (buf.length === 0) {
            imgIssues.push(`empty image file (${imgPath})`);
          } else {
            const hash = crypto.createHash('sha256').update(buf).digest('hex');
            if (coreImageHashes.has(hash)) {
              imgIssues.push(`duplicate image content shared with ${coreImageHashes.get(hash)}`);
            } else {
              coreImageHashes.set(hash, id);
            }
          }
        }
        if (coreImagePaths.has(imgPath)) {
          imgIssues.push(`duplicate image path shared with ${coreImagePaths.get(imgPath)}`);
        } else {
          coreImagePaths.set(imgPath, id);
        }
      }
      if (imgIssues.length === 0) {
        coreImagesPassed++;
      } else {
        issues.push(...imgIssues);
      }
    }
    if (!data.searchQuery || !data.searchQuery.trim()) issues.push('missing searchQuery');
    if (data.searchQuery && /[^\x00-\x7F]/.test(data.searchQuery)) issues.push('non-ASCII searchQuery');
    if (data.searchQuery && data.searchQuery.trim().split(/\s+/).length > 4) {
      issues.push(`searchQuery too long (${data.searchQuery})`);
    }
    if (data.excludeGyg && (data.offers || []).some((o) => normalizePartner(o.partnerId) === 'getyourguide')) {
      issues.push('excludeGyg violation');
    }
    if (data.excludeViator && (data.offers || []).some((o) => normalizePartner(o.partnerId) === 'viator')) {
      issues.push('excludeViator violation');
    }
    const AFFILIATE_HOST_RE = /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|cliomusetours\.com|pariscityvision\.com|goldentours\.com|todaytix\.com|visitbritainshop\.com|bigbustours\.com|gocity\.com|citypass\.com|hellotickets\.com|turbopass\.com|voxcity\.com|keytours\.gr|istanbultouristpass\.com|istanbulwelcomecard\.com|weekendinitaly\.com|italyxp\.com|amigostours\.com|barcelonaturisme\.com|toursandtickets\.com|viennapass\.com|praguevisitorpass\.eu|lisboacard\.org|berlinwelcomecard\.de|budapestinfo\.hu|krakowdirect\.com|dubrovnikpass\.com|copenhagencard\.com|rakuten\.com|pelago\.com|experienceoz\.com\.au|memphistours\.com|paineirascorcovado\.com\.br|stubhub\.com|francebillet\.com)$/i;
    const isAffUrl = (u) => {
      const s = String(u || '').trim();
      if (!s || s.startsWith('/')) return true;
      try { return AFFILIATE_HOST_RE.test(new URL(s).hostname); } catch { return false; }
    };
    if (!isAffUrl(data.directProductUrl) || !isAffUrl(data.partnerUrl)) {
      issues.push('non-affiliate external directProductUrl/partnerUrl');
    }
    for (const opt of data.options || []) {
      if (!isAffUrl(opt?.directProductUrl)) issues.push('non-affiliate option directProductUrl');
    }
    for (const off of data.offers || []) {
      if (!isAffUrl(off?.url) || !isAffUrl(off?.directProductUrl)) {
        issues.push(`non-affiliate offer URL (${off?.partnerId})`);
      }
    }
    if (id === 'athens-benaki-museum') {
      const gygOffer = (data.offers || []).find((o) => normalizePartner(o.partnerId) === 'getyourguide');
      const tiqetsOffer = (data.offers || []).find((o) => normalizePartner(o.partnerId) === 'tiqets');
      if (data.excludeGyg) {
        issues.push('Benaki pass must NOT set excludeGyg=true');
      }
      if (!data.excludeViator) {
        issues.push('Benaki pass must set excludeViator=true');
      }
      if (Number(data.lowestPrice) !== 39) {
        issues.push('Benaki pass lowestPrice must be €39');
      }
      if (data.searchQuery !== 'Athens Museum Pass Benaki') {
        issues.push('Benaki pass searchQuery must be "Athens Museum Pass Benaki"');
      }
      if (!gygOffer || !String(gygOffer.url || '').includes('partner_id=JZDJSIG')) {
        issues.push('Benaki pass missing tracked GetYourGuide offer (partner_id=JZDJSIG)');
      }
      if (!tiqetsOffer || !String(tiqetsOffer.url || '').includes('tiqets.com')) {
        issues.push('Benaki pass missing Tiqets offer');
      }
      if (/benaki\.org/i.test(JSON.stringify(data))) {
        issues.push('Benaki pass still references non-affiliate benaki.org');
      }
    }
    if (id === 'rome-borghese-gallery') {
      const viatorOffer = (data.offers || []).find((o) => normalizePartner(o.partnerId) === 'viator');
      const tiqetsOffer = (data.offers || []).find((o) => normalizePartner(o.partnerId) === 'tiqets');
      if (!data.excludeGyg) {
        issues.push('Borghese Gallery must set excludeGyg=true');
      }
      if ((data.offers || []).some((o) => normalizePartner(o.partnerId) === 'getyourguide')) {
        issues.push('Borghese Gallery must NOT include getyourguide offer');
      }
      if (Number(data.lowestPrice) !== 25) {
        issues.push('Borghese Gallery lowestPrice must be €25');
      }
      if (data.searchQuery !== 'Borghese Gallery Rome') {
        issues.push('Borghese Gallery searchQuery must be "Borghese Gallery Rome"');
      }
      if (!viatorOffer || !String(viatorOffer.url || '').includes('pid=P00337266')) {
        issues.push('Borghese Gallery missing tracked Viator offer (pid=P00337266)');
      }
      if (!tiqetsOffer || !String(tiqetsOffer.url || '').includes('tiqets.com')) {
        issues.push('Borghese Gallery missing Tiqets offer');
      }
    }
    const allowed = Array.isArray(data.allowedPartners)
      ? data.allowedPartners.map(normalizePartner)
      : null;
    const hasActive = (data.offers || []).some((o) => {
      const pid = normalizePartner(o.partnerId);
      if (data.excludeGyg && pid === 'getyourguide') return false;
      if (data.excludeViator && pid === 'viator') return false;
      if (allowed && !allowed.includes(pid)) return false;
      return activePartners.has(pid);
    });
    if (!hasActive) issues.push('no active partner offer');
    const prices = (data.offers || []).map((o) => Number(o.priceEur)).filter((n) => Number.isFinite(n) && n > 0);
    if (prices.length === 0 || Number(data.lowestPrice) !== Math.min(...prices)) {
      issues.push('price out of sync');
    }
    // PRICE_SANITY: standard single-entry tickets must never exceed €150 (prevents private tour price leaks)
    const isMultiDayOrPremiumExperience = /(?:pass|go-city|citypass|turbopass|omnia|day-trip|-day$|tour|balloon|disney|universal|safari|cruise|show|concert|vip)/i.test(
      `${id} ${data.slug || ''}`
    );
    if (!isMultiDayOrPremiumExperience && Number(data.lowestPrice) > 150) {
      issues.push(`PRICE_SANITY violation: standard entry €${data.lowestPrice} exceeds €150 cap`);
    }
    if (city === 'dubai') {
      const rayna = (data.offers || []).find((o) => normalizePartner(o.partnerId) === 'raynatours');
      if (!rayna || !String(rayna.url || '').includes('promo=LEONIDAS10')) {
        issues.push('missing Rayna LEONIDAS10 URL');
      }
    }
    if (issues.length === 0) {
      totalPassed++;
      if (isCore) corePassed++;
    } else {
      failures.push(`${id}: ${issues.join(', ')}`);
    }
  }
}

console.log(
  `[auto-heal] Healed: textFiles=${healedTextFiles}, prices=${priceSynced}, excludeGygRemoved=${excludedGygRemoved}, urls=${urlsHealed}, images=${imagesUpgraded}, sqNormalized=${sqNormalized}, benakiEnforced=${benakiEnforced}`
);
console.log(
  `[auto-heal] Core 6 Cities (${CORE_CITIES.join(', ')}): ${corePassed}/${coreTotal} PASS`
);
const coreImgStatus =
  coreImagesPassed === coreImagesTotal && coreImagesTotal === 96 ? 'PASS' : 'FAIL';
console.log(
  `[auto-heal] ${coreImagesPassed}/${coreImagesTotal} dedicated images ${coreImgStatus}`
);
console.log(
  `[auto-heal] All ${allCityIds.length} Cities: ${totalPassed}/${totalChecked} PASS`
);
if (coreImgStatus !== 'PASS' && failures.length === 0) {
  failures.push(`dedicated images check failed: ${coreImagesPassed}/${coreImagesTotal} (expected 96/96)`);
}
if (failures.length > 0) {
  console.error('[auto-heal] Failures:', failures.join(' | '));
  process.exit(1);
}
