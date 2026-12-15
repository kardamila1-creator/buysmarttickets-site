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
      return `Ideal for travelers who want confirmed mobile entry and straightforward access in ${cityName}.`;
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
    const openUntil = openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;
    const lastEntry = openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;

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
        `Your digital voucher locks in a confirmed departure time and meeting details, spanning approximately ${durationInfo.rangePhrase} from start to finish.`,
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
