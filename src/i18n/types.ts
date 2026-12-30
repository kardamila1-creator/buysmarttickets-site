import type { AttractionCategory, EntryMode } from '../types';
import type { FaqItem } from '../components/ProductFaq';
import type { LegalTab } from '../components/LegalModal';

export type LocaleCode = 'en' | 'el' | 'es' | 'de' | 'fr' | 'it';

export const SUPPORTED_LOCALES: readonly LocaleCode[] = [
  'en',
  'el',
  'es',
  'de',
  'fr',
  'it',
] as const;

export const NON_DEFAULT_LOCALES: readonly Exclude<LocaleCode, 'en'>[] = [
  'el',
  'es',
  'de',
  'fr',
  'it',
] as const;

export interface LocaleMeta {
  code: LocaleCode;
  shortLabel: string;
  nativeName: string;
  intlLocale: string;
  ogLocale: string;
}

export const LOCALE_META: Record<LocaleCode, LocaleMeta> = {
  en: {
    code: 'en',
    shortLabel: 'EN',
    nativeName: 'English',
    intlLocale: 'en-US',
    ogLocale: 'en_US',
  },
  el: {
    code: 'el',
    shortLabel: 'EL',
    nativeName: 'Ελληνικά',
    intlLocale: 'el-GR',
    ogLocale: 'el_GR',
  },
  es: {
    code: 'es',
    shortLabel: 'ES',
    nativeName: 'Español',
    intlLocale: 'es-ES',
    ogLocale: 'es_ES',
  },
  de: {
    code: 'de',
    shortLabel: 'DE',
    nativeName: 'Deutsch',
    intlLocale: 'de-DE',
    ogLocale: 'de_DE',
  },
  fr: {
    code: 'fr',
    shortLabel: 'FR',
    nativeName: 'Français',
    intlLocale: 'fr-FR',
    ogLocale: 'fr_FR',
  },
  it: {
    code: 'it',
    shortLabel: 'IT',
    nativeName: 'Italiano',
    intlLocale: 'it-IT',
    ogLocale: 'it_IT',
  },
};

export interface TranslatedCitySeed {
  name: string;
  country: string;
  landmark: string;
  tagline: string;
  cityPageIntro: string;
}

export interface TranslatedAttractionSeed {
  title: string;
  subtitle: string;
  description: string;
}

export interface LocaleUi {
  seo: {
    homeTitle: string;
    homeDescription: string;
    cityTitleTemplate: string; // uses {city}
    cityDescriptionTemplate: string; // uses {tagline}, {topSpots}
    attractionTitleTemplate: string; // uses {attraction}
    attractionDescriptionTemplate: string; // uses {description}, {entryType}, {duration}, {city}
    cityItemListTemplate: string; // uses {city}
    homeItemListName: string;
    ticketsSuffix: string;
    breadcrumbHome: string;
    productReviewBody: string; // uses {attraction}, {city}
    productReviewAuthor: string;
  };
  header: {
    navAriaLabel: string;
    citiesLink: string;
    europeLink: string;
    howItWorksLink: string;
    legalLink: string;
    allCitiesCta: string;
    exploreCitiesCta: string;
    languageMenuLabel: string;
  };
  hero: {
    topWorldCities: string;
    includesAttractions: string;
    lowestVerified: string;
    headline: string;
    heroImageAlt: string;
    subheadline: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearSearchAriaLabel: string;
    findCityBtn: string;
    cityNotAvailable: string;
    browseAllCities: string; // uses {count}
    jumpToCity: string;
    quickJumpLabel: string;
    quickSpots: Record<string, string>;
  };
  citiesGrid: {
    affiliateDisclosureLabel: string;
    affiliateDisclosureStrong: string;
    affiliateDisclosureBodyPre: string;
    affiliateDisclosureBodyStrong: string;
    readFullDisclosure: string;
    kicker: string;
    heading: string;
    subheading: string;
    filterAriaLabel: string;
    regionAll: string;
    regionEurope: string;
    regionGlobal: string;
    fromPricePrefix: string;
    seeTicketsCta: string;
    showLess: string;
    showAllDestinations: string; // uses {count}
  };
  popular: {
    trustPartnerTickets: string;
    trustInstantMobile: string;
    trustFreeCancellation: string;
    kicker: string;
    heading: string;
    subheading: string;
    fromPerAdult: string;
    bookTickets: string;
  };
  howItWorks: {
    kicker: string;
    heading: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
  };
  footer: {
    affiliateDisclosureStrong: string;
    affiliateDisclosureBody: string;
    legalDisclaimerStrong: string;
    legalDisclaimerBody: string;
    contactPrompt: string;
    respondWithin: string;
    voucherNote: string;
    lowestPriceFirst: string;
    instantMobileEntry: string;
    legalNavAriaLabel: string;
    legalDisclaimerLink: string;
    privacyPolicyLink: string;
    cookiePolicyLink: string;
    termsOfUseLink: string;
    cookieSettingsLink: string;
    officialPartnersHeading: string;
    officialPartnersHighlights: string;
    condensedDisclaimer: string;
    copyright: string;
  };
  cityDetail: {
    allCitiesBtn: string;
    backToCityBtn: string; // uses {city}
    experiencesInCityShort: string; // uses {filtered}, {total}, {city}
    experiencesOfTotal: string; // uses {filtered}, {total}
    searchPlaceholder: string; // uses {city}
    searchAriaLabel: string; // uses {city}
    clearSearchAriaLabel: string;
    experiencesAvailable: string; // uses {count}
    heroHeading: string; // uses {city}
    bulletOptions: string;
    bulletLowestPrice: string;
    bulletInstantQr: string;
    availableTicketTypesIn: string; // uses {city}
    curatedHeading: string; // uses {city}
    curatedBodyPrefix: string;
    affiliateDisclosureStrong: string;
    curatedBodyDisclosure: string;
    readDisclosureBtn: string;
    noAttractionsMatch: string; // uses {query}, {city}
    noExperiencesCategory: string;
    showAllExperiencesBtn: string;
    flexibleEntryLabel: string;
    timedEntryLabel: string;
    standardAdultTicket: string;
    perAdultUnit: string;
    selectTicketsBtn: string;
    ticketOptionsHeading: string;
    whyBookHeading: string; // uses {attraction}
    whyBookCityHeading: string; // uses {city}
    whyBookPoints: Array<{ title: string; body: string }>;
    visitorInfoHeading: string;
    visitorInfoLocationLabel: string;
    visitorInfoEntryLabel: string;
    visitorInfoHoursLabel: string;
    visitorInfoDurationLabel: string;
    visitorInfoTipLabel: string;
    visitorInfoTipText: string;
    timedHoursNote: string;
    relatedHeading: string; // uses {city}
    cityTipsHeading: string; // uses {city}
    cityTipsBody: string; // uses {city}, {landmark}, {count}
    exploreOtherCitiesHeading: string;
    categories: Record<'All' | AttractionCategory, string>;
    entryTypes: Record<string, string>;
    durations: Record<string, string>;
    durationBadgeMap: Record<string, string>;
    suggestedDurationPrefix: string;
  };
  modal: {
    closeAriaLabel: string; // uses {title}
    concessionNotice: string;
    step1Heading: string;
    flexibleOpenHourEntry: string;
    timedEntrySlots: string;
    selectVisitDateAria: string; // uses {title}
    hideCalendar: string;
    changeDate: string;
    flexibleEntryStatus: string; // uses {openUntil}, {lastEntry}
    noFixedSlotRequired: string;
    noAvailabilityDate: string;
    openUntilLabel: string; // uses {openUntil}, {lastEntry}
    closedWeekdayReason: string; // uses {dayName}
    soldOutDateReason: string;
    lastEntryPassedReason: string; // uses {lastEntry}
    selectNextAvailableDate: string; // uses {date}
    availableTimesOn: string;
    noSlotsRemainingTodayBadge: string; // uses {date}
    soldOutOnBadge: string; // uses {date}
    sellingFastBadge: string; // uses {date}, {open}, {soldOutSuffix}
    soldOutSuffix: string; // uses {count}
    availableSlotsBadge: string; // uses {date}, {open}
    noAvailabilitySlot: string;
    soldOutSlotTitle: string;
    noRemainingSlotsTodayMsg: string;
    noRemainingSlotsDateMsg: string; // uses {date}
    selectTomorrowBtn: string; // uses {date}
    selectNextDayBtn: string;
    step2Heading: string;
    perAdultShort: string;
    numberOfAdultsHeading: string;
    adultsSubtitle: string; // uses {entryType}, {currency}
    decreaseAdultsAria: string; // uses {title}
    increaseAdultsAria: string; // uses {title}
    adultSingular: string;
    adultPlural: string;
    orderSummaryHeading: string;
    lowestVerifiedPrice: string;
    ticketTypeLabel: string;
    visitDateAndEntryLabel: string;
    dateAndTimeLabel: string;
    flexibleShort: string; // uses {lastEntry}
    noSlotsLeftTodayShort: string;
    noAvailabilityShort: string;
    adultsLabel: string;
    totalPriceLabel: string;
    chargedInPartnerCurrency: string; // uses {currency}
    estimateInLabel: string;
    convertCurrencyAria: string; // uses {title}
    approxPrefix: string;
    currencyDisclaimer: string;
    directPartnerCheckout: string;
    paymentMethods: {
      card: string;
      apple_pay: string;
      google_pay: string;
      paypal: string;
    };
    selectDateToBook: string; // uses {date}
    selectTomorrowToBook: string; // uses {date}
    selectNextDayToBook: string;
    continueToPayment: string; // uses {price}
    priceFromLabel?: string;
    finalPricePartnerNote?: string;
    yourTicketHeading?: string;
    yourTicketGuide?: string;
    officialBookingPartnerLabel: string;
    partnerCheckoutHeading: string;
    partnerCheckoutReassurance: string;
    acceptedPaymentMethodsAria: string;
    trustInstantTicket: string;
    trustOfficialCheckout: string;
    trustFreeCancellation: string;
    authorizedMerchantNotice: string; // uses {partner}
    redirectTitle: string; // uses {partner}
    redirectResponsibilityMessage: string;
    redirectCountdownNote: string; // uses {seconds}
    redirectReadyNote: string;
    redirectContinueBtn: string;
    redirectCancelBtn: string;
    options: {
      fastTrackLabel: string;
      fastTrackSummary: string;
      fastTrackAudioLabel: string;
      fastTrackAudioSummary: string;
      fastTrackGuidedLabel: string;
      fastTrackGuidedSummary: string;
      openEntryLabel: string;
      openEntrySummary: string;
      timedEntryLabel: string;
      timedEntrySummary: string;
      entryAudioLabel: string;
      entryAudioSummary: string;
      smallGroupLabel: string;
      smallGroupSummary: string;
      standardAccessLabel: string;
      standardAccessSummary: string;
      flexibleRescheduleLabel: string;
      flexibleRescheduleSummary: string;
      priorityVipLabel: string;
      priorityVipSummary: string;
      standardPassLabel: string;
      standardPassSummary: string;
      passPlusTransitLabel: string;
      passPlusTransitSummary: string;
      extendedPassLabel: string;
      extendedPassSummary: string;
    };
  };
  calendar: {
    weekdays: [string, string, string, string, string, string, string];
    selectVisitDateHeading: string;
    closeCalendarAria: string;
    previousMonthAria: string;
    nextMonthAria: string;
    today: string;
    tomorrow: string;
    nextSaturday: string;
    selectedLabel: string;
    selectVisitDateInCity: string; // uses {city}
    hideCalendar: string;
    fullCalendar: string;
  };
  faq: {
    heading: string;
    items: FaqItem[];
  };
  cookies: {
    ariaLabel: string;
    message: string;
    cookiePolicy: string;
    privacyPolicy: string;
    cookieSettingsBtn: string;
    essentialOnly: string;
    acceptContinue: string;
    modalTitle: string;
    modalSubtitle: string;
    closeSettingsAriaLabel: string;
    essentialTitle: string;
    essentialAlwaysActive: string;
    essentialDescription: string;
    analyticsTitle: string;
    analyticsDescription: string;
    affiliateTitle: string;
    affiliateDescription: string;
    toggleOnLabel: string;
    toggleOffLabel: string;
    acceptAllBtn: string;
    savePreferencesBtn: string;
  };
  legal: {
    modalHeading: string;
    closeAriaLabel: string;
    closeBtn: string;
    effectiveDate: string;
    tabs: Record<LegalTab, string>;
    disclaimer: {
      heading: string;
      p1Lead: string;
      p1Body: string;
      p2Strong: string;
      p2Body: string;
      p3Strong: string;
      p3Body: string;
      p4Strong: string;
      p4Mid: string;
      p4End: string;
      p5Strong: string;
      p5Body: string;
      trademarkNote: string;
    };
    privacy: {
      heading: string;
      intro: string;
      p1Strong: string;
      p1Body: string;
      p2Strong: string;
      p2Body: string;
      p3Strong: string;
      p3Body: string;
    };
    cookies: {
      heading: string;
      p1Strong: string;
      p1Body: string;
      p2Strong: string;
      p2Body: string;
      p3Start: string;
      p3Accept: string;
      p3Or: string;
      p3Essential: string;
      p3End: string;
    };
    terms: {
      heading: string;
      p1Strong: string;
      p1Body: string;
      p2Strong: string;
      p2Body: string;
      p3Strong: string;
      p3Body: string;
    };
  };
  descriptionTemplates: {
    passValidity: string[]; // uses {range}, {city}, {lastEntry}, {openUntil}
    flexibleOpen: string[]; // uses {range}, {lastEntry}, {openUntil}
    eventsAndTours: string[]; // uses {range}
    timedEntry: string[]; // uses {range}
    rangePhrases: Record<string, string>;
  };
}

export interface LocaleBundle {
  code: LocaleCode;
  ui: LocaleUi;
  cities: Record<string, TranslatedCitySeed>;
  attractions: Record<string, TranslatedAttractionSeed>;
}

export type LocalizedTemplateMode = EntryMode;
export type LocalizedCategory = AttractionCategory;
