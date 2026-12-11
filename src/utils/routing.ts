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

import { getPartnerCurrency, type PartnerCurrency } from './currency';

export { CUSTOM_ATTRACTION_AFFILIATE_LINKS, CUSTOM_PARTNER_BASE_URLS };

/**
 * Generates contextual traveler access options right next to Skip-the-Line
 * based on the attraction category.
 */
export function getAttractionOptions(attraction: AttractionItem): TicketOptionTier[] {
  if (attraction.options && attraction.options.length > 0) {
    return attraction.options;
  }

  switch (attraction.category) {
    case 'Skip-the-Line':
      return [
        {
          id: 'fast-track',
          label: 'Skip-the-Line Entry',
          summary: 'Direct mobile QR ticket past ticket booth queues',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'fast-track-audio',
          label: 'Skip-the-Line + Audio Guide',
          summary: 'Fast-track entry plus self-guided audio stories on your phone',
          priceDeltaEur: 5,
          freeCancellation: true,
        },
        {
          id: 'fast-track-guided',
          label: 'Skip-the-Line + Live Guide',
          summary: 'Priority group access led by an expert local historian',
          priceDeltaEur: 19,
          freeCancellation: true,
        },
      ];
    case 'Museums': {
      const isFlexibleMuseum = attraction.entryMode === 'flexible';
      return [
        {
          id: isFlexibleMuseum ? 'open-entry' : 'timed-entry',
          label: isFlexibleMuseum ? 'Flexible Open Entry' : 'Timed Mobile Entry',
          summary: isFlexibleMuseum
            ? 'Enter any time within opening hours with instant QR code'
            : 'Guaranteed entry slot with instant QR code',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'entry-audio',
          label: 'Entry + Digital Audio Guide',
          summary: 'Curated highlight commentary on your smartphone',
          priceDeltaEur: 4,
          freeCancellation: true,
        },
        {
          id: 'small-group-tour',
          label: 'Small-Group Guided Visit',
          summary: 'Skip-the-line entry with live art & history expert',
          priceDeltaEur: 18,
          freeCancellation: true,
        },
      ];
    }
    case 'Events & Tours':
      return [
        {
          id: 'standard-access',
          label: 'Standard Access',
          summary: 'Reserved seat or tour spot at the lowest price',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'flexible-plus',
          label: 'Flexible Reschedule',
          summary: 'Change date or time up to 2 hours before start',
          priceDeltaEur: 6,
          freeCancellation: true,
        },
        {
          id: 'priority-vip',
          label: 'Priority / Best View',
          summary: 'Upgraded seating or priority boarding access',
          priceDeltaEur: 16,
          freeCancellation: true,
        },
      ];
    case 'City Passes':
      return [
        {
          id: 'standard-pass',
          label: 'Standard Digital Pass',
          summary: 'Instant QR pass valid across included landmarks',
          priceDeltaEur: 0,
          freeCancellation: true,
        },
        {
          id: 'pass-plus-transit',
          label: 'Pass + Audio City Guide',
          summary: 'Includes digital walking routes & offline city maps',
          priceDeltaEur: 7,
          freeCancellation: true,
        },
        {
          id: 'extended-pass',
          label: 'Extended Validity (+1 Day)',
          summary: 'Extra full day to explore at a relaxed pace',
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

/**
 * Silent Smart Routing Engine for buysmarttickets.com:
 * 1. Customer First: Finds the absolute lowest verified ticket price.
 * 2. Owner Tie-Breaker: Whenever multiple partners tie on the lowest customer price,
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
  partnerCurrency: PartnerCurrency = 'EUR'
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
      const query = encodeURIComponent(
        `${cityId} ${attractionId.replace(/-/g, ' ')}`
      );
      const dateParam = visitDate ? `&date=${encodeURIComponent(visitDate)}` : '';
      const timeParam = timeSlot ? `&time=${encodeURIComponent(timeSlot)}` : '';
      const guestsParam = guests ? `&guests=${guests}&persons=${guests}` : '';
      const payParam = paymentMethod
        ? `&payment_method=${encodeURIComponent(paymentMethod)}`
        : '';

      const customParam =
        activeRoutingConfig.trackingParams[partner.id] || 'aff_id';
      const trackingCode =
        activeRoutingConfig.trackingCodes[partner.id] || `bst_${partner.id}`;

      const pastedAttractionUrl =
        activeRoutingConfig.attractionLinks?.[attractionId]?.trim() ||
        CUSTOM_ATTRACTION_AFFILIATE_LINKS[attractionId]?.trim();
      const basePartnerUrl =
        CUSTOM_PARTNER_BASE_URLS[partner.id]?.trim() || partner.baseTrackUrl;

      let affiliateDeepLink: string;
      if (pastedAttractionUrl) {
        const sep = pastedAttractionUrl.includes('?') ? '&' : '?';
        const hasTrackingParam =
          pastedAttractionUrl.includes(`${customParam}=`) ||
          pastedAttractionUrl.includes('partner_id=') ||
          pastedAttractionUrl.includes('partner=');
        const trackingSuffix = hasTrackingParam
          ? ''
          : `&${encodeURIComponent(customParam)}=${encodeURIComponent(trackingCode)}`;
        affiliateDeepLink = `${pastedAttractionUrl}${sep}sub_id=${cityId}_${attractionId}${tierSlug}${dateParam}${timeParam}${guestsParam}${payParam}&currency=${partnerCurrency}${trackingSuffix}`;
      } else {
        affiliateDeepLink = `${basePartnerUrl}?q=${query}${dateParam}${timeParam}${guestsParam}${payParam}&currency=${partnerCurrency}&utm_source=buysmarttickets.com&${encodeURIComponent(customParam)}=${encodeURIComponent(trackingCode)}&sub_id=${cityId}_${attractionId}${tierSlug}`;
      }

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
  partnerCurrency: PartnerCurrency = getPartnerCurrency(city.region)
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
      partnerCurrency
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
