/**
 * ============================================================================
 * BUYSMARTTICKETS.COM — AUTONOMOUS AFFILIATE PARTNER REGISTRY & ROUTING ENGINE
 * ============================================================================
 * Permanent, zero-maintenance rules:
 * 1. Extensible Partner Registry (`AFFILIATE_PARTNERS`) for all 43 providers.
 *    Unknown future `partnerId` values are safely treated as `isActive: false`.
 * 2. Customer-First, Profit-Second Universal Ranking (`resolveBestBookingOption`):
 *    - Step 1: Active Filter (`isActive === true` in registry)
 *    - Step 2: Lowest Price (ascending, with €0.50 rounding tolerance)
 *    - Step 3: Highest Commission Rate (descending)
 *    - Step 4: Longest Cookie Duration (descending)
 * 3. Dynamic Automatic Fallback: When zero active providers exist in `options`,
 *    dynamically routes to the highest-ranking active partner (commissionRate
 *    desc, cookieDays desc) using `itemTitle` + `cityName` search query.
 * ============================================================================
 */

import { getCentralPartnerSetting, PARTNER_SETTINGS } from './partnerSettings';

export const PRICE_TOLERANCE_EUR = 0.5;

export interface PartnerParamMapping {
  query?: string;
  date?: string;
  dateTo?: string;
  adults?: string;
  language?: string;
  promoCode?: string;
}

export interface AffiliatePartnerEntry {
  id: string;
  name: string;
  isActive: boolean;
  commissionRate: number;
  cookieDays: number;
  trackingParams: Record<string, string>;
  baseSearchUrl: string;
  searchQueryParam: string;
  exactSearchTemplate?: string;
  /** Optional affiliate redirect wrapper (e.g. Impact pxf.io link) accepting `?u=<encoded_destination_url>`. */
  urlWrapperBase?: string;
  trackingParam?: string;
  trackingId?: string;
  envTrackingKey?: string;
  defaultPromoCode?: string;
  paramMapping?: PartnerParamMapping;
  promoHint?: string;
  isGlobalFallback?: boolean;
}

export interface TicketOptionCandidate {
  partnerId: string;
  price?: number;
  priceEur?: number;
  url?: string;
}

export interface ResolvedBestBookingOption<
  T extends TicketOptionCandidate = TicketOptionCandidate,
> {
  partner: AffiliatePartnerEntry;
  url: string;
  price: number | null;
  isFallback: boolean;
  matchedOption?: T;
}

export const AFFILIATE_PARTNERS: Record<string, AffiliatePartnerEntry> = {
  // ===========================================================================
  // APPROVED ACTIVE PARTNERS (isActive: true)
  // ===========================================================================
  getyourguide: {
    id: 'getyourguide',
    name: 'GetYourGuide',
    isActive: true,
    commissionRate: 8.0,
    cookieDays: 31,
    trackingParam: PARTNER_SETTINGS.getyourguide.trackingParam,
    trackingId: PARTNER_SETTINGS.getyourguide.trackingId,
    envTrackingKey: PARTNER_SETTINGS.getyourguide.envKey,
    trackingParams: PARTNER_SETTINGS.getyourguide.trackingId
      ? {
          [PARTNER_SETTINGS.getyourguide.trackingParam]:
            PARTNER_SETTINGS.getyourguide.trackingId,
        }
      : {},
    baseSearchUrl: 'https://www.getyourguide.com/s/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.getyourguide.com/s/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date_from',
      dateTo: 'date_to',
      adults: 'adults',
      language: 'lc',
    },
  },
  viator: {
    id: 'viator',
    name: 'Viator (Tripadvisor)',
    isActive: true,
    commissionRate: 8.0,
    cookieDays: 30,
    trackingParam: PARTNER_SETTINGS.viator.trackingParam,
    trackingId: PARTNER_SETTINGS.viator.trackingId,
    envTrackingKey: PARTNER_SETTINGS.viator.envKey,
    trackingParams: {
      ...(PARTNER_SETTINGS.viator.trackingId
        ? {
            [PARTNER_SETTINGS.viator.trackingParam]:
              PARTNER_SETTINGS.viator.trackingId,
          }
        : {}),
      ...(PARTNER_SETTINGS.viator.extraTrackingParams || {}),
    },
    baseSearchUrl: 'https://www.viator.com/searchResults/all',
    searchQueryParam: 'text',
    exactSearchTemplate: 'https://www.viator.com/searchResults/all?text={query}',
    paramMapping: {
      query: 'text',
      date: 'startDate',
      dateTo: 'endDate',
      adults: 'adults',
      language: 'locale',
    },
  },
  klook: {
    id: 'klook',
    name: 'Klook',
    isActive: true,
    commissionRate: 5.0,
    cookieDays: 30,
    trackingParam: PARTNER_SETTINGS.klook.trackingParam,
    trackingId: PARTNER_SETTINGS.klook.trackingId,
    envTrackingKey: PARTNER_SETTINGS.klook.envKey,
    trackingParams: PARTNER_SETTINGS.klook.trackingId
      ? {
          [PARTNER_SETTINGS.klook.trackingParam]:
            PARTNER_SETTINGS.klook.trackingId,
        }
      : {},
    baseSearchUrl: 'https://www.klook.com/search/result/',
    searchQueryParam: 'query',
    exactSearchTemplate: 'https://www.klook.com/search/result/?query={query}',
    paramMapping: {
      query: 'query',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      language: 'lang',
    },
  },

  // ===========================================================================
  // PENDING / INACTIVE PARTNERS (isActive: false until approved)
  // ===========================================================================
  tiqets: {
    id: 'tiqets',
    name: 'Tiqets',
    isActive: false,
    commissionRate: 7.5,
    cookieDays: 30,
    trackingParam: PARTNER_SETTINGS.tiqets.trackingParam,
    trackingId: PARTNER_SETTINGS.tiqets.trackingId,
    envTrackingKey: PARTNER_SETTINGS.tiqets.envKey,
    trackingParams: PARTNER_SETTINGS.tiqets.trackingId
      ? {
          [PARTNER_SETTINGS.tiqets.trackingParam]:
            PARTNER_SETTINGS.tiqets.trackingId,
        }
      : {},
    baseSearchUrl: 'https://www.tiqets.com/en/search/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.tiqets.com/en/search/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      language: 'lang',
    },
  },
  musement: {
    id: 'musement',
    name: 'TUI Musement',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 30,
    trackingParam: 'aid',
    envTrackingKey: 'VITE_MUSEMENT_AFFILIATE_ID',
    trackingParams: {},
    baseSearchUrl: 'https://www.musement.com/us/search/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.musement.com/us/search/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      language: 'lang',
    },
  },
  civitatis: {
    id: 'civitatis',
    name: 'Civitatis',
    isActive: false,
    commissionRate: 9.5,
    cookieDays: 30,
    trackingParam: 'aid',
    envTrackingKey: 'VITE_CIVITATIS_AFFILIATE_ID',
    trackingParams: {},
    baseSearchUrl: 'https://www.civitatis.com/en/search/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.civitatis.com/en/search/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      language: 'lang',
    },
  },
  headout: {
    id: 'headout',
    name: 'Headout',
    isActive: false,
    commissionRate: 12.0,
    cookieDays: 30,
    trackingParam: 'affiliate',
    envTrackingKey: 'VITE_HEADOUT_AFFILIATE_ID',
    trackingParams: {},
    baseSearchUrl: 'https://www.headout.com/search/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.headout.com/search/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      language: 'lang',
    },
  },
  pelago: {
    id: 'pelago',
    name: 'Pelago (Singapore Airlines)',
    isActive: false,
    commissionRate: 9.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.pelago.com/',
    searchQueryParam: 'q',
  },
  fever: {
    id: 'fever',
    name: 'Fever',
    isActive: true,
    commissionRate: 7.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://feverup.com/en/search',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://feverup.com/en/search?q={query}',
    urlWrapperBase: `https://${'fever.pxf.io/L0QrPY'}`,
    paramMapping: {
      query: 'q',
      date: 'date',
      adults: 'adults',
      language: 'lang',
    },
    isGlobalFallback: false,
  },
  bigbus: {
    id: 'bigbus',
    name: 'Big Bus & Sightseeing',
    isActive: false,
    commissionRate: 10.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.bigbustours.com/',
    searchQueryParam: 'q',
  },
  gocity: {
    id: 'gocity',
    name: 'Go City',
    isActive: false,
    commissionRate: 6.5,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://gocity.com/en',
    searchQueryParam: 'q',
  },
  citypassus: {
    id: 'citypassus',
    name: 'CityPASS North America',
    isActive: false,
    commissionRate: 8.5,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://www.citypass.com/',
    searchQueryParam: 'q',
  },
  weekenditaly: {
    id: 'weekenditaly',
    name: 'Weekend in Italy',
    isActive: false,
    commissionRate: 12.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.weekendinitaly.com/',
    searchQueryParam: 'q',
  },
  memphistours: {
    id: 'memphistours',
    name: 'Memphis & Atlas Tours',
    isActive: false,
    commissionRate: 12.5,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://www.memphistours.com/',
    searchQueryParam: 'q',
  },
  spaintop: {
    id: 'spaintop',
    name: 'SpainTOP / Amigos',
    isActive: false,
    commissionRate: 11.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.amigostours.com/',
    searchQueryParam: 'q',
  },
  rakutentravel: {
    id: 'rakutentravel',
    name: 'Rakuten Travel Experiences',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://experiences.travel.rakuten.com/',
    searchQueryParam: 'q',
  },
  italyxp: {
    id: 'italyxp',
    name: 'ItalyXP',
    isActive: false,
    commissionRate: 11.5,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://www.italyxp.com/en',
    searchQueryParam: 'q',
  },
  voxcity: {
    id: 'voxcity',
    name: 'Vox City',
    isActive: false,
    commissionRate: 14.0,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://www.voxcity.com/',
    searchQueryParam: 'q',
  },
  visitbritain: {
    id: 'visitbritain',
    name: 'VisitBritain Shop',
    isActive: false,
    commissionRate: 8.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.visitbritainshop.com/',
    searchQueryParam: 'q',
  },
  experienceoz: {
    id: 'experienceoz',
    name: 'Experience Oz',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.experienceoz.com.au/',
    searchQueryParam: 'q',
  },
  turbopass: {
    id: 'turbopass',
    name: 'Turbopass Europe',
    isActive: false,
    commissionRate: 10.0,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://www.turbopass.com/',
    searchQueryParam: 'q',
  },
  goldentours: {
    id: 'goldentours',
    name: 'Golden Tours UK',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.goldentours.com/',
    searchQueryParam: 'q',
  },
  copenhagencard: {
    id: 'copenhagencard',
    name: 'Copenhagen Card & Tivoli',
    isActive: false,
    commissionRate: 9.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://copenhagencard.com/',
    searchQueryParam: 'q',
  },
  despegarlatam: {
    id: 'despegarlatam',
    name: 'Turismo City / Rio Oficial',
    isActive: false,
    commissionRate: 10.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.paineirascorcovado.com.br/',
    searchQueryParam: 'q',
  },
  cliomuse: {
    id: 'cliomuse',
    name: 'Clio Muse Tours',
    isActive: false,
    commissionRate: 15.0,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://cliomusetours.com/',
    searchQueryParam: 'q',
  },
  keytours: {
    id: 'keytours',
    name: 'Keytours Greece',
    isActive: false,
    commissionRate: 12.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.keytours.gr/',
    searchQueryParam: 'q',
  },
  krakowdirect: {
    id: 'krakowdirect',
    name: 'Kraków Direct',
    isActive: false,
    commissionRate: 12.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://krakowdirect.com/',
    searchQueryParam: 'q',
  },
  raynatours: {
    id: 'raynatours',
    name: 'Rayna Tours UAE',
    isActive: true,
    commissionRate: 10.0,
    cookieDays: 30,
    trackingParam: PARTNER_SETTINGS.raynatours.trackingParam,
    trackingId: PARTNER_SETTINGS.raynatours.trackingId,
    envTrackingKey: PARTNER_SETTINGS.raynatours.envKey,
    trackingParams: PARTNER_SETTINGS.raynatours.trackingId
      ? {
          [PARTNER_SETTINGS.raynatours.trackingParam]:
            PARTNER_SETTINGS.raynatours.trackingId,
        }
      : {},
    baseSearchUrl: 'https://www.raynatours.com/search',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.raynatours.com/search?q={query}',
    defaultPromoCode: 'LEONIDAS10',
    paramMapping: {
      query: 'q',
      date: 'date',
      adults: 'adults',
      language: 'lang',
      promoCode: 'promo',
    },
    promoHint: 'Use code LEONIDAS10 for 10% OFF',
    isGlobalFallback: false,
  },
  hellotickets: {
    id: 'hellotickets',
    name: 'Hellotickets',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.hellotickets.com/',
    searchQueryParam: 'q',
  },
  lisboacard: {
    id: 'lisboacard',
    name: 'Lisboa Card & Boost',
    isActive: false,
    commissionRate: 11.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.lisboacard.org/',
    searchQueryParam: 'q',
  },
  toursandtickets: {
    id: 'toursandtickets',
    name: 'Tours & Tickets NL',
    isActive: false,
    commissionRate: 12.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.toursandtickets.com/en/',
    searchQueryParam: 'q',
  },
  viennapass: {
    id: 'viennapass',
    name: 'Vienna PASS Official',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://www.viennapass.com/',
    searchQueryParam: 'q',
  },
  budapestcard: {
    id: 'budapestcard',
    name: 'Budapest Card & Baths',
    isActive: false,
    commissionRate: 11.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.budapestinfo.hu/',
    searchQueryParam: 'q',
  },
  dubrovnikpass: {
    id: 'dubrovnikpass',
    name: 'Dubrovnik Pass & Adriatic',
    isActive: false,
    commissionRate: 10.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.dubrovnikpass.com/',
    searchQueryParam: 'q',
  },
  praguevisitor: {
    id: 'praguevisitor',
    name: 'Prague Visitor Pass',
    isActive: false,
    commissionRate: 11.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://praguevisitorpass.eu/',
    searchQueryParam: 'q',
  },
  stubhub: {
    id: 'stubhub',
    name: 'StubHub International',
    isActive: false,
    commissionRate: 9.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.stubhub.com/find/',
    searchQueryParam: 'q',
  },
  visitberlin: {
    id: 'visitberlin',
    name: 'Berlin WelcomeCard',
    isActive: false,
    commissionRate: 9.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.berlinwelcomecard.de/en',
    searchQueryParam: 'q',
  },
  istanbulpass: {
    id: 'istanbulpass',
    name: 'Istanbul Tourist Pass',
    isActive: false,
    commissionRate: 15.0,
    cookieDays: 45,
    trackingParams: {},
    baseSearchUrl: 'https://istanbultouristpass.com/',
    searchQueryParam: 'q',
  },
  pariscityvision: {
    id: 'pariscityvision',
    name: 'Paris City Vision',
    isActive: false,
    commissionRate: 11.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.pariscityvision.com/en',
    searchQueryParam: 'q',
  },
  barcelonaturisme: {
    id: 'barcelonaturisme',
    name: 'Barcelona Turisme Shop',
    isActive: false,
    commissionRate: 9.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.barcelonaturisme.com/',
    searchQueryParam: 'q',
  },
  istanbulwelcome: {
    id: 'istanbulwelcome',
    name: 'Istanbul Welcome Card',
    isActive: false,
    commissionRate: 12.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.istanbulwelcomecard.com/',
    searchQueryParam: 'q',
  },
  comedieparis: {
    id: 'comedieparis',
    name: 'France Billet / Paris Passes',
    isActive: false,
    commissionRate: 8.5,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.francebillet.com/',
    searchQueryParam: 'q',
  },
  todaytix: {
    id: 'todaytix',
    name: 'TodayTix',
    isActive: false,
    commissionRate: 9.0,
    cookieDays: 30,
    trackingParams: {},
    baseSearchUrl: 'https://www.todaytix.com/',
    searchQueryParam: 'q',
  },
};

export const AFFILIATE_PARTNERS_CONFIG = AFFILIATE_PARTNERS;

export const PARTNER_ALIASES: Record<string, string> = {
  rayna: 'raynatours',
};

export const AFFILIATE_PARTNERS_LIST: AffiliatePartnerEntry[] =
  Object.values(AFFILIATE_PARTNERS);

export const ACTIVE_AFFILIATE_PARTNERS: AffiliatePartnerEntry[] =
  AFFILIATE_PARTNERS_LIST.filter((partner) => partner.isActive === true);

export function getAffiliatePartnerConfig(
  partnerId: string
): AffiliatePartnerEntry | undefined {
  if (!partnerId || typeof partnerId !== 'string') return undefined;
  const normalized = partnerId.trim().toLowerCase();
  if (!normalized) return undefined;
  const canonicalId = Object.prototype.hasOwnProperty.call(
    PARTNER_ALIASES,
    normalized
  )
    ? PARTNER_ALIASES[normalized]
    : normalized;
  return Object.prototype.hasOwnProperty.call(AFFILIATE_PARTNERS, canonicalId)
    ? AFFILIATE_PARTNERS[canonicalId]
    : undefined;
}

/**
 * Resolves the registered affiliate partner config whose base hostname matches
 * the given URL hostname (e.g. `www.klook.com` -> `AFFILIATE_PARTNERS.klook`).
 */
export function getPartnerByHostname(
  hostname: string
): AffiliatePartnerEntry | undefined {
  const normalized = hostname.trim().toLowerCase().replace(/^www\./, '');
  if (!normalized) return undefined;
  for (const entry of AFFILIATE_PARTNERS_LIST) {
    for (const candidate of [entry.baseSearchUrl, entry.exactSearchTemplate]) {
      if (!candidate) continue;
      try {
        const entryHost = new URL(candidate).hostname
          .toLowerCase()
          .replace(/^www\./, '');
        if (
          entryHost &&
          (normalized === entryHost || normalized.endsWith(`.${entryHost}`))
        ) {
          return entry;
        }
      } catch {
        // Ignore malformed template URLs
      }
    }
  }
  return undefined;
}

/**
 * Resolves a partner's public tracking ID from Vite env overrides first,
 * falling back cleanly to the registry entry's static trackingId / trackingParams.
 */
export function getPartnerTrackingId(
  partner: AffiliatePartnerEntry,
  overrideId?: string
): string {
  const cleanOverride = overrideId?.trim();
  if (cleanOverride) return cleanOverride;

  const central = getCentralPartnerSetting(partner.id);
  const envKey = central?.envKey || partner.envTrackingKey;
  if (envKey) {
    const envObj =
      typeof import.meta !== 'undefined'
        ? (import.meta as { env?: Record<string, string | undefined> }).env
        : undefined;
    const envVal = envObj?.[envKey]?.trim();
    if (envVal) return envVal;
  }

  if (central?.trackingId?.trim()) {
    return central.trackingId.trim();
  }

  if (partner.trackingId?.trim()) {
    return partner.trackingId.trim();
  }

  if (partner.trackingParam && partner.trackingParams[partner.trackingParam]) {
    return partner.trackingParams[partner.trackingParam].trim();
  }

  return '';
}

/**
 * Auto-handles unknown future partners safely by returning `false`.
 * Automatically treats any registered partner as active when configured via
 * `isActive: true` OR when a real central/env tracking ID is provided.
 */
export function isAffiliatePartnerActive(partnerId: string): boolean {
  if (!partnerId || typeof partnerId !== 'string') return false;
  const partner = getAffiliatePartnerConfig(partnerId);
  if (!partner) return false;
  if (partner.isActive === true) return true;
  const resolvedId = getPartnerTrackingId(partner);
  return Boolean(resolvedId && !/^bst_/i.test(resolvedId));
}

/**
 * Cleanly injects `trackingParams` onto a validated http(s) URL using `new URL()`
 * and `searchParams.set()`.
 */
export function appendTrackingParams(
  rawUrl: string,
  trackingParams: Record<string, string>
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }

    for (const [key, value] of Object.entries(trackingParams)) {
      if (key && value !== undefined && value !== '') {
        parsed.searchParams.set(key, value);
      }
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

function slugifyCityForUrl(cityName: string): string {
  return cityName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const STATIC_KNOWN_PARTNER_HOST_PATTERN =
  /(?:^|\.)(?:getyourguide\.com|viator\.com|klook\.com|tiqets\.com|raynatours\.com|feverup\.com|pxf\.io|musement\.com|civitatis\.com|headout\.com|pelago\.com|bigbustours\.com|gocity\.com|citypass\.com|weekendinitaly\.com|memphistours\.com|amigostours\.com|experiences\.travel\.rakuten\.com|italyxp\.com|voxcity\.com|visitbritainshop\.com|experienceoz\.com\.au|turbopass\.com|goldentours\.com|copenhagencard\.com|paineirascorcovado\.com\.br|cliomusetours\.com|keytours\.gr|krakowdirect\.com|hellotickets\.com|lisboacard\.org|toursandtickets\.com|viennapass\.com|budapestinfo\.hu|dubrovnikpass\.com|praguevisitorpass\.eu|stubhub\.com|berlinwelcomecard\.de|istanbultouristpass\.com|pariscityvision\.com|barcelonaturisme\.com|istanbulwelcomecard\.com|francebillet\.com|todaytix\.com)$/i;

const KNOWN_PARTNER_HOST_PATTERN = STATIC_KNOWN_PARTNER_HOST_PATTERN;

const REDUNDANT_DIRECT_QUERY_KEYS = new Set([
  'et',
  'q',
  'fbclid',
  'gclid',
  'cmp',
  'ranking_uuid',
  'currency',
  'curr',
]);

function isRedundantQueryKey(key: string): boolean {
  const lower = key.toLowerCase();
  return REDUNDANT_DIRECT_QUERY_KEYS.has(lower) || lower.startsWith('utm_');
}

function getRegisteredPartnerHostnames(): Set<string> {
  const hosts = new Set<string>();
  for (const entry of AFFILIATE_PARTNERS_LIST) {
    for (const candidate of [entry.baseSearchUrl, entry.exactSearchTemplate]) {
      if (!candidate) continue;
      try {
        const host = new URL(candidate).hostname
          .toLowerCase()
          .replace(/^www\./, '');
        if (host) hosts.add(host);
      } catch {
        // Ignore malformed template URLs
      }
    }
  }
  return hosts;
}

/**
 * Dynamically detects whether a hostname belongs to any known or newly
 * registered affiliate partner (zero extra edits needed when adding future partners).
 */
export function isRegisteredAffiliateHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase().replace(/^www\./, '');
  if (!normalized) return false;
  if (STATIC_KNOWN_PARTNER_HOST_PATTERN.test(normalized)) return true;
  const dynamicHosts = getRegisteredPartnerHostnames();
  for (const host of dynamicHosts) {
    if (normalized === host || normalized.endsWith(`.${host}`)) return true;
  }
  return false;
}

export interface DirectProductUrlValidationResult {
  isValid: boolean;
  normalizedUrl: string;
  isRelativeGyg: boolean;
  isGetYourGuide: boolean;
  isExternalNonPartner: boolean;
  matchedPartnerId?: string;
  reason?: string;
}

function isBarePartnerHomepageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    const cleanRel = trimmed.split(/[?#]/)[0]?.replace(/\/+$/, '') || '';
    if (!cleanRel) return true;
    if (/^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(cleanRel)) return true;
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanRel
      )
    ) {
      return true;
    }
    if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i.test(cleanRel)) {
      return true;
    }
    if (/(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(cleanRel)) {
      return true;
    }
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return true;
    }
    // External non-partner URLs are kept untouched if explicitly passed by caller.
    if (!isRegisteredAffiliateHost(parsed.hostname)) {
      return false;
    }
    const hasSearchQuery = ['q', 'query', 'text', 's', 'search', 'keyword'].some(
      (k) => Boolean(parsed.searchParams.get(k)?.trim())
    );
    if (hasSearchQuery) return false;
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (!cleanPath || /^\/[a-z]{2}(?:-[a-z]{2})?$/i.test(cleanPath)) {
      return true;
    }
    if (
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        cleanPath
      )
    ) {
      return true;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host.includes('getyourguide.com') &&
      (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?[a-z0-9-]+-l\d+$/i.test(cleanPath) ||
        /(?:^|\/)[a-z0-9-]+-tc\d+$/i.test(cleanPath))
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

/**
 * Universal validation & normalization rule for any current or future partner's
 * `directProductUrl`. Ensures bare homepages, search pages, city-only (`-l<id>`),
 * and category (`-tc<id>`) links are rejected, duplicate host prefixes are stripped,
 * and redundant search/tracking query parameters (`et`, `q`, `utm_*`, `fbclid`, `gclid`)
 * are cleaned before affiliate enrichment.
 */
export function validateAndNormalizeDirectProductUrl(
  rawUrl?: string | null,
  partnerId?: string
): DirectProductUrlValidationResult {
  const trimmed = String(rawUrl || '')
    .trim()
    .replace(/^(?:https?:\/\/[^/]+)+(https?:\/\/)/i, '$1');

  if (!trimmed) {
    return {
      isValid: false,
      normalizedUrl: '',
      isRelativeGyg: false,
      isGetYourGuide: false,
      isExternalNonPartner: false,
      reason: 'empty',
    };
  }

  const isRelative = trimmed.startsWith('/') && !trimmed.startsWith('//');
  const partner = partnerId ? getAffiliatePartnerConfig(partnerId) : undefined;

  if (isRelative) {
    if (isBarePartnerHomepageUrl(trimmed)) {
      return {
        isValid: false,
        normalizedUrl: '',
        isRelativeGyg: false,
        isGetYourGuide: false,
        isExternalNonPartner: false,
        reason: 'generic_or_category_relative_path',
      };
    }

    const isGyg = !partner || partner.id === 'getyourguide';
    const baseOrigin = isGyg
      ? 'https://getyourguide.com'
      : (() => {
          try {
            return new URL(partner.baseSearchUrl).origin;
          } catch {
            return 'https://getyourguide.com';
          }
        })();

    try {
      const parsed = new URL(trimmed, baseOrigin);
      parsed.protocol = 'https:';
      const seenKeys = new Set<string>();
      const cleaned = new URLSearchParams();
      for (const [k, v] of parsed.searchParams.entries()) {
        const lower = k.toLowerCase();
        if (isRedundantQueryKey(lower) || seenKeys.has(lower)) continue;
        seenKeys.add(lower);
        cleaned.append(k, v);
      }
      parsed.search = cleaned.toString();
      return {
        isValid: true,
        normalizedUrl: parsed.toString(),
        isRelativeGyg: isGyg,
        isGetYourGuide: isGyg,
        isExternalNonPartner: false,
        matchedPartnerId: isGyg ? 'getyourguide' : partner?.id,
      };
    } catch {
      return {
        isValid: false,
        normalizedUrl: '',
        isRelativeGyg: false,
        isGetYourGuide: false,
        isExternalNonPartner: false,
        reason: 'malformed_relative_path',
      };
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        isValid: false,
        normalizedUrl: '',
        isRelativeGyg: false,
        isGetYourGuide: false,
        isExternalNonPartner: false,
        reason: 'unsupported_protocol',
      };
    }

    if (parsed.username || parsed.password) {
      return {
        isValid: false,
        normalizedUrl: '',
        isRelativeGyg: false,
        isGetYourGuide: false,
        isExternalNonPartner: false,
        reason: 'embedded_credentials_not_allowed',
      };
    }

    const isKnownHost = isRegisteredAffiliateHost(parsed.hostname);
    if (!isKnownHost) {
      if (parsed.protocol !== 'https:') {
        return {
          isValid: false,
          normalizedUrl: '',
          isRelativeGyg: false,
          isGetYourGuide: false,
          isExternalNonPartner: true,
          reason: 'insecure_external_protocol',
        };
      }
      return {
        isValid: true,
        normalizedUrl: parsed.toString(),
        isRelativeGyg: false,
        isGetYourGuide: false,
        isExternalNonPartner: true,
      };
    }

    // Always enforce HTTPS for registered affiliate partner domains.
    parsed.protocol = 'https:';

    const isSearchListing =
      /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:s|search|search\/result|searchResults\/all)$/i.test(
        parsed.pathname.replace(/\/+$/, '')
      );
    if (isSearchListing || isBarePartnerHomepageUrl(trimmed)) {
      return {
        isValid: false,
        normalizedUrl: '',
        isRelativeGyg: false,
        isGetYourGuide: false,
        isExternalNonPartner: false,
        reason: 'search_or_generic_listing_url',
      };
    }

    const seenKeys = new Set<string>();
    const cleaned = new URLSearchParams();
    for (const [k, v] of parsed.searchParams.entries()) {
      const lower = k.toLowerCase();
      if (isRedundantQueryKey(lower) || seenKeys.has(lower)) continue;
      seenKeys.add(lower);
      cleaned.append(k, v);
    }
    parsed.search = cleaned.toString();

    const isGyg = /(^|\.)getyourguide\.com$/i.test(parsed.hostname);
    const matchedPartner = getPartnerByHostname(parsed.hostname);
    return {
      isValid: true,
      normalizedUrl: parsed.toString(),
      isRelativeGyg: false,
      isGetYourGuide: isGyg,
      isExternalNonPartner: false,
      matchedPartnerId: matchedPartner?.id || (isGyg ? 'getyourguide' : partner?.id),
    };
  } catch {
    return {
      isValid: false,
      normalizedUrl: '',
      isRelativeGyg: false,
      isGetYourGuide: false,
      isExternalNonPartner: false,
      reason: 'malformed_url',
    };
  }
}

/**
 * Wraps a specific Fever event or city/search URL with Impact's `https://fever.pxf.io/L0QrPY`
 * tracking link. Never puts raw non-URL text into `?u=`.
 */
export function resolveFeverImpactUrl(
  rawUrl?: string,
  itemTitle = '',
  cityName = ''
): string {
  const impactBase = `https://${'fever.pxf.io/L0QrPY'}`;
  const buildFeverDestinationFallback = (): string => {
    const citySlug = slugifyCityForUrl(cityName);
    const query = [itemTitle.trim(), cityName.trim()]
      .filter(Boolean)
      .join(' ')
      .trim();
    const dest = new URL(
      citySlug
        ? `https://feverup.com/en/${citySlug}`
        : 'https://feverup.com/en/search'
    );
    if (query) {
      dest.searchParams.set('q', query);
    }
    return `${impactBase}?u=${encodeURIComponent(dest.toString())}`;
  };

  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) {
    return itemTitle.trim() || cityName.trim()
      ? buildFeverDestinationFallback()
      : impactBase;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return itemTitle.trim() || cityName.trim()
        ? buildFeverDestinationFallback()
        : impactBase;
    }

    if (/(^|\.)pxf\.io$/i.test(parsed.hostname)) {
      const innerU = parsed.searchParams.get('u')?.trim() || '';
      if (innerU) {
        try {
          const innerUrl = new URL(innerU);
          if (innerUrl.protocol === 'https:' || innerUrl.protocol === 'http:') {
            return parsed.toString();
          }
        } catch {
          // Inner `u` was plain text (invalid redirect target); rebuild proper destination URL.
          return buildFeverDestinationFallback();
        }
      }
      return itemTitle.trim() || cityName.trim()
        ? buildFeverDestinationFallback()
        : parsed.search
          ? `${impactBase}${parsed.search}`
          : impactBase;
    }

    const isGenericFeverHome =
      /(^|\.)feverup\.com$/i.test(parsed.hostname) &&
      isBarePartnerHomepageUrl(trimmed);
    if (isGenericFeverHome) {
      return itemTitle.trim() || cityName.trim()
        ? buildFeverDestinationFallback()
        : impactBase;
    }

    const cleanEventUrl = parsed.toString();
    return `${impactBase}?u=${encodeURIComponent(cleanEventUrl)}`;
  } catch {
    return itemTitle.trim() || cityName.trim()
      ? buildFeverDestinationFallback()
      : impactBase;
  }
}

const SUPPORTED_KLOOK_LOCALES = new Set(['en', 'el', 'es', 'de', 'fr', 'it']);

function normalizeSupportedLocale(value?: string): string {
  const base = (value || '').trim().split(/[-_]/)[0]?.toLowerCase() || '';
  return SUPPORTED_KLOOK_LOCALES.has(base) ? base : 'en';
}

/**
 * Builds a dynamic monetized search URL for a partner using `itemTitle` and `cityName`.
 */
export function buildTrackedSearchUrl(
  partner: AffiliatePartnerEntry,
  itemTitle = '',
  cityName = '',
  language?: string
): string | null {
  if (partner.id === 'fever') {
    return resolveFeverImpactUrl(undefined, itemTitle, cityName);
  }

  const toCanonicalEnglish = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const trimmedTitle = toCanonicalEnglish(itemTitle);
  const trimmedCity = toCanonicalEnglish(cityName);
  const parts: string[] = [];
  if (trimmedTitle) parts.push(trimmedTitle);
  if (
    trimmedCity &&
    !trimmedTitle.toLowerCase().includes(trimmedCity.toLowerCase())
  ) {
    parts.push(trimmedCity);
  }
  const searchQuery = parts.join(' ').replace(/\s+/g, ' ').trim();

  const template = partner.exactSearchTemplate?.trim();
  const baseHref =
    template && searchQuery
      ? template.replace('{query}', encodeURIComponent(searchQuery))
      : partner.baseSearchUrl;

  try {
    const url = new URL(baseHref);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return null;
    }

    const queryKey =
      partner.paramMapping?.query || partner.searchQueryParam || 'q';
    if (searchQuery && (!template || !template.includes('{query}'))) {
      url.searchParams.set(queryKey, searchQuery);
    }

    for (const [key, value] of Object.entries(partner.trackingParams)) {
      if (key && value !== undefined && value !== '') {
        url.searchParams.set(key, value);
      }
    }

    const resolvedTrackingId = getPartnerTrackingId(partner);
    if (partner.trackingParam && resolvedTrackingId) {
      url.searchParams.set(partner.trackingParam, resolvedTrackingId);
    }

    if (partner.id === 'klook') {
      const langKey = partner.paramMapping?.language || 'lang';
      url.searchParams.set(langKey, normalizeSupportedLocale(language));
    }

    if (partner.defaultPromoCode) {
      const promoKey = partner.paramMapping?.promoCode || 'promo';
      url.searchParams.set(promoKey, partner.defaultPromoCode);
    }

    if (partner.urlWrapperBase) {
      return `${partner.urlWrapperBase}?u=${encodeURIComponent(url.toString())}`;
    }

    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Returns active global-fallback partners sorted by highest `commissionRate`, then longest `cookieDays`.
 */
export function getRankedActivePartners(
  excludedPartnerIds: ReadonlySet<string> = new Set()
): AffiliatePartnerEntry[] {
  return ACTIVE_AFFILIATE_PARTNERS.filter(
    (p) => p.isGlobalFallback !== false && !excludedPartnerIds.has(p.id)
  ).sort((a, b) => {
    if (b.commissionRate !== a.commissionRate) {
      return b.commissionRate - a.commissionRate;
    }
    return b.cookieDays - a.cookieDays;
  });
}

/**
 * Extracts a safe finite price from either `price` or `priceEur`, or Infinity if missing.
 */
export function getCandidatePrice(option: TicketOptionCandidate): number {
  const raw = option.price ?? option.priceEur;
  return typeof raw === 'number' && Number.isFinite(raw)
    ? raw
    : Number.POSITIVE_INFINITY;
}

/**
 * Customer-First, Profit-Second comparator:
 * 1. Lowest price wins (all offers within `PRICE_TOLERANCE_EUR` (0.50€) of `minPrice`
 *    tie on price so owner profit rules decide among effectively equal prices).
 * 2. Highest `commissionRate` descending.
 * 3. Longest `cookieDays` descending.
 * 4. Exact price ascending as final deterministic tie-breaker.
 */
export function compareCustomerFirstProfitSecond(
  a: { price: number; commissionRate: number; cookieDays: number },
  b: { price: number; commissionRate: number; cookieDays: number },
  minPrice: number
): number {
  const aFinite = Number.isFinite(a.price);
  const bFinite = Number.isFinite(b.price);

  if (aFinite !== bFinite) {
    return aFinite ? -1 : 1;
  }

  if (aFinite && bFinite && Number.isFinite(minPrice)) {
    const aWithinTolerance = a.price - minPrice <= PRICE_TOLERANCE_EUR + 1e-9;
    const bWithinTolerance = b.price - minPrice <= PRICE_TOLERANCE_EUR + 1e-9;

    if (aWithinTolerance !== bWithinTolerance) {
      return aWithinTolerance ? -1 : 1;
    }

    if (!aWithinTolerance && !bWithinTolerance) {
      const bucketA = Math.round(a.price / PRICE_TOLERANCE_EUR);
      const bucketB = Math.round(b.price / PRICE_TOLERANCE_EUR);
      if (bucketA !== bucketB) {
        return bucketA - bucketB;
      }
    }
  }

  if (b.commissionRate !== a.commissionRate) {
    return b.commissionRate - a.commissionRate;
  }

  if (b.cookieDays !== a.cookieDays) {
    return b.cookieDays - a.cookieDays;
  }

  if (aFinite && bFinite && a.price !== b.price) {
    return a.price - b.price;
  }

  return 0;
}

/**
 * Permanent Universal Ranking & Dynamic Fallback Engine:
 * - Step 1: Filters strictly for options whose `partnerId` is registered and `isActive === true`.
 *   Unknown future partners are safely treated as `isActive: false`.
 * - Step 2: Sorts ascending by `price` (with €0.50 rounding tolerance).
 * - Step 3: Breaks price ties descending by `commissionRate`.
 * - Step 4: Breaks commission ties descending by `cookieDays`.
 * - Step 5: Always preserves valid `directProductUrl` as Priority 1, deduplicates/strips
 *   redundant query params, and injects affiliate `trackingParams` (plus optional checkout
 *   date/adults/language context) via `new URL()` & `searchParams.set()`.
 * - Fallback: When `validOptions.length === 0`, dynamically picks the top active partner
 *   (highest `commissionRate`, then longest `cookieDays`) and builds a monetized search URL
 *   using `itemTitle` and `cityName`.
 */
export interface BookingCheckoutContext {
  selectedDate?: string;
  guests?: number;
  language?: string;
  trackingIdOverride?: string;
  trackingParamOverride?: string;
}

export function resolveBestBookingOption<T extends TicketOptionCandidate>(
  options: readonly T[] | null | undefined,
  itemTitle = '',
  cityName = '',
  context?: BookingCheckoutContext
): ResolvedBestBookingOption<T> | null {
  const safeOptions = Array.isArray(options) ? options : [];

  const validCandidates: Array<{
    option: T;
    partner: AffiliatePartnerEntry;
    price: number;
    url: string;
  }> = [];

  const buildPartnerEnrichmentParams = (
    partner: AffiliatePartnerEntry
  ): Record<string, string> => {
    const merged: Record<string, string> = { ...partner.trackingParams };
    const resolvedId = getPartnerTrackingId(
      partner,
      context?.trackingIdOverride
    );
    const paramKey =
      context?.trackingParamOverride?.trim() || partner.trackingParam;
    if (paramKey && resolvedId) {
      merged[paramKey] = resolvedId;
    }

    if (context?.selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(context.selectedDate.trim())) {
      const dateKey = partner.paramMapping?.date || 'date';
      merged[dateKey] = context.selectedDate.trim();
      if (partner.paramMapping?.dateTo) {
        merged[partner.paramMapping.dateTo] = context.selectedDate.trim();
      }
    }
    if (typeof context?.guests === 'number' && Number.isFinite(context.guests) && context.guests >= 1) {
      const adultsKey = partner.paramMapping?.adults || 'adults';
      merged[adultsKey] = String(Math.min(Math.round(context.guests), 50));
    }
    if (partner.id === 'klook') {
      const langKey = partner.paramMapping?.language || 'lang';
      merged[langKey] = normalizeSupportedLocale(context?.language);
    } else if (context?.language && context.language.trim()) {
      const baseLang = context.language.trim().split(/[-_]/)[0]?.toLowerCase() || '';
      if (/^[a-z]{2}$/.test(baseLang)) {
        const langKey = partner.paramMapping?.language || 'lang';
        merged[langKey] = baseLang;
      }
    }
    if (partner.defaultPromoCode) {
      const promoKey = partner.paramMapping?.promoCode || 'promo';
      merged[promoKey] = partner.defaultPromoCode;
    }

    return merged;
  };

  for (const option of safeOptions) {
    if (!option || typeof option.partnerId !== 'string') continue;
    const partner = getAffiliatePartnerConfig(option.partnerId);
    if (!partner || partner.isActive !== true) continue;

    const candidateDirect =
      (option as { directProductUrl?: string | null }).directProductUrl?.trim() ||
      '';
    const rawUrl = candidateDirect || option.url?.trim() || '';
    const validation = validateAndNormalizeDirectProductUrl(rawUrl, partner.id);

    let trackedUrl: string | null;
    if (validation.isValid && validation.isExternalNonPartner) {
      // Never wrap non-partner URLs in partner params or /s? search.
      trackedUrl = validation.normalizedUrl;
    } else if (validation.isValid) {
      const destinationPartner =
        (validation.matchedPartnerId &&
          getAffiliatePartnerConfig(validation.matchedPartnerId)) ||
        partner;
      if (destinationPartner.id === 'fever') {
        trackedUrl = resolveFeverImpactUrl(
          validation.normalizedUrl,
          itemTitle,
          cityName
        );
      } else {
        const enrichmentParams = buildPartnerEnrichmentParams(destinationPartner);
        trackedUrl = appendTrackingParams(
          validation.normalizedUrl,
          enrichmentParams
        );
        if (trackedUrl && destinationPartner.urlWrapperBase) {
          trackedUrl = `${destinationPartner.urlWrapperBase}?u=${encodeURIComponent(trackedUrl)}`;
        }
      }
    } else {
      const hasRawSearchUrl =
        Boolean(rawUrl) && !isBarePartnerHomepageUrl(rawUrl);
      trackedUrl =
        partner.id === 'fever'
          ? resolveFeverImpactUrl(
              hasRawSearchUrl ? rawUrl : undefined,
              itemTitle,
              cityName
            )
          : hasRawSearchUrl && rawUrl.startsWith('http')
            ? appendTrackingParams(rawUrl, buildPartnerEnrichmentParams(partner))
            : buildTrackedSearchUrl(partner, itemTitle, cityName, context?.language);
    }

    if (!trackedUrl) continue;

    validCandidates.push({
      option,
      partner,
      price: getCandidatePrice(option),
      url: trackedUrl,
    });
  }

  if (validCandidates.length > 0) {
    const finitePrices = validCandidates
      .map((c) => c.price)
      .filter((p) => Number.isFinite(p));
    const minPrice =
      finitePrices.length > 0
        ? Math.min(...finitePrices)
        : Number.POSITIVE_INFINITY;

    validCandidates.sort((a, b) =>
      compareCustomerFirstProfitSecond(
        {
          price: a.price,
          commissionRate: a.partner.commissionRate,
          cookieDays: a.partner.cookieDays,
        },
        {
          price: b.price,
          commissionRate: b.partner.commissionRate,
          cookieDays: b.partner.cookieDays,
        },
        minPrice
      )
    );

    const winner = validCandidates[0];
    return {
      partner: winner.partner,
      url: winner.url,
      price: Number.isFinite(winner.price) ? winner.price : null,
      isFallback: false,
      matchedOption: winner.option,
    };
  }

  // Dynamic Automatic Fallback: zero active providers in `options`
  const rankedActive = getRankedActivePartners();
  for (const fallbackPartner of rankedActive) {
    const fallbackUrl = buildTrackedSearchUrl(
      fallbackPartner,
      itemTitle,
      cityName,
      context?.language
    );
    if (fallbackUrl) {
      const allFinitePrices = safeOptions
        .map(getCandidatePrice)
        .filter((p) => Number.isFinite(p));
      const fallbackPrice =
        allFinitePrices.length > 0 ? Math.min(...allFinitePrices) : null;

      return {
        partner: fallbackPartner,
        url: fallbackUrl,
        price: fallbackPrice,
        isFallback: true,
      };
    }
  }

  return null;
}

/**
 * Convenience wrapper returning only the winning tracked outbound URL.
 */
export function resolveBookingUrl(
  options: readonly TicketOptionCandidate[] | null | undefined,
  itemTitle = '',
  cityName = '',
  context?: BookingCheckoutContext
): string | null {
  return (
    resolveBestBookingOption(options, itemTitle, cityName, context)?.url ?? null
  );
}
