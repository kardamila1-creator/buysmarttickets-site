/**
 * ============================================================================
 * BUYSMARTTICKETS.COM — AFFILIATE LINK CONFIGURATION
 * ============================================================================
 * All ticket-specific direct product URLs are stored dynamically on each
 * ticket record in `src/data/tickets.json` (`directProductUrl`), never
 * hardcoded by city path, slug, or `-t` ID in source code.
 *
 * `CUSTOM_ATTRACTION_AFFILIATE_LINKS` is retained solely as an empty export
 * for compatibility with `src/utils/routing.ts`.
 * ============================================================================
 */
export const VIATOR_PARTNER_ID = 'P00337266';
export const VIATOR_MCID = '42383';
export const VIATOR_MEDIUM = 'link';
export const VIATOR_TRACKING_PARAMS = `pid=${VIATOR_PARTNER_ID}&mcid=${VIATOR_MCID}&medium=${VIATOR_MEDIUM}`;

export const GETYOURGUIDE_PARTNER_ID = 'JZDJSIG';
export const GETYOURGUIDE_TRACKING_PARAMS = `partner_id=${GETYOURGUIDE_PARTNER_ID}`;

export const KLOOK_PARTNER_ID = '148136';
export const KLOOK_TRACKING_PARAMS = `aid=${KLOOK_PARTNER_ID}`;

export const RAYNA_PROMO_CODE = 'LEONIDAS10';
export const TIQETS_BASE_SEARCH_URL = 'https://www.tiqets.com/en/search/';
export const FEVER_IMPACT_WRAPPER_URL = 'https://fever.pxf.io/L0QrPY';

export const AWIN_PUBLISHER_ID = 3191311;

export const CUSTOM_ATTRACTION_AFFILIATE_LINKS: Record<string, string> = {};

/**
 * Dynamic fallback search base URLs per active partner program.
 */
export const CUSTOM_PARTNER_BASE_URLS: Record<string, string> = {
  getyourguide: `https://www.getyourguide.com/s/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  klook: `https://www.klook.com/search/result/?${KLOOK_TRACKING_PARAMS}`,
  viator: `https://www.viator.com/searchResults/all?${VIATOR_TRACKING_PARAMS}`,
  tiqets: TIQETS_BASE_SEARCH_URL,
  raynatours: `https://www.raynatours.com/search?promo=${RAYNA_PROMO_CODE}`,
  fever: FEVER_IMPACT_WRAPPER_URL,
};

/**
 * Normalizes a canonical English attraction title + city name into a clean
 * ASCII search query so affiliate deep links never leak localized UI text.
 */
export function buildCanonicalEnglishSearchQuery(
  canonicalTitle: string,
  canonicalCity = ''
): string {
  const cleanTitle = canonicalTitle
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanCity = canonicalCity
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleanTitle) return cleanCity;
  if (cleanCity && !cleanTitle.toLowerCase().includes(cleanCity.toLowerCase())) {
    return `${cleanTitle} ${cleanCity}`;
  }
  return cleanTitle;
}

/**
 * Always builds a canonical English affiliate search URL regardless of active UI locale.
 */
export function buildCanonicalAffiliateSearchUrl(
  partnerId: string,
  canonicalEnglishQuery: string,
  canonicalEnglishCity = ''
): string | null {
  const query = buildCanonicalEnglishSearchQuery(
    canonicalEnglishQuery,
    canonicalEnglishCity
  );
  if (!query) return null;
  const encoded = encodeURIComponent(query);
  const pid = partnerId.trim().toLowerCase();
  if (pid === 'getyourguide' || pid === 'gyg') {
    return `https://www.getyourguide.com/s/?q=${encoded}&${GETYOURGUIDE_TRACKING_PARAMS}`;
  }
  if (pid === 'viator') {
    return `https://www.viator.com/searchResults/all?text=${encoded}&${VIATOR_TRACKING_PARAMS}`;
  }
  if (pid === 'klook') {
    return `https://www.klook.com/search/result/?query=${encoded}&${KLOOK_TRACKING_PARAMS}`;
  }
  if (pid === 'tiqets') {
    return `${TIQETS_BASE_SEARCH_URL}?q=${encoded}`;
  }
  if (pid === 'raynatours' || pid === 'rayna') {
    return `https://www.raynatours.com/search?q=${encoded}&promo=${RAYNA_PROMO_CODE}`;
  }
  if (pid === 'fever') {
    const dest = `https://feverup.com/en/search?q=${encoded}`;
    return `${FEVER_IMPACT_WRAPPER_URL}?u=${encodeURIComponent(dest)}`;
  }
  return null;
}
