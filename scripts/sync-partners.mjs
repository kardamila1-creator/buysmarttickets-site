import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import puppeteer from 'puppeteer';

const TICKETS_FILE_PATH = path.resolve(process.cwd(), 'src/data/tickets.json');
const ALERT_SENDER = 'BuySmartTickets Sync <info@buysmarttickets.com>';
const ALERT_RECIPIENT = 'support@buysmarttickets.com';
const RESEND_API_URL = 'https://api.resend.com/emails';
const PAGE_TIMEOUT_MS = 30000;

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

function isDirectProductUrl(value) {
  return (
    isHttpUrl(value) &&
    !/viator\.com\/searchResults|getyourguide\.com\/s(?:\/|\?|$)|klook\.com\/search\/result/i.test(
      value
    )
  );
}

function parseNumericPrice(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw * 100) / 100 : null;
  }
  if (typeof raw !== 'string') return null;

  const trimmed = raw.trim();
  if (!trimmed) return null;

  let normalized = trimmed.replace(/[^0-9.,]/g, '');
  if (!normalized) return null;

  const hasComma = normalized.includes(',');
  const hasDot = normalized.includes('.');
  if (hasComma && hasDot) {
    normalized =
      normalized.lastIndexOf(',') > normalized.lastIndexOf('.')
        ? normalized.replace(/\./g, '').replace(',', '.')
        : normalized.replace(/,/g, '');
  } else if (hasComma) {
    const parts = normalized.split(',');
    normalized =
      parts[parts.length - 1]?.length <= 2
        ? normalized.replace(',', '.')
        : normalized.replace(/,/g, '');
  }

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed * 100) / 100;
}

function normalizeTimeHHMM(raw) {
  if (typeof raw !== 'string') return null;
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return null;
  const hours = Number.parseInt(match[1], 10);
  const minutes = Number.parseInt(match[2], 10);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function toMinutes(hhmm) {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm || '');
  if (!match) return null;
  return Number.parseInt(match[1], 10) * 60 + Number.parseInt(match[2], 10);
}

function fromMinutes(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function collectNodes(input, result = []) {
  if (!input || typeof input !== 'object') return result;
  if (Array.isArray(input)) {
    for (const item of input) collectNodes(item, result);
    return result;
  }

  result.push(input);
  if (Array.isArray(input['@graph'])) {
    collectNodes(input['@graph'], result);
  }
  for (const [key, value] of Object.entries(input)) {
    if (key === '@graph' || key === '@context') continue;
    if (value && typeof value === 'object') {
      collectNodes(value, result);
    }
  }
  return result;
}

function extractClosingTimeFromString(text) {
  if (typeof text !== 'string') return null;

  const rangeMatch = text.match(/(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/);
  if (rangeMatch) {
    return normalizeTimeHHMM(rangeMatch[2]);
  }

  const untilMatch = text.match(/(?:until|closes?)\s*(\d{1,2}:\d{2})/i);
  if (untilMatch) {
    return normalizeTimeHHMM(untilMatch[1]);
  }

  return null;
}

function extractStructuredMetadata(jsonLdPayloads, expectedCurrency) {
  const nodes = [];
  for (const payload of jsonLdPayloads) {
    collectNodes(payload, nodes);
  }

  const candidatePrices = [];
  const candidateCloses = [];

  for (const node of nodes) {
    const rawType = node['@type'];
    const types = Array.isArray(rawType) ? rawType : rawType ? [rawType] : [];
    const normalizedTypes = types.map((t) => String(t).toLowerCase());
    const isOfferLike =
      normalizedTypes.some((t) => t.includes('offer') || t.includes('pricespecification')) ||
      'price' in node ||
      'lowPrice' in node;

    if (isOfferLike) {
      const nodeCurrency =
        typeof node.priceCurrency === 'string'
          ? node.priceCurrency.trim().toUpperCase()
          : null;
      const currencyMatches =
        !expectedCurrency || !nodeCurrency || nodeCurrency === expectedCurrency.toUpperCase();

      if (currencyMatches) {
        const directPrice =
          parseNumericPrice(node.lowPrice) ??
          parseNumericPrice(node.price) ??
          parseNumericPrice(node.minPrice);
        if (directPrice !== null) {
          candidatePrices.push(directPrice);
        }
      }
    }

    if (typeof node.closes === 'string') {
      const closeTime = normalizeTimeHHMM(node.closes);
      if (closeTime) candidateCloses.push(closeTime);
    }

    if (node.openingHours && typeof node.openingHours === 'object' && !Array.isArray(node.openingHours)) {
      const closeTime = normalizeTimeHHMM(node.openingHours.openUntil);
      if (closeTime) candidateCloses.push(closeTime);
    }

    if (typeof node.openingHours === 'string') {
      const closeTime = extractClosingTimeFromString(node.openingHours);
      if (closeTime) candidateCloses.push(closeTime);
    }

    if (Array.isArray(node.openingHours)) {
      for (const entry of node.openingHours) {
        if (typeof entry === 'string') {
          const closeTime = extractClosingTimeFromString(entry);
          if (closeTime) candidateCloses.push(closeTime);
        }
      }
    }
  }

  const price = candidatePrices.length > 0 ? Math.min(...candidatePrices) : null;
  let openUntil = null;
  if (candidateCloses.length > 0) {
    openUntil = candidateCloses.sort((a, b) => (toMinutes(b) ?? 0) - (toMinutes(a) ?? 0))[0];
  }

  return { price, openUntil };
}

function collectTicketPartnerTargets(ticketsMap) {
  const targets = [];

  for (const [ticketId, ticket] of Object.entries(ticketsMap)) {
    if (!ticket || typeof ticket !== 'object') continue;

    if (Array.isArray(ticket.offers)) {
      ticket.offers.forEach((offer, offerIndex) => {
        if (isDirectProductUrl(offer?.url)) {
          targets.push({
            ticketId,
            cityId: ticket.cityId || '',
            partnerId: offer.partnerId || `offer-${offerIndex}`,
            offerIndex,
            url: offer.url.trim(),
          });
        }
      });
    }

    if (isDirectProductUrl(ticket.partnerUrl)) {
      targets.push({
        ticketId,
        cityId: ticket.cityId || '',
        partnerId: 'primary',
        offerIndex: null,
        url: ticket.partnerUrl.trim(),
      });
    }

    if (ticket.partnerLinks && typeof ticket.partnerLinks === 'object') {
      if (Array.isArray(ticket.partnerLinks)) {
        ticket.partnerLinks.forEach((entry, idx) => {
          const url = typeof entry === 'string' ? entry : entry?.url;
          if (isDirectProductUrl(url)) {
            targets.push({
              ticketId,
              cityId: ticket.cityId || '',
              partnerId: entry?.partnerId || `link-${idx}`,
              offerIndex: null,
              url: url.trim(),
            });
          }
        });
      } else {
        for (const [partnerId, url] of Object.entries(ticket.partnerLinks)) {
          if (isDirectProductUrl(url)) {
            targets.push({
              ticketId,
              cityId: ticket.cityId || '',
              partnerId,
              offerIndex: null,
              url: url.trim(),
            });
          }
        }
      }
    }
  }

  return targets;
}

async function inspectUrlWithPuppeteer(page, url, expectedCurrency) {
  let status = null;
  try {
    const response = await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: PAGE_TIMEOUT_MS,
    });
    status = response ? response.status() : null;

    if (status === 404 || status === 410) {
      return { status, broken: true, price: null, openUntil: null, error: null };
    }

    await new Promise((resolve) => setTimeout(resolve, 400));

    const rawJsonLdList = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .map((el) => el.textContent?.trim() || '')
        .filter(Boolean);
    });

    const parsedPayloads = [];
    for (const raw of rawJsonLdList) {
      try {
        parsedPayloads.push(JSON.parse(raw));
      } catch {
        // Ignore malformed partner JSON-LD blocks
      }
    }

    const { price, openUntil } = extractStructuredMetadata(parsedPayloads, expectedCurrency);
    return { status, broken: false, price, openUntil, error: null };
  } catch (err) {
    return {
      status,
      broken: false,
      price: null,
      openUntil: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function sendAlertEmail({ changes, brokenLinks, warnings }) {
  const subject = `[BuySmartTickets] Partner Sync Alert: ${changes.length} update(s), ${brokenLinks.length} broken link(s)`;

  const lines = [
    'Automated BuySmartTickets Partner Sync Report',
    `Timestamp (UTC): ${new Date().toISOString()}`,
    '',
  ];

  if (changes.length > 0) {
    lines.push(`=== UPDATED DATA IN src/data/tickets.json (${changes.length}) ===`);
    for (const change of changes) {
      lines.push(
        `- [${change.cityId}] ${change.ticketId} (${change.partnerId}) | ${change.field}: ${change.oldValue} -> ${change.newValue} | ${change.url}`
      );
    }
    lines.push('');
  }

  if (brokenLinks.length > 0) {
    lines.push(`=== BROKEN PARTNER LINKS - 404/410 (${brokenLinks.length}) ===`);
    for (const item of brokenLinks) {
      lines.push(
        `- [${item.cityId}] ${item.ticketId} (${item.partnerId}) | HTTP ${item.status} | ${item.url}`
      );
    }
    lines.push('');
  }

  if (warnings.length > 0) {
    lines.push(`=== FETCH WARNINGS (${warnings.length}) ===`);
    for (const w of warnings) {
      lines.push(`- ${w.url}: ${w.error}`);
    }
    lines.push('');
  }

  const textBody = lines.join('\n');

  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  if (!resendApiKey) {
    console.warn(
      '[sync-partners] RESEND_API_KEY not set. Skipping email send. Report below:\n'
    );
    console.log(textBody);
    return;
  }

  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: ALERT_SENDER,
      to: [ALERT_RECIPIENT],
      subject,
      text: textBody,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(
      `Resend API request failed with HTTP ${response.status}: ${errorBody || response.statusText}`
    );
  }

  const result = await response.json().catch(() => ({}));
  console.log(
    `[sync-partners] Alert email sent via Resend to ${ALERT_RECIPIENT}${result?.id ? ` (id: ${result.id})` : ''}.`
  );
}

async function main() {
  const rawContent = await fs.readFile(TICKETS_FILE_PATH, 'utf8');
  const catalog = JSON.parse(rawContent);
  const ticketsMap = catalog?.tickets || {};
  const defaultFlexibleHours = catalog?.defaults?.flexibleHours || {
    openUntil: '18:00',
    lastEntry: '17:00',
  };

  const targets = collectTicketPartnerTargets(ticketsMap);
  if (targets.length === 0) {
    console.log('[sync-partners] No external HTTP(S) partner URLs configured in src/data/tickets.json.');
    return;
  }

  console.log(`[sync-partners] Checking ${targets.length} partner URL(s)...`);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });

  const changes = [];
  const brokenLinks = [];
  const warnings = [];
  const cache = new Map();
  let hasFileUpdates = false;

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    );
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const resourceType = req.resourceType();
      if (['image', 'stylesheet', 'font', 'media'].includes(resourceType)) {
        req.abort();
      } else {
        req.continue();
      }
    });

    for (const target of targets) {
      const ticket = ticketsMap[target.ticketId];
      const currency = ticket?.currency || 'EUR';
      const cacheKey = `${target.url}::${currency}`;

      let inspection = cache.get(cacheKey);
      if (!inspection) {
        inspection = await inspectUrlWithPuppeteer(page, target.url, currency);
        cache.set(cacheKey, inspection);
      }

      if (inspection.broken) {
        brokenLinks.push({
          ticketId: target.ticketId,
          cityId: target.cityId,
          partnerId: target.partnerId,
          url: target.url,
          status: inspection.status,
        });
        continue;
      }

      if (inspection.error) {
        warnings.push({ url: target.url, error: inspection.error });
        continue;
      }

      // Check & update price
      if (inspection.price !== null) {
        if (target.offerIndex !== null && Array.isArray(ticket.offers) && ticket.offers[target.offerIndex]) {
          const offer = ticket.offers[target.offerIndex];
          if (Math.abs((offer.priceEur ?? 0) - inspection.price) >= 0.01) {
            changes.push({
              ticketId: target.ticketId,
              cityId: target.cityId,
              partnerId: target.partnerId,
              url: target.url,
              field: 'price',
              oldValue: `${offer.priceEur} ${currency}`,
              newValue: `${inspection.price} ${currency}`,
            });
            offer.priceEur = inspection.price;
            hasFileUpdates = true;
          }
        } else if (
          typeof ticket.lowestPrice === 'number' &&
          Math.abs(ticket.lowestPrice - inspection.price) >= 0.01
        ) {
          changes.push({
            ticketId: target.ticketId,
            cityId: target.cityId,
            partnerId: target.partnerId,
            url: target.url,
            field: 'lowestPrice',
            oldValue: `${ticket.lowestPrice} ${currency}`,
            newValue: `${inspection.price} ${currency}`,
          });
          ticket.lowestPrice = inspection.price;
          hasFileUpdates = true;
        }

        if (Array.isArray(ticket.offers) && ticket.offers.length > 0) {
          const numericOfferPrices = ticket.offers
            .map((o) => o?.priceEur)
            .filter((p) => typeof p === 'number' && Number.isFinite(p));
          if (numericOfferPrices.length > 0) {
            const minOfferPrice = Math.min(...numericOfferPrices);
            if (ticket.lowestPrice !== minOfferPrice) {
              ticket.lowestPrice = minOfferPrice;
              hasFileUpdates = true;
            }
          }
        }
      }

      // Check & update opening hours
      if (inspection.openUntil !== null) {
        const currentHours = ticket.openingHours || defaultFlexibleHours;
        if (currentHours.openUntil !== inspection.openUntil) {
          const oldOpenMin = toMinutes(currentHours.openUntil);
          const oldLastMin = toMinutes(currentHours.lastEntry);
          const offsetMin =
            oldOpenMin !== null && oldLastMin !== null && oldOpenMin >= oldLastMin
              ? oldOpenMin - oldLastMin
              : 60;
          const newOpenMin = toMinutes(inspection.openUntil);
          const newLastEntry =
            newOpenMin !== null ? fromMinutes(newOpenMin - offsetMin) : currentHours.lastEntry;

          changes.push({
            ticketId: target.ticketId,
            cityId: target.cityId,
            partnerId: target.partnerId,
            url: target.url,
            field: 'openingHours',
            oldValue: `${currentHours.openUntil} (last entry ${currentHours.lastEntry})`,
            newValue: `${inspection.openUntil} (last entry ${newLastEntry})`,
          });

          ticket.openingHours = {
            openUntil: inspection.openUntil,
            lastEntry: newLastEntry,
          };
          hasFileUpdates = true;
        }
      }
    }
  } finally {
    await browser.close();
  }

  if (hasFileUpdates) {
    await fs.writeFile(TICKETS_FILE_PATH, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
    console.log(`[sync-partners] Updated ${TICKETS_FILE_PATH} with ${changes.length} change(s).`);
  } else {
    console.log('[sync-partners] All partner prices and opening hours are up to date.');
  }

  if (changes.length > 0 || brokenLinks.length > 0) {
    await sendAlertEmail({ changes, brokenLinks, warnings });
  } else if (warnings.length > 0) {
    console.log(`[sync-partners] Completed with ${warnings.length} non-fatal warning(s).`);
  }
}

main().catch((err) => {
  console.error('[sync-partners] Fatal error:', err);
  process.exit(1);
});
