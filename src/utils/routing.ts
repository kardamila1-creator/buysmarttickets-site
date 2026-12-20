import {
  compareCustomerFirstProfitSecond,
  getAffiliatePartnerConfig,
  getRankedActivePartners,
  isAffiliatePartnerActive,
} from '../config/affiliatePartners';
import {
  CUSTOM_ATTRACTION_AFFILIATE_LINKS,
  CUSTOM_PARTNER_BASE_URLS,
} from '../config/affiliateLinks';
import { AFFILIATE_PARTNERS } from '../data/affiliates';
import {
  buildPartnerCheckoutUrl,
  isGenericCityOrHomepageUrl,
} from './partnerRouting';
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
  { partnerId: 'raynatours', hostPattern: /(^|\.)raynatours\.com$/i },
  { partnerId: 'fever', hostPattern: /(^|\.)feverup\.com$/i },
];

export function isSearchFallbackUrl(rawUrl: string): boolean {
  return (
    /viator\.com\/searchResults/i.test(rawUrl) ||
    /getyourguide\.com\/s(?:\/|\?|$)/i.test(rawUrl) ||
    /klook\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search\/result/i.test(rawUrl) ||
    /tiqets\.com\/(?:[a-z]{2}\/)?search(?:\/|\?|$)/i.test(rawUrl) ||
    /musement\.com\/(?:[a-z]{2}\/)?search(?:\/|\?|$)/i.test(rawUrl) ||
    /civitatis\.com\/(?:[a-z]{2}\/)?search(?:\/|\?|$)/i.test(rawUrl) ||
    /headout\.com\/search(?:\/|\?|$)/i.test(rawUrl) ||
    /raynatours\.com\/search(?:\/|\?|$)/i.test(rawUrl) ||
    /feverup\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?search(?:\/|\?|$)/i.test(rawUrl)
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

function isBstFallbackCode(code: string | undefined): boolean {
  return !code || /^bst_/i.test(code.trim());
}

function buildPartnerDeepLink(
  baseUrl: string,
  params: {
    partnerId: string;
    itemTitle?: string;
    cityName?: string;
    optionTierLabel?: string;
    visitDate?: string;
    guests?: number;
    selectedCurrency?: string;
    partnerCurrency: PartnerCurrency;
    locale: string;
    trackingCode: string;
    trackingParam?: string;
    isCustomAttractionUrl: boolean;
  }
): string | null {
  const {
    partnerId,
    itemTitle,
    cityName,
    optionTierLabel,
    visitDate,
    guests,
    selectedCurrency,
    partnerCurrency,
    locale,
    trackingCode,
    trackingParam,
    isCustomAttractionUrl,
  } = params;

  const partnerConfig = getAffiliatePartnerConfig(partnerId);
  const liveOwnerCode = activeRoutingConfig.trackingCodes[partnerId];
  const isPartnerLive = Boolean(
    partnerConfig &&
      (isAffiliatePartnerActive(partnerId) ||
        !isBstFallbackCode(liveOwnerCode))
  );
  if (!partnerConfig || !isPartnerLive) {
    return null;
  }

  const trimmedBase = baseUrl.trim();
  const directProductUrl =
    isCustomAttractionUrl &&
    trimmedBase &&
    !isSearchFallbackUrl(trimmedBase) &&
    !isGenericCityOrHomepageUrl(trimmedBase)
      ? trimmedBase
      : undefined;

  return buildPartnerCheckoutUrl({
    partnerId,
    directProductUrl,
    canonicalEnglishTitle: itemTitle || '',
    cityName,
    optionTierLabel,
    selectedDate: visitDate,
    guests,
    selectedCurrency: selectedCurrency || partnerCurrency,
    language: locale,
    trackingIdOverride: !isBstFallbackCode(trackingCode)
      ? trackingCode
      : undefined,
    trackingParamOverride:
      trackingParam && trackingParam !== 'aff_id' ? trackingParam : undefined,
  });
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
 * Silent Smart Routing Engine for buysmarttickets.com:
 * 1. Active Gate: Evaluates ONLY providers registered in `src/config/affiliatePartners.ts`
 *    with `isActive === true`. Unknown future partners are safely treated as `isActive: false`.
 * 2. Customer-First, Profit-Second Ranking:
 *    - Lowest price ascending (with €0.50 rounding tolerance)
 *    - Highest `commissionRate` descending
 *    - Longest `cookieDays` descending
 * 3. Dynamic Automatic Fallback: If an attraction/event has zero active providers,
 *    dynamically routes to the highest-ranking active partner using `itemTitle` + `cityName`.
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
  locale = 'en',
  itemTitle?: string,
  cityName?: string,
  selectedCurrency?: string,
  optionTierLabel?: string
): EvaluatedOffer[] {
  const safeOffers = Array.isArray(offers) ? offers : [];
  void paymentMethod;
  void timeSlot;

  const delta = toSafeNumber(optionTier?.priceDeltaEur, 0);
  const adjustedOffers: TicketOffer[] = safeOffers.map((o) => {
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

  const derivedItem =
    itemTitle?.trim() ||
    (attractionId.startsWith(`${cityId}-`)
      ? attractionId.slice(cityId.length + 1).replace(/-/g, ' ')
      : attractionId.replace(/-/g, ' '));
  const derivedCity = cityName?.trim() || cityId.replace(/-/g, ' ');

  // Filter strictly for active registered providers (registry active, central/env ID, or live owner dashboard ID)
  const activeOffers = adjustedOffers.filter((o) => {
    const partner = AFFILIATE_PARTNERS[o.partnerId];
    const hasLiveOwnerId = !isBstFallbackCode(
      activeRoutingConfig.trackingCodes[o.partnerId]
    );
    return Boolean(
      partner &&
        partner.deepLinkReady !== false &&
        (isAffiliatePartnerActive(o.partnerId) || hasLiveOwnerId) &&
        !disabledSet.has(o.partnerId)
    );
  });

  // Dynamic Automatic Fallback when zero active providers exist in `offers`
  let candidateOffers: TicketOffer[] = activeOffers;
  if (candidateOffers.length === 0) {
    const baseFinitePrices = adjustedOffers
      .map((o) => o.priceEur)
      .filter((p) => Number.isFinite(p));
    const fallbackPrice =
      baseFinitePrices.length > 0 ? Math.min(...baseFinitePrices) : 0;
    const referenceOffer = adjustedOffers[0];
    const rankedActive = getRankedActivePartners(disabledSet);

    candidateOffers = rankedActive
      .map((fallbackPartner): TicketOffer | null => {
        const fallbackUrl = buildPartnerCheckoutUrl({
          partnerId: fallbackPartner.id,
          canonicalEnglishTitle: derivedItem,
          cityName: derivedCity,
          optionTierLabel,
          selectedDate: visitDate,
          guests,
          selectedCurrency: selectedCurrency || partnerCurrency,
          language: locale,
          trackingIdOverride: !isBstFallbackCode(
            activeRoutingConfig.trackingCodes[fallbackPartner.id]
          )
            ? activeRoutingConfig.trackingCodes[fallbackPartner.id]
            : undefined,
          trackingParamOverride:
            activeRoutingConfig.trackingParams[fallbackPartner.id] || undefined,
        });
        if (!fallbackUrl) return null;
        return {
          partnerId: fallbackPartner.id,
          priceEur: fallbackPrice,
          ...(referenceOffer?.originalPriceEur !== undefined
            ? { originalPriceEur: referenceOffer.originalPriceEur }
            : {}),
          url: fallbackUrl,
          skipTheLine: referenceOffer?.skipTheLine ?? true,
          instantMobile: referenceOffer?.instantMobile ?? true,
          freeCancellation: optionTier
            ? optionTier.freeCancellation
            : referenceOffer?.freeCancellation ?? true,
          availability: referenceOffer?.availability ?? 'Available',
        };
      })
      .filter((item): item is TicketOffer => item !== null);
  }

  const scored = candidateOffers
    .map((offer) => {
      const partner = AFFILIATE_PARTNERS[offer.partnerId];
      const partnerConfig = getAffiliatePartnerConfig(offer.partnerId);
      const hasLiveOwnerId = !isBstFallbackCode(
        activeRoutingConfig.trackingCodes[offer.partnerId]
      );
      if (
        !partner ||
        !partnerConfig ||
        (!isAffiliatePartnerActive(offer.partnerId) && !hasLiveOwnerId)
      ) {
        return null;
      }

      const commissionRate = toSafeNumber(
        partnerConfig.commissionRate ?? partner.commissionPct,
        0
      );
      const cookieDurationDays = toSafeNumber(
        partnerConfig.cookieDays ?? partner.cookieDays,
        0
      );
      const epcRating = toSafeNumber(partner.epcRating, 0);

      const ownerScore =
        commissionRate * 100 + cookieDurationDays * 5 + epcRating * 0.5;

      const customParam =
        activeRoutingConfig.trackingParams[partner.id] ||
        partnerConfig.trackingParam ||
        Object.keys(partnerConfig.trackingParams)[0] ||
        'aff_id';
      const configuredTrackingCode =
        activeRoutingConfig.trackingCodes[partner.id];
      const trackingCode = !isBstFallbackCode(configuredTrackingCode)
        ? configuredTrackingCode
        : partnerConfig.trackingParams[customParam] || '';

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

      const tierDirectUrl = optionTier?.directProductUrl?.trim() || '';
      const validTierDirectUrl =
        tierDirectUrl &&
        matchesPartnerDomain(tierDirectUrl, partner.id) &&
        !isSearchFallbackUrl(tierDirectUrl) &&
        !isGenericCityOrHomepageUrl(tierDirectUrl)
          ? tierDirectUrl
          : '';
      const directProductUrl = offer.directProductUrl?.trim() || '';
      const validDirectProductUrl =
        directProductUrl &&
        !isSearchFallbackUrl(directProductUrl) &&
        !isGenericCityOrHomepageUrl(directProductUrl)
          ? directProductUrl
          : '';
      const validMatchingDashboardUrl =
        matchingDashboardUrl &&
        !isSearchFallbackUrl(matchingDashboardUrl) &&
        !isGenericCityOrHomepageUrl(matchingDashboardUrl)
          ? matchingDashboardUrl
          : '';
      const validMatchingStaticUrl =
        matchingStaticUrl &&
        !isSearchFallbackUrl(matchingStaticUrl) &&
        !isGenericCityOrHomepageUrl(matchingStaticUrl)
          ? matchingStaticUrl
          : '';
      const validOfferUrl =
        offerUrl &&
        !isSearchFallbackUrl(offerUrl) &&
        !isGenericCityOrHomepageUrl(offerUrl)
          ? offerUrl
          : '';
      const pastedAttractionUrl =
        validTierDirectUrl ||
        validMatchingDashboardUrl ||
        validDirectProductUrl ||
        validMatchingStaticUrl ||
        validOfferUrl;
      const basePartnerUrl =
        CUSTOM_PARTNER_BASE_URLS[partner.id]?.trim() ||
        partnerConfig.baseSearchUrl ||
        partner.baseTrackUrl;

      const affiliateDeepLink = buildPartnerDeepLink(
        pastedAttractionUrl || basePartnerUrl,
        {
          partnerId: partner.id,
          itemTitle: derivedItem,
          cityName: derivedCity,
          optionTierLabel,
          visitDate,
          guests,
          selectedCurrency,
          partnerCurrency,
          locale,
          trackingCode,
          trackingParam: activeRoutingConfig.trackingParams[partner.id],
          isCustomAttractionUrl: Boolean(pastedAttractionUrl),
        }
      );

      if (!affiliateDeepLink) {
        return null;
      }

      return {
        offer,
        partner: {
          ...partner,
          commissionPct: commissionRate,
          cookieDays: cookieDurationDays,
        },
        ownerScore,
        isLowestPrice: false,
        isSmartPick: false,
        affiliateDeepLink,
      };
    })
    .filter((item): item is EvaluatedOffer => item !== null);

  if (scored.length === 0) return [];

  const finitePrices = scored
    .map((item) => item.offer.priceEur)
    .filter((price) => Number.isFinite(price));
  const minPrice =
    finitePrices.length > 0 ? Math.min(...finitePrices) : Number.POSITIVE_INFINITY;

  scored.sort((a, b) => {
    const cfgA = getAffiliatePartnerConfig(a.partner.id);
    const cfgB = getAffiliatePartnerConfig(b.partner.id);
    return compareCustomerFirstProfitSecond(
      {
        price: toSafeNumber(a.offer.priceEur, Number.POSITIVE_INFINITY),
        commissionRate:
          cfgA?.commissionRate ?? toSafeNumber(a.partner.commissionPct, 0),
        cookieDays: cfgA?.cookieDays ?? toSafeNumber(a.partner.cookieDays, 0),
      },
      {
        price: toSafeNumber(b.offer.priceEur, Number.POSITIVE_INFINITY),
        commissionRate:
          cfgB?.commissionRate ?? toSafeNumber(b.partner.commissionPct, 0),
        cookieDays: cfgB?.cookieDays ?? toSafeNumber(b.partner.cookieDays, 0),
      },
      minPrice
    );
  });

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
      locale,
      attraction.title,
      city.name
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
