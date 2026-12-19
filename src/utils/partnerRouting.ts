import {
  type AffiliatePartnerEntry,
  getAffiliatePartnerConfig,
  getPartnerTrackingId,
  type PartnerParamMapping,
  resolveFeverImpactUrl,
} from '../config/affiliatePartners';

export interface PartnerCheckoutParams {
  /** Partner registry ID (supports aliases such as 'rayna' -> 'raynatours'). */
  partnerId: string;
  /** Optional direct product URL defined on the ticket or ticket option tier. */
  directProductUrl?: string | null;
  /** Canonical English title of the exact attraction/ticket (never localized). */
  canonicalEnglishTitle: string;
  /** Optional canonical English city name appended when missing from the title. */
  cityName?: string;
  /** Optional canonical English ticket option tier (e.g. 'Skip-the-Line + Audio Guide'). */
  optionTierLabel?: string;
  /** Selected visit date in YYYY-MM-DD format. */
  selectedDate?: string;
  /** Selected number of adult guests (>= 1). */
  guests?: number;
  /** Active currency code (e.g. 'EUR', 'USD', 'GBP'). */
  selectedCurrency?: string;
  /** Active locale code from i18n (e.g. 'en', 'el', 'es', 'de', 'fr', 'it', or any future locale). */
  language?: string;
  /** Optional explicit promo code (defaults to partner.defaultPromoCode if configured). */
  promoCode?: string;
  /** Optional dynamic tracking ID override (e.g. from owner routing config). */
  trackingIdOverride?: string;
}

const DEFAULT_PARAM_MAPPING: Required<PartnerParamMapping> = {
  query: 'q',
  date: 'date',
  dateTo: 'date_to',
  adults: 'adults',
  currency: 'currency',
  language: 'lang',
  promoCode: 'promo',
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/;
const LOCALE_CODE_PATTERN = /^[a-z]{2}(?:-[a-zA-Z]{2,4})?$/;

function sanitizeDate(value?: string): string {
  const trimmed = value?.trim() || '';
  return ISO_DATE_PATTERN.test(trimmed) ? trimmed : '';
}

function sanitizeGuests(value?: number): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '';
  const rounded = Math.round(value);
  if (rounded < 1) return '';
  return String(Math.min(rounded, 50));
}

function sanitizeCurrency(value?: string): string {
  const upper = value?.trim().toUpperCase() || '';
  return CURRENCY_CODE_PATTERN.test(upper) ? upper : '';
}

function sanitizeLanguage(value?: string): string {
  const trimmed = value?.trim() || '';
  if (!trimmed) return '';
  if (LOCALE_CODE_PATTERN.test(trimmed)) return trimmed;
  const base = trimmed.split(/[-_]/)[0]?.toLowerCase() || '';
  return /^[a-z]{2}$/.test(base) ? base : '';
}

/**
 * Detects bare homepages or generic city landing pages without a specific
 * product path or search query so we never dump travelers onto a generic page.
 */
export function isGenericCityOrHomepageUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return true;
    }

    // Search/listing URLs that already contain a query param are NOT bare homepages.
    const hasSearchQuery = ['q', 'query', 'text', 's', 'search', 'keyword'].some(
      (k) => Boolean(parsed.searchParams.get(k)?.trim())
    );
    if (hasSearchQuery) {
      return false;
    }

    // Reject bare root paths like https://raynatours.com/ or https://www.pelago.com/
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (!cleanPath) {
      return true;
    }

    // Reject bare locale roots like /en or /en-us
    if (/^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(cleanPath)) {
      return true;
    }

    // Reject bare search endpoints with no query string (e.g. /s, /search, /en/search)
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanPath
      )
    ) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
}

/**
 * Constructs a precise, canonical English query combining attraction title,
 * optional ticket option tier, and city name (without duplicating city name).
 */
export function buildExactTicketQuery(
  canonicalEnglishTitle: string,
  cityName?: string,
  optionTierLabel?: string
): string {
  const title = canonicalEnglishTitle.trim();
  const city = cityName?.trim() || '';
  const tier = optionTierLabel?.trim() || '';

  const parts: string[] = [];
  if (title) {
    parts.push(title);
  }

  if (tier) {
    const lowerTitle = title.toLowerCase();
    const lowerTier = tier.toLowerCase();
    if (!lowerTitle.includes(lowerTier)) {
      parts.push(tier);
    }
  }

  if (city) {
    const combinedLower = parts.join(' ').toLowerCase();
    if (!combinedLower.includes(city.toLowerCase())) {
      parts.push(city);
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function resolveParamMapping(
  partner: AffiliatePartnerEntry
): PartnerParamMapping {
  const searchKey = partner.searchQueryParam || DEFAULT_PARAM_MAPPING.query;
  return {
    query: partner.paramMapping?.query || searchKey,
    date: partner.paramMapping?.date || DEFAULT_PARAM_MAPPING.date,
    dateTo: partner.paramMapping?.dateTo,
    adults: partner.paramMapping?.adults || DEFAULT_PARAM_MAPPING.adults,
    currency: partner.paramMapping?.currency || DEFAULT_PARAM_MAPPING.currency,
    language: partner.paramMapping?.language || DEFAULT_PARAM_MAPPING.language,
    promoCode:
      partner.paramMapping?.promoCode || DEFAULT_PARAM_MAPPING.promoCode,
  };
}

function applyPartnerCheckoutParams(
  url: URL,
  partner: AffiliatePartnerEntry,
  params: PartnerCheckoutParams
): void {
  const mapping = resolveParamMapping(partner);

  // 1. Static partner tracking params from registry (e.g. mcid, medium, aid, partner_id)
  for (const [key, value] of Object.entries(partner.trackingParams)) {
    if (key && value !== undefined && value !== '') {
      url.searchParams.set(key, value);
    }
  }

  // 2. Primary trackingId (env override / dynamic override / registry default)
  const resolvedTrackingId = getPartnerTrackingId(
    partner,
    params.trackingIdOverride
  );
  if (partner.trackingParam && resolvedTrackingId) {
    url.searchParams.set(partner.trackingParam, resolvedTrackingId);
  }

  // 3. Visit date (YYYY-MM-DD)
  const safeDate = sanitizeDate(params.selectedDate);
  if (safeDate) {
    if (mapping.date) {
      url.searchParams.set(mapping.date, safeDate);
    }
    if (mapping.dateTo) {
      url.searchParams.set(mapping.dateTo, safeDate);
    }
  }

  // 4. Guest / adult count
  const safeGuests = sanitizeGuests(params.guests);
  if (safeGuests && mapping.adults) {
    url.searchParams.set(mapping.adults, safeGuests);
  }

  // 5. Active currency
  const safeCurrency = sanitizeCurrency(params.selectedCurrency);
  if (safeCurrency && mapping.currency) {
    url.searchParams.set(mapping.currency, safeCurrency);
  }

  // 6. Active locale / language (supports all current & future i18n locales)
  const safeLang = sanitizeLanguage(params.language);
  if (safeLang && mapping.language) {
    url.searchParams.set(mapping.language, safeLang);
  }

  // 7. Permanent promo code (explicit or partner default, e.g. LEONIDAS10 for Rayna Tours)
  const promo = params.promoCode?.trim() || partner.defaultPromoCode?.trim() || '';
  if (promo && mapping.promoCode) {
    url.searchParams.set(mapping.promoCode, promo);
  }
}

/**
 * Universal Data-Driven Exact-Ticket Checkout URL Builder.
 *
 * Priority 1: If a valid, non-generic `directProductUrl` is defined on the ticket
 *             or option tier, enriches it via URL/URLSearchParams with tracking,
 *             date, adults, currency, language, and promoCode.
 * Priority 2: Otherwise constructs an exact-ticket search URL from the partner's
 *             `exactSearchTemplate` using `canonicalEnglishTitle` (+ option tier
 *             and city name) so every partner resolves the exact ticket in any language.
 *
 * Zero hardcoded partner if/else branches: adding any new partner, city, ticket,
 * or locale works automatically through the registry.
 */
export function buildPartnerCheckoutUrl(
  params: PartnerCheckoutParams
): string | null {
  const partner = getAffiliatePartnerConfig(params.partnerId);
  if (!partner) {
    return null;
  }

  const trimmedDirect = params.directProductUrl?.trim() || '';

  // Priority 1: Valid, specific direct product URL (never a bare homepage/city root)
  if (trimmedDirect && !isGenericCityOrHomepageUrl(trimmedDirect)) {
    try {
      // If a partner uses a redirect wrapper (like Impact pxf.io links), preserve wrapper safely
      const candidateHref = /(^|\.)feverup\.com$/i.test(
        new URL(trimmedDirect).hostname
      )
        ? resolveFeverImpactUrl(trimmedDirect)
        : trimmedDirect;

      const parsed = new URL(candidateHref);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        applyPartnerCheckoutParams(parsed, partner, params);
        return parsed.toString();
      }
    } catch {
      // Fall through cleanly to Priority 2 exact-ticket template.
    }
  }

  // Priority 2: Exact-ticket template URL using canonical English title
  const exactQuery = buildExactTicketQuery(
    params.canonicalEnglishTitle,
    params.cityName,
    params.optionTierLabel
  );

  const mapping = resolveParamMapping(partner);
  const template = partner.exactSearchTemplate?.trim();

  let targetHref = partner.baseSearchUrl;
  if (template) {
    targetHref = template.replace(
      '{query}',
      encodeURIComponent(exactQuery)
    );
  }

  try {
    const url = new URL(targetHref);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return null;
    }

    const queryKey = mapping.query || partner.searchQueryParam || 'q';
    if (exactQuery) {
      if (!template || !template.includes('{query}')) {
        url.searchParams.set(queryKey, exactQuery);
      } else if (!url.searchParams.get(queryKey)?.trim()) {
        url.searchParams.set(queryKey, exactQuery);
      }
    }

    applyPartnerCheckoutParams(url, partner, params);
    return url.toString();
  } catch {
    return null;
  }
}
