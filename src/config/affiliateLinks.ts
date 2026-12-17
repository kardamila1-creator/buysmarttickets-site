/**
 * ============================================================================
 * BUYSMARTTICKETS.COM — AFFILIATE LINK CONFIGURATION
 * ============================================================================
 * Paste your own approved affiliate URLs directly below for any attraction ID
 * (for example: from GetYourGuide, Tiqets, Viator, Headout, or Travelpayouts).
 *
 * How it works:
 * 1. Find the attraction ID (e.g. 'athens-acropolis-parthenon', 'paris-louvre-museum',
 *    'rome-colosseum-arena', 'london-tower-of-london', 'barcelona-sagrada-familia').
 * 2. Uncomment or add a line with your full affiliate tracking URL inside quotes.
 * 3. Any attraction NOT listed below automatically builds a tracked partner deep-link
 *    using your live Affiliate Partner IDs saved in the Owner Dashboard.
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

export const CUSTOM_ATTRACTION_AFFILIATE_LINKS: Record<string, string> = {
  // Example:
  // 'athens-acropolis-parthenon': `https://www.getyourguide.com/athens-l91/acropolis-skip-the-line-t12345/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  // 'paris-louvre-museum': 'https://www.tiqets.com/en/paris-attractions-c66746/louvre-museum-p974234/?partner=YOUR_ID',
  // 'rome-colosseum-arena': `https://www.viator.com/tours/Rome/Colosseum-Skip-the-Line/d511-12345?${VIATOR_TRACKING_PARAMS}`,
  // 'tokyo-tokyo-tower-main': `https://www.klook.com/activity/12345-tokyo-tower-admission/?${KLOOK_TRACKING_PARAMS}`,
  // 'barcelona-sagrada-familia': 'https://www.headout.com/sagrada-familia-tickets/?affiliate_id=YOUR_ID',
  // 'london-tower-of-london': `https://www.getyourguide.com/london-l57/tower-of-london-t12345/?${GETYOURGUIDE_TRACKING_PARAMS}`,
};

/**
 * Optional fallback affiliate URLs per partner program (overrides default search base URL).
 * Useful if a network (e.g., Awin, Impact, CJ, Partnerize) gives you a single tracking wrapper URL.
 */
export const CUSTOM_PARTNER_BASE_URLS: Record<string, string> = {
  // Example:
  // tiqets: 'https://www.tiqets.com/en/search/',
  getyourguide: `https://www.getyourguide.com/s/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  klook: `https://www.klook.com/search/result/?${KLOOK_TRACKING_PARAMS}`,
  viator: `https://www.viator.com/searchResults/all?${VIATOR_TRACKING_PARAMS}`,
};
