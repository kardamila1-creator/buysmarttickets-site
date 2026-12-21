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

export const AWIN_PUBLISHER_ID = 3191311;

export const CUSTOM_ATTRACTION_AFFILIATE_LINKS: Record<string, string> = {};

/**
 * Dynamic fallback search base URLs per active partner program.
 */
export const CUSTOM_PARTNER_BASE_URLS: Record<string, string> = {
  getyourguide: `https://www.getyourguide.com/s/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  klook: `https://www.klook.com/search/result/?${KLOOK_TRACKING_PARAMS}`,
  viator: `https://www.viator.com/searchResults/all?${VIATOR_TRACKING_PARAMS}`,
};
