import {
  CUSTOM_ATTRACTION_AFFILIATE_LINKS,
  CUSTOM_PARTNER_BASE_URLS,
} from '../config/affiliateLinks';
import { AFFILIATE_PARTNERS } from '../data/affiliates';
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

function buildPartnerDeepLink(
  baseUrl: string,
  params: {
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

  try {
    const url = new URL(baseUrl);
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

/**
 * Silent Smart Routing Engine for buysmarttickets.com:
 * 1. Customer First: Evaluates official partner rates across authorized ticket providers.
 * 2. Owner Tie-Breaker: Whenever multiple partners share identical customer pricing,
 *    automatically selects the partner with the highest commission rate,
 *    longest cookie window, and strongest EPC conversion score.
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
  if (!offers.length) return [];

  const delta = optionTier ? optionTier.priceDeltaEur : 0;
  const adjustedOffers: TicketOffer[] = offers.map((o) => ({
    ...o,
    priceEur: Number((o.priceEur + delta).toFixed(2)),
    originalPriceEur: o.originalPriceEur
      ? Number((o.originalPriceEur + delta).toFixed(2))
      : undefined,
    freeCancellation: optionTier ? optionTier.freeCancellation : o.freeCancellation,
  }));

  const disabledSet = new Set(activeRoutingConfig.disabledPartnerIds);

  const cookieEligibleOffers = adjustedOffers.filter((o) => {
    const partner = AFFILIATE_PARTNERS[o.partnerId];
    return Boolean(partner && partner.deepLinkReady && partner.cookieDays >= 28);
  });

  const enabledCookieOffers = cookieEligibleOffers.filter(
    (o) => !disabledSet.has(o.partnerId)
  );

  const candidateOffers =
    enabledCookieOffers.length > 0
      ? enabledCookieOffers
      : cookieEligibleOffers.length > 0
      ? cookieEligibleOffers
      : adjustedOffers;

  const minPrice = Math.min(...candidateOffers.map((o) => o.priceEur));

  const scored = candidateOffers
    .map((offer) => {
      const partner = AFFILIATE_PARTNERS[offer.partnerId];
      if (!partner) return null;

      // Internal yield score: prioritizes commission % and multi-day cookie retention window, then EPC
      const ownerScore =
        partner.commissionPct * 100 +
        partner.cookieDays * 5 +
        partner.epcRating * 0.5;

      const isLowestPrice = offer.priceEur === minPrice;
      const tierSlug = optionTier ? `_${optionTier.id}` : '';
      const query = `${cityId} ${attractionId.replace(/-/g, ' ')}`;

      const customParam =
        activeRoutingConfig.trackingParams[partner.id] || 'aff_id';
      const trackingCode =
        activeRoutingConfig.trackingCodes[partner.id] || `bst_${partner.id}`;

      const pastedAttractionUrl =
        activeRoutingConfig.attractionLinks?.[attractionId]?.trim() ||
        CUSTOM_ATTRACTION_AFFILIATE_LINKS[attractionId]?.trim();
      const basePartnerUrl =
        CUSTOM_PARTNER_BASE_URLS[partner.id]?.trim() || partner.baseTrackUrl;

      const affiliateDeepLink = buildPartnerDeepLink(
        pastedAttractionUrl || basePartnerUrl,
        {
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
        isLowestPrice,
        isSmartPick: false,
        affiliateDeepLink,
      };
    })
    .filter((item): item is EvaluatedOffer => item !== null);

  scored.sort((a, b) => {
    if (a.offer.priceEur !== b.offer.priceEur) {
      return a.offer.priceEur - b.offer.priceEur;
    }
    return b.ownerScore - a.ownerScore;
  });

  if (scored.length > 0) {
    scored[0].isSmartPick = true;
  }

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
    const winner = evaluateOffers(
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
    )[0];
    if (
      winner &&
      (!lowestOffer || winner.offer.priceEur < lowestOffer.offer.priceEur)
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
