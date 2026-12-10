import type {
  AttractionCategory,
  AttractionItem,
  EntryMode,
  FlexibleOpeningHours,
  TicketOffer,
} from '../types';

export const CORE_PARTNERS = [
  'getyourguide',
  'tiqets',
  'viator',
  'musement',
  'headout',
  'klook',
  'civitatis',
  'gocity',
  'fever',
  'stubhub',
  'bigbus',
] as const;

export function buildPartners(
  regionalFour: [string, string, string, string]
): string[] {
  return [...CORE_PARTNERS, ...regionalFour];
}

export interface AttractionSeed {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: AttractionCategory;
  duration: string;
  entryType?: string;
  entryMode?: EntryMode;
  openingHours?: FlexibleOpeningHours;
  closedWeekdays?: number[];
  lowestPrice: number;
  originalPrice?: number;
  partners: [string, string, string, string];
}

const TIMED_CITY_PASS_SLUGS = new Set([
  'brunelleschi-dome',
  'cairo-full-day-combo',
  'rio-highlights-pass',
]);

const FLEXIBLE_ATTRACTION_HOURS: Record<string, FlexibleOpeningHours> = {
  // Hop-on Hop-off Sightseeing Buses
  'rome-hop-on-bus': { openUntil: '19:00', lastEntry: '18:00' },
  'madrid-hop-on': { openUntil: '19:00', lastEntry: '18:00' },
  'edinburgh-hop-on': { openUntil: '18:30', lastEntry: '17:30' },
  'dublin-hop-on': { openUntil: '18:30', lastEntry: '17:30' },
  'sydney-hop-on-bus': { openUntil: '18:30', lastEntry: '17:30' },
  'la-hop-on-bus': { openUntil: '19:00', lastEntry: '18:00' },
  'toronto-hop-on-bus': { openUntil: '18:30', lastEntry: '17:30' },

  // Continuous Daytime Sightseeing Cruises (Frequent Departures)
  'thames-river-cruise': { openUntil: '18:30', lastEntry: '17:30' },
  'spree-river-cruise': { openUntil: '18:30', lastEntry: '17:30' },
  'danube-canal-cruise': { openUntil: '18:00', lastEntry: '17:00' },
  'nyhavn-canal-tour': { openUntil: '18:30', lastEntry: '17:30' },
  'guadalquivir-cruise': { openUntil: '20:00', lastEntry: '19:00' },
  'vistula-river-cruise': { openUntil: '18:00', lastEntry: '17:00' },
  'singapore-river-cruise': { openUntil: '22:00', lastEntry: '21:00' },
  'toronto-harbour-cruise': { openUntil: '18:30', lastEntry: '17:30' },

  // Theme Parks, Amusement Parks & Thermal Spas
  'disneyland-paris': { openUntil: '22:00', lastEntry: '20:30' },
  'disneysea-tokyo': { openUntil: '21:00', lastEntry: '19:30' },
  'universal-singapore': { openUntil: '20:00', lastEntry: '18:30' },
  'universal-express': { openUntil: '21:00', lastEntry: '19:30' },
  'tivoli-gardens': { openUntil: '22:00', lastEntry: '21:00' },
  'warner-madrid': { openUntil: '20:00', lastEntry: '18:30' },
  'santa-monica-pacific-park': { openUntil: '21:00', lastEntry: '20:00' },
  'aquaventure-waterpark': { openUntil: '18:30', lastEntry: '17:00' },
  'szechenyi-spa-fast': { openUntil: '20:00', lastEntry: '19:00' },
  'gellert-baths': { openUntil: '19:00', lastEntry: '18:00' },
  'global-village': { openUntil: '23:59', lastEntry: '23:00' },

  // Cable Cars, Observation Towers (Open Entry) & Ferris Wheels
  'montjuic-cable-car': { openUntil: '20:00', lastEntry: '19:15' },
  'srd-cable-car': { openUntil: '20:30', lastEntry: '20:00' },
  'sugarloaf-cable': { openUntil: '20:00', lastEntry: '19:00' },
  'singapore-cable-car': { openUntil: '21:30', lastEntry: '21:00' },
  'giant-ferris-wheel': { openUntil: '21:45', lastEntry: '21:15' },
  'zizkov-tv-tower': { openUntil: '23:00', lastEntry: '22:30' },
  'petrin-lookout-maze': { openUntil: '20:00', lastEntry: '19:30' },
  'olympiapark-tower': { openUntil: '22:00', lastEntry: '21:30' },
  'pilar7-bridge': { openUntil: '20:00', lastEntry: '19:30' },
  'round-tower': { openUntil: '20:00', lastEntry: '19:30' },
  'tokyo-tower-deck': { openUntil: '22:30', lastEntry: '22:00' },
  'cairo-tower': { openUntil: '23:00', lastEntry: '22:30' },
  'kyoto-tower-deck': { openUntil: '21:00', lastEntry: '20:30' },
  'dubai-frame': { openUntil: '21:00', lastEntry: '20:30' },
  'dubai-frame-skip': { openUntil: '21:00', lastEntry: '20:30' },
  'kosciuszko-mound-panoramic': { openUntil: '20:00', lastEntry: '19:30' },

  // Zoos, Aquariums, Gardens & Open-Air Archaeological Sites
  'ripleys-aquarium': { openUntil: '21:00', lastEntry: '20:00' },
  'oceanario-lisboa': { openUntil: '19:00', lastEntry: '18:00' },
  'national-aquarium': { openUntil: '18:00', lastEntry: '17:00' },
  'dubai-aquarium': { openUntil: '22:00', lastEntry: '21:00' },
  'dubai-aquarium-underwater': { openUntil: '22:00', lastEntry: '21:00' },
  'sea-aquarium-sentosa': { openUntil: '19:00', lastEntry: '18:00' },
  'sea-life-sydney': { openUntil: '18:00', lastEntry: '17:00' },
  'wild-life-sydney': { openUntil: '18:00', lastEntry: '17:00' },
  'aquario-rio': { openUntil: '18:00', lastEntry: '17:00' },
  'bioparque-rio': { openUntil: '17:00', lastEntry: '16:00' },
  'aquarium-of-pacific': { openUntil: '18:00', lastEntry: '17:00' },
  'barcelona-aquarium': { openUntil: '20:00', lastEntry: '19:00' },
  'barcelona-aquarium-vell': { openUntil: '20:00', lastEntry: '19:00' },
  'sea-life-munich': { openUntil: '18:00', lastEntry: '17:00' },
  'sea-life-bangkok': { openUntil: '20:00', lastEntry: '19:00' },
  'edinburgh-zoo-wildlife': { openUntil: '18:00', lastEntry: '17:00' },
  'sumida-aquarium': { openUntil: '20:00', lastEntry: '19:00' },
  'singapore-zoo-mandai': { openUntil: '18:00', lastEntry: '17:00' },
  'bird-paradise-mandai': { openUntil: '18:00', lastEntry: '17:00' },
  'featherdale-wildlife': { openUntil: '17:00', lastEntry: '16:00' },
  'gardens-by-bay': { openUntil: '21:00', lastEntry: '20:00' },
  'jewel-changi-canopy': { openUntil: '22:00', lastEntry: '21:00' },
  'miracle-garden': { openUntil: '21:00', lastEntry: '20:00' },
  'taronga-zoo-ferry': { openUntil: '17:00', lastEntry: '16:00' },
  'lokrum-island-ferry': { openUntil: '18:00', lastEntry: '16:30' },
  'majorelle-ysl': { openUntil: '18:00', lastEntry: '17:30' },
  'secret-garden-marrakech': { openUntil: '18:30', lastEntry: '18:00' },
  'palacio-duenas': { openUntil: '18:00', lastEntry: '17:15' },
  'ancient-city-erawan': { openUntil: '19:00', lastEntry: '18:00' },
  'ancient-agora': { openUntil: '18:00', lastEntry: '17:30' },
  'temple-of-zeus': { openUntil: '18:00', lastEntry: '17:30' },
  'kerameikos-cemetery': { openUntil: '18:00', lastEntry: '17:30' },
  'panathenaic-stadium': { openUntil: '19:00', lastEntry: '18:30' },
  'ancient-thera': { openUntil: '15:30', lastEntry: '15:00' },

  // Open-Entry Museums, Audio-Guide Landmarks & Cultural Passes
  'museum-island-pass': { openUntil: '18:00', lastEntry: '17:00' },
  'poble-espanyol': { openUntil: '20:00', lastEntry: '19:00' },
  'edo-tokyo-open-air': { openUntil: '17:30', lastEntry: '17:00' },
  'benaki-museum': { openUntil: '18:00', lastEntry: '17:15' },
  'cycladic-art-museum': { openUntil: '17:00', lastEntry: '16:30' },
  'byzantine-christian-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'national-archaeological-museum': { openUntil: '20:00', lastEntry: '19:30' },
  'archaeology-museum-istanbul': { openUntil: '18:30', lastEntry: '18:00' },
  'pera-museum': { openUntil: '19:00', lastEntry: '18:15' },
  'palazzo-doria-pamphilj': { openUntil: '19:00', lastEntry: '18:00' },
  'mnac-montjuic': { openUntil: '18:00', lastEntry: '17:00' },
  'sant-pau-modernista': { openUntil: '18:30', lastEntry: '18:00' },
  'royal-palace-amsterdam': { openUntil: '17:00', lastEntry: '16:30' },
  'straat-museum-art': { openUntil: '18:00', lastEntry: '17:00' },
  'maritime-museum-amsterdam': { openUntil: '17:00', lastEntry: '16:15' },
  'scuola-grande-san-rocco': { openUntil: '17:30', lastEntry: '17:00' },
  'ca-rezzonico': { openUntil: '18:00', lastEntry: '17:00' },
  'palazzo-grassi-punta': { openUntil: '19:00', lastEntry: '18:00' },
  'teatro-la-fenice': { openUntil: '18:00', lastEntry: '17:00' },
  'leonardo-interactive': { openUntil: '19:00', lastEntry: '18:15' },
  'galileo-museum-florence': { openUntil: '18:00', lastEntry: '17:15' },
  'palazzo-strozzi-exhibit': { openUntil: '20:00', lastEntry: '19:00' },
  'santa-croce': { openUntil: '17:30', lastEntry: '17:00' },
  'san-lorenzo-laurentian': { openUntil: '17:30', lastEntry: '17:00' },
  'thyssen-bornemisza': { openUntil: '19:00', lastEntry: '18:15' },
  'cerralbo-museum-madrid': { openUntil: '18:00', lastEntry: '17:15' },
  'las-ventas-bullring': { openUntil: '18:30', lastEntry: '17:45' },
  'kunsthistorisches': { openUntil: '18:00', lastEntry: '17:30' },
  'leopold-museum-mq': { openUntil: '18:00', lastEntry: '17:30' },
  'haus-der-musik': { openUntil: '22:00', lastEntry: '21:00' },
  'mozarthaus-vienna': { openUntil: '18:00', lastEntry: '17:30' },
  'kunsthaus-hundertwasser': { openUntil: '18:00', lastEntry: '17:30' },
  'national-museum-prague': { openUntil: '18:00', lastEntry: '17:15' },
  'franz-kafka-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'mucha-museum-prague': { openUntil: '18:00', lastEntry: '17:30' },
  'illusion-art-museum-prague': { openUntil: '20:00', lastEntry: '19:15' },
  'tile-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'gulbenkian-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'maat-lisbon-museum': { openUntil: '19:00', lastEntry: '18:30' },
  'national-coach-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'ddr-museum': { openUntil: '21:00', lastEntry: '20:00' },
  'berlin-cathedral': { openUntil: '18:00', lastEntry: '17:00' },
  'charlottenburg-palace': { openUntil: '17:30', lastEntry: '16:30' },
  'spy-museum-berlin': { openUntil: '20:00', lastEntry: '19:00' },
  'alte-nationalgalerie': { openUntil: '18:00', lastEntry: '17:00' },
  'munich-residenz': { openUntil: '18:00', lastEntry: '17:00' },
  'nymphenburg-palace': { openUntil: '18:00', lastEntry: '17:00' },
  'deutsches-museum': { openUntil: '17:00', lastEntry: '16:00' },
  'alte-pinakothek': { openUntil: '18:00', lastEntry: '17:15' },
  'brandhorst-museum': { openUntil: '18:00', lastEntry: '17:15' },
  'la-scala-museum': { openUntil: '17:30', lastEntry: '17:00' },
  'pinacoteca-ambrosiana': { openUntil: '18:00', lastEntry: '17:30' },
  'leonardo-science-museum': { openUntil: '17:00', lastEntry: '16:00' },
  'sforza-castle': { openUntil: '17:30', lastEntry: '17:00' },
  'poldi-pezzoli-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'museo-del-novecento': { openUntil: '19:30', lastEntry: '18:30' },
  'villa-necchi-campiglio': { openUntil: '18:00', lastEntry: '17:00' },
  'leonardo3-world-museum': { openUntil: '21:00', lastEntry: '20:00' },
  'royal-yacht-britannia': { openUntil: '17:30', lastEntry: '16:00' },
  'surgeons-hall-museum': { openUntil: '17:00', lastEntry: '16:15' },
  'dynamic-earth-edinburgh': { openUntil: '17:30', lastEntry: '16:00' },
  'epic-emigration': { openUntil: '18:45', lastEntry: '17:30' },
  'st-patricks-cathedral': { openUntil: '17:30', lastEntry: '17:00' },
  'dublin-castle': { openUntil: '17:45', lastEntry: '17:15' },
  'christ-church': { openUntil: '17:30', lastEntry: '16:45' },
  'fishermans-bastion': { openUntil: '18:00', lastEntry: '17:30' },
  'hungarian-national-gallery': { openUntil: '18:00', lastEntry: '17:00' },
  'st-marys-basilica': { openUntil: '18:00', lastEntry: '17:30' },
  'czartoryski-museum': { openUntil: '18:00', lastEntry: '17:00' },
  'mocak-contemporary-art': { openUntil: '19:00', lastEntry: '18:00' },
  'polish-aviation-museum': { openUntil: '17:00', lastEntry: '16:30' },
  'prehistoric-thera-museum': { openUntil: '16:00', lastEntry: '15:30' },
  'tomato-industrial-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'maritime-museum-oia': { openUntil: '20:00', lastEntry: '19:30' },
  'megaro-gyzi-cultural': { openUntil: '16:00', lastEntry: '15:30' },
  'fort-lovrijenac': { openUntil: '19:00', lastEntry: '18:30' },
  'rectors-palace': { openUntil: '18:00', lastEntry: '17:30' },
  'franciscan-pharmacy': { openUntil: '18:00', lastEntry: '17:30' },
  'war-photo-limited': { openUntil: '18:00', lastEntry: '17:30' },
  'maritime-museum-st-john': { openUntil: '18:00', lastEntry: '17:30' },
  'rupe-ethnographic-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'red-history-museum': { openUntil: '20:00', lastEntry: '19:30' },
  'glyptoteket-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'national-museum-denmark': { openUntil: '17:00', lastEntry: '16:30' },
  'smk-national-gallery': { openUntil: '18:00', lastEntry: '17:30' },
  'louisiana-modern-art': { openUntil: '22:00', lastEntry: '21:15' },
  'designmuseum-denmark': { openUntil: '18:00', lastEntry: '17:30' },
  'casa-de-pilatos': { openUntil: '18:00', lastEntry: '17:30' },
  'flamenco-museum': { openUntil: '19:00', lastEntry: '18:30' },
  'seville-bullring': { openUntil: '19:00', lastEntry: '18:20' },
  'triana-ceramics-museum': { openUntil: '18:00', lastEntry: '17:30' },
  'intrepid-sea-air-space': { openUntil: '17:00', lastEntry: '16:00' },
  'tokyo-national-museum': { openUntil: '17:00', lastEntry: '16:30' },
  'mori-art-museum-deck': { openUntil: '22:00', lastEntry: '21:30' },
  'kyoto-railway-museum': { openUntil: '17:00', lastEntry: '16:30' },
  'kyoto-international-manga': { openUntil: '17:00', lastEntry: '16:30' },
  'kyoto-national-museum': { openUntil: '17:00', lastEntry: '16:30' },
  'bata-shoe-museum': { openUntil: '17:00', lastEntry: '16:30' },
  'gardiner-ceramic-museum': { openUntil: '18:00', lastEntry: '17:15' },
  'aga-khan-islamic-art': { openUntil: '17:30', lastEntry: '17:00' },
  'royal-ontario-museum': { openUntil: '17:30', lastEntry: '16:30' },
  'hockey-hall-of-fame': { openUntil: '17:00', lastEntry: '16:00' },
  'casa-loma': { openUntil: '17:00', lastEntry: '16:30' },
  'maison-de-la-photographie': { openUntil: '19:00', lastEntry: '18:30' },
  'dar-el-bacha-musee': { openUntil: '18:00', lastEntry: '17:30' },
  'ben-youssef-madrasa': { openUntil: '18:00', lastEntry: '17:30' },
  'museum-siam-discovery': { openUntil: '18:00', lastEntry: '17:30' },
  'bangkok-national-museum': { openUntil: '16:00', lastEntry: '15:30' },
  'islamic-art-museum-cairo': { openUntil: '17:00', lastEntry: '16:30' },
  'asian-civilisations-museum': { openUntil: '19:00', lastEntry: '18:30' },
  'national-gallery-sg': { openUntil: '19:00', lastEntry: '18:30' },
  'australian-maritime-museum': { openUntil: '17:00', lastEntry: '16:15' },
  'australian-museum-dinosaurs': { openUntil: '17:00', lastEntry: '16:30' },
  'grammy-museum-la': { openUntil: '18:00', lastEntry: '17:15' },
  'natural-history-la': { openUntil: '17:00', lastEntry: '16:15' },
  'museum-of-art-rio': { openUntil: '18:00', lastEntry: '17:00' },
};

const TRANSIT_PASS_SLUGS = new Set([
  'venice-vaporetto-pass',
  'tokyo-subway-pass',
  'kansai-kyoto-pass',
]);

// Verified recurring museum closure days (0=Sun, 1=Mon, 2=Tue)
const FLEXIBLE_CLOSED_WEEKDAYS: Record<string, number[]> = {
  'benaki-museum': [2],
  'alte-nationalgalerie': [1],
  'charlottenburg-palace': [1],
  'sforza-castle': [1],
  'leonardo-science-museum': [1],
  'tokyo-national-museum': [1],
  'kyoto-national-museum': [1],
  'bangkok-national-museum': [1, 2],
};

function resolveEntryConfig(item: AttractionSeed): {
  entryMode: EntryMode;
  openingHours?: FlexibleOpeningHours;
} {
  if (item.entryMode) {
    return {
      entryMode: item.entryMode,
      openingHours:
        item.entryMode === 'flexible'
          ? item.openingHours || { openUntil: '18:00', lastEntry: '17:00' }
          : undefined,
    };
  }

  if (FLEXIBLE_ATTRACTION_HOURS[item.slug]) {
    return {
      entryMode: 'flexible',
      openingHours: item.openingHours || FLEXIBLE_ATTRACTION_HOURS[item.slug],
    };
  }

  if (item.category === 'City Passes' && !TIMED_CITY_PASS_SLUGS.has(item.slug)) {
    if (TRANSIT_PASS_SLUGS.has(item.slug)) {
      return {
        entryMode: 'flexible',
        openingHours: { openUntil: '22:00', lastEntry: '21:00' },
      };
    }
    return {
      entryMode: 'flexible',
      openingHours: { openUntil: '18:00', lastEntry: '17:00' },
    };
  }

  return { entryMode: 'timed' };
}

function makeOffers(
  lowestPrice: number,
  topYieldPartner: string,
  tiedLowestPartner: string,
  higherPartnerA: string,
  higherPartnerB: string,
  originalPrice?: number
): TicketOffer[] {
  return [
    {
      partnerId: tiedLowestPartner,
      priceEur: lowestPrice,
      originalPriceEur: originalPrice,
      skipTheLine: true,
      instantMobile: true,
      freeCancellation: true,
      availability: 'Available',
    },
    {
      partnerId: topYieldPartner,
      priceEur: lowestPrice,
      originalPriceEur: originalPrice,
      skipTheLine: true,
      instantMobile: true,
      freeCancellation: true,
      availability: 'Available',
    },
    {
      partnerId: higherPartnerA,
      priceEur: Number((lowestPrice + 3.5).toFixed(2)),
      originalPriceEur: originalPrice,
      skipTheLine: true,
      instantMobile: true,
      freeCancellation: true,
      availability: 'Selling Fast',
    },
    {
      partnerId: higherPartnerB,
      priceEur: Number((lowestPrice + 6.0).toFixed(2)),
      originalPriceEur: originalPrice,
      skipTheLine: false,
      instantMobile: true,
      freeCancellation: false,
      availability: 'Available',
    },
  ];
}

const CITY_DISPLAY_OVERRIDES: Record<string, string> = {
  'new-york': 'New York',
  'los-angeles': 'Los Angeles',
  'rio-de-janeiro': 'Rio de Janeiro',
};

function formatCityDisplayName(citySlug: string): string {
  if (CITY_DISPLAY_OVERRIDES[citySlug]) {
    return CITY_DISPLAY_OVERRIDES[citySlug];
  }
  return citySlug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

interface DurationDetails {
  durationBadge: string;
  suggestedDuration: string;
  rangePhrase: string;
  isPassValidity: boolean;
}

const DURATION_DETAILS_MAP: Record<string, DurationDetails> = {
  '30 mins': {
    durationBadge: '30–45 mins',
    suggestedDuration: 'Suggested duration: 30 – 45 mins',
    rangePhrase: '30 to 45 minutes',
    isPassValidity: false,
  },
  '40 mins': {
    durationBadge: '40–50 mins',
    suggestedDuration: 'Suggested duration: 40 – 50 mins',
    rangePhrase: '40 to 50 minutes',
    isPassValidity: false,
  },
  '45 mins': {
    durationBadge: '45–60 mins',
    suggestedDuration: 'Suggested duration: 45 – 60 mins',
    rangePhrase: '45 to 60 minutes',
    isPassValidity: false,
  },
  '1 hour': {
    durationBadge: '1–1.5 hrs',
    suggestedDuration: 'Suggested duration: 1 – 1.5 hours',
    rangePhrase: '1 to 1.5 hours',
    isPassValidity: false,
  },
  '1.2 hours': {
    durationBadge: '1–1.5 hrs',
    suggestedDuration: 'Suggested duration: 1 – 1.5 hours',
    rangePhrase: '1 to 1.5 hours',
    isPassValidity: false,
  },
  '1.5 hours': {
    durationBadge: '1.5–2 hrs',
    suggestedDuration: 'Suggested duration: 1.5 – 2 hours',
    rangePhrase: '1.5 to 2 hours',
    isPassValidity: false,
  },
  '2 hours': {
    durationBadge: '2–2.5 hrs',
    suggestedDuration: 'Suggested duration: 2 – 2.5 hours',
    rangePhrase: '2 to 2.5 hours',
    isPassValidity: false,
  },
  '2.5 hours': {
    durationBadge: '2.5–3 hrs',
    suggestedDuration: 'Suggested duration: 2.5 – 3 hours',
    rangePhrase: '2.5 to 3 hours',
    isPassValidity: false,
  },
  '3 hours': {
    durationBadge: '3–3.5 hrs',
    suggestedDuration: 'Suggested duration: 3 – 3.5 hours',
    rangePhrase: '3 to 3.5 hours',
    isPassValidity: false,
  },
  '3.5 hours': {
    durationBadge: '3.5–4 hrs',
    suggestedDuration: 'Suggested duration: 3.5 – 4 hours',
    rangePhrase: '3.5 to 4 hours',
    isPassValidity: false,
  },
  '4 hours': {
    durationBadge: '4–4.5 hrs',
    suggestedDuration: 'Suggested duration: 4 – 4.5 hours',
    rangePhrase: '4 to 4.5 hours',
    isPassValidity: false,
  },
  '4.5 hours': {
    durationBadge: '4.5–5 hrs',
    suggestedDuration: 'Suggested duration: 4.5 – 5 hours',
    rangePhrase: '4.5 to 5 hours',
    isPassValidity: false,
  },
  '5 hours': {
    durationBadge: '5–5.5 hrs',
    suggestedDuration: 'Suggested duration: 5 – 5.5 hours',
    rangePhrase: '5 to 5.5 hours',
    isPassValidity: false,
  },
  '5.5 hours': {
    durationBadge: '5.5–6 hrs',
    suggestedDuration: 'Suggested duration: 5.5 – 6 hours',
    rangePhrase: '5.5 to 6 hours',
    isPassValidity: false,
  },
  '6 hours': {
    durationBadge: '6–6.5 hrs',
    suggestedDuration: 'Suggested duration: 6 – 6.5 hours',
    rangePhrase: '6 to 6.5 hours',
    isPassValidity: false,
  },
  '7 hours': {
    durationBadge: '7–7.5 hrs',
    suggestedDuration: 'Suggested duration: 7 – 7.5 hours',
    rangePhrase: '7 to 7.5 hours',
    isPassValidity: false,
  },
  '7.5 hours': {
    durationBadge: '7.5–8 hrs',
    suggestedDuration: 'Suggested duration: 7.5 – 8 hours',
    rangePhrase: '7.5 to 8 hours',
    isPassValidity: false,
  },
  '8 hours': {
    durationBadge: '8–8.5 hrs',
    suggestedDuration: 'Suggested duration: 8 – 8.5 hours',
    rangePhrase: '8 to 8.5 hours',
    isPassValidity: false,
  },
  '8.5 hours': {
    durationBadge: '8.5–9 hrs',
    suggestedDuration: 'Suggested duration: 8.5 – 9 hours',
    rangePhrase: '8.5 to 9 hours',
    isPassValidity: false,
  },
  '9 hours': {
    durationBadge: '9–9.5 hrs',
    suggestedDuration: 'Suggested duration: 9 – 9.5 hours',
    rangePhrase: '9 to 9.5 hours',
    isPassValidity: false,
  },
  '9.5 hours': {
    durationBadge: '9.5–10 hrs',
    suggestedDuration: 'Suggested duration: 9.5 – 10 hours',
    rangePhrase: '9.5 to 10 hours',
    isPassValidity: false,
  },
  '10 hours': {
    durationBadge: '10–10.5 hrs',
    suggestedDuration: 'Suggested duration: 10 – 10.5 hours',
    rangePhrase: '10 to 10.5 hours',
    isPassValidity: false,
  },
  '10.5 hours': {
    durationBadge: '10.5–11 hrs',
    suggestedDuration: 'Suggested duration: 10.5 – 11 hours',
    rangePhrase: '10.5 to 11 hours',
    isPassValidity: false,
  },
  '11 hours': {
    durationBadge: '11–11.5 hrs',
    suggestedDuration: 'Suggested duration: 11 – 11.5 hours',
    rangePhrase: '11 to 11.5 hours',
    isPassValidity: false,
  },
  '12 hours': {
    durationBadge: '11.5–12 hrs',
    suggestedDuration: 'Suggested duration: 11.5 – 12 hours',
    rangePhrase: '11.5 to 12 hours',
    isPassValidity: false,
  },
  'Half day': {
    durationBadge: 'Half day',
    suggestedDuration: 'Suggested duration: 4 – 5 hours (Half day)',
    rangePhrase: '4 to 5 hours',
    isPassValidity: false,
  },
  'Full day': {
    durationBadge: 'Full day',
    suggestedDuration: 'Suggested duration: Full day (7 – 9 hours)',
    rangePhrase: '7 to 9 hours',
    isPassValidity: false,
  },
  '24 hours': {
    durationBadge: '24 hrs valid',
    suggestedDuration: 'Suggested duration: 24-hour validity',
    rangePhrase: '24 hours of flexible use',
    isPassValidity: true,
  },
  '48 hours': {
    durationBadge: '48 hrs valid',
    suggestedDuration: 'Suggested duration: 48-hour validity',
    rangePhrase: '48 hours of flexible use',
    isPassValidity: true,
  },
  '72 hours': {
    durationBadge: '72 hrs valid',
    suggestedDuration: 'Suggested duration: 72-hour validity',
    rangePhrase: '72 hours of flexible use',
    isPassValidity: true,
  },
  '1 day valid': {
    durationBadge: '1 day valid',
    suggestedDuration: 'Suggested duration: Full 1-day pass',
    rangePhrase: 'a full day of sightseeing',
    isPassValidity: true,
  },
  '2 days valid': {
    durationBadge: '2 days valid',
    suggestedDuration: 'Suggested duration: 2 consecutive days validity',
    rangePhrase: '2 consecutive days',
    isPassValidity: true,
  },
  '3 days valid': {
    durationBadge: '3 days valid',
    suggestedDuration: 'Suggested duration: 3 consecutive days validity',
    rangePhrase: '3 consecutive days',
    isPassValidity: true,
  },
  '5 days valid': {
    durationBadge: '5 days valid',
    suggestedDuration: 'Suggested duration: 5 consecutive days validity',
    rangePhrase: '5 consecutive days',
    isPassValidity: true,
  },
  '9 days valid': {
    durationBadge: '9 days valid',
    suggestedDuration: 'Suggested duration: 9 consecutive days validity',
    rangePhrase: '9 consecutive days',
    isPassValidity: true,
  },
  '60 days valid': {
    durationBadge: '60 days valid',
    suggestedDuration: 'Suggested duration: Valid up to 60 days',
    rangePhrase: 'multiple days within 60 days',
    isPassValidity: true,
  },
  '1 year valid': {
    durationBadge: '1 year valid',
    suggestedDuration: 'Suggested duration: 1-year unlimited validity',
    rangePhrase: 'unlimited repeat entry for 1 year',
    isPassValidity: true,
  },
};

function getDurationDetails(rawDuration: string): DurationDetails {
  if (DURATION_DETAILS_MAP[rawDuration]) {
    return DURATION_DETAILS_MAP[rawDuration];
  }
  return {
    durationBadge: rawDuration,
    suggestedDuration: `Suggested duration: ${rawDuration}`,
    rangePhrase: rawDuration,
    isPassValidity: rawDuration.toLowerCase().includes('valid'),
  };
}

function countSentences(text: string): number {
  const masked = text
    .replace(/\b(St|Mt|Dr|Mr|Mrs|Ms|No|Approx|vs)\./gi, '$1_')
    .replace(/\b([ap])\.m\./gi, '$1m_')
    .replace(/\b(e\.g|i\.e)\./gi, '$1_');
  return masked
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

function ensurePeriod(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function startsWithImperativeVerb(phrase: string): boolean {
  return /^(walk|explore|discover|climb|cruise|taste|ride|visit|see|board|step|enjoy|admire|skip|tour|experience|sail|soar|glide|wander|cross|enter|fly|kayak|watch)\b/i.test(
    phrase.trim()
  );
}

function buildEnrichedDescription(
  citySlug: string,
  item: AttractionSeed,
  idx: number,
  entryMode: EntryMode,
  openingHours: FlexibleOpeningHours | undefined,
  durationInfo: DurationDetails
): string {
  const cityName = formatCityDisplayName(citySlug);
  const baseDesc = ensurePeriod(item.description);
  const existingCount = countSentences(baseDesc);
  const hash =
    idx +
    item.slug.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

  const subClean = item.subtitle.trim().replace(/[.!?]+$/, '');
  const lowerFirstSub = subClean
    ? subClean.charAt(0).toLowerCase() + subClean.slice(1)
    : '';

  const highlightSentence = (() => {
    if (!subClean) {
      return `Ideal for travelers who want guaranteed mobile entry and straightforward access in ${cityName}.`;
    }
    if (startsWithImperativeVerb(subClean)) {
      return hash % 2 === 0
        ? `Your visit lets you ${lowerFirstSub} without the hassle of waiting in standard ticket-desk lines.`
        : `Book ahead so you can ${lowerFirstSub} at a comfortable pace during your time in ${cityName}.`;
    }
    const templates = [
      `Key highlights include ${subClean} for an unforgettable look at ${cityName}.`,
      `Expect memorable views and experiences featuring ${subClean}.`,
      `This pass covers ${subClean} with instant smartphone QR access.`,
      `Designed around ${subClean}, making it a standout stop on any ${cityName} itinerary.`,
    ];
    return templates[hash % templates.length];
  })();

  const logisticsSentence = (() => {
    const openUntil = openingHours?.openUntil ?? '18:00';
    const lastEntry = openingHours?.lastEntry ?? '17:00';

    if (entryMode === 'flexible') {
      if (durationInfo.isPassValidity) {
        const passTemplates = [
          `Activate digitally on your phone for ${durationInfo.rangePhrase}, visiting participating ${cityName} stops on your own schedule before ${lastEntry}.`,
          `Enjoy flexible open entry valid across ${durationInfo.rangePhrase} (open until ${openUntil}) with no rigid departure slot required.`,
        ];
        return passTemplates[hash % passTemplates.length];
      }
      const flexTemplates = [
        `Present your mobile QR ticket anytime during opening hours until ${openUntil} (last entry ${lastEntry}) and plan roughly ${durationInfo.rangePhrase} on site.`,
        `Flexible open-hour admission lets you arrive when it suits your day before ${lastEntry}, with most guests spending ${durationInfo.rangePhrase} exploring.`,
        `No fixed entry slot is needed—scan your smartphone ticket at the gate up to ${lastEntry} and take ${durationInfo.rangePhrase} at your own pace.`,
      ];
      return flexTemplates[hash % flexTemplates.length];
    }

    if (item.category === 'Events & Tours') {
      const tourTemplates = [
        `Select your preferred departure slot for confirmed mobile check-in, and set aside around ${durationInfo.rangePhrase} for the full experience.`,
        `Reserve your exact time slot in advance with instant e-ticket confirmation; the experience typically runs ${durationInfo.rangePhrase}.`,
        `Your digital voucher locks in a guaranteed departure time and meeting details, spanning approximately ${durationInfo.rangePhrase} from start to finish.`,
      ];
      return tourTemplates[hash % tourTemplates.length];
    }

    const timedTemplates = [
      `Choosing a dedicated entry slot speeds up arrival past on-site ticket queues, with most visitors spending ${durationInfo.rangePhrase} inside.`,
      `Plan roughly ${durationInfo.rangePhrase} for your visit and present your mobile QR ticket directly at the timed-entry gate.`,
      `Reserved timed admission keeps entry smooth and predictable—allow around ${durationInfo.rangePhrase} to take in all the main sections.`,
      `Instant smartphone delivery lets you head straight to your selected time-slot queue and enjoy ${durationInfo.rangePhrase} inside without rushing.`,
    ];
    return timedTemplates[hash % timedTemplates.length];
  })();

  if (existingCount >= 2) {
    return `${baseDesc} ${logisticsSentence}`;
  }

  return `${baseDesc} ${highlightSentence} ${logisticsSentence}`;
}

export function createCityAttractions(
  citySlug: string,
  items: AttractionSeed[]
): AttractionItem[] {
  return items.map((item, idx) => {
    const { entryMode, openingHours } = resolveEntryConfig(item);
    const durationInfo = getDurationDetails(item.duration);
    const enrichedDescription = buildEnrichedDescription(
      citySlug,
      item,
      idx,
      entryMode,
      openingHours,
      durationInfo
    );

    return {
      id: `${citySlug}-${item.slug}`,
      title: item.title,
      subtitle: item.subtitle,
      description: enrichedDescription,
      category: item.category,
      duration: item.duration,
      durationBadge: durationInfo.durationBadge,
      suggestedDuration: durationInfo.suggestedDuration,
      entryType:
        item.entryType ||
        (entryMode === 'flexible'
          ? item.category === 'City Passes'
            ? 'Flexible Digital Pass'
            : 'Flexible Open-Entry Ticket'
          : item.category === 'Skip-the-Line'
          ? 'Skip-the-Line Mobile Ticket'
          : item.category === 'City Passes'
          ? 'Timed Multi-Attraction Pass'
          : 'Timed Mobile Entry'),
      entryMode,
      openingHours,
      closedWeekdays: item.closedWeekdays || FLEXIBLE_CLOSED_WEEKDAYS[item.slug],
      timeSlots:
        entryMode === 'flexible'
          ? []
          : idx % 2 === 0
          ? ['09:00', '10:30', '12:30', '14:30', '16:30']
          : ['09:30', '11:15', '13:30', '15:15', '17:00'],
      offers: makeOffers(
        item.lowestPrice,
        item.partners[0],
        item.partners[1],
        item.partners[2],
        item.partners[3],
        item.originalPrice
      ),
    };
  });
}
