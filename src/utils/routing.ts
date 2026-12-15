import {
  CUSTOM_ATTRACTION_AFFILIATE_LINKS,
  CUSTOM_PARTNER_BASE_URLS,
} from '../config/affiliateLinks';
import { AFFILIATE_PARTNERS } from '../data/affiliates';
import {
  GETYOURGUIDE_TRACKING_CONFIG,
  KLOOK_TRACKING_CONFIG,
  VIATOR_TRACKING_CONFIG,
} from '../data/cityHelpers';
import type {
  AttractionItem,
  CityData,
  EvaluatedOffer,
  PaymentMethodId,
  TicketOffer,
  TicketOptionTier,
} from '../types';

import type { LocaleUi } from '../i18n/types';
import { getPartnerCurrency, type PartnerCurrency } from './currency';

export { CUSTOM_ATTRACTION_AFFILIATE_LINKS, CUSTOM_PARTNER_BASE_URLS };

/**
 * Generates contextual traveler access options right next to Skip-the-Line
 * based on the attraction category.
 */
export function getAttractionOptions(
  attraction: AttractionItem,
  uiOptions?: LocaleUi['modal']['options']
): TicketOptionTier[] {
  if (attraction.options && attraction.options.length > 0) {
    return attraction.options;
  }

  switch (attraction.category) {
    case 'Skip-the-Line':
      return [
        {
          id: 'fast-track',
          label: uiOptions?.fastTrackLabel || 'Skip-the-Line Entry',
          summary:
            uiOptions?.fastTrackSummary ||
            'Direct mobile QR ticket past ticket booth queues',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'fast-track-audio',
          label: uiOptions?.fastTrackAudioLabel || 'Skip-the-Line + Audio Guide',
          summary:
            uiOptions?.fastTrackAudioSummary ||
            'Fast-track entry plus self-guided audio stories on your phone',
          priceDeltaEur: 5,
          freeCancellation: true,
        },
        {
          id: 'fast-track-guided',
          label: uiOptions?.fastTrackGuidedLabel || 'Skip-the-Line + Live Guide',
          summary:
            uiOptions?.fastTrackGuidedSummary ||
            'Priority group access led by an expert local historian',
          priceDeltaEur: 19,
          freeCancellation: true,
        },
      ];
    case 'Museums': {
      const isFlexibleMuseum = attraction.entryMode === 'flexible';
      return [
        {
          id: isFlexibleMuseum ? 'open-entry' : 'timed-entry',
          label: isFlexibleMuseum
            ? uiOptions?.openEntryLabel || 'Flexible Open Entry'
            : uiOptions?.timedEntryLabel || 'Timed Mobile Entry',
          summary: isFlexibleMuseum
            ? uiOptions?.openEntrySummary ||
              'Enter any time within opening hours with instant QR code'
            : uiOptions?.timedEntrySummary ||
              'Confirmed entry slot with instant QR code',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'entry-audio',
          label: uiOptions?.entryAudioLabel || 'Entry + Digital Audio Guide',
          summary:
            uiOptions?.entryAudioSummary ||
            'Curated highlight commentary on your smartphone',
          priceDeltaEur: 4,
          freeCancellation: true,
        },
        {
          id: 'small-group-tour',
          label: uiOptions?.smallGroupLabel || 'Small-Group Guided Visit',
          summary:
            uiOptions?.smallGroupSummary ||
            'Skip-the-line entry with live art & history expert',
          priceDeltaEur: 18,
          freeCancellation: true,
        },
      ];
    }
    case 'Events & Tours':
      return [
        {
          id: 'standard-access',
          label: uiOptions?.standardAccessLabel || 'Standard Access',
          summary:
            uiOptions?.standardAccessSummary ||
            'Reserved seat or tour spot at official partner rates',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'flexible-plus',
          label: uiOptions?.flexibleRescheduleLabel || 'Flexible Reschedule',
          summary:
            uiOptions?.flexibleRescheduleSummary ||
            'Change date or time up to 2 hours before start',
          priceDeltaEur: 6,
          freeCancellation: true,
        },
        {
          id: 'priority-vip',
          label: uiOptions?.priorityVipLabel || 'Priority / Best View',
          summary:
            uiOptions?.priorityVipSummary ||
            'Upgraded seating or priority boarding access',
          priceDeltaEur: 16,
          freeCancellation: true,
        },
      ];
    case 'City Passes':
      return [
        {
          id: 'standard-pass',
          label: uiOptions?.standardPassLabel || 'Standard Digital Pass',
          summary:
            uiOptions?.standardPassSummary ||
            'Instant QR pass valid across included landmarks',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'pass-plus-transit',
          label: uiOptions?.passPlusTransitLabel || 'Pass + Audio City Guide',
          summary:
            uiOptions?.passPlusTransitSummary ||
            'Includes digital walking routes & offline city maps',
          priceDeltaEur: 7,
          freeCancellation: true,
        },
        {
          id: 'extended-pass',
          label: uiOptions?.extendedPassLabel || 'Extended Validity (+1 Day)',
          summary:
            uiOptions?.extendedPassSummary ||
            'Extra full day to explore at a relaxed pace',
          priceDeltaEur: 22,
          freeCancellation: true,
        },
      ];
  }
}

export interface PublicRoutingConfig {
  trackingCodes: Record<string, string>;
  trackingParams: Record<string, string>;
  disabledPartnerIds: string[];
  attractionLinks?: Record<string, string>;
}

let activeRoutingConfig: PublicRoutingConfig = {
  trackingCodes: {},
  trackingParams: {},
  disabledPartnerIds: [],
  attractionLinks: {},
};

export function setPublicRoutingConfig(cfg: PublicRoutingConfig): void {
  activeRoutingConfig = {
    trackingCodes: { ...(cfg.trackingCodes || {}) },
    trackingParams: { ...(cfg.trackingParams || {}) },
    disabledPartnerIds: Array.isArray(cfg.disabledPartnerIds)
      ? [...cfg.disabledPartnerIds]
      : [],
    attractionLinks: { ...(cfg.attractionLinks || {}) },
  };
}

export function getPublicRoutingConfig(): PublicRoutingConfig {
  return activeRoutingConfig;
}

const PARTNER_DOMAIN_HINTS: Array<{ partnerId: string; hostPattern: RegExp }> = [
  { partnerId: 'viator', hostPattern: /(^|\.)viator\.com$/i },
  { partnerId: 'getyourguide', hostPattern: /(^|\.)getyourguide\.com$/i },
  { partnerId: 'tiqets', hostPattern: /(^|\.)tiqets\.com$/i },
  { partnerId: 'musement', hostPattern: /(^|\.)musement\.com$/i },
  { partnerId: 'headout', hostPattern: /(^|\.)headout\.com$/i },
  { partnerId: 'klook', hostPattern: /(^|\.)klook\.com$/i },
  { partnerId: 'civitatis', hostPattern: /(^|\.)civitatis\.com$/i },
];

function isViatorUrl(rawUrl: string): boolean {
  try {
    return /(^|\.)viator\.com$/i.test(new URL(rawUrl).hostname);
  } catch {
    return /viator\.com/i.test(rawUrl);
  }
}

function isGetYourGuideUrl(rawUrl: string): boolean {
  try {
    return /(^|\.)getyourguide\.com$/i.test(new URL(rawUrl).hostname);
  } catch {
    return /getyourguide\.com/i.test(rawUrl);
  }
}

function isKlookUrl(rawUrl: string): boolean {
  try {
    return /(^|\.)klook\.com$/i.test(new URL(rawUrl).hostname);
  } catch {
    return /klook\.com/i.test(rawUrl);
  }
}

function isSearchFallbackUrl(rawUrl: string): boolean {
  return (
    /viator\.com\/searchResults/i.test(rawUrl) ||
    /getyourguide\.com\/s(?:\/|\?|$)/i.test(rawUrl) ||
    /klook\.com\/search\/result/i.test(rawUrl)
  );
}

function matchesPartnerDomain(rawUrl: string, partnerId: string): boolean {
  try {
    const hostname = new URL(rawUrl).hostname;
    const matched = PARTNER_DOMAIN_HINTS.find((entry) =>
      entry.hostPattern.test(hostname)
    );
    return !matched || matched.partnerId === partnerId;
  } catch {
    return true;
  }
}

function applyViatorTrackingParams(
  url: URL,
  trackingCode: string,
  searchQuery?: string
): string {
  const pid =
    trackingCode && trackingCode !== 'bst_viator'
      ? trackingCode
      : VIATOR_TRACKING_CONFIG.pid;

  url.searchParams.set('pid', pid);
  url.searchParams.set('mcid', VIATOR_TRACKING_CONFIG.mcid);
  url.searchParams.set('medium', VIATOR_TRACKING_CONFIG.medium);

  if (url.pathname.includes('/searchResults')) {
    if (searchQuery && !url.searchParams.has('text')) {
      url.searchParams.set('text', searchQuery);
    }
    url.searchParams.delete('q');
  }

  return url.toString();
}

function applyGetYourGuideTrackingParams(
  url: URL,
  trackingCode: string,
  searchQuery?: string
): string {
  const partnerId =
    trackingCode && trackingCode !== 'bst_getyourguide'
      ? trackingCode
      : GETYOURGUIDE_TRACKING_CONFIG.partner_id;

  url.searchParams.set('partner_id', partnerId);

  if (/^\/s\/?$/i.test(url.pathname) && searchQuery && !url.searchParams.has('q')) {
    url.searchParams.set('q', searchQuery);
  }

  return url.toString();
}

function applyKlookTrackingParams(
  url: URL,
  trackingCode: string,
  searchQuery?: string
): string {
  const aid =
    trackingCode && trackingCode !== 'bst_klook'
      ? trackingCode
      : KLOOK_TRACKING_CONFIG.aid;

  url.searchParams.set('aid', aid);

  if (
    /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search\/result\/?$/i.test(url.pathname) &&
    searchQuery &&
    !url.searchParams.has('query')
  ) {
    url.searchParams.set('query', searchQuery);
  }
  if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search\/result\/?$/i.test(url.pathname)) {
    url.searchParams.delete('q');
  }

  return url.toString();
}

function buildPartnerDeepLink(
  baseUrl: string,
  params: {
    partnerId: string;
    query?: string;
    cityId: string;
    attractionId: string;
    tierSlug: string;
    visitDate?: string;
    timeSlot?: string;
    guests?: number;
    paymentMethod?: PaymentMethodId;
    partnerCurrency: PartnerCurrency;
    locale: string;
    customParam: string;
    trackingCode: string;
    isCustomAttractionUrl: boolean;
  }
): string {
  const {
    partnerId,
    query,
    cityId,
    attractionId,
    tierSlug,
    visitDate,
    timeSlot,
    guests,
    paymentMethod,
    partnerCurrency,
    locale,
    customParam,
    trackingCode,
    isCustomAttractionUrl,
  } = params;

  const targetIsViator = partnerId === 'viator' || isViatorUrl(baseUrl);
  const targetIsGetYourGuide =
    partnerId === 'getyourguide' || isGetYourGuideUrl(baseUrl);
  const targetIsKlook = partnerId === 'klook' || isKlookUrl(baseUrl);

  try {
    const url = new URL(baseUrl);
    if (targetIsViator) {
      return applyViatorTrackingParams(url, trackingCode, query);
    }
    if (targetIsGetYourGuide) {
      return applyGetYourGuideTrackingParams(url, trackingCode, query);
    }
    if (targetIsKlook) {
      return applyKlookTrackingParams(url, trackingCode, query);
    }

    if (!isCustomAttractionUrl && query && !url.searchParams.has('q')) {
      url.searchParams.set('q', query);
    }
    if (visitDate) {
      url.searchParams.set('date', visitDate);
    }
    if (timeSlot) {
      url.searchParams.set('time', timeSlot);
    }
    if (guests && guests > 0) {
      const g = String(guests);
      url.searchParams.set('quantity', g);
      url.searchParams.set('pax', g);
      url.searchParams.set('guests', g);
      url.searchParams.set('persons', g);
    }
    url.searchParams.set('lang', locale);
    url.searchParams.set('locale', locale);
    if (paymentMethod) {
      url.searchParams.set('payment_method', paymentMethod);
    }
    url.searchParams.set('currency', partnerCurrency);
    if (!isCustomAttractionUrl && !url.searchParams.has('utm_source')) {
      url.searchParams.set('utm_source', 'buysmarttickets.com');
    }
    if (
      !url.searchParams.has(customParam) &&
      !url.searchParams.has('partner_id') &&
      !url.searchParams.has('partner')
    ) {
      url.searchParams.set(customParam, trackingCode);
    }
    if (!url.searchParams.has('sub_id')) {
      url.searchParams.set('sub_id', `${cityId}_${attractionId}${tierSlug}`);
    }
    return url.toString();
  } catch {
    const sep = baseUrl.includes('?') ? '&' : '?';
    if (targetIsViator) {
      const pid =
        trackingCode && trackingCode !== 'bst_viator'
          ? trackingCode
          : VIATOR_TRACKING_CONFIG.pid;
      const viatorPairs: string[] = [];
      if (
        baseUrl.includes('/searchResults') &&
        query &&
        !baseUrl.includes('text=')
      ) {
        viatorPairs.push(`text=${encodeURIComponent(query)}`);
      }
      if (!baseUrl.includes('pid=')) {
        viatorPairs.push(`pid=${encodeURIComponent(pid)}`);
      }
      if (!baseUrl.includes('mcid=')) {
        viatorPairs.push(
          `mcid=${encodeURIComponent(VIATOR_TRACKING_CONFIG.mcid)}`
        );
      }
      if (!baseUrl.includes('medium=')) {
        viatorPairs.push(
          `medium=${encodeURIComponent(VIATOR_TRACKING_CONFIG.medium)}`
        );
      }
      return viatorPairs.length > 0
        ? `${baseUrl}${sep}${viatorPairs.join('&')}`
        : baseUrl;
    }

    if (targetIsGetYourGuide) {
      const gygPartnerId =
        trackingCode && trackingCode !== 'bst_getyourguide'
          ? trackingCode
          : GETYOURGUIDE_TRACKING_CONFIG.partner_id;
      const gygPairs: string[] = [];
      if (
        /getyourguide\.com\/s(?:\/|\?|$)/i.test(baseUrl) &&
        query &&
        !baseUrl.includes('q=')
      ) {
        gygPairs.push(`q=${encodeURIComponent(query)}`);
      }
      if (!baseUrl.includes('partner_id=')) {
        gygPairs.push(`partner_id=${encodeURIComponent(gygPartnerId)}`);
      }
      return gygPairs.length > 0 ? `${baseUrl}${sep}${gygPairs.join('&')}` : baseUrl;
    }

    if (targetIsKlook) {
      const klookAid =
        trackingCode && trackingCode !== 'bst_klook'
          ? trackingCode
          : KLOOK_TRACKING_CONFIG.aid;
      const klookPairs: string[] = [];
      if (
        /klook\.com\/search\/result/i.test(baseUrl) &&
        query &&
        !baseUrl.includes('query=')
      ) {
        klookPairs.push(`query=${encodeURIComponent(query)}`);
      }
      if (!baseUrl.includes('aid=')) {
        klookPairs.push(`aid=${encodeURIComponent(klookAid)}`);
      }
      return klookPairs.length > 0 ? `${baseUrl}${sep}${klookPairs.join('&')}` : baseUrl;
    }

    const pairs: string[] = [];
    if (!isCustomAttractionUrl && query) {
      pairs.push(`q=${encodeURIComponent(query)}`);
    }
    if (visitDate) pairs.push(`date=${encodeURIComponent(visitDate)}`);
    if (timeSlot) pairs.push(`time=${encodeURIComponent(timeSlot)}`);
    if (guests && guests > 0) {
      pairs.push(
        `quantity=${guests}`,
        `pax=${guests}`,
        `guests=${guests}`,
        `persons=${guests}`
      );
    }
    pairs.push(
      `lang=${encodeURIComponent(locale)}`,
      `locale=${encodeURIComponent(locale)}`
    );
    if (paymentMethod) {
      pairs.push(`payment_method=${encodeURIComponent(paymentMethod)}`);
    }
    pairs.push(`currency=${encodeURIComponent(partnerCurrency)}`);
    if (!isCustomAttractionUrl) {
      pairs.push('utm_source=buysmarttickets.com');
    }
    if (
      !baseUrl.includes(`${customParam}=`) &&
      !baseUrl.includes('partner_id=') &&
      !baseUrl.includes('partner=')
    ) {
      pairs.push(
        `${encodeURIComponent(customParam)}=${encodeURIComponent(trackingCode)}`
      );
    }
    if (!baseUrl.includes('sub_id=')) {
      pairs.push(
        `sub_id=${encodeURIComponent(`${cityId}_${attractionId}${tierSlug}`)}`
      );
    }
    return `${baseUrl}${sep}${pairs.join('&')}`;
  }
}

function toSafeNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export interface ComparablePartnerOffer {
  offer?: Pick<TicketOffer, 'priceEur'> | null;
  partner?: {
    commissionPct?: number | null;
    cookieDays?: number | null;
  } | null;
}

/**
 * Partner Selection Comparator (Part B — 3-Tier Priority Logic):
 * 1. Primary Criterion (Lowest Customer Price): `price` ascending.
 * 2. First Tie-Breaker (Highest Commission Rate): `commissionRate` descending.
 * 3. Second Tie-Breaker (Most Favorable Cookie Terms): `cookieDurationDays` descending.
 * Missing or non-finite commission/cookie values safely fall back to 0.
 */
export function comparePartnerOffers(
  a: ComparablePartnerOffer,
  b: ComparablePartnerOffer
): number {
  const priceA = toSafeNumber(a?.offer?.priceEur, Number.POSITIVE_INFINITY);
  const priceB = toSafeNumber(b?.offer?.priceEur, Number.POSITIVE_INFINITY);
  if (priceA !== priceB) {
    if (priceA === Number.POSITIVE_INFINITY) return 1;
    if (priceB === Number.POSITIVE_INFINITY) return -1;
    return priceA - priceB;
  }

  const commissionRateA = toSafeNumber(a?.partner?.commissionPct, 0);
  const commissionRateB = toSafeNumber(b?.partner?.commissionPct, 0);
  if (commissionRateA !== commissionRateB) {
    return commissionRateB - commissionRateA;
  }

  const cookieDurationDaysA = toSafeNumber(a?.partner?.cookieDays, 0);
  const cookieDurationDaysB = toSafeNumber(b?.partner?.cookieDays, 0);
  if (cookieDurationDaysA !== cookieDurationDaysB) {
    return cookieDurationDaysB - cookieDurationDaysA;
  }

  return 0;
}

/**
 * Silent Smart Routing Engine for buysmarttickets.com (Part B):
 * 1. Customer First: Evaluates official partner rates across authorized ticket providers
 *    and always selects the lowest ticket price (`price` ascending).
 * 2. First Tie-Breaker: Whenever multiple partners share identical lowest pricing,
 *    selects the partner with the highest commission rate (`commissionRate` descending).
 * 3. Second Tie-Breaker: If still tied on price and commission rate,
 *    selects the partner with the longest cookie duration (`cookieDurationDays` descending).
 * Note: Commission percentages and internal scoring are never exposed in customer UI.
 */
export function evaluateOffers(
  offers: TicketOffer[],
  cityId: string,
  attractionId: string,
  optionTier?: TicketOptionTier,
  visitDate?: string,
  guests?: number,
  paymentMethod?: PaymentMethodId,
  timeSlot?: string,
  partnerCurrency: PartnerCurrency = 'EUR',
  locale = 'en'
): EvaluatedOffer[] {
  if (!Array.isArray(offers) || offers.length === 0) return [];

  const delta = toSafeNumber(optionTier?.priceDeltaEur, 0);
  const adjustedOffers: TicketOffer[] = offers.map((o) => {
    const basePrice = toSafeNumber(o.priceEur, Number.POSITIVE_INFINITY);
    const hasOriginal =
      typeof o.originalPriceEur === 'number' &&
      Number.isFinite(o.originalPriceEur);

    return {
      ...o,
      priceEur: Number.isFinite(basePrice)
        ? Number((basePrice + delta).toFixed(2))
        : Number.POSITIVE_INFINITY,
      originalPriceEur: hasOriginal
        ? Number(((o.originalPriceEur as number) + delta).toFixed(2))
        : undefined,
      freeCancellation: optionTier ? optionTier.freeCancellation : o.freeCancellation,
    };
  });

  const disabledSet = new Set(activeRoutingConfig.disabledPartnerIds);

  const deepLinkReadyOffers = adjustedOffers.filter((o) => {
    const partner = AFFILIATE_PARTNERS[o.partnerId];
    return Boolean(partner && partner.deepLinkReady !== false);
  });

  const eligibleOffers =
    deepLinkReadyOffers.length > 0 ? deepLinkReadyOffers : adjustedOffers;

  const enabledOffers = eligibleOffers.filter(
    (o) => !disabledSet.has(o.partnerId)
  );

  const candidateOffers =
    enabledOffers.length > 0 ? enabledOffers : eligibleOffers;

  const scored = candidateOffers
    .map((offer) => {
      const partner = AFFILIATE_PARTNERS[offer.partnerId];
      if (!partner) return null;

      const commissionRate = toSafeNumber(partner.commissionPct, 0);
      const cookieDurationDays = toSafeNumber(partner.cookieDays, 0);
      const epcRating = toSafeNumber(partner.epcRating, 0);

      const ownerScore =
        commissionRate * 100 + cookieDurationDays * 5 + epcRating * 0.5;

      const tierSlug = optionTier ? `_${optionTier.id}` : '';
      const rawQuery = attractionId.startsWith(`${cityId}-`)
        ? `${attractionId.slice(cityId.length + 1).replace(/-/g, ' ')} ${cityId.replace(/-/g, ' ')}`
        : `${attractionId.replace(/-/g, ' ')} ${cityId.replace(/-/g, ' ')}`;
      const query = rawQuery.trim();

      const customParam =
        activeRoutingConfig.trackingParams[partner.id] ||
        (partner.id === 'viator'
          ? 'pid'
          : partner.id === 'getyourguide'
            ? 'partner_id'
            : partner.id === 'klook'
              ? 'aid'
              : 'aff_id');
      const trackingCode =
        activeRoutingConfig.trackingCodes[partner.id] ||
        (partner.id === 'viator'
          ? VIATOR_TRACKING_CONFIG.pid
          : partner.id === 'getyourguide'
            ? GETYOURGUIDE_TRACKING_CONFIG.partner_id
            : partner.id === 'klook'
              ? KLOOK_TRACKING_CONFIG.aid
              : `bst_${partner.id}`);

      const offerUrl = offer.url?.trim() || '';
      const dashboardAttractionUrl =
        activeRoutingConfig.attractionLinks?.[attractionId]?.trim() || '';
      const staticAttractionUrl =
        CUSTOM_ATTRACTION_AFFILIATE_LINKS[attractionId]?.trim() || '';

      const matchingDashboardUrl =
        dashboardAttractionUrl &&
        matchesPartnerDomain(dashboardAttractionUrl, partner.id)
          ? dashboardAttractionUrl
          : '';
      const matchingStaticUrl =
        staticAttractionUrl &&
        matchesPartnerDomain(staticAttractionUrl, partner.id)
          ? staticAttractionUrl
          : '';

      const pastedAttractionUrl =
        (offerUrl && !isSearchFallbackUrl(offerUrl) ? offerUrl : '') ||
        matchingDashboardUrl ||
        matchingStaticUrl ||
        offerUrl;
      const basePartnerUrl =
        CUSTOM_PARTNER_BASE_URLS[partner.id]?.trim() || partner.baseTrackUrl;

      const affiliateDeepLink = buildPartnerDeepLink(
        pastedAttractionUrl || basePartnerUrl,
        {
          partnerId: partner.id,
          query,
          cityId,
          attractionId,
          tierSlug,
          visitDate,
          timeSlot,
          guests,
          paymentMethod,
          partnerCurrency,
          locale,
          customParam,
          trackingCode,
          isCustomAttractionUrl: Boolean(pastedAttractionUrl),
        }
      );

      return {
        offer,
        partner,
        ownerScore,
        isLowestPrice: false,
        isSmartPick: false,
        affiliateDeepLink,
      };
    })
    .filter((item): item is EvaluatedOffer => item !== null);

  if (scored.length === 0) return [];

  scored.sort(comparePartnerOffers);

  const finitePrices = scored
    .map((item) => item.offer.priceEur)
    .filter((price) => Number.isFinite(price));
  const minPrice =
    finitePrices.length > 0 ? Math.min(...finitePrices) : Number.POSITIVE_INFINITY;

  for (const item of scored) {
    item.isLowestPrice =
      Number.isFinite(item.offer.priceEur) && item.offer.priceEur === minPrice;
  }

  scored[0].isSmartPick = true;

  return scored;
}

export function getAttractionLowestOffer(
  city: CityData,
  attraction: AttractionItem,
  partnerCurrency: PartnerCurrency = getPartnerCurrency(city.region),
  locale = 'en'
): EvaluatedOffer | undefined {
  const optionTiers = getAttractionOptions(attraction);
  let lowestOffer: EvaluatedOffer | undefined;

  for (const tier of optionTiers) {
    const evaluated = evaluateOffers(
      attraction.offers,
      city.id,
      attraction.id,
      tier,
      undefined,
      1,
      'card',
      undefined,
      partnerCurrency,
      locale
    );
    const winner = evaluated.find((item) => item.isSmartPick) ?? evaluated[0];
    if (
      winner &&
      (!lowestOffer || comparePartnerOffers(winner, lowestOffer) < 0)
    ) {
      lowestOffer = winner;
    }
  }

  return lowestOffer;
}

export function getCityLowestStartingPrice(
  city: CityData,
  partnerCurrency: PartnerCurrency = getPartnerCurrency(city.region)
): number {
  const prices = city.attractions
    .map(
      (attr) =>
        getAttractionLowestOffer(city, attr, partnerCurrency)?.offer.priceEur
    )
    .filter(
      (price): price is number =>
        typeof price === 'number' && Number.isFinite(price)
    );

  return prices.length > 0 ? Math.min(...prices) : 0;
}
