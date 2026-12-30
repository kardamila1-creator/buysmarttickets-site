#!/usr/bin/env tsx
/**
 * BuySmartTickets — Automated Localized Tips & Bidirectional Link Gate
 *
 * Fails with exit code 1 whenever any existing or newly added city/attraction:
 *   1. Is missing localized Tips copy or curated tips in any of the 6 locales
 *      (en, el, es, de, fr, it).
 *   2. Has duplicate tip card targets, missing attraction IDs, empty/duplicate
 *      attraction insider tips, or duplicated visitor notes within the same city.
 *   3. (With --check-dist) Has prerendered HTML missing bidirectional links:
 *      - City hub pages MUST render #city-tips-guide, #city-visitor-tips-heading,
 *        hero jump link, and valid links to existing attraction ticket pages.
 *      - Attraction pages MUST render a return link to their city hub's
 *        #city-visitor-tips-heading Tips guide whose target HTML exists on disk.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CITIES } from '../src/data/cities';
import {
  buildAttractionSpecificTips,
  buildAttractionVisitorNote,
  CURATED_EXTRA_INSIDER_TIPS,
  getCityTipsCopy,
  pickCityTipsBundle,
} from '../src/data/cityTipsData';
import { loadLocaleBundle } from '../src/i18n';
import { localizeCityData } from '../src/i18n/localizeCity';
import { buildLocalizedPath } from '../src/i18n/routing';
import type { LocaleBundle, LocaleCode } from '../src/i18n/types';

const LOCALES: LocaleCode[] = ['en', 'el', 'es', 'de', 'fr', 'it'];
const CHECK_DIST = process.argv.includes('--check-dist');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const errors: string[] = [];

function addError(msg: string) {
  errors.push(msg);
}

// 1. Validate locale-level UI & Tips copy across all 6 locales
const REQUIRED_COPY_KEYS = [
  'guideLinkLabel',
  'sectionHeading',
  'sectionIntroBeforeLink',
  'sectionIntroLinkLabel',
  'sectionIntroAfterLink',
  'viewTicketCta',
  'moreLinksHeading',
  'allTicketsLinkLabel',
  'cardBestTimeTitle',
  'cardBestTimeBody',
  'cardMobileEntryTitle',
  'cardMobileEntryBody',
  'cardSecurityTitle',
  'cardSecurityBody',
  'cardComboTitle',
  'cardComboBody',
] as const;

async function main() {
const bundles = new Map<LocaleCode, LocaleBundle>();
for (const locale of LOCALES) {
  bundles.set(locale, await loadLocaleBundle(locale));
}

for (const locale of LOCALES) {
  const copy = getCityTipsCopy(locale);
  const ui = bundles.get(locale)!.ui;

  if (!ui.cityDetail.visitorInfoTipText?.trim()) {
    addError(`[${locale}] Missing ui.cityDetail.visitorInfoTipText`);
  }
  if (!ui.cityDetail.cityTipsHeading?.trim()) {
    addError(`[${locale}] Missing ui.cityDetail.cityTipsHeading`);
  }

  for (const key of REQUIRED_COPY_KEYS) {
    const val = String(copy[key] || '').trim();
    if (!val) {
      addError(`[${locale}] Missing CITY_TIPS_COPY.${key}`);
    }
  }

  for (const bodyKey of [
    'cardBestTimeBody',
    'cardMobileEntryBody',
    'cardSecurityBody',
    'cardComboBody',
  ] as const) {
    if (!copy[bodyKey]?.includes('{attraction}')) {
      addError(`[${locale}] CITY_TIPS_COPY.${bodyKey} must include "{attraction}" placeholder for inline ticket link`);
    }
  }
}

// 2. Validate every curated extra tip entry covers all 6 locales with 3 unique non-empty tips
const allAttractionIds = new Set<string>();
for (const city of CITIES) {
  for (const a of city.attractions) allAttractionIds.add(a.id);
}

for (const [attractionId, byLocale] of Object.entries(CURATED_EXTRA_INSIDER_TIPS)) {
  if (!allAttractionIds.has(attractionId)) {
    addError(`CURATED_EXTRA_INSIDER_TIPS contains unknown attraction ID "${attractionId}"`);
  }
  for (const locale of LOCALES) {
    const list = byLocale[locale];
    if (!Array.isArray(list) || list.length !== 3) {
      addError(`[${locale}] CURATED_EXTRA_INSIDER_TIPS["${attractionId}"] must contain exactly 3 tips`);
      continue;
    }
    const seenTexts = new Set<string>();
    for (const tip of list) {
      const label = String(tip?.label || '').trim();
      const text = String(tip?.text || '').trim();
      if (!label || !text) {
        addError(`[${locale}] CURATED_EXTRA_INSIDER_TIPS["${attractionId}"] has empty tip label/text`);
      }
      if (seenTexts.has(text.toLowerCase())) {
        addError(`[${locale}] CURATED_EXTRA_INSIDER_TIPS["${attractionId}"] has duplicate tip text`);
      }
      seenTexts.add(text.toLowerCase());
    }
  }
}

// 3. Validate every city & attraction across all 6 locales
let totalCityTipsVerified = 0;
let totalAttractionTipsVerified = 0;
let totalDistPagesChecked = 0;

function toDistHtmlPath(routePath: string): string {
  const parts = routePath.split('/').filter(Boolean);
  return path.join(DIST_DIR, ...parts, 'index.html');
}

for (const locale of LOCALES) {
  for (const city of CITIES) {
    const locCity = localizeCityData(city, locale, bundles.get(locale) ?? null);
    const cityRoute = buildLocalizedPath(locale, city.id);
    const attractionIdSet = new Set(locCity.attractions.map((a) => a.id));

    if (locCity.attractions.length === 0) {
      addError(`[${locale}] City "${city.id}" has 0 attractions`);
      continue;
    }

    // Verify city tips cards & deduplicated ticket targets
    const bundle = pickCityTipsBundle(locCity, locale);
    const presentCategories = new Set(locCity.attractions.map((a) => a.category));
    if (bundle.cards.length < Math.min(presentCategories.size, 4)) {
      addError(
        `[${locale}] City "${city.id}" Tips generated only ${bundle.cards.length} tip card(s) (expected >= ${Math.min(presentCategories.size, 4)})`
      );
    }

    const usedTargetIds = new Set<string>();
    for (const card of bundle.cards) {
      if (!attractionIdSet.has(card.target.id)) {
        addError(`[${locale}] City "${city.id}" Tips card "${card.kind}" links to missing attraction "${card.target.id}"`);
      }
      if (usedTargetIds.has(card.target.id)) {
        addError(`[${locale}] City "${city.id}" Tips cards duplicate target attraction "${card.target.id}"`);
      }
      usedTargetIds.add(card.target.id);
    }

    totalCityTipsVerified++;

    // Verify every attraction has 3 distinct tips + unique visitorNote per city
    const passAttraction =
      locCity.attractions.find((a) => a.category === 'City Passes') ?? null;
    const seenNotes = new Set<string>();

    for (const attraction of locCity.attractions) {
      const tips = buildAttractionSpecificTips(
        attraction,
        locCity.name,
        locale,
        passAttraction
      );
      if (tips.length !== 3) {
        addError(`[${locale}] Attraction "${city.id}/${attraction.id}" produced ${tips.length} tips (expected 3)`);
      }
      const seenTipText = new Set<string>();
      for (const t of tips) {
        if (!t.label?.trim() || !t.text?.trim()) {
          addError(`[${locale}] Attraction "${city.id}/${attraction.id}" has empty tip label/text`);
        }
        const key = t.text.trim().toLowerCase();
        if (seenTipText.has(key)) {
          addError(`[${locale}] Attraction "${city.id}/${attraction.id}" has duplicate tip text`);
        }
        seenTipText.add(key);
      }

      const note = buildAttractionVisitorNote(attraction, locCity.name, locale).trim();
      if (!note) {
        addError(`[${locale}] Attraction "${city.id}/${attraction.id}" has empty visitor note`);
      } else if (seenNotes.has(note)) {
        addError(`[${locale}] Attraction "${city.id}/${attraction.id}" duplicates visitor note of a sibling in "${city.id}"`);
      }
      seenNotes.add(note);
      totalAttractionTipsVerified++;
    }

    // 4. Optional prerendered HTML bidirectional-link check (--check-dist)
    if (CHECK_DIST) {
      const cityHtmlPath = toDistHtmlPath(cityRoute);
      if (!fs.existsSync(cityHtmlPath)) {
        addError(`[${locale}] Missing prerendered city hub HTML: ${cityRoute}`);
      } else {
        const html = fs.readFileSync(cityHtmlPath, 'utf8');
        totalDistPagesChecked++;

        if (!html.includes('id="city-tips-guide"') || !html.includes('id="city-visitor-tips-heading"')) {
          addError(`[${locale}] City hub "${cityRoute}" is missing #city-tips-guide / #city-visitor-tips-heading`);
        }
        if (!html.includes('href="#city-visitor-tips-heading"')) {
          addError(`[${locale}] City hub "${cityRoute}" is missing hero jump link to #city-visitor-tips-heading`);
        }

        const expectedPrefix = `${cityRoute}/`;
        for (const card of bundle.cards) {
          const targetRoute = buildLocalizedPath(locale, city.id, card.target.id);
          if (!html.includes(`href="${targetRoute}"`)) {
            addError(`[${locale}] City hub "${cityRoute}" Tips section missing link to "${targetRoute}"`);
          }
          if (!fs.existsSync(toDistHtmlPath(targetRoute))) {
            addError(`[${locale}] City hub "${cityRoute}" links to nonexistent prerendered ticket page "${targetRoute}"`);
          }
        }
        if (!html.includes(`href="${expectedPrefix}`)) {
          addError(`[${locale}] City hub "${cityRoute}" contains no attraction ticket links matching "${expectedPrefix}*"`);
        }
      }

      const expectedBackHref = `${cityRoute}#city-visitor-tips-heading`;
      for (const attraction of locCity.attractions) {
        const attrRoute = buildLocalizedPath(locale, city.id, attraction.id);
        const attrHtmlPath = toDistHtmlPath(attrRoute);
        if (!fs.existsSync(attrHtmlPath)) {
          addError(`[${locale}] Missing prerendered attraction HTML: ${attrRoute}`);
          continue;
        }
        const html = fs.readFileSync(attrHtmlPath, 'utf8');
        totalDistPagesChecked++;
        if (!html.includes(`href="${expectedBackHref}"`)) {
          addError(
            `[${locale}] Attraction "${attrRoute}" missing bidirectional Tips link href="${expectedBackHref}"`
          );
        }
      }
    }
  }
}

console.log(
  `[validate-tips-links] Cities verified: ${totalCityTipsVerified} (${CITIES.length} × ${LOCALES.length}) | Attractions verified: ${totalAttractionTipsVerified}${CHECK_DIST ? ` | Prerendered HTML checked: ${totalDistPagesChecked}` : ''}`
);

if (errors.length > 0) {
  console.error(
    `[validate-tips-links] FAILED — ${errors.length} localized Tips / bidirectional-link violation(s):`
  );
  for (const err of errors.slice(0, 50)) {
    console.error(`  - ${err}`);
  }
  if (errors.length > 50) {
    console.error(`  ... and ${errors.length - 50} more violation(s).`);
  }
  process.exit(1);
}

console.log(
  '[validate-tips-links] PASS — all 6 locales have localized Tips and valid bidirectional attraction/city links.'
);
}

main().catch((err) => {
  console.error('[validate-tips-links] Fatal error:', err);
  process.exit(1);
});
