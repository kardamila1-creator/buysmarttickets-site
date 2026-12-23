import {
  type AffiliatePartnerEntry,
  type DirectProductUrlValidationResult,
  getAffiliatePartnerConfig,
  getPartnerByHostname,
  getPartnerTrackingId,
  isRegisteredAffiliateHost,
  type PartnerParamMapping,
  resolveFeverImpactUrl,
  validateAndNormalizeDirectProductUrl,
} from '../config/affiliatePartners';

export type { DirectProductUrlValidationResult };
export { validateAndNormalizeDirectProductUrl as validatePartnerDirectUrl };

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
  /** Optional monitor health flag; when 'expired', directProductUrl is bypassed cleanly; when 'unavailable', returns null. */
  urlStatus?: 'active' | 'expired' | 'unavailable';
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

function isKnownAffiliateHost(hostname: string): boolean {
  return isRegisteredAffiliateHost(hostname);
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
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:city|destination|experiences|things-to-do)\/(?:\d+(?:-[a-z0-9-]+)?|[a-z0-9-]+)?$/i.test(
        cleanPath
      )
    ) {
      return true;
    }
    if (
      host.includes('tiqets.com') &&
      (/^\/(?:[a-z]{2}\/)?[a-z0-9-]+-attractions-c\d+$/i.test(cleanPath) ||
        /^\/(?:[a-z]{2}\/)?[a-z0-9-]+-tickets-l\d+$/i.test(cleanPath) ||
        /^\/(?:[a-z]{2}\/)?(?:things-to-do|city|category)(?:\/[a-z0-9-]+)?$/i.test(
          cleanPath
        ))
    ) {
      return true;
    }
    if (
      host.includes('raynatours.com') &&
      (/^\/(?:[a-z]{2}\/)?(?:[a-z-]+-tours|[a-z-]+-activities)$/i.test(cleanPath) ||
        /^\/(?:[a-z]{2}\/)?(?:[a-z-]+)\/(?:tours|activities|experiences)$/i.test(
          cleanPath
        ) ||
        /^\/(?:[a-z]{2}\/)?(?:tours|activities|city)$/i.test(cleanPath))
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

const LANDMARK_MATCH_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'your',
  'our',
  'tour',
  'tours',
  'ticket',
  'tickets',
  'pass',
  'passes',
  'entry',
  'skip',
  'line',
  'fast',
  'track',
  'guided',
  'access',
  'admission',
  'audio',
  'guide',
  'timed',
  'mobile',
  'official',
  'combo',
  'experience',
  'reserved',
  'standard',
  'flexible',
  'plus',
  'visit',
  'day',
  'trip',
  'half',
  'full',
  'hour',
  'hours',
  'one',
  'two',
  'three',
  'city',
  'view',
  'views',
  'top',
  'all',
  'new',
  'old',
]);

const AFFILIATE_HOST_FRAGMENTS = [
  'getyourguide',
  'tiqets',
  'klook',
  'viator',
  'musement',
  'civitatis',
  'headout',
  'raynatours',
  'feverup',
  'pxf.io',
];

function normalizeLandmarkText(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractLandmarkKeywords(text: string): string[] {
  const normalized = normalizeLandmarkText(text);
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !LANDMARK_MATCH_STOP_WORDS.has(tok));
}

/**
 * Validates that a candidate `directProductUrl` slug contains at least one core
 * keyword from the attraction's canonical English title or city name (excluding
 * generic stop words). For registered affiliate hosts, only the URL pathname slug
 * is checked; for official external venue sites, hostname + pathname are checked.
 * Prevents wrong-city or unrelated-product redirects across all 36 cities.
 */
export function doesDirectUrlMatchLandmark(
  rawUrl: string,
  canonicalEnglishTitle: string,
  cityName?: string
): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  const cityKeywords = new Set(extractLandmarkKeywords(cityName || ''));
  const titleKeywords = extractLandmarkKeywords(canonicalEnglishTitle).filter(
    (kw) => !cityKeywords.has(kw)
  );
  const keywords =
    titleKeywords.length > 0
      ? Array.from(new Set(titleKeywords))
      : Array.from(
          new Set([
            ...extractLandmarkKeywords(canonicalEnglishTitle),
            ...cityKeywords,
          ])
        );

  // If neither title nor city yields usable keywords, avoid blocking blindly.
  if (keywords.length === 0) return true;

  let slugText = '';
  try {
    const parsed =
      trimmed.startsWith('/') && !trimmed.startsWith('//')
        ? new URL(trimmed, 'https://www.getyourguide.com')
        : new URL(trimmed);

    // Unwrap pxf.io affiliate redirect wrapper if present so we validate the destination slug.
    let targetParsed = parsed;
    if (/(^|\.)pxf\.io$/i.test(parsed.hostname)) {
      const innerU = parsed.searchParams.get('u')?.trim() || '';
      if (innerU) {
        try {
          targetParsed = new URL(innerU);
        } catch {
          return false;
        }
      }
    }

    const hostLower = targetParsed.hostname.toLowerCase();
    const decodedPath = (() => {
      try {
        return decodeURIComponent(targetParsed.pathname);
      } catch {
        return targetParsed.pathname;
      }
    })();

    const isAffiliate =
      AFFILIATE_HOST_FRAGMENTS.some((frag) => hostLower.includes(frag)) ||
      isKnownAffiliateHost(hostLower);

    slugText = isAffiliate ? decodedPath : `${hostLower} ${decodedPath}`;
  } catch {
    return false;
  }

  const haystack = normalizeLandmarkText(slugText);
  if (!haystack) return false;

  const compactHaystack = haystack.replace(/\s+/g, '');
  return keywords.some(
    (keyword) => haystack.includes(keyword) || compactHaystack.includes(keyword)
  );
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
  return trimmed.replace(/^(?:https?:\/\/[^/]+)+(https?:\/\/)/i, '$1');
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
  const seenExistingKeys = new Set<string>();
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
      const lowerKey = decodedKey.toLowerCase();
      if (
        !overrideKeys.has(lowerKey) &&
        !seenExistingKeys.has(lowerKey)
      ) {
        seenExistingKeys.add(lowerKey);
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
  const requestedPartner = getAffiliatePartnerConfig(params.partnerId);
  const isRequestedGyg = requestedPartner?.id === 'getyourguide';
  const trackingParamKey =
    (isRequestedGyg ? params.trackingParamOverride?.trim() : '') ||
    gygPartner?.trackingParam ||
    'partner_id';
  const trackingId = gygPartner
    ? getPartnerTrackingId(
        gygPartner,
        isRequestedGyg ? params.trackingIdOverride : undefined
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

function buildPartnerDirectEnrichmentEntries(
  partner: AffiliatePartnerEntry,
  params: PartnerCheckoutParams,
  allowOverrides: boolean
): Array<[string, string]> {
  const mapping = resolveParamMapping(partner);
  const entries = new Map<string, string>();

  for (const [key, value] of Object.entries(partner.trackingParams)) {
    if (key && value !== undefined && value !== '') {
      entries.set(key, value);
    }
  }

  const resolvedTrackingId = getPartnerTrackingId(
    partner,
    allowOverrides ? params.trackingIdOverride : undefined
  );
  const trackingParamKey =
    (allowOverrides ? params.trackingParamOverride?.trim() : '') ||
    partner.trackingParam;
  if (trackingParamKey && resolvedTrackingId) {
    entries.set(trackingParamKey, resolvedTrackingId);
  }

  const safeDate = sanitizeDate(params.selectedDate);
  if (safeDate) {
    if (mapping.date) entries.set(mapping.date, safeDate);
    if (mapping.dateTo) entries.set(mapping.dateTo, safeDate);
  }

  const safeGuests = sanitizeGuests(params.guests);
  if (safeGuests && mapping.adults) {
    entries.set(mapping.adults, safeGuests);
  }

  const safeCurrency = sanitizeCurrency(params.selectedCurrency);
  if (safeCurrency && mapping.currency) {
    entries.set(mapping.currency, safeCurrency);
  }

  const safeLang =
    partner.id === 'getyourguide'
      ? resolveGetYourGuideLanguage(params.language)
      : sanitizeLanguage(params.language);
  if (safeLang && mapping.language) {
    entries.set(mapping.language, safeLang);
  }

  const promo = params.promoCode?.trim() || partner.defaultPromoCode?.trim() || '';
  if (promo && mapping.promoCode) {
    entries.set(mapping.promoCode, promo);
  }

  return Array.from(entries.entries());
}

function applyPartnerCheckoutParams(
  url: URL,
  partner: AffiliatePartnerEntry,
  params: PartnerCheckoutParams
): void {
  const entries = buildPartnerDirectEnrichmentEntries(partner, params, true);
  for (const [key, value] of entries) {
    if (key && value !== '') {
      url.searchParams.set(key, value);
    }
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

  const REDUNDANT_PARAMS = [
    'et',
    'q',
    'fbclid',
    'gclid',
    'cmp',
    'ranking_uuid',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
  ];

  // Priority 0: If monitor marked ticket as unavailable across all active partners, do not produce a buy URL
  if (params.urlStatus === 'unavailable') {
    return null;
  }

  // Priority 0b: If nightly monitor flagged the ticket URL as expired, bypass directProductUrl to safe GYG search
  if (params.urlStatus === 'expired') {
    return buildGetYourGuideFallbackUrl(params);
  }

  // Priority 1: Direct product URL (relative `/` path OR full `http://`/`https://` URL)
  if (trimmedDirect) {
    const validation = validateAndNormalizeDirectProductUrl(
      trimmedDirect,
      partner?.id
    );

    if (validation.isValid) {
      // Strict global landmark/city keyword safeguard across all 36 cities:
      // never allow a mismatched directProductUrl to send visitors to an unrelated city/attraction.
      if (
        !doesDirectUrlMatchLandmark(
          validation.normalizedUrl,
          params.canonicalEnglishTitle,
          canonicalCity
        )
      ) {
        return buildGetYourGuideFallbackUrl(params);
      }

      // Non-affiliate external URLs (official museum sites, etc.) open directly as-is
      if (validation.isExternalNonPartner) {
        return validation.normalizedUrl;
      }

      // Unwrap existing pxf.io wrapper to guard against generic inner destinations
      try {
        const parsed = new URL(validation.normalizedUrl);
        if (/(^|\.)pxf\.io$/i.test(parsed.hostname)) {
          const innerU = parsed.searchParams.get('u')?.trim() || '';
          if (innerU) {
            try {
              const innerParsed = new URL(innerU);
              if (
                (innerParsed.protocol === 'https:' ||
                  innerParsed.protocol === 'http:') &&
                !isGenericCityOrHomepageUrl(innerParsed.toString()) &&
                doesDirectUrlMatchLandmark(
                  innerParsed.toString(),
                  params.canonicalEnglishTitle,
                  canonicalCity
                )
              ) {
                return validation.normalizedUrl;
              }
              return buildGetYourGuideFallbackUrl(params);
            } catch {
              // Invalid inner URL -> fall through to Rule 3 smart fallback
              return buildGetYourGuideFallbackUrl(params);
            }
          }
        } else {
          // Fever direct event URLs keep Impact affiliate wrapper
          if (/(^|\.)feverup\.com$/i.test(parsed.hostname)) {
            return resolveFeverImpactUrl(
              parsed.toString(),
              params.canonicalEnglishTitle,
              canonicalCity
            );
          }

          // GetYourGuide direct product URLs (relative or full) keep product path, strip et/q/tracking noise
          if (validation.isGetYourGuide || validation.isRelativeGyg) {
            const entries = buildGetYourGuideResilienceEntries(params, {
              includeQuery: false,
            });
            return appendOrReplaceQueryParams(
              parsed.toString(),
              entries,
              REDUNDANT_PARAMS
            );
          }

          // Any other current or future registered affiliate partner direct product URL:
          // resolve the destination host's own partner config so tracking IDs always match
          // the domain, preserve non-conflicting query params & #hash fragments, and enforce HTTPS.
          const destinationPartner =
            (validation.matchedPartnerId &&
              getAffiliatePartnerConfig(validation.matchedPartnerId)) ||
            getPartnerByHostname(parsed.hostname) ||
            partner;

          if (destinationPartner) {
            const allowOverrides =
              !partner || destinationPartner.id === partner.id;
            const entries = buildPartnerDirectEnrichmentEntries(
              destinationPartner,
              params,
              allowOverrides
            );
            const stripList = Array.from(
              new Set([
                ...REDUNDANT_PARAMS,
                ...Array.from(parsed.searchParams.keys()).filter((k) =>
                  k.toLowerCase().startsWith('utm_')
                ),
              ])
            );
            const enrichedHref = appendOrReplaceQueryParams(
              parsed.toString(),
              entries,
              stripList
            );
            if (destinationPartner.urlWrapperBase) {
              return `${destinationPartner.urlWrapperBase}?u=${encodeURIComponent(enrichedHref)}`;
            }
            return enrichedHref;
          }

          return validation.normalizedUrl;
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
