/// <reference types="node" />

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../src/data/cities.ts';
import { buildCanonicalUrl } from '../src/i18n/routing.ts';
import { SUPPORTED_LOCALES } from '../src/i18n/types.ts';

interface AlternateLink {
  hreflang: string;
  href: string;
}

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly';
  priority: '1.0' | '0.8' | '0.6';
  alternates: AlternateLink[];
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderSitemapXml(entries: SitemapEntry[]): string {
  const urlNodes = entries
    .map((entry) => {
      const alternateNodes = entry.alternates
        .map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(
              alt.hreflang
            )}" href="${escapeXml(alt.href)}" />`
        )
        .join('\n');

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
${alternateNodes}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlNodes}
</urlset>
`;
}

function buildAlternates(
  cityId?: string | null,
  attractionId?: string | null
): AlternateLink[] {
  return [
    ...SUPPORTED_LOCALES.map((code) => ({
      hreflang: code,
      href: buildCanonicalUrl(code, cityId, attractionId),
    })),
    {
      hreflang: 'x-default',
      href: buildCanonicalUrl('en', cityId, attractionId),
    },
  ];
}

function generateSitemap(): void {
  const today =
    process.env.SITEMAP_LASTMOD || new Date().toISOString().slice(0, 10);
  const seenLocs = new Set<string>();
  const entries: SitemapEntry[] = [];

  const pushRouteAcrossLocales = (
    cityId: string | null,
    attractionId: string | null,
    changefreq: 'daily' | 'weekly',
    priority: '1.0' | '0.8' | '0.6'
  ) => {
    const alternates = buildAlternates(cityId, attractionId);
    for (const lang of SUPPORTED_LOCALES) {
      const loc = buildCanonicalUrl(lang, cityId, attractionId);
      if (seenLocs.has(loc)) continue;
      seenLocs.add(loc);
      entries.push({
        loc,
        lastmod: today,
        changefreq,
        priority,
        alternates,
      });
    }
  };

  pushRouteAcrossLocales(null, null, 'daily', '1.0');

  for (const city of CITIES) {
    pushRouteAcrossLocales(city.id, null, 'weekly', '0.8');

    for (const attraction of city.attractions) {
      pushRouteAcrossLocales(city.id, attraction.id, 'weekly', '0.6');
    }
  }

  const currentFile = fileURLToPath(import.meta.url);
  const projectRoot = path.resolve(path.dirname(currentFile), '..');
  const publicDir = path.join(projectRoot, 'public');
  const sitemapPath = path.join(publicDir, 'sitemap.xml');

  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(sitemapPath, renderSitemapXml(entries), 'utf8');

  console.log(
    `[sitemap] Generated public/sitemap.xml (${CITIES.length} cities, ${SUPPORTED_LOCALES.length} locales, ${entries.length} URLs, lastmod: ${today})`
  );
}

generateSitemap();
