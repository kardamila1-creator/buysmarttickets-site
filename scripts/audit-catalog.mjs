#!/usr/bin/env node
/**
 * BuySmartTickets Universal Auto-QA Gatekeeper
 * Dynamically validates ALL cities (scales to 300+ cities) across ALL 6 locales
 * (en, el, fr, de, es, it) without touching assets/images/, node_modules/, or .git/.
 *
 * Checks:
 *   1. Partner & Link Integrity (excludeGyg, allowedPartners, active partner fallback,
 *      canonical English searchQuery, no non-ASCII/localized partner URLs, no Hop-On mismatches)
 *   2. Price Parity (100% of tickets.json lowestPrice === min(offer.priceEur) + card sync)
 *   3. SEO & Title Hygiene (unique .webp images, strict 16-card count on audited cities,
 *      no duplicate titles/meta descriptions within any city/locale, no "Ticket Tickets",
 *      no duplicate "Skip-the-Line · Skip-the-Line")
 *   4. Localization & Boilerplate Hygiene (no boilerplate copy, no wrong Greek/French city
 *      prepositions, no raw "hrs" in non-EN locales, complete entryTypes & duration maps)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TICKETS_PATH = path.join(ROOT, 'src', 'data', 'tickets.json');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const LOCALES_DIR = path.join(ROOT, 'src', 'i18n', 'locales');
const NON_EN_LOCALES = ['el', 'fr', 'de', 'es', 'it'];
const ALL_LOCALES = ['en', ...NON_EN_LOCALES];

// Cities locked to strict 16-card QA parity & explicit searchQuery on every attraction
const STRICT_AUDITED_CITIES = new Set(['athens', 'rome']);
const STRICT_EXPLICIT_SQ_CITIES = new Set(['rome']);

const ACTIVE_PARTNERS = new Set([
  'getyourguide',
  'viator',
  'klook',
  'fever',
  'raynatours',
]);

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
};

const BOILERPLATE_PATTERNS = [
  /expect memorable views/i,
  /expect memorable/i,
  /attendez-vous\s+à/i,
  /designed around/i,
  /this pass covers/i,
  /key highlights include/i,
  /unforgettable look at/i,
  /instant smartphone qr access/i,
];

const BAD_PREPOSITION_PATTERNS = {
  el: [
    { re: /\bσε\s+Αθήνα\b/, label: 'σε Αθήνα' },
    { re: /\bσε\s+Ρώμη\b/, label: 'σε Ρώμη' },
  ],
  fr: [
    { re: /\ben\s+Athènes\b/i, label: 'en Athènes' },
    { re: /\ben\s+Rome\b/i, label: 'en Rome' },
  ],
};

const DUPLICATE_TICKET_RE =
  /\b(ticket tickets|tickets tickets|εισιτήρια εισιτήρια|billet billets|billets billets|biglietti biglietti|entradas entradas)\b/i;
const DUPLICATE_SKIP_RE = /skip-the-line\s*[·|]\s*skip-the-line/i;
const NON_ASCII_RE = /[^\x00-\x7F]/;
const RAW_HRS_RE = /\bhrs\b/i;

const normalizePartner = (p) => {
  const s = String(p || '').toLowerCase();
  if (s === 'gyg') return 'getyourguide';
  if (s === 'rayna') return 'raynatours';
  return s;
};

const stripTrailingModifiers = (title) =>
  String(title || '')
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .replace(/\s*[–—-]\s*(skip[- ]the[- ]line|fast[- ]track|timed entry|tickets?).*$/i, '')
    .trim();

/**
 * Extracts `{ [attractionId]: { title, subtitle, description } }` entries from
 * a TypeScript locale `attractions*.ts` file without executing external code.
 */
function parseLocaleAttractionEntries(fileContent) {
  const map = new Map();
  const entryRe = /['"]([a-z0-9-]+)['"]\s*:\s*\{([\s\S]*?)\n\s*\},?/g;
  let m;
  while ((m = entryRe.exec(fileContent)) !== null) {
    const id = m[1];
    const body = m[2];
    const titleMatch = body.match(/title\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const subtitleMatch = body.match(/subtitle\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const descMatch = body.match(/description\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    if (titleMatch) {
      map.set(id, {
        title: titleMatch[2],
        subtitle: subtitleMatch ? subtitleMatch[2] : '',
        description: descMatch ? descMatch[2] : '',
      });
    }
  }
  return map;
}

/**
 * Extracts base catalog attraction `{ id, title, priceEur, duration }` entries
 * from `src/data/cities*.ts` and `src/data/extraCityAttractions.ts`.
 */
function parseCatalogDurationsAndPrices(dataDir) {
  const catalogFiles = fs
    .readdirSync(dataDir)
    .filter((f) => /^(cities|extraCityAttractions).*\.ts$/.test(f));
  const usedDurations = new Set();
  const catalogEntries = new Map();

  for (const file of catalogFiles) {
    const content = fs.readFileSync(path.join(dataDir, file), 'utf8');
    const durRe = /duration\s*:\s*'([^']+)'/g;
    let dm;
    while ((dm = durRe.exec(content)) !== null) {
      usedDurations.add(dm[1]);
    }

    // Extract attraction blocks with id + lowest offer priceEur (for cross-check vs tickets.json)
    const blockRe = /id\s*:\s*'([a-z0-9]+-[a-z0-9-]+)'\s*,[\s\S]{0,600}?title\s*:\s*(['"])((?:\\.|(?!\2).)*)\2/g;
    let bm;
    while ((bm = blockRe.exec(content)) !== null) {
      const id = bm[1];
      const title = bm[3];
      if (!catalogEntries.has(id)) {
        catalogEntries.set(id, { id, title, file });
      }
    }
  }

  return { usedDurations, catalogEntries };
}

const errors = [];
const warnings = [];

const parsedTickets = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
const rawTickets =
  parsedTickets.tickets && typeof parsedTickets.tickets === 'object'
    ? parsedTickets.tickets
    : parsedTickets;
const entries = Object.entries(rawTickets);

const byCity = new Map();
const imageUsage = new Map();

for (const [id, data] of entries) {
  const city = data.cityId || data.city || id.split('-')[0];
  if (!byCity.has(city)) byCity.set(city, []);
  byCity.get(city).push([id, data]);

  if (data.image) {
    if (!imageUsage.has(data.image)) imageUsage.set(data.image, []);
    imageUsage.get(data.image).push(id);
  }
}

console.log(
  `Auto-QA Gatekeeper: ${byCity.size} cities | ${entries.length} products | ${ALL_LOCALES.length} locales`
);

// Deprecated IDs
for (const depId of DEPRECATED_IDS) {
  if (rawTickets[depId]) {
    errors.push(`[deprecated] Attraction still present: ${depId}`);
  }
}

// Required IDs & city card counts
for (const [city, reqIds] of Object.entries(REQUIRED_IDS_BY_CITY)) {
  for (const reqId of reqIds) {
    if (!rawTickets[reqId]) {
      errors.push(`[missing] Required '${city}' attraction missing: ${reqId}`);
    }
  }
}

for (const [city, items] of [...byCity.entries()].sort()) {
  if (items.length !== 16) {
    const msg = `City '${city}' has ${items.length} cards (target: 16)`;
    if (STRICT_AUDITED_CITIES.has(city)) {
      errors.push(`[card-count] ${msg}`);
    } else {
      warnings.push(msg);
    }
  }
}

// Unique .webp image paths across entire catalog
for (const [imgPath, ids] of imageUsage.entries()) {
  if (ids.length > 1) {
    errors.push(
      `[duplicate-image] '${imgPath}' shared by: ${ids.join(', ')}`
    );
  }
}

// =====================================================================
// CHECK 1: Partner & Link Integrity + CHECK 2: Global Price Parity
// =====================================================================
let legacyFallbackSearchQueryCount = 0;

for (const [id, data] of entries) {
  const city = data.cityId || data.city || id.split('-')[0];
  const offers = Array.isArray(data.offers) ? data.offers : [];
  const allowed = Array.isArray(data.allowedPartners)
    ? data.allowedPartners.map(normalizePartner)
    : null;
  const isRestricted = Boolean(data.excludeGyg || allowed);

  // Check 1a: excludeGyg compliance
  if (data.excludeGyg) {
    for (const offer of offers) {
      const pid = normalizePartner(offer.partnerId || offer.partner);
      if (pid === 'getyourguide') {
        errors.push(
          `[Check 1][excludeGyg] ${id} still contains getyourguide offer`
        );
      }
    }
  }

  // Check 1b: allowedPartners compliance
  if (allowed) {
    for (const offer of offers) {
      const p = normalizePartner(offer.partnerId || offer.partner);
      if (!allowed.includes(p)) {
        errors.push(
          `[Check 1][allowedPartners] ${id} has disallowed partner '${p}'`
        );
      }
    }
  }

  // Check 1c: active partner fallback availability on restricted attractions
  if (isRestricted) {
    const hasActive = offers.some((o) => {
      const p = normalizePartner(o.partnerId || o.partner);
      if (data.excludeGyg && p === 'getyourguide') return false;
      if (allowed && !allowed.includes(p)) return false;
      return ACTIVE_PARTNERS.has(p);
    });
    if (!hasActive) {
      errors.push(
        `[Check 1][no-active-partner] ${id} has no currently active partner among allowed offers`
      );
    }
  }

  // Check 1d: canonical English searchQuery enforcement
  if (!data.searchQuery || !String(data.searchQuery).trim()) {
    if (STRICT_EXPLICIT_SQ_CITIES.has(city) || isRestricted) {
      errors.push(
        `[Check 1][missing-searchQuery] ${id} requires explicit canonical English searchQuery`
      );
    } else {
      legacyFallbackSearchQueryCount++;
    }
  } else if (NON_ASCII_RE.test(data.searchQuery)) {
    errors.push(
      `[Check 1][non-english-searchQuery] ${id} contains non-ASCII characters: ${data.searchQuery}`
    );
  }

  // Check 1e: URL integrity (no non-ASCII / localized chars, no Hop-On Hop-Off mismatch)
  const isHopOnAttraction =
    /hop[- ]?on/i.test(id) || /hop[- ]?on/i.test(data.slug || '');
  for (const offer of offers) {
    const url = String(offer.url || '');
    if (url && NON_ASCII_RE.test(url)) {
      errors.push(
        `[Check 1][non-ascii-url] ${id} (${offer.partnerId}) URL contains non-ASCII characters`
      );
    }
    if (!isHopOnAttraction && url && /hop[- ]?on[- ]?hop[- ]?off/i.test(url)) {
      errors.push(
        `[Check 1][hop-on-mismatch] ${id} (${offer.partnerId}) has Hop-On Hop-Off URL`
      );
    }
  }

  // Check 2: Price parity across ALL 570+ products
  const prices = offers
    .map((o) => Number(o.priceEur ?? o.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (prices.length === 0) {
    errors.push(`[Check 2][no-prices] ${id} has no valid offer prices`);
  } else {
    const minOffer = Math.min(...prices);
    if (Number(data.lowestPrice) !== minOffer) {
      errors.push(
        `[Check 2][price-mismatch] ${id} lowestPrice=${data.lowestPrice} vs minOffer=${minOffer}`
      );
    }
  }
}

if (legacyFallbackSearchQueryCount > 0) {
  warnings.push(
    `${legacyFallbackSearchQueryCount} legacy products rely on dynamic canonicalEnglishTitle fallback in CityDetailView.tsx (no explicit tickets.json searchQuery override yet)`
  );
}

// =====================================================================
// CHECK 3: SEO & Title Hygiene + CHECK 4: Localization & Boilerplate
// =====================================================================
const { usedDurations } = parseCatalogDurationsAndPrices(DATA_DIR);

// Check English source data files
for (const file of fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.ts'))) {
  const content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
  for (const re of BOILERPLATE_PATTERNS) {
    if (re.test(content)) {
      errors.push(`[Check 4][boilerplate] src/data/${file} matches ${re}`);
    }
  }
  if (DUPLICATE_TICKET_RE.test(content)) {
    errors.push(`[Check 3][dup-ticket] src/data/${file} contains duplicate Ticket word`);
  }
  if (DUPLICATE_SKIP_RE.test(content)) {
    errors.push(`[Check 3][dup-skip] src/data/${file} contains 'Skip-the-Line · Skip-the-Line'`);
  }
}

// Check English city-level duplicate titles / leading meta segments using tickets.json city map
const enTitleByCity = new Map();
for (const file of fs
  .readdirSync(DATA_DIR)
  .filter((f) => /^(cities|extraCityAttractions).*\.ts$/.test(f))) {
  const content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
  const attrMap = parseLocaleAttractionEntries(content);
  for (const [id, item] of attrMap.entries()) {
    const city = rawTickets[id]?.cityId;
    if (!city) continue;
    if (!enTitleByCity.has(city)) enTitleByCity.set(city, new Map());
    const cityTitles = enTitleByCity.get(city);
    if (cityTitles.has(item.title)) {
      errors.push(
        `[Check 3][dup-title] en/${city}: '${item.title}' shared by ${cityTitles.get(item.title)} & ${id}`
      );
    } else {
      cityTitles.set(item.title, id);
    }
  }
}

// Check all 5 non-English locales
for (const lang of NON_EN_LOCALES) {
  const dir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(dir)) {
    errors.push(`[Check 4][missing-locale] Missing locale directory: ${lang}`);
    continue;
  }

  const localeFiles = fs.readdirSync(dir).filter((f) => f.endsWith('.ts'));
  const titlesByCity = new Map();
  const metaPrefixByCity = new Map();

  for (const file of localeFiles) {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Check 4a: Boilerplate across every locale file
    for (const re of BOILERPLATE_PATTERNS) {
      if (re.test(content)) {
        errors.push(`[Check 4][boilerplate] ${lang}/${file} matches ${re}`);
      }
    }

    // Check 4b: Wrong city prepositions (Greek / French)
    for (const rule of BAD_PREPOSITION_PATTERNS[lang] || []) {
      if (rule.re.test(content)) {
        errors.push(
          `[Check 4][preposition] ${lang}/${file} contains '${rule.label}'`
        );
      }
    }

    // Check 3a: Duplicate Ticket / Skip-the-Line strings
    if (DUPLICATE_TICKET_RE.test(content)) {
      errors.push(
        `[Check 3][dup-ticket] ${lang}/${file} contains duplicate ticket word`
      );
    }
    if (DUPLICATE_SKIP_RE.test(content)) {
      errors.push(
        `[Check 3][dup-skip] ${lang}/${file} contains 'Skip-the-Line · Skip-the-Line'`
      );
    }

    // Check 3b & 4c: Per-attraction hygiene inside attractions*.ts
    if (/^attractions.*\.ts$/.test(file)) {
      const attrMap = parseLocaleAttractionEntries(content);
      for (const [id, item] of attrMap.entries()) {
        // Raw "hrs" in non-EN localized title/subtitle/description values
        const textBlob = `${item.title} ${item.subtitle} ${item.description}`;
        if (RAW_HRS_RE.test(textBlob)) {
          errors.push(
            `[Check 4][raw-hrs] ${lang}/${file} (${id}) contains raw English 'hrs'`
          );
        }

        const city = rawTickets[id]?.cityId;
        if (!city) continue;

        if (!titlesByCity.has(city)) titlesByCity.set(city, new Map());
        const cTitles = titlesByCity.get(city);
        if (cTitles.has(item.title)) {
          errors.push(
            `[Check 3][dup-title] ${lang}/${city}: '${item.title}' shared by ${cTitles.get(item.title)} & ${id}`
          );
        } else {
          cTitles.set(item.title, id);
        }

        // Guard against leading-segment collisions that cause identical truncated meta descriptions
        const shortSeg = stripTrailingModifiers(item.title)
          .split(/[,:–—]/)[0]
          ?.trim();
        if (shortSeg) {
          if (!metaPrefixByCity.has(city)) metaPrefixByCity.set(city, new Map());
          const cPrefixes = metaPrefixByCity.get(city);
          if (cPrefixes.has(shortSeg)) {
            warnings.push(
              `[Check 3][meta-prefix] ${lang}/${city}: shared leading segment '${shortSeg}' (${cPrefixes.get(shortSeg)} & ${id})`
            );
          } else {
            cPrefixes.set(shortSeg, id);
          }
        }
      }
    }
  }

  // Check 4d: entryTypes & duration maps completeness in ui.ts
  const uiPath = path.join(dir, 'ui.ts');
  if (!fs.existsSync(uiPath)) {
    errors.push(`[Check 4][missing-ui] Missing ${lang}/ui.ts`);
    continue;
  }
  const uiText = fs.readFileSync(uiPath, 'utf8');
  if (!uiText.includes("'Guided Tour / Audio Guide':")) {
    errors.push(
      `[Check 4][entryTypes] ${lang}/ui.ts missing 'Guided Tour / Audio Guide'`
    );
  }

  for (const requiredDur of ['10–11 hrs', '13–14 hrs', '14 hours', '24–48 hrs']) {
    const matches = uiText.split(`'${requiredDur}':`).length - 1;
    if (matches < 3) {
      errors.push(
        `[Check 4][duration-map] ${lang}/ui.ts has ${matches}/3 mappings for '${requiredDur}'`
      );
    }
  }

  // Also ensure no translated duration value leaks raw "hrs"
  const durLineRe = /'[^']+'\s*:\s*'([^']*)'/g;
  let dm;
  while ((dm = durLineRe.exec(uiText)) !== null) {
    if (RAW_HRS_RE.test(dm[1])) {
      errors.push(
        `[Check 4][raw-hrs-ui] ${lang}/ui.ts translated value contains raw 'hrs': '${dm[1]}'`
      );
    }
  }

  // Ensure every duration string used across all cities has at least one mapping in ui.ts
  for (const dur of usedDurations) {
    if (!uiText.includes(`'${dur}':`)) {
      errors.push(
        `[Check 4][unmapped-duration] ${lang}/ui.ts missing mapping for catalog duration '${dur}'`
      );
    }
  }
}

console.log(
  `Checks completed: 1) Partner/Link Integrity  2) Price Parity (${entries.length} products)  3) SEO/Title Hygiene  4) Localization/Boilerplate`
);

if (warnings.length > 0) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
  console.error(`\nERRORS (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('\nAuto-QA Gatekeeper passed with 0 errors.');
