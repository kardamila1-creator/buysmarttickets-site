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
  // Batch 1 — Top Europe Landmarks
  'rome-colosseum-arena': `https://www.getyourguide.com/rome-l33/rome-colosseum-arena-floor-palatine-forum-guided-tour-t217332/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-vatican-sistine': `https://www.getyourguide.com/rome-l33/skip-the-line-vatican-museums-sistine-chapel-ticket-t62214/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-pantheon-rome': `https://www.getyourguide.com/rome-l33/pantheon-rome-fast-track-ticket-and-only-official-audioguide-t122912/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-borghese-gallery': `https://www.getyourguide.com/rome-l33/rome-borghese-gallery-entry-with-skip-the-line-tickets-t636087/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-castel-sant-angelo': `https://www.getyourguide.com/rome-l33/rome-castel-sant-angelo-entry-ticket-digital-audioguide-t476598/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-capitoline-museums': `https://www.getyourguide.com/rome-l33/rome-capitoline-museums-priority-entry-digital-city-guide-t1449402/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-roman-catacombs': `https://www.getyourguide.com/rome-l33/the-catacombs-of-saint-callixtus-guided-tour-t464126/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-st-peters-dome': `https://www.getyourguide.com/rome-l33/st-peter-s-basilica-tour-with-dome-and-crypts-t537240/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'rome-rome-hop-on-bus': `https://www.getyourguide.com/rome-l33/rome-city-sightseeing-hop-on-hop-off-bus-with-audioguide-t50675/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'barcelona-sagrada-familia': `https://www.getyourguide.com/barcelona-l45/sagrada-familia-skip-the-line-ticket-t50027/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-eiffel-tower-summit': `https://www.getyourguide.com/paris-l16/paris-eiffel-tower-2nd-floor-or-summit-access-t403886/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-arc-de-triomphe': `https://www.getyourguide.com/paris-l16/paris-arc-de-triomphe-rooftop-tickets-t66157/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-versailles-palace': `https://www.getyourguide.com/paris-l16/palace-of-versailles-full-access-passport-ticket-t59565/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-paris-catacombs': `https://www.getyourguide.com/paris-l16/paris-catacombs-entry-ticket-and-audio-guide-t66985/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-disneyland-paris': `https://www.getyourguide.com/paris-l16/disneyland-paris-2-parks-ticket-1-2-3-4-5-day-t395320/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-louvre-priority': `https://www.getyourguide.com/louvre-museum-l3224/entry-tickets-tc123/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'paris-sainte-chapelle': `https://www.getyourguide.com/sainte-chapelle-l3229/entry-tickets-tc123/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'venice-doges-palace-skip': `https://www.getyourguide.com/venice-l35/venice-doge-s-palace-reserved-entry-admission-ticket-t451265/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'lisbon-oceanario-lisboa': `https://www.getyourguide.com/lisbon-l42/lisbon-oceanario-de-lisboa-entrance-ticket-t38079/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-london-eye-fast': `https://www.getyourguide.com/london-l57/coca-cola-london-eye-standard-or-fast-track-admission-t170451/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-tower-of-london': `https://www.getyourguide.com/london-l57/london-tower-of-london-and-crown-jewels-exhibition-ticket-t21253/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-the-shard-view': `https://www.getyourguide.com/london-l57/the-view-from-the-shard-experience-t24625/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-madame-tussauds-london': `https://www.getyourguide.com/london-l57/london-madame-tussauds-london-t174429/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-westminster-abbey': `https://www.getyourguide.com/london-l57/london-westminster-abbey-entrance-ticket-t399163/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-st-pauls-cathedral': `https://www.getyourguide.com/london-l57/skip-the-line-st-paul-s-cathedral-with-discounted-admission-t19600/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'london-harry-potter-warner': `https://www.getyourguide.com/london-l57/warner-bros-studio-tour-london-the-making-of-harry-potter-t31392/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  // Batch 3 — Krakow Landmarks & Excursions
  'krakow-auschwitz-birkenau': `https://www.getyourguide.com/krakow-l40/auschwitz-birkenau-museum-t34594/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'krakow-wieliczka-salt-mine': `https://www.getyourguide.com/krakow-l40/wieliczka-salt-mine-tour-from-krakow-t11132/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'krakow-schindler-factory': `https://www.getyourguide.com/krakow-l40/krakow-schindler-s-factory-tour-with-entrance-ticket-t108520/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'krakow-wawel-royal-castle': `https://www.getyourguide.com/krakow-l40/krakow-wawel-castle-skip-the-line-guided-tour-t414337/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  // Batch 2 — Athens Landmarks & Excursions
  'athens-acropolis-parthenon': `https://www.getyourguide.com/athens-l91/athens-acropolis-and-6-archaeological-sites-combo-ticket-t161802/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-ancient-agora': `https://www.getyourguide.com/athens-l91/acropolis-ancient-agora-the-attalos-museum-tour-t65156/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-temple-of-zeus': `https://www.getyourguide.com/athens-l91/athens-temple-of-olympian-zeus-entrance-ticket-t792344/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-delphi-day-trip': `https://www.getyourguide.com/athens-l91/day-tour-to-delphi-from-athens-t85056/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-national-archaeological-museum': `https://www.getyourguide.com/athens-l91/athens-national-archaeological-museum-ticket-w-opt-audio-t411122/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-acropolis-museum': `https://www.getyourguide.com/athens-l91/athens-acropolis-museum-ticket-with-audio-guide-t414468/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-panathenaic-stadium': `https://www.getyourguide.com/athens-l91/panathenaic-stadium-athens-highlights-guided-walking-tour-t1420973/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-saronic-three-islands': `https://www.getyourguide.com/athens-l91/full-day-tour-of-the-saronic-islands-from-athens-t5991/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-cape-sounion-sunset': `https://www.getyourguide.com/athens-l91/athens-cape-sounion-poseidon-temple-sunset-half-day-trip-t212919/?${GETYOURGUIDE_TRACKING_PARAMS}`,
  'athens-athens-food-walk': `https://www.getyourguide.com/athens-l91/athens-street-food-tasting-tour-t399343/?${GETYOURGUIDE_TRACKING_PARAMS}`,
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
