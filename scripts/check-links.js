import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';

const PUBLIC_SITE_URL = (process.env.SITE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const BASE_URL = (process.env.BASE_URL || 'https://buysmarttickets.com').replace(/\/+$/, '');
const BASE_ORIGIN = new URL(BASE_URL).origin;
const BASE_HOST = new URL(BASE_URL).hostname.replace(/^www\./i, '').toLowerCase();
const PUBLIC_HOST = new URL(PUBLIC_SITE_URL).hostname.replace(/^www\./i, '').toLowerCase();
const IS_LOCAL_AUDIT = BASE_ORIGIN !== new URL(PUBLIC_SITE_URL).origin;
const REPORT_DIR = process.env.REPORT_DIR || path.join(os.tmpdir(), 'buysmart-link-audit');

function isSameSiteHost(hostname) {
  const bare = String(hostname || '').replace(/^www\./i, '').toLowerCase();
  return bare === BASE_HOST || bare === PUBLIC_HOST;
}

function toLocalUrl(rawUrl) {
  if (!rawUrl || !IS_LOCAL_AUDIT) return rawUrl;
  try {
    const u = new URL(rawUrl, BASE_ORIGIN);
    if (isSameSiteHost(u.hostname)) {
      return `${BASE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}
const NAV_TIMEOUT_MS = Number(process.env.NAV_TIMEOUT_MS || 30000);
const FETCH_TIMEOUT_MS = Number(process.env.FETCH_TIMEOUT_MS || 20000);
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 4));

const AFFILIATE_HOST_RE = /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|cliomusetours\.com|pariscityvision\.com|goldentours\.com|todaytix\.com|visitbritainshop\.com|bigbustours\.com|gocity\.com|citypass\.com|hellotickets\.com|turbopass\.com|voxcity\.com|keytours\.gr|istanbultouristpass\.com|istanbulwelcomecard\.com|weekendinitaly\.com|italyxp\.com|amigostours\.com|barcelonaturisme\.com|toursandtickets\.com|viennapass\.com|praguevisitorpass\.eu|lisboacard\.org|berlinwelcomecard\.de|budapestinfo\.hu|krakowdirect\.com|dubrovnikpass\.com|copenhagencard\.com|rakuten\.com|pelago\.com|experienceoz\.com\.au|memphistours\.com|paineirascorcovado\.com\.br|stubhub\.com|francebillet\.com)$/i;

const STOP_WORDS = new Set([
  'ticket', 'tickets', 'tour', 'tours', 'pass', 'passes', 'museum', 'museums',
  'skip', 'line', 'lines', 'fast', 'track', 'entry', 'entrance', 'access',
  'admission', 'timed', 'reserved', 'priority', 'hosted', 'general', 'standard',
  'flexible', 'official', 'mobile', 'digital', 'instant', 'direct', 'exclusive',
  'unlimited', 'combo', 'all', 'inclusive', 'card', 'voucher', 'booking', 'guided',
  'self', 'walk', 'walking', 'visit', 'visits', 'experience', 'experiences', 'audio',
  'guide', 'guides', 'day', 'days', 'trip', 'trips', 'full', 'half', 'highlights',
  'small', 'group', 'private', 'live', 'sunset', 'evening', 'night', 'morning',
  'express', 'classic', 'round', 'roundtrip', 'return', 'transfer', 'transfers',
  'coach', 'pickup', 'included', 'option', 'options', 'view', 'views', 'viewing',
  'gallery', 'galleries', 'level', 'floor', 'deck', 'top', 'hour', 'hours', 'hrs',
  'min', 'mins', 'minutes', '24h', '48h', '72h', 'closed', 'open', 'free', 'new',
  'best', 'one', 'two', 'three', 'four', '2025', '2026', '2027',
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'near', 'plus', 'your',
  'our', 'der', 'die', 'das', 'und', 'von', 'mit', 'ohne', 'zum', 'zur', 'auf',
  'les', 'des', 'sur', 'par', 'pour', 'dans', 'aux', 'avec', 'sans', 'del', 'las',
  'los', 'con', 'por', 'para', 'sin', 'una', 'uno', 'degli', 'della', 'delle',
  'dei', 'per', 'nel', 'nella', 'senza',
  'και', 'για', 'στη', 'στην', 'στο', 'στον', 'στα', 'απο', 'χωρις', 'εισιτηριο',
  'εισιτηρια', 'μουσειο', 'ξεναγηση', 'προσβαση', 'εισοδος', 'πασο', 'ημερα', 'ωρες',
]);

const SHORT_KEEP_WORDS = new Set(['big', 'ben', 'art', 'zoo', 'spa', 'sea', 'sky', 'arc', 'eye', 'wax', 'bus', 'rio', 'nyc']);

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
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function extractKeywords(title, cityName) {
  const cityTokens = new Set(normalizeText(cityName).split(' ').filter(Boolean));
  const rawTokens = normalizeText(title)
    .split(' ')
    .filter((tok) => tok && (tok.length >= 3 || SHORT_KEEP_WORDS.has(tok)));

  const unique = Array.from(new Set(rawTokens));
  const filtered = unique.filter((tok) => !STOP_WORDS.has(tok));
  const withoutCity = filtered.filter((tok) => !cityTokens.has(tok));

  if (withoutCity.length > 0) return withoutCity;
  if (filtered.length > 0) return filtered;
  return unique;
}

function keywordMatches(keyword, haystack) {
  if (!keyword || !haystack) return false;
  const hayTokens = new Set(haystack.split(' ').filter(Boolean));
  if (hayTokens.has(keyword)) return true;
  if (keyword.length > 4 && keyword.endsWith('s') && hayTokens.has(keyword.slice(0, -1))) {
    return true;
  }
  if (keyword.length >= 4 && hayTokens.has(`${keyword}s`)) {
    return true;
  }
  if (keyword.length >= 5 && haystack.includes(keyword)) {
    return true;
  }
  return false;
}

function isAffiliateUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (!/^https?:$/i.test(parsed.protocol)) return false;
    if (isSameSiteHost(parsed.hostname)) return false;
    return AFFILIATE_HOST_RE.test(parsed.hostname);
  } catch {
    return false;
  }
}

async function waitForSpa(page, selector, timeoutMs = NAV_TIMEOUT_MS) {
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

async function discoverLanguages(page) {
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => null);
  await waitForSpa(page, 'a[href]', NAV_TIMEOUT_MS);

  const detected = await page.evaluate(
    ({ baseOrigin, publicOrigin }) => {
      const langs = new Map();
      const addLang = (codeRaw, urlRaw) => {
        const code = String(codeRaw || '').toLowerCase().trim();
        if (!code || code === 'x-default' || !/^[a-z]{2}(?:-[a-z]{2})?$/.test(code)) return;
        try {
          const parsed = new URL(urlRaw, baseOrigin);
          if (parsed.origin !== baseOrigin && parsed.origin !== publicOrigin) return;
          const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/';
          if (!langs.has(code)) {
            langs.set(code, { code, path: cleanPath });
          }
        } catch {
          // Ignore malformed URLs
        }
      };

      // 1. From <link rel="alternate" hreflang="...">
      for (const el of Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'))) {
        addLang(el.getAttribute('hreflang'), el.getAttribute('href'));
      }

      // 2. From header/nav language switcher links
      const switcherContainers = Array.from(
        document.querySelectorAll('header, nav, [aria-label*="lang" i], [data-testid*="lang" i]')
      );
      for (const container of switcherContainers) {
        for (const a of Array.from(container.querySelectorAll('a[href]'))) {
          const href = a.getAttribute('href') || '';
          const hreflang = a.getAttribute('hreflang') || '';
          if (hreflang) {
            addLang(hreflang, href);
            continue;
          }
          const m = href.match(/^\/([a-z]{2})(?:\/)?$/i);
          if (m) {
            addLang(m[1], href);
          }
        }
      }

      // 3. From <select> language selector options if present
      for (const select of Array.from(document.querySelectorAll('select'))) {
        const meta = `${select.name} ${select.id} ${select.getAttribute('aria-label') || ''}`.toLowerCase();
        if (!/lang|locale|γλώσσ/.test(meta)) continue;
        for (const opt of Array.from(select.options)) {
          const val = (opt.value || '').trim().toLowerCase();
          if (/^[a-z]{2}$/.test(val)) {
            const pathGuess = val === 'en' ? '/' : `/${val}`;
            addLang(val, pathGuess);
          }
        }
      }

      // Ensure current document language is always included
      const currentLang = (document.documentElement.lang || 'en').toLowerCase().slice(0, 2);
      addLang(currentLang, window.location.pathname || '/');

      return Array.from(langs.values());
    },
    { baseOrigin: BASE_ORIGIN, publicOrigin: new URL(PUBLIC_SITE_URL).origin }
  );

  if (detected.length === 0) {
    return [{ code: 'en', path: '/' }];
  }
  return detected;
}

async function discoverCitiesForLanguage(page, lang) {
  const homeUrl = `${BASE_URL}${lang.path}`;
  await page.goto(homeUrl, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => null);
  await waitForSpa(page, 'a[href*="/city/"]', NAV_TIMEOUT_MS);

  return page.evaluate(
    ({ langCode, langPath }) => {
      const seen = new Map();
      const prefix = langPath === '/' ? '' : langPath;
      const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const cityRe = new RegExp(`^(?:${escapedPrefix})?\\/city\\/([a-z0-9-]+)\\/?$`, 'i');

      for (const a of Array.from(document.querySelectorAll('a[href]'))) {
        const href = a.getAttribute('href') || '';
        const match = href.match(cityRe);
        if (!match) continue;
        const cityId = match[1].toLowerCase();
        const canonicalPath = `${prefix}/city/${cityId}`;
        if (seen.has(cityId)) continue;
        const heading = a.querySelector('h2, h3, h4');
        const label = (heading?.textContent || a.textContent || cityId)
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 60);
        seen.set(cityId, {
          lang: langCode,
          cityId,
          cityName: label || cityId,
          path: canonicalPath,
        });
      }

      return Array.from(seen.values());
    },
    { langCode: lang.code, langPath: lang.path }
  );
}

async function extractCityCards(page, city) {
  const cityUrl = `${BASE_URL}${city.path}`;
  await page.goto(cityUrl, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => null);
  await waitForSpa(page, 'article[id^="attraction-"], a[href*="/city/"]', NAV_TIMEOUT_MS);

  return page.evaluate(
    ({ cityPath, cityId }) => {
      const escapedCityPath = cityPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const detailRe = new RegExp(`^${escapedCityPath}/([a-z0-9-]+)/?$`, 'i');
      const cards = [];
      const seenPaths = new Set();

      for (const art of Array.from(document.querySelectorAll('article[id^="attraction-"]'))) {
        const title = art.querySelector('h3, h2')?.textContent?.replace(/\s+/g, ' ').trim() || '';
        const navLink = Array.from(art.querySelectorAll('a[href]')).find((a) =>
          detailRe.test(a.getAttribute('href') || '')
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

      if (cards.length === 0) {
        const fallbackRe = new RegExp(`/city/${cityId}/([a-z0-9-]+)/?$`, 'i');
        for (const a of Array.from(document.querySelectorAll('a[href]'))) {
          const href = a.getAttribute('href') || '';
          const m = href.match(fallbackRe);
          if (!m || seenPaths.has(href)) continue;
          seenPaths.add(href);
          const container = a.closest('article, li, div');
          const title = (
            a.querySelector('h3, h2')?.textContent ||
            container?.querySelector('h3, h2')?.textContent ||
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

      return cards;
    },
    { cityPath: city.path, cityId: city.cityId }
  );
}

async function extractAttractionLinks(page, card) {
  await page.goto(`${BASE_URL}${card.detailPath}`, {
    waitUntil: 'domcontentloaded',
    timeout: NAV_TIMEOUT_MS,
  });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => null);
  await waitForSpa(page, 'h1', NAV_TIMEOUT_MS);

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
    }));
    return { h1, anchors };
  });
}

async function resolveWithFetch(rawUrl) {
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
      title = extractTitleFromHtml(await res.text());
    }
    return { status, finalUrl, title, error: null };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || err?.name === 'TimeoutError';
    return {
      status: 0,
      finalUrl: rawUrl,
      title: '',
      error: isTimeout ? `Timeout (${Math.round(FETCH_TIMEOUT_MS / 1000)}s)` : err?.message || 'Network error',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function resolveWithBrowser(context, rawUrl) {
  const page = await context.newPage();
  try {
    const response = await page.goto(rawUrl, {
      waitUntil: 'domcontentloaded',
      timeout: NAV_TIMEOUT_MS,
    });
    const status = response ? response.status() : 0;
    const finalUrl = page.url() || rawUrl;
    const title = (await page.title().catch(() => '')).replace(/\s+/g, ' ').trim();
    return { status, finalUrl, title, error: null };
  } catch (err) {
    return {
      status: 0,
      finalUrl: page.url() || rawUrl,
      title: '',
      error: err?.message || 'Timeout / navigation error',
    };
  } finally {
    await page.close().catch(() => null);
  }
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  const count = Math.min(concurrency, Math.max(1, items.length));
  await Promise.all(
    Array.from({ length: count }, async () => {
      while (true) {
        const idx = cursor;
        cursor += 1;
        if (idx >= items.length) break;
        await worker(items[idx], idx);
      }
    })
  );
}

function buildEmailHtml(issues, stats) {
  const rows = issues
    .map(
      (item) => `
      <tr>
        <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(item.lang.toUpperCase())}</td>
        <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(item.city)}</td>
        <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(item.attraction)}</td>
        <td style="padding:8px;border:1px solid #cbd5e1;color:#b91c1c;font-weight:bold;">${escapeHtml(item.problem)}</td>
        <td style="padding:8px;border:1px solid #cbd5e1;word-break:break-all;">${escapeHtml(item.link)}</td>
        <td style="padding:8px;border:1px solid #cbd5e1;word-break:break-all;">${escapeHtml(item.destination)}</td>
      </tr>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="el">
<head><meta charset="utf-8" /><title>Link Mismatch Report</title></head>
<body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.4;">
  <h2 style="margin:0 0 8px;">⚠️ Link Mismatch Report - BuySmartTickets.com</h2>
  <p style="margin:0 0 12px;color:#475569;">
    Ημερομηνία: <strong>${escapeHtml(stats.date)}</strong> |
    Γλώσσες: <strong>${stats.languagesChecked}</strong> |
    Πόλεις: <strong>${stats.citiesChecked}</strong> |
    Κάρτες: <strong>${stats.attractionsChecked}</strong> |
    Σφάλματα: <strong style="color:#b91c1c;">${issues.length}</strong>
  </p>
  <table style="border-collapse:collapse;width:100%;font-size:13px;">
    <thead>
      <tr style="background:#0f2b6b;color:#ffffff;text-align:left;">
        <th style="padding:8px;border:1px solid #0f2b6b;">Γλώσσα</th>
        <th style="padding:8px;border:1px solid #0f2b6b;">Πόλη</th>
        <th style="padding:8px;border:1px solid #0f2b6b;">Αξιοθέατο</th>
        <th style="padding:8px;border:1px solid #0f2b6b;">Πρόβλημα</th>
        <th style="padding:8px;border:1px solid #0f2b6b;">Λάθος Link</th>
        <th style="padding:8px;border:1px solid #0f2b6b;">Τελικός Προορισμός</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
</body>
</html>`;
}

function setOutput(key, value) {
  if (!process.env.GITHUB_OUTPUT) return;
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`, 'utf8');
}

async function main() {
  const reportDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Athens',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  fs.mkdirSync(REPORT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const issues = [];
  const urlCache = new Map();
  let languagesChecked = 0;
  let citiesChecked = 0;
  let attractionsChecked = 0;

  try {
    const context = await browser.newContext({
      userAgent: USER_AGENT,
      viewport: { width: 1280, height: 800 },
    });

    if (IS_LOCAL_AUDIT) {
      await context.route('**/*', async (route) => {
        const reqUrl = route.request().url();
        try {
          const parsed = new URL(reqUrl);
          if (parsed.origin !== BASE_ORIGIN && isSameSiteHost(parsed.hostname)) {
            const response = await route.fetch({ url: toLocalUrl(reqUrl) });
            return route.fulfill({ response }).catch(() => {});
          }
        } catch {
          // ignore invalid or non-http URLs
        }
        return route.continue().catch(() => {});
      });
    }

    const discoveryPage = await context.newPage();
    const languages = await discoverLanguages(discoveryPage);
    languagesChecked = languages.length;

    const allTasks = [];
    for (const lang of languages) {
      const cities = await discoverCitiesForLanguage(discoveryPage, lang);
      for (const city of cities) {
        citiesChecked += 1;
        const cards = await extractCityCards(discoveryPage, city);
        for (const card of cards) {
          allTasks.push({ lang: lang.code, city, card });
        }
      }
    }
    await discoveryPage.close().catch(() => null);

    const collectedChecks = [];
    const workerPages = await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, Math.max(1, allTasks.length)) }, () =>
        context.newPage()
      )
    );

    let cursor = 0;
    await Promise.all(
      workerPages.map(async (page) => {
        while (true) {
          const idx = cursor;
          cursor += 1;
          if (idx >= allTasks.length) break;

          const { lang, city, card } = allTasks[idx];
          attractionsChecked += 1;

          try {
            const { h1, anchors } = await extractAttractionLinks(page, card);
            const title = h1 || card.title || card.id;
            const urls = Array.from(
              new Set([
                ...anchors.filter((a) => a.rel.includes('sponsored')).map((a) => a.href),
                ...anchors.filter((a) => isAffiliateUrl(a.href)).map((a) => a.href),
                ...(card.directExternalLinks || []).filter((u) => isAffiliateUrl(u)),
              ])
            );

            for (const url of urls) {
              collectedChecks.push({ lang, city, title, url });
            }
          } catch (err) {
            issues.push({
              lang,
              city: city.cityName,
              attraction: card.title || card.id,
              problem: `Timeout / Page Error: ${err?.message || 'navigation error'}`,
              link: `${PUBLIC_SITE_URL}${card.detailPath}`,
              destination: '—',
            });
          }
        }
      })
    );

    await Promise.all(workerPages.map((p) => p.close().catch(() => null)));

    const uniqueUrls = Array.from(new Set(collectedChecks.map((c) => c.url)));
    await runPool(uniqueUrls, CONCURRENCY, async (url) => {
      let result = await resolveWithFetch(url);
      if (result.status > 0 && [403, 405, 429].includes(result.status)) {
        const retry = await resolveWithBrowser(context, url);
        if (retry.status > 0 || !result.status) {
          result = retry;
        }
      }
      urlCache.set(url, result);
    });

    for (const check of collectedChecks) {
      const res = urlCache.get(check.url);
      if (!res) continue;

      if (res.error) {
        issues.push({
          lang: check.lang,
          city: check.city.cityName,
          attraction: check.title,
          problem: `Timeout (${res.error})`,
          link: check.url,
          destination: res.finalUrl || '—',
        });
        continue;
      }

      if (res.status === 404 || res.status >= 500) {
        issues.push({
          lang: check.lang,
          city: check.city.cityName,
          attraction: check.title,
          problem: `HTTP ${res.status}`,
          link: check.url,
          destination: res.finalUrl || '—',
        });
        continue;
      }

      const keywords = extractKeywords(check.title, check.city.cityName);
      if (keywords.length === 0) continue;

      const isBotChallenge = BOT_BLOCK_TITLE_RE.test(res.title || '');
      const haystackParts = [expandUrlSearchText(res.finalUrl)];
      if (!isBotChallenge && res.title) {
        haystackParts.push(res.title);
      }
      const haystack = normalizeText(haystackParts.join(' '));
      const matched = keywords.some((kw) => keywordMatches(kw, haystack));

      if (!matched) {
        if (isBotChallenge && [403, 429, 503].includes(res.status)) continue;
        issues.push({
          lang: check.lang,
          city: check.city.cityName,
          attraction: check.title,
          problem: 'Keyword mismatch',
          link: check.url,
          destination: res.title ? `${res.finalUrl} (${res.title})` : res.finalUrl,
        });
      }
    }

    await context.close().catch(() => null);
  } finally {
    await browser.close().catch(() => null);
  }

  const stats = {
    date: reportDate,
    languagesChecked,
    citiesChecked,
    attractionsChecked,
    uniqueUrlsChecked: urlCache.size,
    issuesCount: issues.length,
  };

  const htmlPath = path.join(REPORT_DIR, 'link-audit-report.html');
  const jsonPath = path.join(REPORT_DIR, 'link-audit-report.json');
  fs.writeFileSync(jsonPath, JSON.stringify({ stats, issues }, null, 2), 'utf8');

  if (issues.length > 0) {
    fs.writeFileSync(htmlPath, buildEmailHtml(issues, stats), 'utf8');
  } else if (fs.existsSync(htmlPath)) {
    fs.unlinkSync(htmlPath);
  }

  setOutput('has_issues', issues.length > 0 ? 'true' : 'false');
  setOutput('issues_count', String(issues.length));
  setOutput('report_html', htmlPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
