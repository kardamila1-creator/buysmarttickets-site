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

export const PRICE_TOLERANCE_EUR = 0.5;

export interface PartnerParamMapping {
  query?: string;
  date?: string;
  dateTo?: string;
  adults?: string;
  currency?: string;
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
    trackingParam: 'partner_id',
    trackingId: 'JZDJSIG',
    envTrackingKey: 'VITE_GETYOURGUIDE_PARTNER_ID',
    trackingParams: {
      partner_id: 'JZDJSIG',
    },
    baseSearchUrl: 'https://www.getyourguide.com/s/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.getyourguide.com/s/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date_from',
      dateTo: 'date_to',
      adults: 'adults',
      currency: 'currency',
      language: 'lc',
    },
  },
  viator: {
    id: 'viator',
    name: 'Viator (Tripadvisor)',
    isActive: true,
    commissionRate: 8.0,
    cookieDays: 30,
    trackingParam: 'pid',
    trackingId: 'P00337266',
    envTrackingKey: 'VITE_VIATOR_PID',
    trackingParams: {
      pid: 'P00337266',
      mcid: '42383',
      medium: 'link',
    },
    baseSearchUrl: 'https://www.viator.com/searchResults/all',
    searchQueryParam: 'text',
    exactSearchTemplate: 'https://www.viator.com/searchResults/all?text={query}',
    paramMapping: {
      query: 'text',
      date: 'startDate',
      dateTo: 'endDate',
      adults: 'adults',
      currency: 'currency',
      language: 'locale',
    },
  },
  klook: {
    id: 'klook',
    name: 'Klook',
    isActive: true,
    commissionRate: 5.0,
    cookieDays: 30,
    trackingParam: 'aid',
    trackingId: '148136',
    envTrackingKey: 'VITE_KLOOK_AFFILIATE_ID',
    trackingParams: {
      aid: '148136',
    },
    baseSearchUrl: 'https://www.klook.com/search/result/',
    searchQueryParam: 'query',
    exactSearchTemplate: 'https://www.klook.com/search/result/?query={query}',
    paramMapping: {
      query: 'query',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      currency: 'currency',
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
    commissionRate: 10.0,
    cookieDays: 30,
    trackingParam: 'partner',
    trackingId: '',
    envTrackingKey: 'VITE_TIQETS_PARTNER_ID',
    trackingParams: {},
    baseSearchUrl: 'https://www.tiqets.com/en/search/',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.tiqets.com/en/search/?q={query}',
    paramMapping: {
      query: 'q',
      date: 'date',
      dateTo: 'date_to',
      adults: 'adults',
      currency: 'currency',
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
      currency: 'currency',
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
      currency: 'currency',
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
      currency: 'currency',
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
    baseSearchUrl: `https://${'fever.pxf.io/L0QrPY'}`,
    searchQueryParam: 'u',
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
    trackingParam: 'ref',
    trackingId: '',
    envTrackingKey: 'VITE_RAYNA_AFFILIATE_ID',
    trackingParams: {},
    baseSearchUrl: 'https://www.raynatours.com/search',
    searchQueryParam: 'q',
    exactSearchTemplate: 'https://www.raynatours.com/search?q={query}',
    defaultPromoCode: 'LEONIDAS10',
    paramMapping: {
      query: 'q',
      date: 'date',
      adults: 'adults',
      currency: 'currency',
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
  const normalized = partnerId.trim().toLowerCase();
  const canonicalId = Object.prototype.hasOwnProperty.call(PARTNER_ALIASES, normalized)
    ? PARTNER_ALIASES[normalized]
    : partnerId;
  return Object.prototype.hasOwnProperty.call(AFFILIATE_PARTNERS, canonicalId)
    ? AFFILIATE_PARTNERS[canonicalId]
    : undefined;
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

  if (partner.envTrackingKey) {
    const envObj = (
      typeof import.meta !== 'undefined'
        ? (import.meta as { env?: Record<string, string | undefined> }).env
        : undefined
    );
    const envVal = envObj?.[partner.envTrackingKey]?.trim();
    if (envVal) return envVal;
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
 */
export function isAffiliatePartnerActive(partnerId: string): boolean {
  if (!partnerId || typeof partnerId !== 'string') return false;
  const partner = getAffiliatePartnerConfig(partnerId);
  return partner?.isActive === true;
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

/**
 * Wraps a specific Fever event URL with Impact's `https://fever.pxf.io/L0QrPY` tracking link,
 * or returns `https://fever.pxf.io/L0QrPY` directly when no specific event URL is present.
 */
export function resolveFeverImpactUrl(rawUrl?: string): string {
  const impactBase = `https://${'fever.pxf.io/L0QrPY'}`;
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) {
    return impactBase;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return impactBase;
    }

    if (/(^|\.)pxf\.io$/i.test(parsed.hostname)) {
      if (
        parsed.pathname === '/L0QrPY' ||
        parsed.pathname === '/' ||
        parsed.pathname === ''
      ) {
        return parsed.search ? `${impactBase}${parsed.search}` : impactBase;
      }
      return parsed.toString();
    }

    const isGenericFeverHome =
      /(^|\.)feverup\.com$/i.test(parsed.hostname) &&
      (parsed.pathname === '/' || parsed.pathname === '') &&
      !parsed.search;
    if (isGenericFeverHome) {
      return impactBase;
    }

    const cleanEventUrl = parsed.toString();
    return `${impactBase}?u=${encodeURIComponent(cleanEventUrl)}`;
  } catch {
    return impactBase;
  }
}

/**
 * Builds a dynamic monetized search URL for a partner using `itemTitle` and `cityName`.
 */
export function buildTrackedSearchUrl(
  partner: AffiliatePartnerEntry,
  itemTitle = '',
  cityName = ''
): string | null {
  if (partner.id === 'fever') {
    return resolveFeverImpactUrl();
  }

  const searchQuery = [itemTitle.trim(), cityName.trim()]
    .filter(Boolean)
    .join(' ')
    .trim();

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

    if (partner.defaultPromoCode && partner.paramMapping?.promoCode) {
      url.searchParams.set(
        partner.paramMapping.promoCode,
        partner.defaultPromoCode
      );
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
 * - Step 5: Cleanly injects `trackingParams` onto the winning URL via `new URL()` & `searchParams.set()`.
 * - Fallback: When `validOptions.length === 0`, dynamically picks the top active partner
 *   (highest `commissionRate`, then longest `cookieDays`) and builds a monetized search URL
 *   using `itemTitle` and `cityName`.
 */
export function resolveBestBookingOption<T extends TicketOptionCandidate>(
  options: readonly T[] | null | undefined,
  itemTitle = '',
  cityName = ''
): ResolvedBestBookingOption<T> | null {
  const safeOptions = Array.isArray(options) ? options : [];

  const validCandidates: Array<{
    option: T;
    partner: AffiliatePartnerEntry;
    price: number;
    url: string;
  }> = [];

  for (const option of safeOptions) {
    if (!option || typeof option.partnerId !== 'string') continue;
    const partner = getAffiliatePartnerConfig(option.partnerId);
    if (!partner || partner.isActive !== true) continue;

    const rawUrl = option.url?.trim();
    const trackedUrl =
      partner.id === 'fever'
        ? resolveFeverImpactUrl(rawUrl)
        : rawUrl
          ? appendTrackingParams(rawUrl, partner.trackingParams)
          : buildTrackedSearchUrl(partner, itemTitle, cityName);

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
      cityName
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
  cityName = ''
): string | null {
  return resolveBestBookingOption(options, itemTitle, cityName)?.url ?? null;
}
