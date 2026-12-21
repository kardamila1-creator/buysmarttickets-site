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
  /** Optional dynamic tracking parameter name override (e.g. from owner routing config). */
  trackingParamOverride?: string;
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

const KNOWN_AFFILIATE_HOST_PATTERN =
  /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|pelago\.com|bigbustours\.com|gocity\.com|citypass\.com|weekendinitaly\.com|memphistours\.com|amigostours\.com|experiences\.travel\.rakuten\.com|italyxp\.com|voxcity\.com|visitbritainshop\.com|experienceoz\.com\.au|turbopass\.com|goldentours\.com|copenhagencard\.com|paineirascorcovado\.com\.br|cliomusetours\.com|keytours\.gr|krakowdirect\.com|hellotickets\.com|lisboacard\.org|toursandtickets\.com|viennapass\.com|budapestinfo\.hu|dubrovnikpass\.com|praguevisitorpass\.eu|stubhub\.com|berlinwelcomecard\.de|istanbultouristpass\.com|pariscityvision\.com|barcelonaturisme\.com|istanbulwelcomecard\.com|francebillet\.com|todaytix\.com)$/i;

function isKnownAffiliateHost(hostname: string): boolean {
  return KNOWN_AFFILIATE_HOST_PATTERN.test(hostname.trim().toLowerCase());
}

/**
 * Detects bare homepages or generic city landing pages on affiliate partner
 * domains so we never dump travelers onto a generic partner page.
 * Relative direct product paths (starting with `/`) and external official venue
 * URLs (e.g. `https://benaki.org`) are NOT considered generic partner pages.
 */
export function isGenericCityOrHomepageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return true;
  }

  // Relative direct product path (e.g. /athens-l91/acropolis-parthenon-ticket-t414468/)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    const cleanRelPath = trimmed.split(/[?#]/)[0]?.replace(/\/+$/, '') || '';
    return !cleanRelPath || /^\/(?:s|search|search\/result|searchResults\/all)$/i.test(cleanRelPath);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return true;
    }

    // External non-affiliate URLs (e.g. official museum sites like https://benaki.org)
    // should open directly as configured.
    if (!isKnownAffiliateHost(parsed.hostname)) {
      return false;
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

    // Reject bare city/category landing pages with no specific product slug/ID
    const host = parsed.hostname.toLowerCase();
    if (host.includes('getyourguide.com') && /^\/[a-z0-9-]+-l\d+$/i.test(cleanPath)) {
      return true;
    }
    if (
      host.includes('viator.com') &&
      /^\/[a-z0-9-]+\/d\d+(?:-ttd)?$/i.test(cleanPath)
    ) {
      return true;
    }
    if (
      host.includes('klook.com') &&
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?city\/\d+(?:-[a-z0-9-]+)?$/i.test(
        cleanPath
      )
    ) {
      return true;
    }
    if (
      host.includes('tiqets.com') &&
      /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-attractions-c\d+$/i.test(cleanPath)
    ) {
      return true;
    }
    if (
      host.includes('raynatours.com') &&
      /^\/(?:[a-z]{2}\/)?(?:[a-z-]+-tours|[a-z-]+-activities|dubai|abu-dhabi|ras-al-khaimah|sharjah|singapore|thailand|bali|malaysia)$/i.test(
        cleanPath
      )
    ) {
      return true;
    }
    if (
      host.includes('feverup.com') &&
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z-]+$/i.test(cleanPath) &&
      !/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?m\/\d+/i.test(cleanPath)
    ) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
}

const GENERIC_INTERNAL_TIER_LABELS = new Set([
  'standard access',
  'timed mobile entry',
  'flexible open entry',
  'standard digital pass',
  'skip-the-line entry',
  'flexible reschedule',
  'priority / best view',
  'extended validity (+1 day)',
]);

function slugifyCity(cityName?: string): string {
  return (cityName || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Constructs a precise, canonical English query combining attraction title
 * and city name (without duplicating city name or adding generic internal UI tier labels).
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

  // Only include non-generic tier hints when a direct option URL isn't configured
  // and the tier is NOT one of our internal generic access labels.
  if (
    tier &&
    !GENERIC_INTERNAL_TIER_LABELS.has(tier.toLowerCase()) &&
    !/^(standard|flexible|timed|open)\b/i.test(tier)
  ) {
    const lowerTitle = title.toLowerCase();
    const lowerTier = tier.toLowerCase();
    if (!lowerTitle.includes(lowerTier) && lowerTier.length <= 28) {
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

  // 2. Primary trackingId (owner dashboard override / Vite env override / registry default)
  const resolvedTrackingId = getPartnerTrackingId(
    partner,
    params.trackingIdOverride
  );
  const trackingParamKey =
    params.trackingParamOverride?.trim() || partner.trackingParam;
  if (trackingParamKey && resolvedTrackingId) {
    url.searchParams.set(trackingParamKey, resolvedTrackingId);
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

  const wrapIfNeeded = (destinationUrl: URL): string => {
    if (partner.urlWrapperBase) {
      return `${partner.urlWrapperBase}?u=${encodeURIComponent(destinationUrl.toString())}`;
    }
    return destinationUrl.toString();
  };

  const trimmedDirect = params.directProductUrl?.trim() || '';

  const buildDirectGygQuery = (): string => {
    const resolvedTrackingId = getPartnerTrackingId(
      partner,
      params.trackingIdOverride
    );
    const trackingParamKey =
      params.trackingParamOverride?.trim() || partner.trackingParam || 'partner_id';
    const safeDate = sanitizeDate(params.selectedDate);
    const safeGuests = sanitizeGuests(params.guests);
    const safeCurrency = sanitizeCurrency(params.selectedCurrency);

    const queryParts: string[] = [];
    if (trackingParamKey && resolvedTrackingId) {
      queryParts.push(
        `${encodeURIComponent(trackingParamKey)}=${encodeURIComponent(resolvedTrackingId)}`
      );
    }
    if (safeDate) {
      queryParts.push(`date_from=${encodeURIComponent(safeDate)}`);
      queryParts.push(`date_to=${encodeURIComponent(safeDate)}`);
    }
    if (safeGuests) {
      queryParts.push(`adults=${encodeURIComponent(safeGuests)}`);
    }
    if (safeCurrency) {
      queryParts.push(`currency=${encodeURIComponent(safeCurrency)}`);
    }
    return queryParts.join('&');
  };

  // Priority 1: Direct product URL (relative `/` path OR full `http://`/`https://` URL)
  if (trimmedDirect) {
    // Case 1A: Relative partner product path starting with `/` (e.g. /athens-l91/ticket-t414468/)
    if (trimmedDirect.startsWith('/') && !trimmedDirect.startsWith('//')) {
      if (partner.id === 'getyourguide') {
        const directQuery = buildDirectGygQuery();
        if (!directQuery) {
          return `https://getyourguide.com${trimmedDirect}`;
        }
        const sep = trimmedDirect.includes('?') ? '&' : '?';
        return `https://getyourguide.com${trimmedDirect}${sep}${directQuery}`;
      }
      try {
        const origin = new URL(partner.baseSearchUrl).origin;
        const relParsed = new URL(`${origin}${trimmedDirect}`);
        applyPartnerCheckoutParams(relParsed, partner, params);
        return wrapIfNeeded(relParsed);
      } catch {
        // Fall through cleanly to Priority 2 if relative path is malformed.
      }
    }

    // Case 1B: Full http:// or https:// URL
    try {
      const initialParsed = new URL(trimmedDirect);
      if (
        initialParsed.protocol === 'https:' ||
        initialParsed.protocol === 'http:'
      ) {
        // External non-affiliate URL (e.g. https://benaki.org): open directly without wrapping in partner params.
        if (!isKnownAffiliateHost(initialParsed.hostname)) {
          return trimmedDirect;
        }

        // Unwrap an existing pxf.io wrapper so customer parameters enrich the real destination URL.
        if (/(^|\.)pxf\.io$/i.test(initialParsed.hostname)) {
          const innerU = initialParsed.searchParams.get('u')?.trim() || '';
          if (innerU) {
            try {
              const innerParsed = new URL(innerU);
              if (
                (innerParsed.protocol === 'https:' ||
                  innerParsed.protocol === 'http:') &&
                !isGenericCityOrHomepageUrl(innerParsed.toString())
              ) {
                applyPartnerCheckoutParams(innerParsed, partner, params);
                initialParsed.searchParams.set('u', innerParsed.toString());
                return initialParsed.toString();
              }
            } catch {
              // Fall through cleanly to Priority 2 if inner `u` was invalid plain text.
            }
          }
        } else if (!isGenericCityOrHomepageUrl(trimmedDirect)) {
          if (/(^|\.)feverup\.com$/i.test(initialParsed.hostname)) {
            applyPartnerCheckoutParams(initialParsed, partner, params);
            return resolveFeverImpactUrl(
              initialParsed.toString(),
              params.canonicalEnglishTitle,
              params.cityName
            );
          }

          // For direct GetYourGuide product URLs, avoid appending `lc=` / `et=` search params.
          if (
            partner.id === 'getyourguide' &&
            /(^|\.)getyourguide\.com$/i.test(initialParsed.hostname)
          ) {
            const resolvedTrackingId = getPartnerTrackingId(
              partner,
              params.trackingIdOverride
            );
            const trackingParamKey =
              params.trackingParamOverride?.trim() ||
              partner.trackingParam ||
              'partner_id';
            if (trackingParamKey && resolvedTrackingId) {
              initialParsed.searchParams.set(trackingParamKey, resolvedTrackingId);
            }
            const safeDate = sanitizeDate(params.selectedDate);
            if (safeDate) {
              initialParsed.searchParams.set('date_from', safeDate);
              initialParsed.searchParams.set('date_to', safeDate);
            }
            const safeGuests = sanitizeGuests(params.guests);
            if (safeGuests) {
              initialParsed.searchParams.set('adults', safeGuests);
            }
            const safeCurrency = sanitizeCurrency(params.selectedCurrency);
            if (safeCurrency) {
              initialParsed.searchParams.set('currency', safeCurrency);
            }
            initialParsed.searchParams.delete('lc');
            initialParsed.searchParams.delete('et');
            return initialParsed.toString();
          }

          applyPartnerCheckoutParams(initialParsed, partner, params);
          return wrapIfNeeded(initialParsed);
        }
      }
    } catch {
      // Fall through cleanly to Priority 2 exact-ticket template.
    }
  }

  // Priority 2: Exact-ticket template URL using canonical English title + city name
  const exactQuery = buildExactTicketQuery(
    params.canonicalEnglishTitle,
    params.cityName,
    params.optionTierLabel
  );

  const mapping = resolveParamMapping(partner);
  const template = partner.exactSearchTemplate?.trim();

  let targetHref = partner.baseSearchUrl;
  if (partner.urlWrapperBase && partner.id === 'fever') {
    const citySlug = slugifyCity(params.cityName);
    targetHref = citySlug
      ? `https://feverup.com/en/${citySlug}`
      : partner.baseSearchUrl;
  } else if (template) {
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
      if (!template || !template.includes('{query}') || partner.urlWrapperBase) {
        url.searchParams.set(queryKey, exactQuery);
      } else if (!url.searchParams.get(queryKey)?.trim()) {
        url.searchParams.set(queryKey, exactQuery);
      }
    }

    applyPartnerCheckoutParams(url, partner, params);
    return wrapIfNeeded(url);
  } catch {
    return null;
  }
}
