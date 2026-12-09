import type { AttractionCategory, AttractionItem, TicketOffer } from '../types';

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
  lowestPrice: number;
  originalPrice?: number;
  partners: [string, string, string, string];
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

export function createCityAttractions(
  citySlug: string,
  items: AttractionSeed[]
): AttractionItem[] {
  return items.map((item, idx) => ({
    id: `${citySlug}-${item.slug}`,
    title: item.title,
    subtitle: item.subtitle,
    description: item.description,
    category: item.category,
    duration: item.duration,
    entryType:
      item.entryType ||
      (item.category === 'Skip-the-Line'
        ? 'Skip-the-Line Mobile Ticket'
        : item.category === 'City Passes'
        ? 'Digital Multi-Attraction Pass'
        : 'Instant Mobile Entry'),
    timeSlots:
      idx % 2 === 0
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
  }));
}
