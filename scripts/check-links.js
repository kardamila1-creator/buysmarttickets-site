#!/usr/bin/env node
/**
 * Read-Only External Link & Mismatch Checker for https://buysmarttickets.com
 *
 * Uses Playwright (installed temporarily via `npm install --no-save playwright`)
 * to render the live React + Vite SPA, navigate all city pages and attraction
 * pages, extract rendered affiliate links, follow redirects, and detect:
 *   1. Broken links (HTTP 404, 5xx, timeout, or network error)
 *   2. Keyword mismatches (destination final URL and <title> contain zero
 *      distinctive keywords from the attraction title)
 *
 * Strictly read-only: writes temporary report files only under REPORT_DIR
 * (defaults to the OS temp directory) and never modifies project files.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';

const SITE_URL = (process.env.SITE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const REPORT_DIR = process.env.REPORT_DIR || path.join(os.tmpdir(), 'buysmart-link-audit');
const NAV_TIMEOUT_MS = Number(process.env.NAV_TIMEOUT_MS || 30000);
const FETCH_TIMEOUT_MS = Number(process.env.FETCH_TIMEOUT_MS || 20000);
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 4));
const MAX_CITIES = Number(process.env.MAX_CITIES || 0);

const AFFILIATE_HOST_RE = /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|cliomusetours\.com|pariscityvision\.com|goldentours\.com|todaytix\.com|visitbritainshop\.com|bigbustours\.com|gocity\.com|citypass\.com|hellotickets\.com|turbopass\.com|voxcity\.com|keytours\.gr|istanbultouristpass\.com|istanbulwelcomecard\.com|weekendinitaly\.com|italyxp\.com|amigostours\.com|barcelonaturisme\.com|toursandtickets\.com|viennapass\.com|praguevisitorpass\.eu|lisboacard\.org|berlinwelcomecard\.de|budapestinfo\.hu|krakowdirect\.com|dubrovnikpass\.com|copenhagencard\.com|rakuten\.com|pelago\.com|experienceoz\.com\.au|memphistours\.com|paineirascorcovado\.com\.br|stubhub\.com|francebillet\.com)$/i;

const GENERIC_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'near', 'plus', 'your', 'our',
  'ticket', 'tickets', 'entry', 'entrance', 'admission', 'access', 'pass', 'passes',
  'skip', 'line', 'lines', 'fast', 'track', 'timed', 'reserved', 'priority', 'hosted',
  'general', 'standard', 'flexible', 'official', 'mobile', 'digital', 'instant', 'direct',
  'exclusive', 'unlimited', 'combo', 'all', 'inclusive', 'card', 'voucher', 'booking',
  'guided', 'self', 'tour', 'tours', 'walk', 'walking', 'visit', 'visits', 'experience',
  'experiences', 'audio', 'guide', 'guides', 'day', 'days', 'trip', 'trips', 'full',
  'half', 'highlights', 'highlight', 'small', 'group', 'private', 'live', 'sunset',
  'evening', 'night', 'morning', 'express', 'classic', 'round', 'roundtrip', 'return',
  'transfer', 'transfers', 'coach', 'pickup', 'pick', 'included', 'option', 'options',
  'view', 'views', 'viewing', 'gallery', 'galleries', 'level', 'levels', 'floor', 'floors',
  'deck', 'top', 'hrs', 'hour', 'hours', 'min', 'mins', 'minutes', '24h', '48h', '72h',
  'closed', 'sundays', 'sunday', 'mondays', 'monday', 'tuesdays', 'tuesday', 'wednesdays',
  'wednesday', 'thursdays', 'thursday', 'fridays', 'friday', 'saturdays', 'saturday',
  'visitors', 'visitor', 'open', 'free', 'new', 'best', 'one', 'two', 'three', 'four',
  '2025', '2026', '2027', 'del', 'las', 'los', 'les', 'des', 'der', 'die', 'das', 'und',
  'von', 'mit', 'per', 'con', 'che', 'pour', 'par', 'dans', 'sur', 'aux', 'una', 'uno',
]);

// Words that remain useful when paired with a noun (e.g. "Big Ben")
const SHORT_KEEP_WORDS = new Set(['big', 'ben', 'art', 'zoo', 'spa', 'sea', 'sky', 'arc', 'eye', 'wax', 'bus', 'rio', 'mia', 'nyc']);

// Secondary weak descriptors stripped only when stronger landmark tokens exist
const WEAK_PLACE_WORDS = new Set([
  'museum', 'museums', 'palace', 'castle', 'cathedral', 'basilica', 'temple', 'church',
  'abbey', 'tower', 'bridge', 'park', 'gardens', 'garden', 'cruise', 'river', 'boat',
  'city', 'hop', 'off', 'show', 'concert', 'class', 'market', 'street', 'square', 'hall',
  'house', 'state', 'rooms', 'room', 'royal', 'national', 'ancient', 'historic', 'old',
  'town', 'center', 'centre', 'station', 'island', 'islands', 'lake', 'bay', 'beach',
  'fortress', 'monastery', 'stadium', 'theatre', 'theater', 'opera', 'aquarium', 'dome',
]);

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const BOT_BLOCK_TITLE_RE =
  /\b(just a moment|attention required|access denied|verify you are human|captcha|cloudflare|robot check|are you a robot|pardon our interruption|request blocked)\b/i;

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, ' ')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    });
}

function extractTitleFromHtml(html) {
  const match = String(html || '').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return '';
  return decodeHtmlEntities(match[1]).replace(/\s+/g, ' ').trim();
}

function expandUrlSearchText(rawUrl) {
  const parts = [];
  let current = String(rawUrl || '');
  parts.push(current);

  for (let depth = 0; depth < 3; depth += 1) {
    try {
      const parsed = new URL(current);
      parts.push(parsed.pathname);
      for (const key of ['u', 'url', 'redirect', 'q', 'text', 'query', 'target']) {
        const val = parsed.searchParams.get(key);
        if (val) {
          parts.push(val);
          if (/^https?:\/\//i.test(val)) {
            current = val;
          }
        }
      }
      if (current === parsed.href) break;
    } catch {
      break;
    }
  }

  return parts.join(' ');
}

function extractAttractionKeywords(title, cityName) {
  const cityTokens = new Set(normalizeText(cityName).split(' ').filter(Boolean));
  const rawTokens = normalizeText(title)
    .split(' ')
    .filter((tok) => tok && (tok.length >= 3 || SHORT_KEEP_WORDS.has(tok)));

  const uniqueTokens = Array.from(new Set(rawTokens));
  const withoutStop = uniqueTokens.filter((tok) => !GENERIC_STOP_WORDS.has(tok));
  const withoutCity = withoutStop.filter((tok) => !cityTokens.has(tok));
  const strong = withoutCity.filter((tok) => !WEAK_PLACE_WORDS.has(tok));

  if (strong.length > 0) return strong;
  if (withoutCity.length > 0) return withoutCity;
  if (withoutStop.length > 0) return withoutStop;
  return uniqueTokens;
}

function keywordMatchesHaystack(keyword, haystack) {
  if (!keyword || !haystack) return false;
  const hayTokens = new Set(haystack.split(' ').filter(Boolean));
  if (hayTokens.has(keyword)) return true;

  // Lightweight singular/plural match (e.g. catacombs <-> catacomb, gardens <-> garden)
  if (keyword.length > 4 && keyword.endsWith('s') && hayTokens.has(keyword.slice(0, -1))) {
    return true;
  }
  if (keyword.length >= 4 && hayTokens.has(`${keyword}s`)) {
    return true;
  }

  // Substring match for longer distinctive landmark terms (avoids short false matches)
  if (keyword.length >= 5 && haystack.includes(keyword)) {
    return true;
  }
  return false;
}

function isAffiliateUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (!/^https?:$/i.test(parsed.protocol)) return false;
    const siteHost = new URL(SITE_URL).hostname.replace(/^www\./i, '');
    const targetHost = parsed.hostname.replace(/^www\./i, '');
    if (targetHost === siteHost) return false;
    return AFFILIATE_HOST_RE.test(parsed.hostname);
  } catch {
    return false;
  }
}

function escapeMarkdownCell(value) {
  return String(value || '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function truncateCell(value, maxLen = 140) {
  const clean = String(value || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

async function waitForSpaContent(page, selector, timeoutMs = NAV_TIMEOUT_MS) {
  await page
    .waitForFunction(
      (sel) => {
        const root = document.querySelector('#root');
        if (!root || root.children.length === 0) return false;
        return sel ? Boolean(document.querySelector(sel)) : true;
      },
      selector,
      { timeout: timeoutMs }
    )
    .catch(() => null);
}

async function discoverCityLinks(page) {
  await page.goto(SITE_URL, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => null);
  await waitForSpaContent(page, 'a[href^="/city/"]', NAV_TIMEOUT_MS);

  const cityLinks = await page.evaluate(() => {
    const seen = new Map();
    const anchors = Array.from(document.querySelectorAll('a[href]'));
    for (const a of anchors) {
      const href = a.getAttribute('href') || '';
      const match = href.match(/^\/city\/([a-z0-9-]+)\/?$/i);
      if (!match) continue;
      const cityId = match[1].toLowerCase();
      if (!seen.has(cityId)) {
        const heading = a.querySelector('h2, h3, h4');
        const label = (heading?.textContent || a.textContent || cityId)
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 60);
        seen.set(cityId, {
          cityId,
          cityName: label || cityId,
          path: `/city/${cityId}`,
        });
      }
    }
    return Array.from(seen.values());
  });

  if (cityLinks.length > 0) {
    return cityLinks;
  }

  // Fallback: read English /city/<id> URLs from live sitemap.xml if home cards aren't rendered
  const sitemapRes = await fetch(`${SITE_URL}/sitemap.xml`, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  }).catch(() => null);
  if (sitemapRes && sitemapRes.ok) {
    const xml = await sitemapRes.text();
    const seen = new Map();
    for (const m of xml.matchAll(/<loc>https?:\/\/[^/]+\/city\/([a-z0-9-]+)\/?<\/loc>/gi)) {
      const cityId = m[1].toLowerCase();
      if (!seen.has(cityId)) {
        seen.set(cityId, {
          cityId,
          cityName: cityId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          path: `/city/${cityId}`,
        });
      }
    }
    return Array.from(seen.values());
  }

  throw new Error(`Could not discover any city routes from ${SITE_URL}`);
}

async function extractCityCards(page, city) {
  const cityUrl = `${SITE_URL}${city.path}`;
  await page.goto(cityUrl, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => null);
  await waitForSpaContent(page, 'article[id^="attraction-"], a[href*="/city/"]', NAV_TIMEOUT_MS);

  return page.evaluate(
    ({ cityId }) => {
      const h1 = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '';
      const cards = [];
      const seenPaths = new Set();

      const articles = Array.from(document.querySelectorAll('article[id^="attraction-"]'));
      for (const art of articles) {
        const title = art.querySelector('h3, h2')?.textContent?.replace(/\s+/g, ' ').trim() || '';
        const navLink = Array.from(art.querySelectorAll('a[href]')).find((a) =>
          new RegExp(`^/city/${cityId}/[a-z0-9-]+/?$`, 'i').test(a.getAttribute('href') || '')
        );
        const detailPath = navLink ? navLink.getAttribute('href') : '';
        const directExternal = Array.from(art.querySelectorAll('a[href^="http"]')).map((a) =>
          a.getAttribute('href')
        );

        if (detailPath && !seenPaths.has(detailPath)) {
          seenPaths.add(detailPath);
          cards.push({
            id: art.id.replace(/^attraction-/, ''),
            title,
            detailPath,
            directExternalLinks: directExternal,
          });
        }
      }

      // Generic fallback if card container markup changes
      if (cards.length === 0) {
        const pattern = new RegExp(`^/city/${cityId}/([a-z0-9-]+)/?$`, 'i');
        for (const a of Array.from(document.querySelectorAll('a[href]'))) {
          const href = a.getAttribute('href') || '';
          const m = href.match(pattern);
          if (!m || seenPaths.has(href)) continue;
          seenPaths.add(href);
          const card = a.closest('article, li, div');
          const title = (
            a.querySelector('h3, h2')?.textContent ||
            card?.querySelector('h3, h2')?.textContent ||
            a.textContent ||
            m[1]
          )
            .replace(/\s+/g, ' ')
            .trim();
          cards.push({
            id: m[1],
            title,
            detailPath: href,
            directExternalLinks: [],
          });
        }
      }

      return { pageH1: h1, cards };
    },
    { cityId: city.cityId }
  );
}

async function extractAttractionAffiliateLinks(page, card) {
  const detailUrl = `${SITE_URL}${card.detailPath}`;
  await page.goto(detailUrl, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => null);
  await waitForSpaContent(page, 'h1', NAV_TIMEOUT_MS);

  // Give React effects a short tick to finalize affiliate links
  await page
    .waitForFunction(
      () => Boolean(document.querySelector('a[rel*="sponsored"][href^="http"]')),
      null,
      { timeout: 5000 }
    )
    .catch(() => null);

  return page.evaluate(() => {
    const h1 = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || '';
    const anchors = Array.from(document.querySelectorAll('a[href^="http"]')).map((a) => ({
      href: a.getAttribute('href') || '',
      rel: (a.getAttribute('rel') || '').toLowerCase(),
      text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    }));
    return { h1, anchors };
  });
}

async function resolveLinkWithFetch(rawUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(rawUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const finalUrl = res.url || rawUrl;
    const status = res.status;
    let title = '';
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('html')) {
      const html = await res.text();
      title = extractTitleFromHtml(html);
    }
    return { ok: status < 400, status, finalUrl, title, error: null };
  } catch (err) {
    const msg =
      err?.name === 'AbortError' || err?.name === 'TimeoutError'
        ? `Timeout after ${Math.round(FETCH_TIMEOUT_MS / 1000)}s`
        : err?.message || 'Network error';
    return { ok: false, status: 0, finalUrl: rawUrl, title: '', error: msg };
  } finally {
    clearTimeout(timer);
  }
}

async function resolveLinkWithBrowser(context, rawUrl) {
  const page = await context.newPage();
  try {
    const response = await page.goto(rawUrl, {
      waitUntil: 'domcontentloaded',
      timeout: NAV_TIMEOUT_MS,
    });
    const status = response ? response.status() : 0;
    const finalUrl = page.url() || rawUrl;
    const title = (await page.title().catch(() => '')).replace(/\s+/g, ' ').trim();
    return { ok: status > 0 && status < 400, status, finalUrl, title, error: null };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      finalUrl: page.url() || rawUrl,
      title: '',
      error: err?.message || 'Navigation error',
    };
  } finally {
    await page.close().catch(() => null);
  }
}

async function runPool(items, concurrency, workerFn) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= items.length) break;
      await workerFn(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

function buildIssueMarkdown(issues, stats) {
  const lines = [];
  lines.push(`Ημερήσιος read-only έλεγχος affiliate συνδέσμων για **${SITE_URL}** (${stats.date}).`);
  lines.push('');
  lines.push(
    `- Πόλεις που ελέγχθηκαν: **${stats.citiesChecked}**` +
      ` | Κάρτες αξιοθέατων: **${stats.attractionsChecked}**` +
      ` | Affiliate links: **${stats.linksChecked}**` +
      ` | Προβλήματα: **${issues.length}**`
  );
  lines.push('');
  lines.push('| Πόλη | Αξιοθέατο | Πρόβλημα | Λάθος Link | Τελικός Προορισμός |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const item of issues) {
    lines.push(
      `| ${escapeMarkdownCell(item.city)} ` +
        `| ${escapeMarkdownCell(item.attraction)} ` +
        `| ${escapeMarkdownCell(item.problem)} ` +
        `| ${escapeMarkdownCell(truncateCell(item.link, 160))} ` +
        `| ${escapeMarkdownCell(truncateCell(item.destination, 160))} |`
    );
  }
  lines.push('');
  lines.push('_Το report δημιουργήθηκε αυτόματα σε read-only λειτουργία (`contents: read`). Δεν έγινε καμία αλλαγή στον κώδικα του repository._');
  return `${lines.join('\n')}\n`;
}

function setGitHubOutput(key, value) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  fs.appendFileSync(outputPath, `${key}=${value}\n`, 'utf8');
}

async function main() {
  const startedAt = Date.now();
  const reportDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Athens',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  fs.mkdirSync(REPORT_DIR, { recursive: true });

  console.log(`[link-audit] Starting live SPA audit on ${SITE_URL} (${reportDate})...`);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const issues = [];
  const linkCache = new Map();
  let citiesChecked = 0;
  let attractionsChecked = 0;
  let linksChecked = 0;

  try {
    const context = await browser.newContext({
      userAgent: USER_AGENT,
      viewport: { width: 1280, height: 800 },
      locale: 'en-US',
    });

    const discoveryPage = await context.newPage();
    let cities = await discoverCityLinks(discoveryPage);
    if (MAX_CITIES > 0) {
      cities = cities.slice(0, MAX_CITIES);
    }
    console.log(`[link-audit] Discovered ${cities.length} city pages.`);

    // Collect all attraction cards across all city pages
    const allTasks = [];
    for (const city of cities) {
      citiesChecked += 1;
      try {
        const { cards } = await extractCityCards(discoveryPage, city);
        if (cards.length === 0) {
          issues.push({
            city: city.cityName,
            attraction: '(city page)',
            problem: 'No attraction cards rendered',
            link: `${SITE_URL}${city.path}`,
            destination: `${SITE_URL}${city.path}`,
          });
          continue;
        }
        for (const card of cards) {
          allTasks.push({ city, card });
        }
      } catch (err) {
        issues.push({
          city: city.cityName,
          attraction: '(city page)',
          problem: `City page failed to load: ${err?.message || 'error'}`,
          link: `${SITE_URL}${city.path}`,
          destination: '—',
        });
      }
    }
    await discoveryPage.close().catch(() => null);

    console.log(`[link-audit] Found ${allTasks.length} attraction cards. Checking detail pages & affiliate links...`);

    const resolvedChecks = [];

    // Open attraction pages with bounded concurrency using a reusable worker pool
    const workerPages = [];
    const workerCount = Math.min(CONCURRENCY, Math.max(1, allTasks.length));
    for (let i = 0; i < workerCount; i += 1) {
      workerPages.push(await context.newPage());
    }

    let taskCursor = 0;
    await Promise.all(
      workerPages.map(async (page) => {
        while (true) {
          const idx = taskCursor;
          taskCursor += 1;
          if (idx >= allTasks.length) break;

          const { city, card } = allTasks[idx];
          attractionsChecked += 1;

          try {
            const { h1, anchors } = await extractAttractionAffiliateLinks(page, card);
            const title = h1 || card.title || card.id;

            const sponsoredUrls = anchors
              .filter((a) => a.rel.includes('sponsored') && /^https?:\/\//i.test(a.href))
              .map((a) => a.href);
            const domainUrls = anchors
              .filter((a) => isAffiliateUrl(a.href))
              .map((a) => a.href);
            const cardDirectUrls = (card.directExternalLinks || []).filter((u) => isAffiliateUrl(u));

            const uniqueUrls = Array.from(
              new Set([...sponsoredUrls, ...domainUrls, ...cardDirectUrls])
            );

            if (uniqueUrls.length === 0) {
              issues.push({
                city: city.cityName,
                attraction: title,
                problem: 'Missing affiliate link on rendered page',
                link: `${SITE_URL}${card.detailPath}`,
                destination: '—',
              });
              continue;
            }

            for (const url of uniqueUrls) {
              resolvedChecks.push({ city, title, cardPath: card.detailPath, url });
            }
          } catch (err) {
            issues.push({
              city: city.cityName,
              attraction: card.title || card.id,
              problem: `Attraction page error: ${err?.message || 'navigation failed'}`,
              link: `${SITE_URL}${card.detailPath}`,
              destination: '—',
            });
          }

          if (attractionsChecked % 50 === 0 || attractionsChecked === allTasks.length) {
            console.log(`[link-audit] Progress: ${attractionsChecked}/${allTasks.length} attraction pages scanned.`);
          }
        }
      })
    );

    await Promise.all(workerPages.map((p) => p.close().catch(() => null)));

    // Follow redirects & validate each unique destination URL
    const uniqueAffiliateUrls = Array.from(new Set(resolvedChecks.map((c) => c.url)));
    console.log(`[link-audit] Resolving ${uniqueAffiliateUrls.length} unique affiliate URLs...`);

    await runPool(uniqueAffiliateUrls, CONCURRENCY, async (url) => {
      let result = await resolveLinkWithFetch(url);

      // Re-verify ambiguous bot-protection responses (403/405/429) in headless Chromium
      if (!result.ok && [403, 405, 429].includes(result.status)) {
        const browserResult = await resolveLinkWithBrowser(context, url);
        if (browserResult.status > 0) {
          result = browserResult;
        }
      }

      linkCache.set(url, result);
    });

    // Evaluate broken links (404, 5xx, timeout) and attraction keyword mismatches
    for (const check of resolvedChecks) {
      linksChecked += 1;
      const res = linkCache.get(check.url);
      if (!res) continue;

      if (res.error) {
        issues.push({
          city: check.city.cityName,
          attraction: check.title,
          problem: `Timeout / Network Error (${res.error})`,
          link: check.url,
          destination: res.finalUrl || '—',
        });
        continue;
      }

      if (res.status === 404 || res.status >= 500) {
        issues.push({
          city: check.city.cityName,
          attraction: check.title,
          problem: `HTTP Error ${res.status}`,
          link: check.url,
          destination: res.finalUrl || '—',
        });
        continue;
      }

      const keywords = extractAttractionKeywords(check.title, check.city.cityName);
      const isBotChallenge = BOT_BLOCK_TITLE_RE.test(res.title || '');
      const haystackParts = [expandUrlSearchText(res.finalUrl)];
      if (!isBotChallenge && res.title) {
        haystackParts.push(res.title);
      }
      const haystack = normalizeText(haystackParts.join(' '));

      const matched = keywords.some((kw) => keywordMatchesHaystack(kw, haystack));

      if (!matched) {
        // Avoid false-positive mismatch when a WAF challenge blocks reading <title> on a 403/429 response
        if (isBotChallenge && [403, 429, 503].includes(res.status)) {
          continue;
        }
        const destLabel = res.title
          ? `${res.finalUrl} (title: "${res.title}")`
          : res.finalUrl;
        issues.push({
          city: check.city.cityName,
          attraction: check.title,
          problem: `Keyword Mismatch (expected any of: ${keywords.slice(0, 5).join(', ')})`,
          link: check.url,
          destination: destLabel,
        });
      }
    }

    await context.close().catch(() => null);
  } finally {
    await browser.close().catch(() => null);
  }

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  const stats = {
    date: reportDate,
    siteUrl: SITE_URL,
    citiesChecked,
    attractionsChecked,
    linksChecked,
    issuesCount: issues.length,
    elapsedSec: Number(elapsedSec),
  };

  const jsonPath = path.join(REPORT_DIR, 'link-audit-report.json');
  const mdPath = path.join(REPORT_DIR, 'link-audit-issue.md');

  fs.writeFileSync(jsonPath, JSON.stringify({ stats, issues }, null, 2), 'utf8');

  if (issues.length > 0) {
    fs.writeFileSync(mdPath, buildIssueMarkdown(issues, stats), 'utf8');
  } else if (fs.existsSync(mdPath)) {
    fs.unlinkSync(mdPath);
  }

  setGitHubOutput('has_issues', issues.length > 0 ? 'true' : 'false');
  setGitHubOutput('issues_count', String(issues.length));
  setGitHubOutput('report_md', mdPath);
  setGitHubOutput('report_json', jsonPath);

  console.log(
    `[link-audit] Done in ${elapsedSec}s: cities=${citiesChecked}, attractions=${attractionsChecked}, links=${linksChecked}, issues=${issues.length}`
  );
  if (issues.length > 0) {
    console.log(`[link-audit] Issues report written to ${mdPath}`);
  } else {
    console.log('[link-audit] All checked links and titles passed. No issue will be opened.');
  }
}

main().catch((err) => {
  console.error('[link-audit] Fatal error:', err);
  process.exit(1);
});
