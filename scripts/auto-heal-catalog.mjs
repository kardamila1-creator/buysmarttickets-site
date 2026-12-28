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

function toAsciiEnglish(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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

for (const [id, entry] of Object.entries(tickets)) {
  if (!entry || typeof entry !== 'object') continue;

  // Upgrade .jpg/.png -> .webp if sibling .webp exists
  if (typeof entry.image === 'string' && /\.(jpg|jpeg|png)$/i.test(entry.image)) {
    const webpRel = entry.image.replace(/\.(jpg|jpeg|png)$/i, '.webp');
    const webpAbs = path.join(ROOT, webpRel.replace(/^\//, ''));
    if (fs.existsSync(webpAbs)) {
      entry.image = webpRel;
      imagesUpgraded++;
    }
  }

  // Ensure ASCII-only searchQuery when present
  if (typeof entry.searchQuery === 'string' && entry.searchQuery.trim()) {
    const clean = toAsciiEnglish(entry.searchQuery);
    if (clean !== entry.searchQuery) {
      entry.searchQuery = clean;
      sqNormalized++;
    }
  }

  // Enforce excludeGyg compliance
  if (entry.excludeGyg && Array.isArray(entry.offers)) {
    const before = entry.offers.length;
    entry.offers = entry.offers.filter(
      (o) => normalizePartner(o.partnerId) !== 'getyourguide'
    );
    excludedGygRemoved += before - entry.offers.length;
  }

  // Fill empty affiliate URLs for core active/known partners when canonical searchQuery exists
  if (Array.isArray(entry.offers) && entry.searchQuery) {
    for (const offer of entry.offers) {
      const currentUrl = String(offer.url || '').trim();
      if (!currentUrl || /[^\x00-\x7F]/.test(currentUrl)) {
        const built = buildCanonicalPartnerUrl(offer.partnerId, entry.searchQuery);
        if (built) {
          offer.url = built;
          urlsHealed++;
        }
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

// 3. Verify ALL cities & ALL attractions (plus strict 16-card check on core 6 and every city)
const allCityIds = Array.from(
  new Set(Object.entries(tickets).map(([id, data]) => data.cityId || id.split('-')[0]))
).sort();
const activePartners = new Set(['getyourguide', 'viator', 'klook', 'fever', 'raynatours']);
let totalPassed = 0;
let totalChecked = 0;
let corePassed = 0;
let coreTotal = 0;
const failures = [];

for (const city of allCityIds) {
  const items = Object.entries(tickets).filter(
    ([id, data]) => (data.cityId || id.split('-')[0]) === city
  );
  if (items.length !== 16) {
    failures.push(`${city}: expected 16 cards, got ${items.length}`);
  }
  const isCore = CORE_CITIES.includes(city);
  for (const [id, data] of items) {
    totalChecked++;
    if (isCore) coreTotal++;
    const issues = [];
    if (!data.searchQuery || !data.searchQuery.trim()) issues.push('missing searchQuery');
    if (data.searchQuery && /[^\x00-\x7F]/.test(data.searchQuery)) issues.push('non-ASCII searchQuery');
    if (data.excludeGyg && (data.offers || []).some((o) => normalizePartner(o.partnerId) === 'getyourguide')) {
      issues.push('excludeGyg violation');
    }
    const allowed = Array.isArray(data.allowedPartners)
      ? data.allowedPartners.map(normalizePartner)
      : null;
    const hasActive = (data.offers || []).some((o) => {
      const pid = normalizePartner(o.partnerId);
      if (data.excludeGyg && pid === 'getyourguide') return false;
      if (allowed && !allowed.includes(pid)) return false;
      return activePartners.has(pid);
    });
    if (!hasActive) issues.push('no active partner offer');
    const prices = (data.offers || []).map((o) => Number(o.priceEur)).filter((n) => Number.isFinite(n) && n > 0);
    if (prices.length === 0 || Number(data.lowestPrice) !== Math.min(...prices)) {
      issues.push('price out of sync');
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
  `[auto-heal] Healed: textFiles=${healedTextFiles}, prices=${priceSynced}, excludeGygRemoved=${excludedGygRemoved}, urls=${urlsHealed}, images=${imagesUpgraded}, sqNormalized=${sqNormalized}`
);
console.log(
  `[auto-heal] Core 6 Cities (${CORE_CITIES.join(', ')}): ${corePassed}/${coreTotal} PASS`
);
console.log(
  `[auto-heal] All ${allCityIds.length} Cities: ${totalPassed}/${totalChecked} PASS`
);
if (failures.length > 0) {
  console.error('[auto-heal] Failures:', failures.join(' | '));
  process.exit(1);
}
