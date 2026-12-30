import type { LocaleUi, TranslatedCitySeed } from '../../types';

export const DE_UI: LocaleUi = {
  seo: {
    homeTitle:
      'Museumstickets Ohne Anstehen & Top City-Pässe ({year})',
    homeDescription:
      'Museumstickets ohne Anstehen & City-Pässe in 36 Städten ({year}): offizielle Partnerbuchung und sofortige mobile Bestätigung direkt als QR-Ticket online.',
    cityTitleTemplate:
      '{city} Tickets Ohne Anstehen & Pässe ({year})',
    cityDescriptionTemplate:
      '{city} Tickets ({year}) ohne Anstehen für {topSpots}: offizielle Partnerbuchung & sofortige mobile Bestätigung direkt als QR-Ticket.',
    attractionTitleTemplate:
      '{attraction} Tickets ({year}) – Ohne Anstehen & Direkt-Ticket',
    attractionDescriptionTemplate:
      '{attraction} Tickets in {city} ({year}): Einlass ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung als QR-Ticket.',
    cityItemListTemplate:
      '{city} Museumstickets Ohne Anstehen & Attraktionspässe',
    homeItemListName:
      'Museumstickets Ohne Anstehen & Weltweite Attraktionspässe',
    ticketsSuffix: 'Tickets',
    breadcrumbHome: 'Startseite',
    productReviewBody:
      'Sofortige Bestätigung, Einlass ohne Anstehen mit mobilem QR-Ticket und offizielle Partnertarife autorisierter Anbieter.',
    productReviewAuthor: 'Verifizierter Reisender',
  },
  header: {
    navAriaLabel: 'Hauptnavigation',
    citiesLink: '36 Städte',
    europeLink: 'Europa',
    howItWorksLink: 'So funktioniert’s',
    legalLink: 'Rechtliches & Datenschutz',
    allCitiesCta: 'Alle 36 Städte',
    exploreCitiesCta: 'Städte entdecken',
    languageMenuLabel: 'Sprache wählen',
  },
  hero: {
    topWorldCities: '36 Top-Reiseziele weltweit',
    includesAttractions:
      'Inklusive der berühmtesten Sehenswürdigkeiten, Museen & Events jeder Stadt',
    lowestVerified: 'Offizielle Partnertarife',
    headline:
      'Museumstickets Ohne Anstehen & weltweite Attraktionspässe mit Sofort-Einlass.',
    heroImageAlt:
      'Museumstickets Ohne Anstehen & Weltweite Attraktionspässe',
    subheadline:
      'Wählen Sie zuerst Ihr Reiseziel. Entdecken Sie unsere sorgfältig geprüfte Auswahl an Museumstickets ohne Anstehen, Top-Wahrzeichen, Events und weltweiten Pässen — als Schnelleinlass, Audioguide oder geführte Tour zu offiziellen Partnertarifen.',
    searchPlaceholder:
      'Stadt oder Sehenswürdigkeit suchen (z. B. Rom, Paris, Kolosseum, Akropolis)...',
    searchAriaLabel: 'Zielstadt oder Sehenswürdigkeit suchen',
    clearSearchAriaLabel: 'Suche löschen',
    findCityBtn: 'Stadt finden',
    cityNotAvailable: 'Stadt derzeit nicht verfügbar',
    browseAllCities: 'Alle {count} verfügbaren Städte ansehen ↓',
    jumpToCity: 'Zur Stadt springen ↓',
    quickJumpLabel:
      '1. Direkt zu einer beliebten Stadt springen — 2. Verfügbare Ticketarten innen wählen:',
    quickSpots: {
      athens: 'Akropolis',
      istanbul: 'Hagia Sophia',
      london: 'Big Ben & Tower',
      paris: 'Eiffelturm & Louvre',
      rome: 'Kolosseum & Vatikan',
      barcelona: 'Sagrada Família',
      'new-york': 'Empire State & Freiheitsstatue',
      tokyo: 'Shibuya & teamLab',
    },
  },
  citiesGrid: {
    affiliateDisclosureLabel: 'Affiliate-Hinweis',
    affiliateDisclosureStrong: 'Affiliate-Hinweis:',
    affiliateDisclosureBodyPre:
      'BuySmartTickets.com kann für qualifizierte Buchungen über offizielle Partnerlinks eine Provision erhalten —',
    affiliateDisclosureBodyStrong: 'ohne Mehrkosten für Sie',
    readFullDisclosure: 'Vollständigen Hinweis lesen',
    kicker: '36 Top-Reiseziele weltweit · Berühmteste Attraktionen inklusive',
    heading:
      'Wählen Sie Ihre Stadt für Museumstickets Ohne Anstehen & City Pässe',
    subheading:
      'Öffnen Sie ein Reiseziel unten, um geprüfte Sehenswürdigkeiten, Museumstickets ohne Anstehen, Events und europäische Attraktionspässe von autorisierten Ticketanbietern zu sehen.',
    filterAriaLabel: 'Städte nach Region filtern',
    regionAll: 'Alle',
    regionEurope: 'Europa',
    regionGlobal: 'Weltweit',
    fromPricePrefix: 'Ab',
    seeTicketsCta: 'Tickets & Verfügbarkeit',
    showLess: 'Weniger anzeigen',
    showAllDestinations: 'Alle Reiseziele anzeigen ({count})',
  },
  popular: {
    trustPartnerTickets: 'Offizielle Partnertickets',
    trustInstantMobile: 'Sofortige mobile Zustellung',
    trustFreeCancellation: 'Kostenlose Stornierung',
    kicker: 'Ikonische Wahrzeichen weltweit · Mobiler Prioritätseinlass',
    heading: 'Beliebteste Sehenswürdigkeiten',
    subheading:
      'Direkt zu Tickets ohne Anstehen für die meistbesuchten Monumente und Wahrzeichen der Welt.',
    fromPerAdult: 'Ab · pro Erwachsenen',
    bookTickets: 'Tickets buchen',
  },
  howItWorks: {
    kicker: 'Ihre Wahl, offizielle Partner',
    heading: 'So funktioniert BuySmartTickets für Reisende',
    step1Title: 'Stadt auswählen',
    step1Body:
      'Suchen oder wählen Sie eine unserer 36 Top-Reisestädte weltweit mit ihren bekanntesten Wahrzeichen, Museen, Touren und Pässen.',
    step2Title: 'Besuchstipps & Ticketoptionen prüfen',
    step2Body:
      'Vergleichen Sie Besuchsdauer mit oder ohne Guide, lesen Sie Insider-Tipps und wählen Sie das passende Einlassformat vor dem Wechsel zum Partner.',
    step3Title: 'Verfügbarkeit prüfen & Sofort-QR buchen',
    step3Body:
      'Wechseln Sie direkt zum autorisierten Partner für Live-Verfügbarkeit und sofortige mobile QR-Tickets.',
  },
  footer: {
    affiliateDisclosureStrong: 'Affiliate-Hinweis:',
    affiliateDisclosureBody:
      'BuySmartTickets.com erhält möglicherweise eine Provision für qualifizierte Buchungen über Partnerlinks auf dieser Website ohne zusätzliche Kosten für Sie.',
    legalDisclaimerStrong: 'Rechtlicher Hinweis:',
    legalDisclaimerBody:
      'BuySmartTickets.com agiert ausschließlich als unabhängige Affiliate-Vergleichs- und Vermittlungsplattform. Wir veranstalten keine Events, führen keine Touren durch und wickeln keine Zahlungen ab. Die volle rechtliche und betriebliche Verantwortung für Durchführung, Einlass, Ticketausstellung und Erstattungen liegt allein beim autorisierten Drittanbieter im Checkout.',
    contactPrompt: 'Hilfe benötigt oder Kooperationsanfragen? Kontaktieren Sie uns unter',
    respondWithin: '— Antwort innerhalb von 24 Stunden.',
    voucherNote:
      'Für Änderungen oder Stornierungen bestehender Tickets wenden Sie sich bitte direkt an den auf Ihrem Bestätigungsvoucher genannten Anbieter.',
    lowestPriceFirst: 'Offizielle Partnertarife',
    instantMobileEntry: 'Sofortiges Mobile-Ticket',
    legalNavAriaLabel: 'Rechtliche Hinweise und Richtlinien',
    legalDisclaimerLink: 'Rechtlicher Hinweis',
    privacyPolicyLink: 'Datenschutz (DSGVO)',
    cookiePolicyLink: 'Cookie-Richtlinie',
    termsOfUseLink: 'Nutzungsbedingungen',
    cookieSettingsLink: 'Cookie-Einstellungen',
    officialPartnersHeading: 'Offizielle Ticket-Partner',
    officialPartnersHighlights:
      'Autorisierter Anbieter • Sofortige Mobile-Tickets • 24/7 Support',
    condensedDisclaimer:
      'Unabhängige Vergleichs- und Vermittlungsplattform ohne Mehrkosten für Sie. Buchungen, Tickets und Erstattungen werden direkt über den offiziellen Partner im Checkout abgewickelt.',
    copyright:
      '© 2026 BuySmartTickets.com · Alle Rechte vorbehalten · 36 Reiseziele weltweit',
  },
  cityDetail: {
    allCitiesBtn: 'Alle 36 Städte',
    backToCityBtn: 'Alle {city}-Attraktionen',
    experiencesInCityShort: '{filtered}/{total} in {city}',
    experiencesOfTotal: '{filtered} von {total}',
    searchPlaceholder: 'Sehenswürdigkeit in {city} suchen...',
    searchAriaLabel: 'Sehenswürdigkeit oder Attraktion in {city} suchen',
    clearSearchAriaLabel: 'Suche löschen',
    experiencesAvailable: '{count} Erlebnisse verfügbar',
    heroHeading:
      '{city} Museumstickets Ohne Anstehen & Attraktionspässe',
    bulletOptions: 'Wählen Sie Standard, Audioguide oder geführte Tour',
    bulletLowestPrice: 'Offizielle Partnertarife mit Sofort-Einlass',
    bulletInstantQr: 'Sofortige mobile QR-Tickets',
    availableTicketTypesIn: 'Verfügbare Ticketarten in {city}:',
    curatedHeading:
      '{city} Ticket-Optionen · Offizielle Partner',
    curatedBodyPrefix:
      'Klicken Sie auf ein Erlebnis unten, um Besuchsoptionen, Richtpreise und Live-Verfügbarkeit zu prüfen.',
    affiliateDisclosureStrong: 'Affiliate-Hinweis:',
    curatedBodyDisclosure:
      'Bei qualifizierten Buchungen über unsere ausgehenden Partnerlinks erhalten wir ggf. eine Provision ohne Aufpreis für Sie.',
    readDisclosureBtn: 'Hinweis lesen',
    noAttractionsMatch: 'Keine Attraktionen für „{query}“ in {city} gefunden.',
    noExperiencesCategory: 'Keine Erlebnisse in dieser Kategorie gefunden.',
    showAllExperiencesBtn: 'Alle Erlebnisse anzeigen',
    flexibleEntryLabel: 'Flexibler Einlass',
    timedEntryLabel: 'Zeitfenster-Einlass',
    standardAdultTicket: 'Standardticket Erwachsene',
    perAdultUnit: '/ Erw.',
    selectTicketsBtn: 'Tickets wählen',
    ticketOptionsHeading: 'Ticket-Optionen & Partnerlinks',
    whyBookHeading: 'Warum {attraction} Tickets ohne Anstehen buchen?',
    whyBookCityHeading: 'Warum {city} Tickets ohne Anstehen buchen?',
    whyBookPoints: [
      {
        title: 'Kassenschlange überspringen',
        body: 'Reservieren Sie den schnellen Online-Einlass statt vor Ort an der Kasse zu warten.',
      },
      {
        title: 'Offizielle Partnertarife vergleichen',
        body: 'Vergleichen Sie Standard-Einlass, Audioguide und geführte Touren ohne versteckte Gebühren.',
      },
      {
        title: 'Sofortiges Smartphone-QR-Ticket',
        body: 'Erhalten Sie Ihren digitalen Voucher direkt nach der Buchung zum Scannen am Eingang.',
      },
      {
        title: 'Flexible Stornierung',
        body: 'Viele Tickets bieten kostenlose Stornierung bis 24 Stunden vorab mit klaren Bedingungen.',
      },
    ],
    visitorInfoHeading: 'Besucherinformationen & Tipps',
    visitorInfoLocationLabel: 'Reiseziel',
    visitorInfoEntryLabel: 'Einlassformat',
    visitorInfoHoursLabel: 'Öffnungs- & Einlasszeiten',
    visitorInfoDurationLabel: 'Empfohlene Dauer',
    visitorInfoTipLabel: 'Besuchertipp',
    visitorInfoTipText:
      'Erscheinen Sie 15–20 Minuten vorab zur Sicherheitskontrolle, speichern Sie den QR-Code offline (100 % Helligkeit), nehmen Sie nur einen kleinen Rucksack mit und führen Sie einen Ausweis für Ermäßigungen mit.',
    timedHoursNote:
      'Verfügbare Zeitfenster werden oben in Schritt 1 tagesaktuell angezeigt.',
    relatedHeading: 'Beliebte Tickets in {city}',
    cityTipsHeading: '{city} Besucherinformationen & Tipps',
    cityTipsBody:
      'Planen Sie Ihren Besuch in {city} rund um Highlights wie {landmark} und buchen Sie aus {count} verifizierten Museen, Touren und Pässen mit direktem QR-Einlass.',
    exploreOtherCitiesHeading: 'Weitere beliebte Städte entdecken',
    categories: {
      All: 'Alle',
      'Skip-the-Line': 'Ohne Anstehen',
      Museums: 'Museen',
      'Events & Tours': 'Events & Touren',
      'City Passes': 'City Pässe',
    },
    entryTypes: {
      'Skip-the-Line Mobile Ticket': 'Mobiles Ticket Ohne Anstehen',
      'Timed Mobile Entry': 'Mobiles Zeitfenster-Ticket',
      'Flexible Open-Entry Ticket': 'Flexibles Tagesticket',
      'Flexible Digital Pass': 'Flexibler Digital-Pass',
      'Timed Multi-Attraction Pass': 'Zeitfenster-Kombi-Pass',
      'Guided Tour / Audio Guide': 'Führung / Audioguide',
    },
    durations: {
      '30 mins': '30 Min.',
      '40 mins': '40 Min.',
      '45 mins': '45 Min.',
      '1 hour': '1 Std.',
      '1.2 hours': '1,2 Std.',
      '1.5 hours': '1,5 Std.',
      '2 hours': '2 Std.',
      '2.5 hours': '2,5 Std.',
      '3 hours': '3 Std.',
      '3.5 hours': '3,5 Std.',
      '4 hours': '4 Std.',
      '4.5 hours': '4,5 Std.',
      '5 hours': '5 Std.',
      '5.5 hours': '5,5 Std.',
      '6 hours': '6 Std.',
      '7 hours': '7 Std.',
      '7.5 hours': '7,5 Std.',
      '8 hours': '8 Std.',
      '8.5 hours': '8,5 Std.',
      '9 hours': '9 Std.',
      '9.5 hours': '9,5 Std.',
      '10 hours': '10 Std.',
      '10.5 hours': '10,5 Std.',
      '10–11 hrs': '10–11 Std.',
      '11 hours': '11 Std.',
      '12 hours': '12 Std.',
      '13–14 hrs': '13–14 Std.',
      '14 hours': '14 Std.',
      'Half day': 'Halbtags',
      'Full day': 'Ganztags',
      '24 hours': '24 Stunden',
      '24–48 hrs': '24–48 Stunden',
      '48 hours': '48 Stunden',
      '72 hours': '72 Stunden',
      '1 day valid': '1 Tag gültig',
      '2 days valid': '2 Tage gültig',
      '3 days valid': '3 Tage gültig',
      '5 days valid': '5 Tage gültig',
      '9 days valid': '9 Tage gültig',
      '60 days valid': '60 Tage gültig',
      '1 year valid': '1 Jahr gültig',
    },
    durationBadgeMap: {
      '30 mins': '30m',
      '40 mins': '40m',
      '45 mins': '45m',
      '1 hour': '1h',
      '1.2 hours': '1,2h',
      '1.5 hours': '1,5h',
      '2 hours': '2h',
      '2.5 hours': '2,5h',
      '3 hours': '3h',
      '3.5 hours': '3,5h',
      '4 hours': '4h',
      '4.5 hours': '4,5h',
      '5 hours': '5h',
      '5.5 hours': '5,5h',
      '6 hours': '6h',
      '7 hours': '7h',
      '7.5 hours': '7,5h',
      '8 hours': '8h',
      '8.5 hours': '8,5h',
      '9 hours': '9h',
      '9.5 hours': '9,5h',
      '10 hours': '10h',
      '10.5 hours': '10,5h',
      '10–11 hrs': '10–11h',
      '11 hours': '11h',
      '12 hours': '12h',
      '13–14 hrs': '13–14h',
      '14 hours': '14h',
      'Half day': 'Halbtags',
      'Full day': 'Ganztags',
      '24 hours': '24h',
      '24–48 hrs': '24–48h',
      '48 hours': '48h',
      '72 hours': '72h',
      '1 day valid': '1 Tag',
      '2 days valid': '2 Tage',
      '3 days valid': '3 Tage',
      '5 days valid': '5 Tage',
      '9 days valid': '9 Tage',
      '60 days valid': '60 Tage',
      '1 year valid': '1 Jahr',
    },
    suggestedDurationPrefix: 'Empfohlene Dauer:',
  },
  modal: {
    closeAriaLabel: 'Ticketauswahl für {title} schließen',
    concessionNotice:
      'Der Online-Tarif deckt ein verifiziertes Standardticket für Erwachsene ab. Ermäßigte Studenten- oder Schwerbehindertentarife (sofern vor Ort angeboten) erfordern einen gültigen Lichtbildausweis bzw. Nachweis am Eingang.',
    step1Heading: 'SCHRITT 1 • DATUM & UHRZEIT WÄHLEN',
    flexibleOpenHourEntry: 'Flexibler Einlass während der Öffnungszeiten',
    timedEntrySlots: 'Feste Zeitfenster',
    selectVisitDateAria: 'Besuchsdatum für {title} wählen',
    hideCalendar: 'Kalender ausblenden ▴',
    changeDate: 'Datum ändern ▾',
    flexibleEntryStatus:
      'Flexibler Einlass • Geöffnet bis {openUntil} (Letzter Einlass: {lastEntry})',
    noFixedSlotRequired: 'Kein festes Zeitfenster nötig',
    noAvailabilityDate: 'Keine Verfügbarkeit an diesem Tag',
    openUntilLabel: 'Geöffnet bis {openUntil} (Letzter Einlass: {lastEntry})',
    closedWeekdayReason: 'Am {dayName} geschlossen',
    soldOutDateReason: 'Für dieses Datum ausverkauft',
    lastEntryPassedReason: 'Letzter Einlass für heute ({lastEntry}) vorbei',
    selectNextAvailableDate: 'Nächstes verfügbares Datum wählen ({date})',
    availableTimesOn: 'Verfügbare Zeiten am',
    noSlotsRemainingTodayBadge: 'Heute keine Zeitfenster mehr frei ({date})',
    soldOutOnBadge: 'Am {date} ausverkauft',
    sellingFastBadge: 'Stark gefragt am {date} · {open} frei{soldOutSuffix}',
    soldOutSuffix: ' · {count} ausgebucht',
    availableSlotsBadge: 'Verfügbar am {date} · {open} Zeiten frei',
    noAvailabilitySlot: '— Ausgebucht',
    soldOutSlotTitle: 'Ausgebucht — Kein Platz mehr zu dieser Uhrzeit',
    noRemainingSlotsTodayMsg:
      'Heute keine freien Zeitfenster mehr — bitte wählen Sie ein anderes Datum',
    noRemainingSlotsDateMsg:
      'Am {date} keine freien Zeitfenster — bitte wählen Sie ein anderes Datum',
    selectTomorrowBtn: 'Morgen wählen ({date})',
    selectNextDayBtn: 'Nächsten Tag wählen',
    step2Heading: 'SCHRITT 2 • TICKETART WÄHLEN',
    perAdultShort: '/ Erw.',
    numberOfAdultsHeading: 'Anzahl Erwachsene',
    adultsSubtitle: 'Standardticket Erwachsene · {entryType}',
    decreaseAdultsAria: 'Anzahl Erwachsene für {title} verringern',
    increaseAdultsAria: 'Anzahl Erwachsene für {title} erhöhen',
    adultSingular: 'Erwachsener',
    adultPlural: 'Erwachsene',
    orderSummaryHeading: 'Bestellübersicht',
    lowestVerifiedPrice: 'Offizieller Partnertarif:',
    ticketTypeLabel: 'Ticketart',
    visitDateAndEntryLabel: 'Besuchsdatum & Einlass',
    dateAndTimeLabel: 'Datum & Uhrzeit',
    flexibleShort: 'Flexibel (Letzter Einlass {lastEntry})',
    noSlotsLeftTodayShort: 'Heute keine Plätze frei',
    noAvailabilityShort: 'Keine Verfügbarkeit',
    adultsLabel: 'Erwachsene',
    totalPriceLabel: 'Gesamt',
    chargedInPartnerCurrency: '{currency} · Abrechnung in Partnerwährung',
    estimateInLabel: '',
    convertCurrencyAria: '',
    approxPrefix: '',
    currencyDisclaimer:
      'Richtpreis 2026 · Live-Preise und endgültige Bedingungen werden direkt beim Partner bestätigt.',
    directPartnerCheckout: 'Direkter Partner-Checkout:',
    paymentMethods: {
      card: 'Karte',
      apple_pay: 'Apple Pay',
      google_pay: 'Google Pay',
      paypal: 'PayPal',
    },
    selectDateToBook: '{date} wählen zum Buchen',
    selectTomorrowToBook: 'Morgen ({date}) wählen zum Buchen',
    selectNextDayToBook: 'Nächsten Tag wählen zum Buchen',
    continueToPayment: 'Weiter zum Offiziellen Partner-Checkout →',
    priceFromLabel: 'Ab',
    finalPricePartnerNote:
      'Die endgültigen Preise werden direkt beim Partner-Checkout bestätigt.',
    yourTicketHeading: 'IHR TICKET',
    yourTicketGuide:
      'Ihr ausgewähltes Ticket erscheint auf der Partnerseite GANZ OBEN – Datum & Personen sind bereits vorausgefüllt.',
    officialBookingPartnerLabel: 'Offizieller Buchungspartner:',
    partnerCheckoutHeading: 'Sicherer Checkout über Offiziellen Partner',
    partnerCheckoutReassurance:
      'Sie schließen Ihre Zahlung sicher über unseren offiziellen Partner (GetYourGuide / Tiqets / Klook) ab. Gleicher offizieller Preis, null Zusatzgebühren & sofortiges Handyticket.',
    acceptedPaymentMethodsAria: 'Akzeptierte Zahlungsmethoden',
    redirectTitle: 'Weiterleitung zum Sicheren Partner-Checkout',
    redirectResponsibilityMessage:
      'Sie werden auf die sichere Zahlungsseite unseres offiziellen Partners weitergeleitet. Die Zahlungsabwicklung und die Verantwortung für die Transaktion liegen ausschließlich beim Partneranbieter.',
    redirectCountdownNote:
      'Automatische Weiterleitung in {seconds} Sek. — oder Weiter klicken.',
    redirectReadyNote: 'Die sichere Zahlungsseite des Partners ist bereit.',
    redirectContinueBtn: 'Weiter',
    redirectCancelBtn: 'Abbrechen',
    trustInstantTicket: 'Sofortiges Digital-Ticket',
    trustOfficialCheckout: 'Offizieller Partner-Checkout',
    trustFreeCancellation: 'Kostenlose Stornierung (24h)',
    authorizedMerchantNotice:
      'Autorisierter Partner-Checkout: {partner}. Zahlungsabwicklung, Ticketversand, Stornierungen & Erstattungen erfolgen direkt über {partner}.',
    options: {
      fastTrackLabel: 'Einlass Ohne Anstehen',
      fastTrackSummary: 'Direktes QR-Ticket auf dem Smartphone ohne Kassenschlange',
      fastTrackAudioLabel: 'Ohne Anstehen + Audioguide',
      fastTrackAudioSummary:
        'Schnelleinlass plus selbstgeführte Audiogeschichten auf dem Handy',
      fastTrackGuidedLabel: 'Ohne Anstehen + Live-Guide',
      fastTrackGuidedSummary:
        'Bevorzugter Gruppenzugang mit zertifiziertem Ortshistoriker',
      openEntryLabel: 'Flexibler Tageseinlass',
      openEntrySummary:
        'Jederzeit während der Öffnungszeiten mit Sofort-QR-Code eintreten',
      timedEntryLabel: 'Zeitfenster Mobile-Ticket',
      timedEntrySummary: 'Reserviertes Zeitfenster mit sofortigem QR-Code',
      entryAudioLabel: 'Eintritt + Digitaler Audioguide',
      entryAudioSummary: 'Kuratierte Audiobeiträge direkt auf Ihrem Smartphone',
      smallGroupLabel: 'Kleingruppen-Führung',
      smallGroupSummary: 'Schnelleinlass mit Kunst- und Geschichtsexperte',
      standardAccessLabel: 'Standardzugang',
      standardAccessSummary:
        'Reservierter Platz oder Tourteilnahme zu offiziellen Partnertarifen',
      flexibleRescheduleLabel: 'Flexibel umbuchbar',
      flexibleRescheduleSummary:
        'Datum oder Uhrzeit bis 2 Stunden vor Beginn ändern',
      priorityVipLabel: 'Priorität / Beste Sicht',
      priorityVipSummary: 'Aufgewertete Plätze oder bevorzugter Einstieg',
      standardPassLabel: 'Standard Digital-Pass',
      standardPassSummary: 'Sofort-QR-Pass gültig für alle enthaltenen Ziele',
      passPlusTransitLabel: 'Pass + Audio-Stadtführer',
      passPlusTransitSummary:
        'Inklusive digitaler Rundgänge & Offline-Stadtpläne',
      extendedPassLabel: 'Verlängerte Gültigkeit (+1 Tag)',
      extendedPassSummary: 'Ein zusätzlicher ganzer Tag für entspanntes Entdecken',
    },
  },
  calendar: {
    weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    selectVisitDateHeading: 'Besuchsdatum wählen',
    closeCalendarAria: 'Kalender schließen',
    previousMonthAria: 'Vorheriger Monat',
    nextMonthAria: 'Nächster Monat',
    today: 'Heute',
    tomorrow: 'Morgen',
    nextSaturday: 'Nächsten Samstag',
    selectedLabel: 'Ausgewählt:',
    selectVisitDateInCity: 'Besuchsdatum in {city} wählen:',
    hideCalendar: 'Kalender ausblenden',
    fullCalendar: 'Ganzer Kalender',
  },
  faq: {
    heading: 'Häufig gestellte Fragen',
    items: [
      {
        question: 'Gelten diese Tickets für Standard-Erwachsene? Gibt es ermäßigte Tarife?',
        answer: 'Unsere Partnerlinks decken verifizierte Standard-Erwachsenentickets mit Sofortbestätigung ab. Falls ein Museum ermäßigte Tickets für Studierende oder Menschen mit Behinderung anbietet, erfordern diese an der Kasse bzw. beim Einlass einen gültigen amtlichen Ausweis oder Studierenden-/Schwerbehindertenausweis.',
      },
      {
        question: 'Erhalte ich meine Tickets sofort aufs Handy?',
        answer: 'Ja. Unmittelbar nach Abschluss Ihrer Buchung auf der geprüften Partnerseite erhalten Sie ein digitales QR-Ticket per E-Mail und auf dem Smartphone. In den meisten Museen wird dieses direkt am Einlass gescannt, ohne Papierausdruck.',
      },
      {
        question: 'Wie funktionieren Preise und Verfügbarkeit?',
        answer: 'Die Richtpreise basieren auf offiziellen Tarifen unserer autorisierten Ticketpartner, wo Sie Echtzeit-Verfügbarkeit und mobilen Soforteinlass prüfen können.',
      },
      {
        question: 'Wie wähle ich zwischen Schnelleinlass, Audioguide oder Führung?',
        answer: 'Öffnen Sie eine beliebige Sehenswürdigkeit, wählen Sie in Schritt 1 Ihren Besuchstag und das Zeitfenster und entscheiden Sie sich in Schritt 2 vor der Zahlung für Schnelleinlass, Audioguide-Paket oder geführte Tour.',
      },
      {
        question: 'Wer bearbeitet Zahlungen, Stornierungen oder Erstattungen?',
        answer: 'BuySmartTickets.com ist eine unabhängige Vergleichs- und Vermittlungsseite. Zahlungsabwicklung, Ticketversand und eventuelle Stornierungen werden sicher direkt durch den offiziellen Partner durchgeführt, der vor der Buchung klar benannt wird.',
      },
    ],
  },
  cookies: {
    ariaLabel: 'Cookie-Einstellungen',
    message:
      'Wir verwenden notwendige Funktions- und Partner-Cookies, um Buchungslinks bereitzustellen und aktuelle offizielle Partnertarife anzuzeigen.',
    cookiePolicy: 'Cookie-Richtlinie',
    privacyPolicy: 'Datenschutz',
    cookieSettingsBtn: 'Cookie-Einstellungen',
    essentialOnly: 'Nur Notwendige',
    acceptContinue: 'Alle Akzeptieren',
    modalTitle: 'Cookie-Einstellungen',
    modalSubtitle:
      'Verwalten Sie Ihre Datenschutzeinstellungen für BuySmartTickets.com. Unbedingt erforderliche Cookies sowie Partner-Weiterleitungs-Cookies sind stets aktiv.',
    closeSettingsAriaLabel: 'Cookie-Einstellungen schließen',
    essentialTitle: 'Unbedingt Erforderliche Cookies',
    essentialAlwaysActive: 'Immer Aktiv',
    essentialDescription:
      'Erforderlich für die Website-Funktionalität (Sprache, Besuchsdatum, Ticketauswahl, Sicherheit) sowie das technische Referral-Tracking zum offiziellen Partner.',
    analyticsTitle: 'Statistik- & Analytics-Cookies (Optional)',
    analyticsDescription:
      'Werden über Google Analytics 4 (Consent Mode v2) eingesetzt. Bei Deaktivierung sendet GA4 nur anonyme Pings ohne Speicherung persönlicher Cookies.',
    affiliateTitle: 'Affiliate- & Referral-Tracking',
    affiliateDescription:
      'Teil der unbedingt erforderlichen Cookies: notwendig für den technischen Betrieb und die Weiterleitung Ihrer Buchung an den offiziellen Partner ohne Aufpreis.',
    toggleOnLabel: 'Aktiviert',
    toggleOffLabel: 'Anonymer Modus',
    acceptAllBtn: 'Alle Akzeptieren',
    savePreferencesBtn: 'Auswahl Speichern',
  },
  legal: {
    modalHeading: 'BuySmartTickets.com — Rechtliche Hinweise & Datenschutz',
    closeAriaLabel: 'Rechtliche Hinweise schließen',
    closeBtn: 'Schließen',
    effectiveDate: 'Stand: Dezember 2026 · buysmarttickets.com',
    tabs: {
      disclaimer: 'Rechtliches & Affiliate-Hinweis',
      privacy: 'Datenschutz (DSGVO)',
      cookies: 'Cookie-Richtlinie',
      terms: 'Nutzungsbedingungen',
    },
    disclaimer: {
      heading: 'Reine Affiliate-Vermittlung & Verantwortung der Veranstalter',
      p1Lead: 'BuySmartTickets.com agiert',
      p1Body:
        'ausschließlich als unabhängiges Affiliate-Vergleichs- und Empfehlungsportal. Auf Basis eigener Recherche wählen wir Museumstickets ohne Anstehen, City-Pässe, Touren und Events aus und verbinden Reisende direkt mit autorisierten Drittanbietern zu offiziellen Partnertarifen. Endgültige Ticketpreise und Verfügbarkeiten werden dynamisch beim offiziellen Ticketanbieter im Checkout festgelegt.',
      p2Strong: 'Auswahl- & Rankingtransparenz (EU-Omnibus-Richtlinie):',
      p2Body:
        'Für jedes Erlebnis hebt BuySmartTickets.com offizielle Partnertarife unserer geprüften autorisierten Ticketanbieter hervor. Endgültige Ticketpreise und Verfügbarkeiten werden dynamisch im Checkout bestimmt; die Auswahl berücksichtigt Zuverlässigkeit des Checkouts, Stornierungsflexibilität und Partnerschaftsbedingungen — ohne Aufpreis für Sie.',
      p3Strong: 'Kein direkter Ticketverkauf oder Veranstaltungsbetrieb:',
      p3Body:
        'BuySmartTickets.com verkauft selbst keine Tickets, veranstaltet keine Events, betreibt keine Attraktionen oder Führungen und verarbeitet keine Kreditkarten- oder PayPal-Zahlungen. Jede Buchung kommt ausschließlich zwischen Ihnen und dem autorisierten Ticketanbieter zustande, dessen Identität beim Weiterleiten zum Checkout angezeigt wird.',
      p4Strong: 'Alleinige Haftung des Anbieters:',
      p4Mid:
        'Die volle rechtliche, betriebliche und organisatorische Verantwortung für jedes Event, jede Tour oder jeden Museumseinlass — einschließlich Zugang, Sicherheit, Zeiten, Gültigkeit, Kundenservice, Stornierung und Erstattung — liegt',
      p4End:
        'ausschließlich beim jeweiligen Ticketanbieter und Veranstalter, nicht bei BuySmartTickets.com.',
      p5Strong: 'Hinweis zur Affiliate-Provision:',
      p5Body:
        'BuySmartTickets.com erhält eine Vermittlungsprovision, wenn Sie über unsere ausgehenden Links buchen. Dies verursacht keinerlei Aufpreis oder Mehrkosten für Ihr Ticket.',
      trademarkNote:
        'Alle Marken, Monumentnamen und Sehenswürdigkeitstitel gehören ihren jeweiligen Eigentümern und Betreibern.',
    },
    privacy: {
      heading: 'Datenschutzerklärung & EU-DSGVO',
      intro:
        'Wir schützen Ihre Privatsphäre und erheben nur die technisch minimal erforderlichen Daten für den Betrieb der Website. BuySmartTickets.com erfasst, speichert oder verarbeitet keine Kreditkartennummern, Passdaten oder Rechnungsadressen.',
      p1Strong: '1. Erhobene Daten:',
      p1Body:
        'Wenn Sie nach einer Stadt suchen oder Datum sowie Teilnehmerzahl auswählen, verbleiben diese Angaben lokal in Ihrer Browsersitzung zur Anzeige passender Verfügbarkeiten.',
      p2Strong: '2. Checkout über Drittanbieter:',
      p2Body:
        'Sobald Sie zur Zahlungsseite unseres geprüften Ticketpartners wechseln, unterliegen Ihre Buchungs- und Personendaten dessen Datenschutzerklärung und PCI-DSS-Sicherheitsstandards.',
      p3Strong: '3. Ihre Rechte nach DSGVO:',
      p3Body:
        'Nach der EU-Datenschutz-Grundverordnung (DSGVO) haben Sie das Recht auf Auskunft, Berichtigung, Einschränkung oder Löschung Ihrer Daten. Kontakt für Datenschutzanfragen:',
    },
    cookies: {
      heading: 'Cookie-Richtlinie & Zuordnungshinweis',
      p1Strong:
        'Notwendige Sitzungs- und Affiliate-Zuordnungs-Cookies (Erforderlich):',
      p1Body:
        'Unbedingt erforderlich, um Ihr gewähltes Reiseziel, Reisedatum und die Ticketanzahl zu speichern sowie ein anonymes Vermittlungskennzeichen (28–45 Tage gültig) an autorisierte Partner zu übermitteln, damit unser Preisvergleich 100 % kostenlos und ohne Buchungsgebühren bleibt.',
      p2Strong: 'Leistungs- & Nutzungsanalyse-Cookies:',
      p2Body:
        'Helfen uns, Städtetrends, Gerätebedienung (iOS, Android, Desktop) und bevorzugte Zahlungsarten zu verstehen, ohne persönliche Identitäten oder Kartendaten zu speichern.',
      p3Start: 'Sie können jederzeit zwischen',
      p3Accept: 'Alle Akzeptieren',
      p3Or: 'oder',
      p3Essential: 'Nur notwendige',
      p3End:
        'über die Cookie-Einstellungen im Footer wählen. Notwendige Cookies bewahren Sprache, Datum und Partnerzuordnung.',
    },
    terms: {
      heading: 'Nutzungsbedingungen, Preise & Stornierungen',
      p1Strong: '1. Preis- & Verfügbarkeitsgenauigkeit:',
      p1Body:
        'Auf BuySmartTickets.com angezeigte Einstiegspreise sind Richtwerte für 2026. Alle endgültigen Ticketpreise, Verfügbarkeiten und Zeitfenster werden dynamisch vom offiziellen Ticketanbieter beim Checkout vor der Zahlung festgelegt.',
      p2Strong: '2. Stornierungen & Erstattungen:',
      p2Body:
        'Stornofristen (z. B. kostenlose Stornierung bis 24 Stunden vorher) und Umbuchungsregeln werden vom jeweiligen Betreiber festgelegt und vor der Zahlung klar im Partner-Checkout angezeigt.',
      p3Strong: '3. Durchführung & Haftungsbeschränkung:',
      p3Body:
        'BuySmartTickets.com agiert ausschließlich als Affiliate-Empfehlungsdienst. Alle Verantwortung für Organisation, Betrieb, Personal und Durchführung von Events, Museumseinlass oder Touren — einschließlich Schließungen, Wetterausfällen oder Zeitänderungen — liegt allein beim Ticketanbieter und lokalen Veranstalter.',
    },
  },
  descriptionTemplates: {
    passValidity: [
      'Aktivieren Sie den Pass digital auf dem Smartphone für {range} und besuchen Sie teilnehmende Stationen in {city} flexibel bis {lastEntry}.',
      'Genießen Sie flexiblen Einlass gültig für {range} (geöffnet bis {openUntil}) ohne starre Abfahrtszeit.',
    ],
    flexibleOpen: [
      'Zeigen Sie Ihr mobiles QR-Ticket jederzeit während der Öffnungszeiten bis {openUntil} vor (letzter Einlass {lastEntry}) und planen Sie ca. {range} vor Ort ein.',
      'Flexibler Einlass ermöglicht die Ankunft vor {lastEntry}; die meisten Gäste verbringen {range} vor Ort.',
    ],
    eventsAndTours: [
      'Wählen Sie Ihr bevorzugtes Zeitfenster für den bestätigten mobilen Check-in und planen Sie ca. {range} ein.',
      'Ihr digitaler Voucher sichert eine feste Startzeit für eine Gesamtdauer von rund {range}.',
    ],
    timedEntry: [
      'Bestätigen Sie Ihr Zeitfenster online für einen reibungslosen Einlass; die meisten Besucher verbringen {range} innen.',
      'Planen Sie rund {range} für Ihren Besuch ein und zeigen Sie Ihr mobiles QR-Ticket direkt am Zeitfenster-Eingang.',
    ],
    rangePhrases: {
      '30 mins': '30 Minuten',
      '40 mins': '40 Minuten',
      '45 mins': '45 Minuten',
      '1 hour': '1 bis 1,5 Stunden',
      '1.2 hours': 'etwa 1 Stunde 15 Minuten',
      '1.5 hours': '1,5 bis 2 Stunden',
      '2 hours': '2 bis 2,5 Stunden',
      '2.5 hours': '2,5 bis 3 Stunden',
      '3 hours': '3 bis 3,5 Stunden',
      '3.5 hours': '3,5 bis 4 Stunden',
      '4 hours': '4 bis 4,5 Stunden',
      '4.5 hours': '4,5 bis 5 Stunden',
      '5 hours': '5 bis 5,5 Stunden',
      '5.5 hours': '5,5 bis 6 Stunden',
      '6 hours': '6 bis 6,5 Stunden',
      '7 hours': '7 bis 7,5 Stunden',
      '7.5 hours': '7,5 bis 8 Stunden',
      '8 hours': '8 bis 8,5 Stunden',
      '8.5 hours': '8,5 bis 9 Stunden',
      '9 hours': '9 bis 9,5 Stunden',
      '9.5 hours': '9,5 bis 10 Stunden',
      '10 hours': '10 bis 10,5 Stunden',
      '10.5 hours': '10,5 bis 11 Stunden',
      '10–11 hrs': '10 bis 11 Stunden',
      '11 hours': '11 bis 11,5 Stunden',
      '12 hours': '11,5 bis 12 Stunden',
      '13–14 hrs': '13 bis 14 Stunden',
      '14 hours': 'rund 14 Stunden',
      'Half day': 'etwa einen halben Tag',
      'Full day': 'einen ganzen Tag',
      '24 hours': '24 Stunden ab Aktivierung',
      '24–48 hrs': '24 bis 48 Stunden flexible Nutzung',
      '48 hours': '48 Stunden flexible Nutzung',
      '72 hours': '72 Stunden flexible Nutzung',
      '1 day valid': '1 Kalendertag',
      '2 days valid': '2 aufeinanderfolgende Tage',
      '3 days valid': '3 aufeinanderfolgende Tage',
      '5 days valid': '5 aufeinanderfolgende Tage',
      '9 days valid': '9 aufeinanderfolgende Tage',
      '60 days valid': '60 Tage ab Aktivierung',
      '1 year valid': '12 volle Monate',
    },
  },
};

export const DE_CITIES: Record<string, TranslatedCitySeed> = {
  athens: {
    name: 'Athen',
    country: 'Griechenland',
    landmark: 'Akropolis & Parthenon',
    tagline:
      'Ohne Anstehen auf die Akropolis & zum Parthenon, Akropolismuseum und Antike Agora entdecken oder Ruinen mit dem Athener Antikenstätten-Kombi-Pass bündeln.',
    cityPageIntro:
      'Von klassischen Marmortempeln und mykenischen Schätzen bis zu Sonnenuntergangstouren am Kap Sounion und Delphi-Ausflügen — vergleichen Sie sofortige Mobile-Tickets für 16 kuratierte Athen-Erlebnisse.',
  },
  istanbul: {
    name: 'Istanbul',
    country: 'Türkei',
    landmark: 'Hagia Sophia & Bosporus',
    tagline:
      'Bevorzugten Einlass für Hagia Sophia, Cisterna Basilica und Topkapi-Palast sichern oder über 100 Highlights und Bosporus-Fahrten mit dem Istanbul 3-Tage-Pass freischalten.',
    cityPageIntro:
      'Entdecken Sie byzantinische Mosaike, osmanische Sultanspaläste, Derwisch-Zeremonien und Jachtfahrten zwischen Europa und Asien mit mobilen QR-Tickets offizieller Partner.',
  },
  london: {
    name: 'London',
    country: 'Vereinigtes Königreich',
    landmark: 'Big Ben & Westminster Bridge',
    tagline:
      'Schnelleinlass-Tickets für London Eye, Tower of London, Westminster Abbey und Themse-Schifffahrten buchen oder mit dem London Go City Pass sparen.',
    cityPageIntro:
      'Kombinieren Sie königliche Paläste wie Hampton Court und Kensington Palace mit der 310 m hohen Plattform von The Shard, dem British Museum, den Harry-Potter-Studios und Windsor-Ausflügen in 16 Erlebnissen in London.',
  },
  paris: {
    name: 'Paris',
    country: 'Frankreich',
    landmark: 'Eiffelturm & Louvre',
    tagline:
      'Warteschlangen an Eiffelturm, Louvre, Schloss Versailles, Musée d’Orsay und Katakomben überspringen oder Montmartre-Führungen und Seine-Schifffahrten buchen.',
    cityPageIntro:
      'Von den Glasfenstern der Sainte-Chapelle über Disneyland Paris und Moulin Rouge bis zu Tagesausflügen nach Giverny, ins Loiretal, in die Champagne und zum Mont Saint-Michel — 16 kuratierte Paris-Erlebnisse.',
  },
  rome: {
    name: 'Rom',
    country: 'Italien',
    landmark: 'Kolosseum & Vatikan',
    tagline:
      'Ohne Anstehen ins Kolosseum, die Vatikanischen Museen & Sixtinische Kapelle, Pantheon und Galleria Borghese oder mit dem Rom & Vatikan 72h-Pass kombinieren.',
    cityPageIntro:
      'Vom Forum Romanum und der Peterskuppel bis zur Ara Pacis und Tagesausflügen nach Tivoli — buchen Sie offizielle Rom-Tickets in Sekunden mit Sofort-Einlass.',
  },
  barcelona: {
    name: 'Barcelona',
    country: 'Spanien',
    landmark: 'Sagrada Família & Park Güell',
    tagline:
      'Sichere Zeitfenster für Sagrada Família, Park Güell, Casa Batlló und Sant Pau Modernista oder bündele Sehenswürdigkeiten und Metro mit dem 3-Tage-Pass.',
    cityPageIntro:
      'Vergleiche 2026er-Tickets in Barcelona für Gaudí-Bauten, Picasso-Museum, Fundació Joan Miró, Montjuïc-Seilbahn, Montserrat und der FC Barcelona Museum & Immersive Tour.',
  },
  amsterdam: {
    name: 'Amsterdam',
    country: 'Niederlande',
    landmark: 'Rijksmuseum & Grachtengürtel',
    tagline:
      'Zeitfenster für Van Gogh Museum, Rijksmuseum, Königspalast und Heineken Experience buchen oder Grachten mit dem Amsterdam All-Inclusive Pass entdecken.',
    cityPageIntro:
      'Kombinieren Sie niederländische Meister des Goldenen Zeitalters und Moco Street Art mit abendlichen Grachtenfahrten, Zaanse Schans Windmühlen und dem Keukenhof.',
  },
  venice: {
    name: 'Venedig',
    country: 'Italien',
    landmark: 'Canal Grande & Markusdom',
    tagline:
      'Warteschlangen an Dogenpalast und Markusdom umgehen, per Gondel über den Canal Grande gleiten oder mobil reisen mit dem Venedig Vaporetto & Turbopass.',
    cityPageIntro:
      'Entdecken Sie Scuola-Säle der Renaissance, das Opernhaus La Fenice und die Laguneninseln Murano, Burano & Torcello mit sofortigen Wasserbus- und Museumstickets.',
  },
  florence: {
    name: 'Florenz',
    country: 'Italien',
    landmark: 'Dom & Uffizien',
    tagline:
      'Prioritätseinlass zu Uffizien, Galleria dell’Accademia (Michelangelos David) und Brunelleschis Domkuppel sichern oder alles im Florenz Digital-Pass kombinieren.',
    cityPageIntro:
      'Besuchen Sie Palazzo Pitti, Boboli-Gärten, Santa Croce und Medici-Kapellen oder starten Sie zu Chianti-Weinproben und Cinque-Terre-Tagestouren.',
  },
  madrid: {
    name: 'Madrid',
    country: 'Spanien',
    landmark: 'Prado-Museum & Königspalast',
    tagline:
      'Ohne Anstehen in den Prado, den Königspalast von Madrid und das Reina Sofía oder das Goldene Dreieck der Kunst mit dem Paseo del Arte Pass erleben.',
    cityPageIntro:
      'Verbinden Sie Goya-, Velázquez- und Picasso-Meisterwerke mit der Bernabéu-Stadiontour, Flamenco-Shows und Ausflügen nach Toledo & Segovia.',
  },
  vienna: {
    name: 'Wien',
    country: 'Österreich',
    landmark: 'Schloss Schönbrunn & Belvedere',
    tagline:
      'Schloss Schönbrunn, Oberes Belvedere (Klimts Der Kuss) und Hofburg Sisi-Museum besuchen oder 90+ Attraktionen mit der Vienna PASS 2-Tages-Karte nutzen.',
    cityPageIntro:
      'Genießen Sie Mozart- & Strauss-Konzerte im Musikverein, Albertina-Sammlungen, Riesenrad-Ausblicke im Prater und Donautal-Ausflüge mit Sofort-E-Tickets.',
  },
  prague: {
    name: 'Prag',
    country: 'Tschechien',
    landmark: 'Prager Burg & Karlsbrücke',
    tagline:
      'Bevorzugten Zugang zur Prager Burg, Astronomischen Uhr und dem Jüdischen Viertel buchen oder Schifffahrt und ÖPNV im Prague Visitor Pass bündeln.',
    cityPageIntro:
      'Spazieren Sie nach einer Moldau-Schifffahrt über die Karlsbrücke, besuchen Sie Palais Lobkowicz und Mucha Museum oder fahren Sie nach Český Krumlov.',
  },
  lisbon: {
    name: 'Lissabon',
    country: 'Portugal',
    landmark: 'Torre de Belém & Jerónimos',
    tagline:
      'Hieronymuskloster, Torre de Belém, Oceanário de Lisboa und Sintras Palácio da Pena entdecken oder kostenfrei Bahn fahren mit der Lisboa Card 48h.',
    cityPageIntro:
      'Kombinieren Sie UNESCO-Manuelinik, das Nationale Kachelmuseum, Segelfahrten auf dem Tejo bei Sonnenuntergang und intime Fado-Abende in Alfama zu offiziellen Partnertarifen.',
  },
  berlin: {
    name: 'Berlin',
    country: 'Deutschland',
    landmark: 'Brandenburger Tor & Museumsinsel',
    tagline:
      'Schnelleinlass zum Berliner Fernsehturm, fünf UNESCO-Museen der Museumsinsel entdecken und ÖPNV plus Rabatte mit der Berlin WelcomeCard 72h sichern.',
    cityPageIntro:
      'Erleben Sie die Nofretete im Neuen Museum, DDR-Geschichte, Spreefahrten und Schloss Sanssouci in Potsdam mit nahtlosen mobilen QR-Tickets.',
  },
  munich: {
    name: 'München',
    country: 'Deutschland',
    landmark: 'Neuschwanstein & Residenz',
    tagline:
      'Tagestouren nach Schloss Neuschwanstein, Münchner Residenz, Schloss Nymphenburg und Allianz Arena buchen oder Highlights im Munich Turbopass vereinen.',
    cityPageIntro:
      'Entdecken Sie bayerische Schatzkammern, das Deutsche Museum, Gedenkstätten-Touren nach Dachau und Ausblicke vom Olympiaturm mit verifizierten Soforttickets.',
  },
  milan: {
    name: 'Mailand',
    country: 'Italien',
    landmark: 'Mailänder Dom & Abendmahl',
    tagline:
      'Auf die Dachterrassen des Mailänder Doms steigen, Da Vincis Abendmahl sehen, San Siro besuchen oder ÖPNV und Museen im Milan 48h Pass bündeln.',
    cityPageIntro:
      'Entdecken Sie Teatro alla Scala, die Ambrosiana mit Da Vincis Codex Atlanticus, Aperitivos am Navigli-Kanal und Ausflüge an den Comer See zu offiziellen Partnertarifen.',
  },
  edinburgh: {
    name: 'Edinburgh',
    country: 'Schottland, GB',
    landmark: 'Edinburgh Castle & Royal Mile',
    tagline:
      'Reservierten Einlass zu Edinburgh Castle, Palace of Holyroodhouse und Royal Yacht Britannia buchen oder alle drei im Royal Edinburgh 48h Ticket kombinieren.',
    cityPageIntro:
      'Steigen Sie in historische Underground Vaults hinab, verkosten Sie Scotch Whisky an der Royal Mile oder reisen Sie in die Highlands zum Loch Ness.',
  },
  dublin: {
    name: 'Dublin',
    country: 'Irland',
    landmark: 'Book of Kells & Guinness',
    tagline:
      'Zeitfenster für Guinness Storehouse, Trinity College Book of Kells und Jameson Destillerie reservieren oder über 35 Ziele mit dem Dublin Go City Pass sparen.',
    cityPageIntro:
      'Erkunden Sie Dublin Castle, St. Patrick’s Cathedral, das EPIC Emigrationsmuseum und Küstentouren zu den Cliffs of Moher mit mobilen QR-Tickets.',
  },
  budapest: {
    name: 'Budapest',
    country: 'Ungarn',
    landmark: 'Parlament & Széchenyi-Bad',
    tagline:
      'In den Thermalbädern Széchenyi und Gellért entspannen, das Ungarische Parlament besichtigen und über die Donau fahren oder Thermen mit der Budapest Card bündeln.',
    cityPageIntro:
      'Verbinden Sie Ausblicke von der Fischerbastei, die Kuppel von St. Stephan und die Budaer Burg mit beleuchteten Donau-Dinner-Kreuzfahrten zu offiziellen Partnertarifen.',
  },
  krakow: {
    name: 'Krakau',
    country: 'Polen',
    landmark: 'Wawel-Schloss & Salzbergwerk',
    tagline:
      'Touren ohne Anstehen zum Salzbergwerk Wieliczka, Schindlers Fabrik und Wawel-Schloss buchen oder über 35 Museen mit dem Kraków City Pass besuchen.',
    cityPageIntro:
      'Kombinieren Sie Marienkirche, begleitete Touren nach Auschwitz-Birkenau, Weichselfahrten und Ausflüge nach Zakopane in die Tatra mit Sofort-E-Tickets.',
  },
  santorini: {
    name: 'Santorini',
    country: 'Griechenland',
    landmark: 'Caldera von Oia & Akrotiri',
    tagline:
      'Antikes Akrotiri erkunden, per Katamaran bei Sonnenuntergang durch die Caldera segeln und Vulkanweingüter entdecken oder Stätten im 3-Site Heritage Pass bündeln.',
    cityPageIntro:
      'Entdecken Sie bronzezeitliche Fresken, heiße Vulkanquellen, Aussichtspunkte in Oia und kykladische Weinproben an der Steilküste mit geprüfter Mobile-Buchung.',
  },
  dubrovnik: {
    name: 'Dubrovnik',
    country: 'Kroatien',
    landmark: 'Stadtmauern & Seilbahn',
    tagline:
      'Auf Dubrovniks berühmten Stadtmauern spazieren, die Seilbahn zum Berg Srđ nehmen und den Rektorenpalast besuchen oder 10+ Museen im Dubrovnik Pass nutzen.',
    cityPageIntro:
      'Paddeln Sie im Seekajak um Lokrum, erklimmen Sie Festung Lovrijenac, entdecken Sie Elaphiten-Buchten oder starten Sie zu Küstentouren an der Adria.',
  },
  copenhagen: {
    name: 'Kopenhagen',
    country: 'Dänemark',
    landmark: 'Tivoli & Nyhavn',
    tagline:
      'Schnelleinlass in den Tivoli, Kronjuwelen auf Schloss Rosenborg sowie Kanalfahrten ab Nyhavn genießen oder 80+ Ziele mit der Copenhagen Card entdecken.',
    cityPageIntro:
      'Besuchen Sie Schloss Christiansborg, das Louisiana Museum, den Wintergarten der Glyptoteket und Schloss Kronborg mit sofortigen Smartphone-Tickets.',
  },
  seville: {
    name: 'Sevilla',
    country: 'Spanien',
    landmark: 'Real Alcázar & Kathedrale',
    tagline:
      'Warteschlangen an Real Alcázar, Kathedrale & Giralda sowie Setas de Sevilla überspringen oder Highlights und Bus im Seville Digital Pass vereinen.',
    cityPageIntro:
      'Erleben Sie intimen Flamenco in Triana, Mudéjar-Höfe der Casa de Pilatos, Fahrten auf dem Guadalquivir und Ausflüge nach Córdoba zur Mezquita.',
  },
  'new-york': {
    name: 'New York',
    country: 'Vereinigte Staaten',
    landmark: 'Empire State & MoMA',
    tagline:
      'Schnelleinlass zu Empire State Building, SUMMIT One Vanderbilt, Top of the Rock und Freiheitsstatue buchen oder bis zu 40 % sparen mit dem New York CityPASS.',
    cityPageIntro:
      'Verbinden Sie MoMA, Met und 9/11 Memorial Museum mit Edge Hudson Yards, Central-Park-Radtouren und Broadway-Shows zu offiziellen Partnertarifen.',
  },
  tokyo: {
    name: 'Tokio',
    country: 'Japan',
    landmark: 'Shibuya Sky & teamLab',
    tagline:
      'Zeitfenster für teamLab Planets, SHIBUYA SKY, Tokyo Skytree und Tokyo DisneySea buchen oder unbegrenzt Metro fahren mit dem Tokyo Subway 72h-Pass.',
    cityPageIntro:
      'Erleben Sie teamLab Borderless, Sensō-ji-Rundgänge, das Nationalmuseum Tokio und Mount-Fuji-Tagesausflüge per Shinkansen mit sofortigen Digitalvouchern.',
  },
  dubai: {
    name: 'Dubai',
    country: 'VAE',
    landmark: 'Burj Khalifa & Zukunftsmuseum',
    tagline:
      'Hinauf zum Burj Khalifa At the Top, ins Museum of the Future und Dubai Frame oder Wüstensafaris im Dubai Go City Explorer Pass bündeln.',
    cityPageIntro:
      'Kombinieren Sie The View at The Palm, Aquaventure Waterpark, Miracle Garden und Marina-Dinnerfahrten zu offiziellen Partnertarifen.',
  },
  singapore: {
    name: 'Singapur',
    country: 'Singapur',
    landmark: 'Gardens by the Bay & Marina Bay',
    tagline:
      'Cloud Forest der Gardens by the Bay, Marina Bay Sands SkyPark und Universal Studios erleben oder über 40 Attraktionen im Singapore Go City Pass kombinieren.',
    cityPageIntro:
      'Entdecken Sie die Night Safari, Sentosa-Seilbahnen, das S.E.A. Aquarium und die National Gallery Singapore mit direktem mobilen QR-Einlass.',
  },
  bangkok: {
    name: 'Bangkok',
    country: 'Thailand',
    landmark: 'Großer Palast & Wat Arun',
    tagline:
      'Großen Palast & Smaragdbuddha besuchen, den Mahanakhon SkyWalk betreten und über den Chao Phraya fahren oder Highlights im Bangkok Go City Pass bündeln.',
    cityPageIntro:
      'Erleben Sie den Schwimmenden Markt Damnoen Saduak, Tempel am Fluss bei Wat Arun, Muay Thai am Ring und Ausflüge nach Ayutthaya mit geprüften Mobile-Tickets.',
  },
  cairo: {
    name: 'Kairo',
    country: 'Ägypten',
    landmark: 'Pyramiden von Gizeh & GEM',
    tagline:
      'Prioritätseinlass zu den Pyramiden von Gizeh, der Sphinx und dem Grand Egyptian Museum buchen oder Antike & Nilfahrt im Cairo All-in-One Pass vereinen.',
    cityPageIntro:
      'Entdecken Sie Königsmumien, die Zitadelle von Saladin, Basare im islamischen Kairo und die Stufenpyramide von Sakkara mit sofortiger Smartphone-Bestätigung.',
  },
  sydney: {
    name: 'Sydney',
    country: 'Australien',
    landmark: 'Opernhaus & Harbour Bridge',
    tagline:
      'Das Sydney Opera House von innen entdecken, den Brückenpylon erklimmen und per Fähre zum Taronga Zoo übersetzen oder mit dem Sydney Go City Pass sparen.',
    cityPageIntro:
      'Verbinden Sie den Sydney Tower Eye, SEA LIFE Darling Harbour, Küstenwanderungen ab Bondi und Blue-Mountains-Ausflüge zu offiziellen Partnertarifen.',
  },
  'rio-de-janeiro': {
    name: 'Rio de Janeiro',
    country: 'Brasilien',
    landmark: 'Christusstatue & Zuckerhut',
    tagline:
      'Mit der Corcovado-Zahnradbahn zur Christusstatue, per Seilbahn auf den Zuckerhut und ins Maracanã-Stadion oder Top-Ziele im Rio Highlights Pass kombinieren.',
    cityPageIntro:
      'Erkunden Sie das Museu do Amanhã, die Selarón-Treppe, den Tijuca-Regenwald im Jeep und Sonnenuntergangssegeln auf der Guanabara-Bucht per QR-Ticket.',
  },
  marrakech: {
    name: 'Marrakesch',
    country: 'Marokko',
    landmark: 'Jardin Majorelle & Bahia-Palast',
    tagline:
      'Ohne Anstehen in den Jardin Majorelle, das YSL-Museum, den Bahia-Palast und die Ben Youssef Medersa oder Monumente im Marrakesch Paläste-Pass bündeln.',
    cityPageIntro:
      'Kombinieren Sie Le Jardin Secret, Dar El Bacha, Kamelritte bei Sonnenuntergang in der Agafay-Wüste und Tagestouren in den Hohen Atlas zu offiziellen Partnertarifen.',
  },
  kyoto: {
    name: 'Kyoto',
    country: 'Japan',
    landmark: 'Fushimi Inari & Kinkaku-ji',
    tagline:
      'Prioritätseinlass für Burg Nijō, die Sagano Scenic Railway und Fushimi-Inari-Touren buchen oder flexibel fahren mit dem Kyoto & Kansai 2-Tage-Pass.',
    cityPageIntro:
      'Erleben Sie Gion-Abendrundgänge, authentische Matcha-Teezeremonien, den Bambuswald von Arashiyama und Ausflüge nach Nara mit Mobile-Tickets.',
  },
  'los-angeles': {
    name: 'Los Angeles',
    country: 'Vereinigte Staaten',
    landmark: 'Universal Studios & Getty',
    tagline:
      'Warteschlangen bei Universal Studios Hollywood, Warner Bros. Studio Tour und Academy Museum umgehen oder Parks im Los Angeles Go City Pass kombinieren.',
    cityPageIntro:
      'Entdecken Sie Griffith Observatory, SoFi Stadium, Petersen Automotive Museum, Getty Center und Santa Monica Pier mit sofortigen Digital-Tickets.',
  },
  toronto: {
    name: 'Toronto',
    country: 'Kanada',
    landmark: 'CN Tower & Royal Ontario Museum',
    tagline:
      'Glasboden-Ausblicke am CN Tower, Ripley’s Aquarium, Casa Loma und das ROM erleben oder 38 % auf fünf Top-Ziele mit dem Toronto CityPASS sparen.',
    cityPageIntro:
      'Verbinden Sie Hafenrundfahrten, Hockey Hall of Fame und ganztägige Niagarafälle-Bootstouren zu offiziellen Partnertarifen.',
  },
};
