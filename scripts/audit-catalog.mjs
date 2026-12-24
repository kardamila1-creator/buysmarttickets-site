#!/usr/bin/env node
/**
 * Catalog, Localization, Image Path & Affiliate Compliance Audit
 * Never touches assets/images/, node_modules/, .git/, or external partner sites.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TICKETS_PATH = path.join(ROOT, 'src', 'data', 'tickets.json');
const LOCALES_DIR = path.join(ROOT, 'src', 'i18n', 'locales');
const NON_EN_LOCALES = ['el', 'fr', 'de', 'es', 'it'];
const ALL_LOCALES = ['en', ...NON_EN_LOCALES];

const DEPRECATED_IDS = [
  'athens-kerameikos-cemetery',
  'athens-lycabettus-cable-car',
];
const REQUIRED_ATHENS_IDS = [
  'athens-epidaurus-mycenae-nafplio',
  'athens-meteora-monasteries-day-trip',
  'athens-benaki-museum',
  'athens-cycladic-art-museum',
  'athens-delphi-day-trip',
];

const BOILERPLATE_PATTERNS = [
  'Expect memorable',
  'Designed around',
  'This pass covers',
  'Key highlights include',
  'unforgettable look at',
  'instant smartphone QR access',
];

const normalizePartner = (p) => {
  const s = String(p || '').toLowerCase();
  if (s === 'gyg') return 'getyourguide';
  if (s === 'rayna') return 'raynatours';
  return s;
};

const errors = [];
const warnings = [];

const parsedTickets = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
const rawTickets = parsedTickets.tickets && typeof parsedTickets.tickets === 'object'
  ? parsedTickets.tickets
  : parsedTickets;
const entries = Object.entries(rawTickets);

// 1. Group by city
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

console.log(`Cities in tickets.json: ${byCity.size}`);
console.log(`Total products in tickets.json: ${entries.length}`);

// 2. Deprecated IDs
for (const depId of DEPRECATED_IDS) {
  if (rawTickets[depId]) {
    errors.push(`Deprecated attraction still present: ${depId}`);
  }
}

// 3. Required Athens IDs & strict count = 16
const athensItems = byCity.get('athens') || [];
if (athensItems.length !== 16) {
  errors.push(`Athens expected strictly 16 cards, found ${athensItems.length}`);
}
for (const reqId of REQUIRED_ATHENS_IDS) {
  if (!rawTickets[reqId]) {
    errors.push(`Required Athens attraction missing: ${reqId}`);
  }
}

// 4. City card counts (warn on legacy non-16 cities)
for (const [city, items] of [...byCity.entries()].sort()) {
  if (items.length !== 16) {
    warnings.push(`City '${city}' has ${items.length} cards (target: 16)`);
  }
}

// 5. Unique .webp image paths
for (const [imgPath, ids] of imageUsage.entries()) {
  if (ids.length > 1) {
    errors.push(`Duplicate image path '${imgPath}' shared by: ${ids.join(', ')}`);
  }
}

// 6. excludeGyg, allowedPartners, and price sync checks
for (const [id, data] of entries) {
  const offers = Array.isArray(data.offers) ? data.offers : [];
  const allowed = Array.isArray(data.allowedPartners)
    ? data.allowedPartners.map(normalizePartner)
    : null;

  if (data.excludeGyg) {
    for (const offer of offers) {
      const pid = normalizePartner(offer.partnerId || offer.partner);
      if (pid === 'getyourguide') {
        errors.push(`[excludeGyg violation] ${id} still has getyourguide offer`);
      }
    }
  }

  if (allowed) {
    for (const offer of offers) {
      const p = normalizePartner(offer.partnerId || offer.partner);
      if (!allowed.includes(p)) {
        errors.push(`[allowedPartners violation] ${id} has disallowed partner '${p}'`);
      }
    }
  }

  if (data.searchQuery && /[\u0370-\u03FF]/.test(data.searchQuery)) {
    errors.push(`[localized searchQuery] ${id} has non-English characters in searchQuery: ${data.searchQuery}`);
  }

  const isHopOnAttraction = /hop[- ]?on/i.test(id) || /hop[- ]?on/i.test(data.slug || '');
  if (!isHopOnAttraction) {
    for (const offer of offers) {
      if (offer.url && /hop[- ]?on[- ]?hop[- ]?off/i.test(offer.url)) {
        errors.push(`[hop-on mismatch] ${id} has Hop-On Hop-Off URL on partner ${offer.partnerId}`);
      }
    }
  }

  const ACTIVE_PARTNERS = new Set(['getyourguide', 'viator', 'klook', 'fever', 'raynatours']);
  if (data.excludeGyg || allowed) {
    const hasActive = offers.some((o) => {
      const p = normalizePartner(o.partnerId || o.partner);
      if (data.excludeGyg && p === 'getyourguide') return false;
      if (allowed && !allowed.includes(p)) return false;
      return ACTIVE_PARTNERS.has(p);
    });
    if (!hasActive) {
      errors.push(`[no active partner] ${id} has no currently active partner among allowed offers`);
    }
  }

  const city = data.cityId || data.city || id.split('-')[0];
  if (city === 'athens' || id === 'rome-domus-aurea' || data.excludeGyg || allowed) {
    const prices = offers
      .map((o) => Number(o.priceEur ?? o.price))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (prices.length === 0) {
      errors.push(`[price check] ${id} has no valid offer prices`);
    } else {
      const minOffer = Math.min(...prices);
      if (Number(data.lowestPrice) !== minOffer) {
        errors.push(`[price mismatch] ${id} lowestPrice=${data.lowestPrice} vs minOffer=${minOffer}`);
      }
    }
  }
}

// 7. English source data boilerplate check
const dataDir = path.join(ROOT, 'src', 'data');
for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith('.ts'))) {
  const content = fs.readFileSync(path.join(dataDir, file), 'utf8');
  for (const phrase of BOILERPLATE_PATTERNS) {
    if (content.includes(phrase)) {
      errors.push(`[boilerplate] src/data/${file} contains '${phrase}'`);
    }
  }
}

// 8. Non-EN locale boilerplate, preposition, and duration/entryType audit
for (const lang of NON_EN_LOCALES) {
  const dir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(dir)) {
    errors.push(`Missing locale directory: ${lang}`);
    continue;
  }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts'));
  for (const file of files) {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const phrase of BOILERPLATE_PATTERNS) {
      if (content.includes(phrase)) {
        errors.push(`[boilerplate] ${lang}/${file} contains '${phrase}'`);
      }
    }
    if (lang === 'el' && content.includes('σε Αθήνα')) {
      errors.push(`[preposition] ${lang}/${file} contains 'σε Αθήνα'`);
    }
    if (lang === 'fr' && content.includes('en Athènes')) {
      errors.push(`[preposition] ${lang}/${file} contains 'en Athènes'`);
    }
  }

  const uiPath = path.join(dir, 'ui.ts');
  const uiText = fs.readFileSync(uiPath, 'utf8');
  if (!uiText.includes("'Guided Tour / Audio Guide':")) {
    errors.push(`[entryTypes] ${lang}/ui.ts missing 'Guided Tour / Audio Guide'`);
  }
  for (const requiredDur of ['10–11 hrs', '13–14 hrs', '14 hours', '24–48 hrs']) {
    const matches = uiText.split(`'${requiredDur}':`).length - 1;
    if (matches < 3) {
      errors.push(`[duration map] ${lang}/ui.ts has ${matches}/3 mappings for '${requiredDur}'`);
    }
  }
}

// Print report
if (warnings.length > 0) {
  console.log('\nWARNINGS:');
  for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\nERRORS:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('\nAudit passed with 0 errors.');
