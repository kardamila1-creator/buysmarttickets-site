#!/usr/bin/env node
/**
 * BuySmartTickets — Hard Build-Time Ticket Image Validation Gate
 *
 * Fails the build immediately (exit 1) if:
 *   1. Any attraction in tickets.json sets an `image` that is a generic `city_*`
 *      fallback, does not match `ticket_*.webp`, points outside disk / is missing
 *      or empty, or duplicates another attraction's image path or SHA-256 hash.
 *   2. Any core-city attraction (6 core cities = 96/96) or trending featured
 *      attraction (8/8) lacks its own dedicated `ticket_*.webp` image.
 *   3. Total dedicated `ticket_*.webp` images drops below MIN_DEDICATED_IMAGES (102).
 *
 * Note: Any future attraction added with a generic/non-`ticket_*.webp` image
 * immediately breaks `npm run build` before deployment.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT_DIR = process.cwd();
const TICKETS_PATH = path.join(ROOT_DIR, 'src', 'data', 'tickets.json');
const CORE_CITIES = new Set(['athens', 'rome', 'paris', 'london', 'barcelona', 'dubai']);
const TRENDING_IDS = [
  'dubai-burj-khalifa-124',
  'rome-colosseum-arena',
  'new-york-ny-citypass',
  'madrid-bernabeu-tour',
  'madrid-warner-madrid',
  'barcelona-sagrada-familia',
  'athens-acropolis-parthenon',
  'paris-louvre-priority',
];
const MIN_DEDICATED_IMAGES = 102;
const STRICT_ALL = process.env.STRICT_ALL_IMAGES === 'true';

const raw = fs.readFileSync(TICKETS_PATH, 'utf8');
const catalog = JSON.parse(raw);
const tickets = catalog.tickets || catalog;

const seenPaths = new Map();
const seenHashes = new Map();
const errors = [];
const missingBacklog = [];
let dedicatedCount = 0;
let coreOk = 0;
let coreTotal = 0;
let trendingOk = 0;

for (const [id, entry] of Object.entries(tickets)) {
  if (!entry || typeof entry !== 'object') continue;
  const cityId = entry.cityId || id.split('-')[0];
  const isCore = CORE_CITIES.has(cityId);
  const isTrending = TRENDING_IDS.includes(id);
  const img = String(entry.image || '').trim();

  if (isCore) coreTotal++;

  if (!img) {
    if (isCore || isTrending || STRICT_ALL) {
      errors.push(`${id}: missing dedicated ticket_*.webp image`);
    } else {
      missingBacklog.push(id);
    }
    continue;
  }

  const base = path.basename(img);
  if (/^city_/i.test(base)) {
    errors.push(`${id}: forbidden generic city_* fallback image (${img})`);
    continue;
  }
  if (!/^ticket_.*\.webp$/i.test(base)) {
    errors.push(`${id}: image must follow ticket_*.webp naming (${img})`);
    continue;
  }
  if (/^https?:\/\//i.test(img)) {
    errors.push(`${id}: external image URL forbidden; must be local ticket_*.webp (${img})`);
    continue;
  }

  const absPath = path.resolve(ROOT_DIR, img.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
    errors.push(`${id}: image file not found on disk (${img})`);
    continue;
  }

  const buf = fs.readFileSync(absPath);
  if (buf.length < 1024) {
    errors.push(`${id}: image file suspiciously small/empty (${buf.length} bytes: ${img})`);
    continue;
  }

  if (seenPaths.has(img)) {
    errors.push(`${id}: duplicate image path also used by ${seenPaths.get(img)} (${img})`);
    continue;
  }
  seenPaths.set(img, id);

  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  if (seenHashes.has(hash)) {
    errors.push(`${id}: duplicate image bytes also used by ${seenHashes.get(hash)} (${img})`);
    continue;
  }
  seenHashes.set(hash, id);

  dedicatedCount++;
  if (isCore) coreOk++;
  if (isTrending) trendingOk++;
}

if (dedicatedCount < MIN_DEDICATED_IMAGES) {
  errors.push(
    `Regression detected: only ${dedicatedCount} dedicated ticket_*.webp images found (minimum required: ${MIN_DEDICATED_IMAGES})`
  );
}

console.log(
  `[validate-ticket-images] Core: ${coreOk}/${coreTotal} | Trending: ${trendingOk}/${TRENDING_IDS.length} | Dedicated total: ${dedicatedCount}/${Object.keys(tickets).length} | Non-core backlog: ${missingBacklog.length}`
);

if (errors.length > 0) {
  console.error(
    `[validate-ticket-images] BUILD FAILED — ${errors.length} ticket image violation(s):`
  );
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('[validate-ticket-images] PASS — zero generic fallbacks, duplicates, or broken ticket_*.webp images.');
