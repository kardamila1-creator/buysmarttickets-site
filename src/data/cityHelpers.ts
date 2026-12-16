import type {
  AttractionCategory,
  AttractionItem,
  EntryMode,
  FlexibleOpeningHours,
  TicketOffer,
} from '../types';
import ticketsCatalog from './tickets.json';

export interface TicketJsonEntry {
  cityId: string;
  slug: string;
  currency: 'EUR' | 'USD';
  lowestPrice: number;
  originalPrice?: number;
  entryMode: EntryMode;
  openingHours?: FlexibleOpeningHours;
  timeSlots: string[];
  closedWeekdays?: number[];
  unavailableSlots?: string[];
  unavailableDates?: string[];
  partnerUrl?: string;
  partnerLinks?: Record<string, string>;
  offers: TicketOffer[];
}

export interface ViatorTrackingConfig {
  pid: string;
  mcid: string;
  medium: string;
}

export interface GetYourGuideTrackingConfig {
  partner_id: string;
}

export interface KlookTrackingConfig {
  aid: string;
}

export interface TicketsJsonCatalog {
  defaults: {
    flexibleHours: FlexibleOpeningHours;
    timedSlotsEven: string[];
    timedSlotsOdd: string[];
    affiliateTracking?: {
      viator?: ViatorTrackingConfig;
      getyourguide?: GetYourGuideTrackingConfig;
      klook?: KlookTrackingConfig;
    };
  };
  tickets: Record<string, TicketJsonEntry>;
}

export const TICKETS_CATALOG = ticketsCatalog as TicketsJsonCatalog;
export const DEFAULT_FLEXIBLE_HOURS: FlexibleOpeningHours =
  TICKETS_CATALOG.defaults.flexibleHours;
export const VIATOR_TRACKING_CONFIG: ViatorTrackingConfig = {
  pid: TICKETS_CATALOG.defaults.affiliateTracking?.viator?.pid || 'P00337266',
  mcid: TICKETS_CATALOG.defaults.affiliateTracking?.viator?.mcid || '42383',
  medium: TICKETS_CATALOG.defaults.affiliateTracking?.viator?.medium || 'link',
};
export const GETYOURGUIDE_TRACKING_CONFIG: GetYourGuideTrackingConfig = {
  partner_id:
    TICKETS_CATALOG.defaults.affiliateTracking?.getyourguide?.partner_id ||
    'JZDJSIG',
};
export const KLOOK_TRACKING_CONFIG: KlookTrackingConfig = {
  aid: TICKETS_CATALOG.defaults.affiliateTracking?.klook?.aid || '148136',
};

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
  lowestPrice?: number;
  originalPrice?: number;
  partners?: [string, string, string, string];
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
    rangePhrase: '24 hours',
    isPassValidity: true,
  },
  '48 hours': {
    durationBadge: '48 hrs valid',
    suggestedDuration: 'Suggested duration: 48-hour validity',
    rangePhrase: '48 hours',
    isPassValidity: true,
  },
  '72 hours': {
    durationBadge: '72 hrs valid',
    suggestedDuration: 'Suggested duration: 72-hour validity',
    rangePhrase: '72 hours',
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
    rangePhrase: 'a full year of unlimited repeat entry',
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

const PROPER_LEADING_SUBTITLE_WORDS = new Set([
  'AC',
  'Acropolis',
  'Alexander',
  'Anne',
  'Antiquarium',
  'Arne',
  'Beethoven',
  'Berber',
  'Bernini',
  'Botticelli',
  'Brandenburg',
  'Bruegel',
  'Brunelleschi',
  'CN',
  'Calatrava',
  'Caravaggio',
  'Chagall',
  'Colosseum',
  'Columbus',
  'Daniel',
  'Disneyland',
  'Dubai',
  'Dublin',
  'Duomo',
  'El',
  'Empire',
  'Europe',
  'Foucault',
  'Frank',
  'Galileo',
  'Giza',
  'Gothic',
  'Hadrian',
  'Heian',
  'Hellenistic',
  'Hollywood',
  'Ireland',
  'Japan',
  'Koločep',
  'Kusama',
  'Königsplatz',
  'Louvre',
  'Maiko',
  'Majorelle',
  'Mantegna',
  'Medici',
  'Mediterranean',
  'Meissen',
  'Monet',
  'Mudéjar',
  'Murillo',
  'NFL',
  'Neues',
  'Nordic',
  'Nyhavn',
  'Oscar',
  'Osman',
  'Ottoman',
  'Picasso',
  'Pinault',
  'Prado',
  'Prussian',
  'Puente',
  'Reichstag',
  'Rembrandt',
  'Renaissance',
  'Residenz',
  'Rijksmuseum',
  'Rocky',
  'Roman',
  'Romanesque',
  'Romanticism',
  'Rosetta',
  'Rubens',
  'SANAA',
  'Sagrada',
  'Samurai',
  'Schindler',
  'Shakespeare',
  'Spanish',
  'Superman',
  'T-Rex',
  'Tang',
  'Taunay',
  'Tiepolo',
  'Titian',
  'Tivoli',
  'Torre',
  'UNESCO',
  'Universal',
  'Van',
  'Varvakios',
  'Velázquez',
  'Victorian',
  'Viking',
  'Warner',
]);

const PROPER_MULTIWORD_PREFIX =
  /^(?:Art Nouveau\b|Concert Hall\b|Crown Jewels\b|Dugong Island\b|Emperor [A-Z]|Gold Mask\b|Grand [A-Z]|Great [A-Z]|Hanging Church\b|Holy Crown\b|Leaning Tower\b|Little Mermaid\b|New Town\b|Northern Europe\b|Old Royal\b|Old Port\b|Old Town\b|Opera House\b|Real Madrid\b|Red Beach\b|Royal [A-Z]|Shark Lagoon\b|South America\b|South Tower\b|Southeast Asian\b|Space Shuttle\b|Submarine Toti\b|Super Nintendo\b|The Thinker\b|Throne Room\b|Western Europe\b|Western Hemisphere\b|Whispering Gallery\b)/;

function lowerSubtitleMidSentence(phrase: string): string {
  const trimmed = phrase.trim();
  if (!trimmed) return '';
  const firstWordRaw = trimmed.split(/\s+/)[0];
  const baseWord = firstWordRaw.replace(/[’',.:;!?]+$/g, '').replace(/’s$/i, '');
  if (
    /^[A-Z0-9]{2,}[0-9°]*$/.test(baseWord) ||
    PROPER_LEADING_SUBTITLE_WORDS.has(baseWord) ||
    PROPER_MULTIWORD_PREFIX.test(trimmed) ||
    /^[a-z]/.test(firstWordRaw) ||
    /^[0-9]/.test(firstWordRaw)
  ) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function withLeadingArticle(phrase: string): string {
  if (/^world[’']s\b/i.test(phrase)) {
    return `the ${phrase}`;
  }
  if (
    /^(?:15-minute boat ride|12-minute Circular Quay ferry|2-hour evening sail|344-step hilltop golden chedi|classic evening screening|coach excursion|coach tour|museum without a map|hilltop travertine museum|solar-powered Ferris|world-famous Montmartre evening performance)\b/i.test(
      phrase
    )
  ) {
    return `a ${phrase}`;
  }
  if (/^intimate evening performance\b/i.test(phrase)) {
    return `an ${phrase}`;
  }
  return phrase;
}

function startsWithImperativeVerb(phrase: string): boolean {
  return /^(walk|explore|discover|climb|cruise|taste|ride|visit|see|board|step|enjoy|admire|skip|tour|experience|sail|soar|glide|wander|cross|enter|fly|kayak|watch|bypass|hand-feed|meet|save|travel|spot|capture|relax|dine|snorkel|cycle|swim|ascend|descend|paddle|learn|hear|try|sample|conduct|peek|pick)\b/i.test(
    phrase.trim()
  );
}

function isAccessModeSubtitle(phrase: string): boolean {
  return /^(timed|priority|dedicated|direct|reserved|instant|hosted|fast-track|flexible|blue priority|unlimited|mandatory|all-inclusive|all-in-one|full-day|half-day|roundtrip|return|hassle-free|small-group|guided|private|express|mobile|open-deck|open-top|scenic|early|evening|sunset)\b/i.test(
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

  const highlightSentence = (() => {
    if (!subClean) {
      return `Enjoy confirmed mobile entry and straightforward access in ${cityName}.`;
    }

    const includesMatch = subClean.match(/^Includes\s+(.+)$/i);
    if (includesMatch) {
      const rest = lowerSubtitleMidSentence(includesMatch[1]);
      return item.category === 'City Passes'
        ? `Your digital pass includes ${withLeadingArticle(rest)} with instant QR access.`
        : `Admission includes ${withLeadingArticle(rest)} on one convenient mobile ticket.`;
    }

    const coversMatch = subClean.match(/^Covers\s+(.+)$/i);
    if (coversMatch) {
      const rest = lowerSubtitleMidSentence(coversMatch[1]);
      return `This ticket covers ${withLeadingArticle(rest)} with instant smartphone entry.`;
    }

    const fromMatch = subClean.match(/^From\s+(.+)$/i);
    if (fromMatch) {
      const rest = lowerSubtitleMidSentence(fromMatch[1]);
      return `Trace highlights spanning from ${rest} during your visit in ${cityName}.`;
    }

    const whereMatch = subClean.match(/^Where\s+(.+)$/i);
    if (whereMatch) {
      const rest = lowerSubtitleMidSentence(whereMatch[1]);
      return `See firsthand where ${rest}.`;
    }

    const lowered = lowerSubtitleMidSentence(subClean);

    if (item.category === 'City Passes' && /^Pick\s+/i.test(subClean)) {
      return `This digital pass lets you ${lowered} with seamless smartphone QR access.`;
    }

    if (startsWithImperativeVerb(subClean)) {
      return hash % 2 === 0
        ? `Book ahead to ${lowered} without waiting in standard ticket-desk lines.`
        : `Your ticket lets you ${lowered} at a comfortable pace in ${cityName}.`;
    }

    if (isAccessModeSubtitle(subClean)) {
      const accessTemplates = [
        `Enjoy ${lowered} with instant smartphone QR delivery.`,
        `This booking provides ${lowered} for smooth entry in ${cityName}.`,
        `Take advantage of ${lowered} to make the most of your visit.`,
      ];
      return accessTemplates[hash % accessTemplates.length];
    }

    const naturalClause = withLeadingArticle(lowered);
    if (item.category === 'City Passes') {
      return `This digital pass covers ${naturalClause} with seamless smartphone QR access.`;
    }

    const mentionsCity = naturalClause
      .toLowerCase()
      .includes(cityName.toLowerCase());
    if (mentionsCity) {
      return hash % 2 === 0
        ? `Highlights include ${naturalClause} with instant mobile entry.`
        : `Experience ${naturalClause} up close with confirmed smartphone access.`;
    }

    const isExcursionOrTour =
      /\b(?:coach tour|coach excursion|boat ride|ferry|evening sail|evening screening|evening performance)\b/i.test(
        naturalClause
      );
    if (isExcursionOrTour) {
      return hash % 2 === 0
        ? `Highlights include ${naturalClause} for a memorable stop in ${cityName}.`
        : `Enjoy ${naturalClause} with confirmed mobile entry.`;
    }

    const highlightTemplates = [
      `Highlights include ${naturalClause} for a memorable stop in ${cityName}.`,
      `Experience ${naturalClause} up close during your time in ${cityName}.`,
      `Expect standout sights featuring ${naturalClause} with instant mobile entry.`,
    ];
    return highlightTemplates[hash % highlightTemplates.length];
  })();

  const logisticsSentence = (() => {
    const openUntil = openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;
    const lastEntry = openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;

    if (entryMode === 'flexible') {
      if (durationInfo.isPassValidity) {
        const passTemplates = [
          `Activate digitally on your phone for ${durationInfo.rangePhrase}, visiting ${cityName} stops on your own schedule before ${lastEntry}.`,
          `Enjoy flexible open entry valid for ${durationInfo.rangePhrase} (open until ${openUntil}) with no fixed departure slot.`,
        ];
        return passTemplates[hash % passTemplates.length];
      }
      const flexTemplates = [
        `Scan your mobile QR ticket anytime until ${openUntil} (last entry ${lastEntry}) and plan roughly ${durationInfo.rangePhrase} inside.`,
        `Flexible open admission lets you arrive before ${lastEntry}, with most guests spending ${durationInfo.rangePhrase} exploring.`,
      ];
      return flexTemplates[hash % flexTemplates.length];
    }

    if (item.category === 'Events & Tours') {
      const tourTemplates = [
        `Select your preferred departure slot for confirmed mobile check-in and allow around ${durationInfo.rangePhrase}.`,
        `Your digital voucher locks in a confirmed departure time, spanning roughly ${durationInfo.rangePhrase} from start to finish.`,
      ];
      return tourTemplates[hash % tourTemplates.length];
    }

    const timedTemplates = [
      `Reserved timed entry speeds up arrival past ticket queues, with most visitors spending ${durationInfo.rangePhrase} inside.`,
      `Allow around ${durationInfo.rangePhrase} for your visit and scan your mobile QR ticket at the timed-entry gate.`,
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
    const id = `${citySlug}-${item.slug}`;
    const ticketEntry = TICKETS_CATALOG.tickets[id];

    const entryMode: EntryMode =
      ticketEntry?.entryMode ?? item.entryMode ?? 'timed';
    const openingHours: FlexibleOpeningHours | undefined =
      ticketEntry?.openingHours ??
      item.openingHours ??
      (entryMode === 'flexible' ? DEFAULT_FLEXIBLE_HOURS : undefined);

    const timeSlots: string[] =
      ticketEntry?.timeSlots ??
      (entryMode === 'flexible'
        ? []
        : idx % 2 === 0
          ? TICKETS_CATALOG.defaults.timedSlotsEven
          : TICKETS_CATALOG.defaults.timedSlotsOdd);

    const closedWeekdays = ticketEntry?.closedWeekdays ?? item.closedWeekdays;
    const unavailableSlots = ticketEntry?.unavailableSlots;
    const unavailableDates = ticketEntry?.unavailableDates;

    const partnerLinks = ticketEntry?.partnerLinks || {};
    const topPartnerUrl = ticketEntry?.partnerUrl?.trim() || '';

    const offers: TicketOffer[] = ticketEntry?.offers?.length
      ? ticketEntry.offers.map((offer, offerIdx) => {
          const explicitUrl =
            offer.url?.trim() ||
            partnerLinks[offer.partnerId]?.trim() ||
            (offerIdx === 0 ? topPartnerUrl : '');
          return {
            ...offer,
            ...(explicitUrl ? { url: explicitUrl } : {}),
          };
        })
      : makeOffers(
          item.lowestPrice ?? 0,
          item.partners?.[0] ?? 'getyourguide',
          item.partners?.[1] ?? 'tiqets',
          item.partners?.[2] ?? 'viator',
          item.partners?.[3] ?? 'musement',
          item.originalPrice
        );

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
      id,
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
      closedWeekdays,
      unavailableSlots,
      unavailableDates,
      timeSlots,
      offers,
    };
  });
}
