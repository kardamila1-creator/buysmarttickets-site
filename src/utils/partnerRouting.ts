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
  /** Optional canonical English city name (preferred alias). */
  canonicalEnglishCity?: string;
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

const SUPPORTED_LANGUAGE_MAP: Record<string, string> = {
  en: 'en',
  el: 'el',
  es: 'es',
  de: 'de',
  fr: 'fr',
  it: 'it',
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/;
const LOCALE_CODE_PATTERN = /^[a-z]{2}(?:-[a-zA-Z]{2,4})?$/;
const GYG_CITY_ONLY_PATH_PATTERN = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i;
const GYG_CATEGORY_PATH_PATTERN = /(?:^|\/)[a-z0-9-]+-tc\d+$/i;
const GYG_ORIGIN = 'https://getyourguide.com';
const GYG_SEARCH_BASE = 'https://www.getyourguide.com/s/';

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
  const base = trimmed.split(/[-_]/)[0]?.toLowerCase() || '';
  if (base && Object.prototype.hasOwnProperty.call(SUPPORTED_LANGUAGE_MAP, base)) {
    return SUPPORTED_LANGUAGE_MAP[base];
  }
  if (LOCALE_CODE_PATTERN.test(trimmed)) return base || trimmed.toLowerCase();
  return /^[a-z]{2}$/.test(base) ? base : '';
}

function resolveGetYourGuideLanguage(value?: string): string {
  return sanitizeLanguage(value) || 'en';
}

const KNOWN_AFFILIATE_HOST_PATTERN =
  /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|pelago\.com|bigbustours\.com|gocity\.com|citypass\.com|weekendinitaly\.com|memphistours\.com|amigostours\.com|experiences\.travel\.rakuten\.com|italyxp\.com|voxcity\.com|visitbritainshop\.com|experienceoz\.com\.au|turbopass\.com|goldentours\.com|copenhagencard\.com|paineirascorcovado\.com\.br|cliomusetours\.com|keytours\.gr|krakowdirect\.com|hellotickets\.com|lisboacard\.org|toursandtickets\.com|viennapass\.com|budapestinfo\.hu|dubrovnikpass\.com|praguevisitorpass\.eu|stubhub\.com|berlinwelcomecard\.de|istanbultouristpass\.com|pariscityvision\.com|barcelonaturisme\.com|istanbulwelcomecard\.com|francebillet\.com|todaytix\.com)$/i;

function isKnownAffiliateHost(hostname: string): boolean {
  return KNOWN_AFFILIATE_HOST_PATTERN.test(hostname.trim().toLowerCase());
}

/**
 * Detects bare homepages, generic city landing pages, or category listing pages
 * (such as location-only `-l<id>` or category `-tc<id>` paths) on affiliate
 * partner domains so visitors never land on a wrong city or broken category page.
 * External official venue URLs (non-affiliate hosts) always pass through directly.
 */
export function isGenericCityOrHomepageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return true;
  }

  // Relative direct product path starting with `/` (must not be bare root, search, location-only, or category)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    const cleanRelPath = trimmed.split(/[?#]/)[0]?.replace(/\/+$/, '') || '';
    if (!cleanRelPath) {
      return true;
    }
    if (/^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(cleanRelPath)) {
      return true;
    }
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanRelPath
      )
    ) {
      return true;
    }
    if (
      GYG_CITY_ONLY_PATH_PATTERN.test(cleanRelPath) ||
      GYG_CATEGORY_PATH_PATTERN.test(cleanRelPath)
    ) {
      return true;
    }
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return true;
    }

    // External non-affiliate URLs (e.g. official museum sites) open directly as configured.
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

    // Reject bare root paths
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (!cleanPath) {
      return true;
    }

    // Reject bare locale roots
    if (/^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(cleanPath)) {
      return true;
    }

    // Reject bare search endpoints with no query string
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanPath
      )
    ) {
      return true;
    }

    // Reject bare city/category landing pages with no specific product slug/ID
    const host = parsed.hostname.toLowerCase();
    if (
      host.includes('getyourguide.com') &&
      (GYG_CITY_ONLY_PATH_PATTERN.test(cleanPath) ||
        GYG_CATEGORY_PATH_PATTERN.test(cleanPath))
    ) {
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
      /^\/(?:[a-z]{2}\/)?(?:[a-z-]+-tours|[a-z-]+-activities)$/i.test(cleanPath)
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

function buildCanonicalAttractionCityQuery(
  canonicalEnglishTitle: string,
  canonicalEnglishCity?: string
): string {
  const title = canonicalEnglishTitle.trim();
  const city = canonicalEnglishCity?.trim() || '';
  if (!title) return city;
  if (!city) return title;
  if (title.toLowerCase().includes(city.toLowerCase())) return title;
  return `${title} ${city}`.replace(/\s+/g, ' ').trim();
}

function resolveCanonicalCity(params: PartnerCheckoutParams): string {
  return (params.canonicalEnglishCity || params.cityName || '').trim();
}

function normalizeDirectProductUrl(rawUrl?: string | null): string {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return '';
  return trimmed.replace(/^(https?:\/\/[^/]+)(https?:\/\/)/i, '$2');
}

function appendOrReplaceQueryParams(
  baseUrl: string,
  entries: Array<[string, string]>,
  stripKeys: readonly string[] = []
): string {
  const hashIndex = baseUrl.indexOf('#');
  const hashPart = hashIndex >= 0 ? baseUrl.slice(hashIndex) : '';
  const withoutHash = hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;

  const queryIndex = withoutHash.indexOf('?');
  const pathPart = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const rawQuery = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : '';

  const overrideKeys = new Set(
    [...entries.map(([key]) => key), ...stripKeys].map((key) =>
      key.toLowerCase()
    )
  );
  const mergedPairs: Array<[string, string]> = [];

  if (rawQuery) {
    for (const segment of rawQuery.split('&')) {
      if (!segment) continue;
      const eqIndex = segment.indexOf('=');
      const rawKey = eqIndex >= 0 ? segment.slice(0, eqIndex) : segment;
      let decodedKey = rawKey;
      try {
        decodedKey = decodeURIComponent(rawKey);
      } catch {
        // Keep raw key if malformed percent-encoding exists
      }
      if (!overrideKeys.has(decodedKey.toLowerCase())) {
        const rawVal = eqIndex >= 0 ? segment.slice(eqIndex + 1) : '';
        mergedPairs.push([rawKey, rawVal]);
      }
    }
  }

  for (const [key, value] of entries) {
    if (key && value !== '') {
      mergedPairs.push([encodeURIComponent(key), encodeURIComponent(value)]);
    }
  }

  if (mergedPairs.length === 0) {
    return `${pathPart}${hashPart}`;
  }

  const queryString = mergedPairs.map(([k, v]) => `${k}=${v}`).join('&');
  return `${pathPart}?${queryString}${hashPart}`;
}

function resolveGetYourGuideTracking(
  params: PartnerCheckoutParams
): { trackingParamKey: string; trackingId: string } {
  const gygPartner = getAffiliatePartnerConfig('getyourguide');
  const trackingParamKey =
    (params.partnerId === 'getyourguide'
      ? params.trackingParamOverride?.trim()
      : '') ||
    gygPartner?.trackingParam ||
    'partner_id';
  const trackingId = gygPartner
    ? getPartnerTrackingId(
        gygPartner,
        params.partnerId === 'getyourguide' ? params.trackingIdOverride : undefined
      )
    : '';
  return { trackingParamKey, trackingId };
}

function buildGetYourGuideResilienceEntries(
  params: PartnerCheckoutParams,
  options: { includeQuery: boolean }
): Array<[string, string]> {
  const entries: Array<[string, string]> = [];
  const { trackingParamKey, trackingId } = resolveGetYourGuideTracking(params);
  const safeDate = sanitizeDate(params.selectedDate);
  const safeGuests = sanitizeGuests(params.guests);
  const safeCurrency = sanitizeCurrency(params.selectedCurrency);
  const safeLang = resolveGetYourGuideLanguage(params.language);
  const canonicalQuery = buildCanonicalAttractionCityQuery(
    params.canonicalEnglishTitle,
    resolveCanonicalCity(params)
  );

  if (options.includeQuery && canonicalQuery) {
    entries.push(['q', canonicalQuery]);
  }
  if (trackingParamKey && trackingId) {
    entries.push([trackingParamKey, trackingId]);
  }
  if (safeDate) {
    entries.push(['date_from', safeDate]);
    entries.push(['date_to', safeDate]);
  }
  if (safeGuests) {
    entries.push(['adults', safeGuests]);
  }
  if (safeCurrency) {
    entries.push(['currency', safeCurrency]);
  }
  if (safeLang) {
    entries.push(['lc', safeLang]);
  }

  return entries;
}

/**
 * Targeted, self-healing GetYourGuide search fallback URL for any attraction
 * without a valid `directProductUrl` (or whose `directProductUrl` was cleared
 * or detected as a broken city/category page).
 */
export function buildGetYourGuideFallbackUrl(
  params: Omit<PartnerCheckoutParams, 'partnerId'> & { partnerId?: string }
): string {
  const entries = buildGetYourGuideResilienceEntries(
    {
      ...params,
      partnerId: params.partnerId || 'getyourguide',
    },
    { includeQuery: true }
  );
  return appendOrReplaceQueryParams(GYG_SEARCH_BASE, entries);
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

  for (const [key, value] of Object.entries(partner.trackingParams)) {
    if (key && value !== undefined && value !== '') {
      url.searchParams.set(key, value);
    }
  }

  const resolvedTrackingId = getPartnerTrackingId(
    partner,
    params.trackingIdOverride
  );
  const trackingParamKey =
    params.trackingParamOverride?.trim() || partner.trackingParam;
  if (trackingParamKey && resolvedTrackingId) {
    url.searchParams.set(trackingParamKey, resolvedTrackingId);
  }

  const safeDate = sanitizeDate(params.selectedDate);
  if (safeDate) {
    if (mapping.date) {
      url.searchParams.set(mapping.date, safeDate);
    }
    if (mapping.dateTo) {
      url.searchParams.set(mapping.dateTo, safeDate);
    }
  }

  const safeGuests = sanitizeGuests(params.guests);
  if (safeGuests && mapping.adults) {
    url.searchParams.set(mapping.adults, safeGuests);
  }

  const safeCurrency = sanitizeCurrency(params.selectedCurrency);
  if (safeCurrency && mapping.currency) {
    url.searchParams.set(mapping.currency, safeCurrency);
  }

  const safeLang =
    partner.id === 'getyourguide'
      ? resolveGetYourGuideLanguage(params.language)
      : sanitizeLanguage(params.language);
  if (safeLang && mapping.language) {
    url.searchParams.set(mapping.language, safeLang);
  }

  const promo = params.promoCode?.trim() || partner.defaultPromoCode?.trim() || '';
  if (promo && mapping.promoCode) {
    url.searchParams.set(mapping.promoCode, promo);
  }
}

/**
 * Universal, Self-Healing Checkout URL Builder (zero hardcoding).
 *
 * Rule 1 (Direct external URL): If `directProductUrl` starts with `http://` or
 * `https://`:
 *   - Non-generic external URLs (official museum sites, Tiqets, Klook, Rayna Tours,
 *     etc.) open directly as-is.
 *   - Valid full GetYourGuide product URLs receive dynamic tracking, date, adults,
 *     currency, and `lc` parameters while stripping any `et` or `q` search params.
 *   - Broken/generic city or category URLs (e.g. bare `-l<id>` or `-tc<id>`) are
 *     rejected and self-heal into the targeted search fallback URL.
 *
 * Rule 2 (Direct relative GetYourGuide path): If `directProductUrl` starts with `/`
 * (and is not generic/category):
 *   - Builds `https://getyourguide.com${directProductUrl}` and attaches `partner_id`,
 *     `date_from`, `date_to`, `adults`, `currency`, and `lc` while stripping `et`/`q`.
 *
 * Rule 3 (Smart fallback): When `directProductUrl` is missing, cleared, or invalid,
 * never redirects to a random city or homepage — builds a targeted search URL for
 * that exact canonical English attraction + city (GetYourGuide search fallback
 * or active partner's exact-ticket search template).
 */
export function buildPartnerCheckoutUrl(
  params: PartnerCheckoutParams
): string | null {
  const partner = getAffiliatePartnerConfig(params.partnerId);
  const canonicalCity = resolveCanonicalCity(params);
  const trimmedDirect = normalizeDirectProductUrl(params.directProductUrl);

  // Priority 1: Direct product URL (relative `/` path OR full `http://`/`https://` URL)
  if (trimmedDirect) {
    // Case 1A: Relative GetYourGuide product path starting with `/` (never `//`)
    if (trimmedDirect.startsWith('/') && !trimmedDirect.startsWith('//')) {
      if (!isGenericCityOrHomepageUrl(trimmedDirect)) {
        try {
          const resolvedDirect = new URL(trimmedDirect, GYG_ORIGIN).toString();
          const entries = buildGetYourGuideResilienceEntries(params, {
            includeQuery: false,
          });
          return appendOrReplaceQueryParams(resolvedDirect, entries, ['et', 'q']);
        } catch {
          // Malformed relative path -> fall through cleanly to Rule 3 smart fallback
        }
      }
      // Generic/category relative path (e.g. bare city `-l<id>` or `-tc<id>`) -> self-heal via Rule 3
    } else {
      // Case 1B: Full http:// or https:// URL
      try {
        const initialParsed = new URL(trimmedDirect);
        if (
          initialParsed.protocol === 'https:' ||
          initialParsed.protocol === 'http:'
        ) {
          // Non-affiliate external URLs (official museum sites, etc.) open directly as-is
          if (!isKnownAffiliateHost(initialParsed.hostname)) {
            return trimmedDirect;
          }

          // Unwrap existing pxf.io wrapper to guard against generic inner destinations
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
                  return trimmedDirect;
                }
              } catch {
                // Invalid inner URL -> fall through to Rule 3 smart fallback
              }
            }
          } else if (!isGenericCityOrHomepageUrl(trimmedDirect)) {
            // Fever direct event URLs keep Impact affiliate wrapper
            if (/(^|\.)feverup\.com$/i.test(initialParsed.hostname)) {
              return resolveFeverImpactUrl(
                initialParsed.toString(),
                params.canonicalEnglishTitle,
                canonicalCity
              );
            }

            // Full GetYourGuide product URLs open directly without `q`/`et` search redirect params
            if (/(^|\.)getyourguide\.com$/i.test(initialParsed.hostname)) {
              const entries = buildGetYourGuideResilienceEntries(params, {
                includeQuery: false,
              });
              return appendOrReplaceQueryParams(
                initialParsed.toString(),
                entries,
                ['et', 'q']
              );
            }

            // All other valid external direct URLs (Tiqets, Klook, Rayna Tours, etc.) open as-is
            return trimmedDirect;
          }
        }
      } catch {
        // Malformed URL -> fall through cleanly to Rule 3 smart fallback
      }
    }
  }

  // Priority 2 / Rule 3: Smart Fallback — targeted exact-attraction search URL
  if (!partner || partner.id === 'getyourguide') {
    return buildGetYourGuideFallbackUrl(params);
  }

  // If a ticket had a broken/generic relative or GetYourGuide category URL, self-heal on GetYourGuide
  if (
    trimmedDirect &&
    ((trimmedDirect.startsWith('/') && !trimmedDirect.startsWith('//')) ||
      /getyourguide\.com/i.test(trimmedDirect)) &&
    isGenericCityOrHomepageUrl(trimmedDirect)
  ) {
    return buildGetYourGuideFallbackUrl(params);
  }

  const wrapIfNeeded = (destinationUrl: URL): string => {
    if (partner.urlWrapperBase) {
      return `${partner.urlWrapperBase}?u=${encodeURIComponent(destinationUrl.toString())}`;
    }
    return destinationUrl.toString();
  };

  const exactQuery = buildExactTicketQuery(
    params.canonicalEnglishTitle,
    canonicalCity,
    params.optionTierLabel
  );

  const mapping = resolveParamMapping(partner);
  const template = partner.exactSearchTemplate?.trim();

  let targetHref = partner.baseSearchUrl;
  if (partner.urlWrapperBase && partner.id === 'fever') {
    const citySlug = slugifyCity(canonicalCity);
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
      return buildGetYourGuideFallbackUrl(params);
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
    return buildGetYourGuideFallbackUrl(params);
  }
}
