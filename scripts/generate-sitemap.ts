/// <reference types="node" />

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../src/data/cities.ts';

const SITE_URL = 'https://buysmarttickets.com';

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly';
  priority: '1.0' | '0.8' | '0.6';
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
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;
}

function generateSitemap(): void {
  const today = process.env.SITEMAP_LASTMOD || new Date().toISOString().slice(0, 10);
  const seenLocs = new Set<string>();
  const entries: SitemapEntry[] = [];

  const pushEntry = (entry: SitemapEntry) => {
    if (seenLocs.has(entry.loc)) return;
    seenLocs.add(entry.loc);
    entries.push(entry);
  };

  pushEntry({
    loc: `${SITE_URL}/`,
    lastmod: today,
    changefreq: 'daily',
    priority: '1.0',
  });

  for (const city of CITIES) {
    const citySlug = encodeURIComponent(city.id);

    pushEntry({
      loc: `${SITE_URL}/city/${citySlug}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.8',
    });

    for (const attraction of city.attractions) {
      const attrSlug = encodeURIComponent(attraction.id);
      pushEntry({
        loc: `${SITE_URL}/city/${citySlug}/${attrSlug}`,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.6',
      });
    }
  }

  const currentFile = fileURLToPath(import.meta.url);
  const projectRoot = path.resolve(path.dirname(currentFile), '..');
  const publicDir = path.join(projectRoot, 'public');
  const sitemapPath = path.join(publicDir, 'sitemap.xml');

  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(sitemapPath, renderSitemapXml(entries), 'utf8');

  console.log(
    `[sitemap] Generated public/sitemap.xml (${CITIES.length} cities, ${entries.length} URLs, lastmod: ${today})`
  );
}

generateSitemap();
