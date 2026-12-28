#!/usr/bin/env node
/**
 * BuySmartTickets.com — Permanent AI-Readable QA Snapshot Exporter
 *
 * Runs automatically on every `npm run build` (`postbuild`) and writes:
 *   - dist/qa-snapshot.json  (structured machine-readable catalog snapshot)
 *   - dist/qa-snapshot.txt   (compact plain-text snapshot for quick QA/AI review)
 *
 * Dynamically discovers ALL existing & future cities, ALL attractions in
 * `src/data/tickets.json`, and ALL locales (`en` + `src/i18n/locales/*`).
 * Never modifies source files or protected files.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const TICKETS_PATH = path.join(ROOT, 'src', 'data', 'tickets.json');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const LOCALES_DIR = path.join(ROOT, 'src', 'i18n', 'locales');
const BOOKING_GUIDE_PATH = path.join(ROOT, 'src', 'components', 'AttractionBookingGuide.tsx');
const OUT_JSON_PATH = path.join(DIST_DIR, 'qa-snapshot.json');
const OUT_TXT_PATH = path.join(DIST_DIR, 'qa-snapshot.txt');

const LIVE_PARTNER_IDS = new Set([
  'getyourguide',
  'viator',
  'klook',
  'fever',
  'raynatours',
]);

const normalizePartner = (p) => {
  const s = String(p || '').trim().toLowerCase();
  if (s === 'gyg') return 'getyourguide';
  if (s === 'rayna') return 'raynatours';
  return s;
};

const unescapeTsString = (s) =>
  String(s || '')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');

/**
 * Extracts `{ id -> { title, subtitle, description } }` from locale `attractions*.ts`
 * Supports both tuple format `'id': ['title', 'subtitle', 'description']` and object format.
 */
function parseLocaleAttractions(fileContent) {
  const map = new Map();
  const tupleRe =
    /['"]([a-z0-9-]+)['"]\s*:\s*\[\s*(['"`])((?:\\.|(?!\2)[\s\S])*?)\2\s*,\s*(['"`])((?:\\.|(?!\4)[\s\S])*?)\4\s*,\s*(['"`])((?:\\.|(?!\6)[\s\S])*?)\6\s*,?\s*\]/g;
  let tm;
  while ((tm = tupleRe.exec(fileContent)) !== null) {
    map.set(tm[1], {
      title: unescapeTsString(tm[3]),
      subtitle: unescapeTsString(tm[5]),
      description: unescapeTsString(tm[7]),
    });
  }
  const objRe = /['"]([a-z0-9-]+)['"]\s*:\s*\{([\s\S]*?)\n\s*\},?/g;
  let m;
  while ((m = objRe.exec(fileContent)) !== null) {
    const id = m[1];
    if (map.has(id)) continue;
    const body = m[2];
    const titleMatch = body.match(/title\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const subtitleMatch = body.match(/subtitle\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    const descMatch = body.match(/description\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/);
    if (titleMatch) {
      map.set(id, {
        title: unescapeTsString(titleMatch[2]),
        subtitle: subtitleMatch ? unescapeTsString(subtitleMatch[2]) : '',
        description: descMatch ? unescapeTsString(descMatch[2]) : '',
      });
    }
  }
  return map;
}

/**
 * Extracts English `{ id -> { title, subtitle, description, image } }` from
 * `src/data/cities*.ts` and `src/data/extraCityAttractions*.ts`.
 */
function parseEnglishCatalog(knownIds) {
  const catalogFiles = fs
    .readdirSync(DATA_DIR)
    .filter((f) => /^(cities|extraCityAttractions).*\.ts$/.test(f))
    .sort();

  const map = new Map();
  for (const file of catalogFiles) {
    const content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
    const cityCalls = [];
    const cityCallRe = /createCityAttractions\(\s*'([a-z0-9-]+)'\s*,/g;
    let cm;
    while ((cm = cityCallRe.exec(content)) !== null) {
      cityCalls.push({ cityId: cm[1], index: cm.index });
    }
    const objCityRe = /^  ['"]?([a-z0-9-]+)['"]?\s*:\s*\[/gm;
    while ((cm = objCityRe.exec(content)) !== null) {
      cityCalls.push({ cityId: cm[1], index: cm.index });
    }
    cityCalls.sort((a, b) => a.index - b.index);
    const findCityForOffset = (offset) => {
      let matched = null;
      for (const cc of cityCalls) {
        if (cc.index <= offset) matched = cc.cityId;
        else break;
      }
      return matched;
    };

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
      if (!knownIds.has(candidateId) || map.has(candidateId)) continue;

      const endIdx = matches[i + 1]?.index ?? content.length;
      const chunk = content.slice(curr.index, Math.min(endIdx, curr.index + 3200));
      const titleMatch = chunk.match(/\btitle\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const subtitleMatch = chunk.match(/\bsubtitle\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const descMatch = chunk.match(/\bdescription\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const imageMatch = chunk.match(/\bimage\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);

      map.set(candidateId, {
        title: titleMatch ? unescapeTsString(titleMatch[2]) : '',
        subtitle: subtitleMatch ? unescapeTsString(subtitleMatch[2]) : '',
        description: descMatch ? unescapeTsString(descMatch[2]) : '',
        image: imageMatch ? unescapeTsString(imageMatch[2]) : '',
      });
    }
  }
  return map;
}

/**
 * Extracts curated Insider Tips (`{ attractionId -> { locale -> [{ label, text }] } }`)
 * from `AttractionBookingGuide.tsx` and any `src/data/*CuratedData.ts` files.
 */
function parseAllInsiderTips(knownIds) {
  const tipSources = [];
  if (fs.existsSync(BOOKING_GUIDE_PATH)) {
    const content = fs.readFileSync(BOOKING_GUIDE_PATH, 'utf8');
    const markerIdx = content.indexOf('const CURATED_INSIDER_TIPS');
    if (markerIdx !== -1) {
      tipSources.push(content.slice(markerIdx));
    }
  }
  for (const name of fs.readdirSync(DATA_DIR).sort()) {
    if (/CuratedData\.ts$/.test(name)) {
      tipSources.push(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
    }
  }

  const tipsById = new Map();
  const idBlockRe = /['"]([a-z0-9-]+)['"]\s*:\s*\{/g;
  const localeArrRe = /\b([a-z]{2})\s*:\s*\[([\s\S]*?)\]/g;
  const tipItemRe =
    /label\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1\s*,\s*text\s*:\s*(['"`])((?:\\.|(?!\3)[\s\S])*?)\3/g;

  for (const source of tipSources) {
    const starts = [];
    let m;
    while ((m = idBlockRe.exec(source)) !== null) {
      if (knownIds.has(m[1])) {
        starts.push({ id: m[1], start: m.index });
      }
    }
    for (let i = 0; i < starts.length; i++) {
      const curr = starts[i];
      const nextStart = starts[i + 1]?.start ?? Math.min(source.length, curr.start + 6000);
      const block = source.slice(curr.start, Math.min(nextStart, curr.start + 6000));
      const locMap = tipsById.get(curr.id) || {};
      localeArrRe.lastIndex = 0;
      let lm;
      while ((lm = localeArrRe.exec(block)) !== null) {
        const lang = lm[1];
        const arrBody = lm[2];
        const items = [];
        tipItemRe.lastIndex = 0;
        let tm;
        while ((tm = tipItemRe.exec(arrBody)) !== null) {
          items.push({
            label: unescapeTsString(tm[2]),
            text: unescapeTsString(tm[4]),
          });
        }
        if (items.length > 0) {
          locMap[lang] = items;
        }
      }
      if (Object.keys(locMap).length > 0) {
        tipsById.set(curr.id, locMap);
      }
    }
  }
  return tipsById;
}

function main() {
  if (!fs.existsSync(TICKETS_PATH)) {
    throw new Error(`Missing catalog file: ${TICKETS_PATH}`);
  }

  const parsedCatalog = JSON.parse(fs.readFileSync(TICKETS_PATH, 'utf8'));
  const tickets =
    parsedCatalog.tickets && typeof parsedCatalog.tickets === 'object'
      ? parsedCatalog.tickets
      : parsedCatalog;

  const attractionIds = Object.keys(tickets).sort();
  const knownIds = new Set(attractionIds);

  // Dynamically discover all locales (`en` + every directory under src/i18n/locales/)
  const nonEnLocales = fs.existsSync(LOCALES_DIR)
    ? fs
        .readdirSync(LOCALES_DIR, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort()
    : [];
  const allLocales = ['en', ...nonEnLocales];

  const enCatalog = parseEnglishCatalog(knownIds);
  const localizedByLang = new Map();
  for (const lang of nonEnLocales) {
    const dir = path.join(LOCALES_DIR, lang);
    const merged = new Map();
    for (const f of fs.readdirSync(dir).sort()) {
      if (/^attractions.*\.ts$/.test(f)) {
        const entries = parseLocaleAttractions(fs.readFileSync(path.join(dir, f), 'utf8'));
        for (const [k, v] of entries.entries()) merged.set(k, v);
      }
    }
    localizedByLang.set(lang, merged);
  }

  const tipsById = parseAllInsiderTips(knownIds);

  const cityCounts = new Map();
  let withDedicatedImage = 0;
  let existingDistImages = 0;
  let missingDistImages = 0;
  let withCuratedTips = 0;
  let totalLocalizedEntries = 0;

  const attractions = attractionIds.map((id) => {
    const t = tickets[id] || {};
    const citySlug = t.cityId || id.split('-')[0];
    cityCounts.set(citySlug, (cityCounts.get(citySlug) || 0) + 1);

    const enMeta = enCatalog.get(id) || { title: '', subtitle: '', description: '', image: '' };
    const imagePath = String(t.image || enMeta.image || '').trim();
    const relImg = imagePath.replace(/^\//, '');
    const srcImgExists = Boolean(relImg) && fs.existsSync(path.join(ROOT, relImg));
    const distImgAbs = relImg ? path.join(DIST_DIR, relImg) : '';
    const distImgExists = Boolean(relImg) && fs.existsSync(distImgAbs);
    const imageSizeKb = srcImgExists
      ? Number((fs.statSync(path.join(ROOT, relImg)).size / 1024).toFixed(1))
      : null;

    if (imagePath) {
      withDedicatedImage++;
      if (distImgExists) existingDistImages++;
      else missingDistImages++;
    }

    const allowedPartners = Array.isArray(t.allowedPartners)
      ? t.allowedPartners.map(normalizePartner)
      : null;
    const rawOffers = Array.isArray(t.offers) ? t.offers : [];

    const offers = rawOffers.map((o) => {
      const pid = normalizePartner(o.partnerId || o.partner);
      const excluded =
        (Boolean(t.excludeGyg) && pid === 'getyourguide') ||
        (Boolean(t.excludeViator) && pid === 'viator') ||
        Boolean(allowedPartners && !allowedPartners.includes(pid));
      const isLiveActive = !excluded && LIVE_PARTNER_IDS.has(pid);
      return {
        partnerId: pid,
        priceEur: Number(o.priceEur ?? o.price ?? 0),
        originalPriceEur:
          o.originalPriceEur != null ? Number(o.originalPriceEur) : null,
        url: String(o.url || '').trim(),
        isLiveActive,
        excluded,
      };
    });

    const activeOffers = offers
      .filter((o) => o.isLiveActive)
      .sort((a, b) => a.priceEur - b.priceEur);
    const primaryPartner = activeOffers[0]?.partnerId || null;
    const secondaryPartners = activeOffers
      .slice(1)
      .map((o) => o.partnerId)
      .filter((p, idx, arr) => arr.indexOf(p) === idx);

    const tipMap = tipsById.get(id) || {};
    if (Object.keys(tipMap).length > 0) withCuratedTips++;

    const locales = {};
    for (const lang of allLocales) {
      const locMeta =
        lang === 'en'
          ? enMeta
          : localizedByLang.get(lang)?.get(id) || { title: '', subtitle: '', description: '' };
      if (locMeta.title) totalLocalizedEntries++;
      locales[lang] = {
        path: lang === 'en' ? `/city/${citySlug}/${id}` : `/${lang}/city/${citySlug}/${id}`,
        title: locMeta.title || enMeta.title || '',
        subtitle: locMeta.subtitle || enMeta.subtitle || '',
        description: locMeta.description || enMeta.description || '',
        insiderTips: tipMap[lang] || tipMap.en || [],
      };
    }

    return {
      id,
      citySlug,
      slug: t.slug || id,
      lowestPriceEur: Number(t.lowestPrice ?? 0),
      originalPriceEur: t.originalPrice != null ? Number(t.originalPrice) : null,
      currency: t.currency || 'EUR',
      entryMode: t.entryMode || 'flexible',
      searchQuery: String(t.searchQuery || '').trim(),
      closedNotice: t.closedNotice || null,
      image: {
        path: imagePath || null,
        existsInSrc: srcImgExists,
        existsInDist: distImgExists,
        sizeKb: imageSizeKb,
      },
      exclusions: {
        excludeGyg: Boolean(t.excludeGyg),
        excludeViator: Boolean(t.excludeViator),
        allowedPartners,
      },
      primaryPartner,
      secondaryPartners,
      offers,
      locales,
    };
  });

  const cities = Array.from(cityCounts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([slug, count]) => ({ slug, attractionCount: count }));

  const generatedAt = new Date().toISOString();
  const snapshot = {
    schemaVersion: '1.0',
    site: 'https://buysmarttickets.com',
    generatedAt,
    summary: {
      totalCities: cities.length,
      totalAttractions: attractions.length,
      locales: allLocales,
      totalLocalizedPages: attractions.length * allLocales.length,
      totalLocalizedEntriesFound: totalLocalizedEntries,
      attractionsWithDedicatedWebp: withDedicatedImage,
      distImagesVerified: existingDistImages,
      distImagesMissing: missingDistImages,
      attractionsWithCuratedInsiderTips: withCuratedTips,
      excludeGygCount: attractions.filter((a) => a.exclusions.excludeGyg).length,
      excludeViatorCount: attractions.filter((a) => a.exclusions.excludeViator).length,
    },
    cities,
    attractions,
  };

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');

  const lines = [
    'BUYSMARTTICKETS.COM — AI-READABLE QA CATALOG SNAPSHOT',
    `Generated: ${generatedAt}`,
    `Cities: ${snapshot.summary.totalCities} | Attractions: ${snapshot.summary.totalAttractions} | Locales: ${allLocales.join(', ')} (${snapshot.summary.totalLocalizedPages} product pages)`,
    `Dedicated .webp Images: ${withDedicatedImage} (dist verified: ${existingDistImages}, missing: ${missingDistImages})`,
    `Curated Insider Tips: ${withCuratedTips} attractions | excludeGyg: ${snapshot.summary.excludeGygCount} | excludeViator: ${snapshot.summary.excludeViatorCount}`,
    '====================================================================',
  ];

  for (const city of cities) {
    lines.push('');
    lines.push(`## CITY: ${city.slug} (${city.attractionCount} attractions)`);
    for (const item of attractions.filter((a) => a.citySlug === city.slug)) {
      const excl = [
        item.exclusions.excludeGyg ? 'excludeGyg' : '',
        item.exclusions.excludeViator ? 'excludeViator' : '',
        item.exclusions.allowedPartners
          ? `allowed=[${item.exclusions.allowedPartners.join(',')}]`
          : '',
      ]
        .filter(Boolean)
        .join(' ');
      const imgStatus = item.image.path
        ? `${item.image.path} [src:${item.image.existsInSrc ? 'OK' : 'MISSING'} dist:${item.image.existsInDist ? 'OK' : 'MISSING'} ${item.image.sizeKb ?? '?'}KB]`
        : 'CITY_FALLBACK';
      lines.push(
        `- ${item.id} | €${item.lowestPriceEur}${item.originalPriceEur ? ` (was €${item.originalPriceEur})` : ''} | primary=${item.primaryPartner || 'none'} secondary=[${item.secondaryPartners.join(',')}] | q="${item.searchQuery}"${excl ? ` | ${excl}` : ''}`
      );
      lines.push(`  image: ${imgStatus}`);
      for (const o of item.offers) {
        lines.push(
          `  offer: ${o.partnerId} €${o.priceEur} [${o.isLiveActive ? 'ACTIVE' : o.excluded ? 'EXCLUDED' : 'STANDBY'}] ${o.url}`
        );
      }
      for (const lang of allLocales) {
        const l = item.locales[lang];
        lines.push(`  [${lang}] ${l.title} — ${l.subtitle}`);
        lines.push(`       desc: ${l.description}`);
        if (l.insiderTips.length > 0) {
          lines.push(
            `       tips: ${l.insiderTips.map((tip) => `${tip.label} ${tip.text}`).join(' | ')}`
          );
        }
      }
    }
  }

  fs.writeFileSync(OUT_TXT_PATH, `${lines.join('\n')}\n`, 'utf8');

  const jsonMb = (fs.statSync(OUT_JSON_PATH).size / (1024 * 1024)).toFixed(2);
  const txtMb = (fs.statSync(OUT_TXT_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(
    `[qa-snapshot] Exported ${cities.length} cities, ${attractions.length} attractions x ${allLocales.length} locales -> dist/qa-snapshot.json (${jsonMb} MB) & dist/qa-snapshot.txt (${txtMb} MB)`
  );
  console.log(
    `[qa-snapshot] Images: ${withDedicatedImage} dedicated (${existingDistImages} OK in dist, ${missingDistImages} missing) | Insider Tips: ${withCuratedTips} attractions`
  );
}

main();
