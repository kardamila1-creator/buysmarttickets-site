export type RegionFilter = 'All' | 'Europe' | 'Global';

export type AttractionCategory =
  | 'Skip-the-Line'
  | 'Museums'
  | 'Events & Tours'
  | 'City Passes';

export type LandmarkArtworkType =
  | 'madrid'
  | 'vienna'
  | 'lisbon'
  | 'berlin'
  | 'munich'
  | 'milan'
  | 'edinburgh'
  | 'dublin'
  | 'budapest'
  | 'krakow'
  | 'dubrovnik'
  | 'copenhagen'
  | 'seville'
  | 'newyork'
  | 'tokyo'
  | 'dubai'
  | 'singapore'
  | 'bangkok'
  | 'cairo'
  | 'sydney'
  | 'rio'
  | 'marrakech'
  | 'kyoto'
  | 'losangeles'
  | 'toronto';

export type PaymentMethodId = 'card' | 'apple_pay' | 'google_pay' | 'paypal';
export type CardNetwork = 'Visa' | 'Mastercard' | 'Amex';

export type OfficialPartnerId = 'getyourguide' | 'tiqets' | 'klook';
export type PartnerId = OfficialPartnerId | (string & {});

export interface AffiliatePartner {
  id: string;
  name: string;
  network:
    | 'Partnerize'
    | 'Impact'
    | 'Awin'
    | 'CJ Affiliate'
    | 'Travelpayouts'
    | 'Commission Factory'
    | 'Direct';
  specialty: string;
  commissionPct: number;
  cookieDays: number;
  epcRating: number;
  deepLinkReady: boolean;
  signupUrl: string;
  baseTrackUrl: string;
  tier: 'Global Aggregator' | 'Regional Specialist' | 'Events & Passes';
  acceptedCards: CardNetwork[];
  paymentMethods: PaymentMethodId[];
}

export interface TicketOffer {
  partnerId: string;
  priceEur: number;
  originalPriceEur?: number;
  url?: string;
  directProductUrl?: string;
  urlStatus?: 'active' | 'expired' | 'unavailable';
  verifiedOn?: string;
  skipTheLine: boolean;
  instantMobile: boolean;
  freeCancellation: boolean;
  availability: 'Available' | 'Selling Fast';
}

export interface TicketOptionTier {
  id: string;
  label: string;
  summary: string;
  priceDeltaEur: number;
  freeCancellation: boolean;
  directProductUrl?: string;
}

export type EntryMode = 'timed' | 'flexible';

export interface FlexibleOpeningHours {
  openUntil: string;
  lastEntry: string;
}

export interface AttractionInsiderTip {
  label: string;
  text: string;
}

export interface AttractionItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: AttractionCategory;
  duration: string;
  rawDuration?: string;
  durationBadge: string;
  suggestedDuration: string;
  entryType: string;
  entryMode: EntryMode;
  openingHours?: FlexibleOpeningHours;
  timeSlots: string[];
  unavailableSlots?: string[];
  closedWeekdays?: number[];
  unavailableDates?: string[];
  offers: TicketOffer[];
  options?: TicketOptionTier[];
  directProductUrl?: string;
  urlStatus?: 'active' | 'expired' | 'unavailable';
  preferredPartnerId?: string;
  unavailableReason?: string;
  widgetStatus?: 'ok' | 'broken' | 'unknown';
  verifiedOn?: string;
  hiddenPartners?: string[];
  excludeGyg?: boolean;
  excludeViator?: boolean;
  allowedPartners?: string[];
  searchQuery?: string;
  image?: string;
  imageAlt?: string;
  closedNotice?: string;
  freeGeneralAdmission?: boolean;
  insiderTips?: AttractionInsiderTip[];
  selfGuidedDuration?: string;
  guidedDuration?: string;
}

export interface CityPalette {
  bgFrom: string;
  bgVia: string;
  bgTo: string;
  accent: string;
}

export interface CityData {
  id: string;
  rank: number;
  name: string;
  country: string;
  region: 'Europe' | 'Global';
  landmark: string;
  tagline: string;
  cityPageIntro: string;
  image?: string;
  artworkType?: LandmarkArtworkType;
  palette: CityPalette;
  searchAliases: string[];
  partnerIds: string[]; // Exactly 15 vetted affiliate partner IDs per city
  attractions: AttractionItem[];
}

export interface EvaluatedOffer {
  offer: TicketOffer;
  partner: AffiliatePartner;
  ownerScore: number;
  isLowestPrice: boolean;
  isSmartPick: boolean;
  affiliateDeepLink: string;
}
