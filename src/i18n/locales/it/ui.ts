import type { LocaleUi, TranslatedCitySeed } from '../../types';

export const IT_UI: LocaleUi = {
  seo: {
    homeTitle:
      'Biglietti Salta la Fila Musei & Pass Turistici ({year})',
    homeDescription:
      'Prenota biglietti salta la fila per musei e city pass in 36 città ({year}): prenotazione partner ufficiale e conferma mobile immediata con QR code.',
    cityTitleTemplate:
      'Biglietti {city} Salta la Fila e Pass ({year})',
    cityDescriptionTemplate:
      'Prenota biglietti a {city} ({year}) salta la fila per {topSpots}. Prenotazione partner ufficiale e conferma mobile immediata con QR code.',
    attractionTitleTemplate:
      'Biglietti {attraction} ({year}) – Salta la Fila e Ingresso Rapido',
    attractionDescriptionTemplate:
      'Prenota biglietti {attraction} a {city} ({year}): ingresso salta la fila, prenotazione partner ufficiale e conferma mobile immediata con QR.',
    cityItemListTemplate:
      '{city} Biglietti Salta la Fila Musei & Pass Attrazioni',
    homeItemListName:
      'Biglietti Salta la Fila Musei & Pass Attrazioni nel Mondo',
    ticketsSuffix: 'Biglietti',
    breadcrumbHome: 'Home',
    productReviewBody:
      'Conferma immediata, ingresso salta la fila con biglietto QR su smartphone e tariffe ufficiali dei partner autorizzati.',
    productReviewAuthor: 'Viaggiatore Verificato',
  },
  header: {
    navAriaLabel: 'Navigazione principale',
    citiesLink: '36 Città',
    europeLink: 'Europa',
    howItWorksLink: 'Come Funziona',
    legalLink: 'Note Legali & Privacy',
    allCitiesCta: 'Tutte le 36 Città',
    exploreCitiesCta: 'Esplora le Città',
    languageMenuLabel: 'Seleziona lingua',
  },
  hero: {
    topWorldCities: '36 Mete Top nel Mondo',
    includesAttractions:
      'Include le attrazioni, i musei e gli eventi più celebri di ogni città',
    lowestVerified: 'Tariffe Ufficiali dei Partner',
    headline:
      'Biglietti Salta la Fila per Musei & Pass Attrazioni nel Mondo con Ingresso Immediato.',
    heroImageAlt:
      'Biglietti Salta la Fila per Musei & Pass Attrazioni nel Mondo',
    subheadline:
      'Scegli prima la tua città di destinazione. Esplora la nostra selezione verificata di biglietti salta la fila per musei, monumenti iconici, eventi dal vivo e pass cittadini — con Ingresso Rapido, Audioguida o Tour Guidato a tariffe ufficiali dei partner.',
    searchPlaceholder:
      'Cerca città o attrazione (es. Roma, Parigi, Colosseo, Acropoli)...',
    searchAriaLabel: 'Cerca città o attrazione di destinazione',
    clearSearchAriaLabel: 'Cancella ricerca',
    findCityBtn: 'Trova Città',
    cityNotAvailable: 'Città al momento non disponibile',
    browseAllCities: 'Sfoglia tutte le {count} città disponibili ↓',
    jumpToCity: 'Vai alla città ↓',
    quickJumpLabel:
      '1. Vai direttamente a una città popolare qui sotto — 2. Scegli la tipologia di biglietto all’interno:',
    quickSpots: {
      athens: 'Acropoli',
      istanbul: 'Santa Sofia',
      london: 'Big Ben & Torre',
      paris: 'Torre Eiffel & Louvre',
      rome: 'Colosseo & Vaticano',
      barcelona: 'Sagrada Família',
      'new-york': 'Empire State & Libertà',
      tokyo: 'Shibuya e teamLab',
    },
  },
  citiesGrid: {
    affiliateDisclosureLabel: 'Informativa di affiliazione',
    affiliateDisclosureStrong: 'Informativa di Affiliazione:',
    affiliateDisclosureBodyPre:
      'BuySmartTickets.com può ricevere una commissione dalle prenotazioni idonee effettuate tramite i link dei nostri partner ufficiali,',
    affiliateDisclosureBodyStrong: 'senza alcun costo aggiuntivo per te',
    readFullDisclosure: 'Leggi l’informativa completa',
    kicker: '36 Città Turistiche Top al Mondo · Monumenti Imperdibili Inclusi',
    heading:
      'Scegli la Tua Città per Biglietti Salta la Fila & Pass Attrazioni',
    subheading:
      'Apri qualsiasi destinazione qui sotto per consultare monumenti imperdibili, biglietti salta la fila per musei, eventi e pass europei da fornitori autorizzati.',
    filterAriaLabel: 'Filtra le città per area',
    regionAll: 'Tutte',
    regionEurope: 'Europa',
    regionGlobal: 'Mondo',
    fromPricePrefix: 'Da',
    seeTicketsCta: 'Vedi Biglietti & Orari',
    showLess: 'Mostra meno',
    showAllDestinations: 'Mostra tutte le destinazioni ({count})',
  },
  popular: {
    trustPartnerTickets: 'Biglietti Partner Ufficiali',
    trustInstantMobile: 'Consegna Mobile Istantanea',
    trustFreeCancellation: 'Cancellazione Gratuita',
    kicker: 'Monumenti Iconici nel Mondo · Ingresso Mobile Prioritario',
    heading: 'Attrazioni Più Popolari',
    subheading:
      'Accedi direttamente ai biglietti salta la fila per i monumenti e i siti più visitati al mondo.',
    fromPerAdult: 'Da · per adulto',
    bookTickets: 'Prenota Biglietti',
  },
  howItWorks: {
    kicker: 'La Tua Scelta, Partner Ufficiali',
    heading: 'Come Funziona BuySmartTickets per i Viaggiatori',
    step1Title: 'Scegli la Tua Città',
    step1Body:
      'Cerca o seleziona una delle nostre 36 città turistiche top al mondo per scoprire monumenti, musei, tour e pass.',
    step2Title: 'Leggi Consigli & Opzioni Biglietto',
    step2Body:
      'Confronta visita autonoma o guidata, scopri consigli pratici e scegli il formato di ingresso prima di passare ai nostri partner autorizzati.',
    step3Title: 'Verifica Disponibilità & Prenota Biglietti QR',
    step3Body:
      'Prosegui direttamente sul sito del partner autorizzato per verificare la disponibilità live e ricevere subito il tuo QR mobile.',
  },
  footer: {
    affiliateDisclosureStrong: 'Informativa di Affiliazione:',
    affiliateDisclosureBody:
      'BuySmartTickets.com può guadagnare una commissione sulle prenotazioni idonee effettuate tramite i link partner su questo sito senza alcun sovrapprezzo per te.',
    legalDisclaimerStrong: 'Note Legali:',
    legalDisclaimerBody:
      'BuySmartTickets.com opera esclusivamente come sito indipendente di selezione e segnalazione in affiliazione. Non organizziamo eventi, non gestiamo tour né elaboriamo pagamenti diretti. L’intera responsabilità legale e operativa su accesso, biglietti, validità e rimborsi spetta unicamente al fornitore terzo autorizzato.',
    contactPrompt: 'Serve aiuto o proposte di collaborazione? Scrivici a',
    respondWithin: '— Rispondiamo entro 24 ore.',
    voucherNote:
      'Per modifiche o cancellazioni di biglietti già acquistati, contatta il fornitore indicato sul tuo voucher di conferma.',
    lowestPriceFirst: 'Tariffe Ufficiali dei Partner',
    instantMobileEntry: 'Ingresso Mobile Immediato',
    legalNavAriaLabel: 'Informative legali e conformità',
    legalDisclaimerLink: 'Note Legali',
    privacyPolicyLink: 'Informativa sulla Privacy (GDPR)',
    cookiePolicyLink: 'Informativa sui Cookie',
    termsOfUseLink: 'Termini d’Uso',
    cookieSettingsLink: 'Impostazioni Cookie',
    officialPartnersHeading: 'Partner Ufficiali di Biglietteria',
    officialPartnersHighlights:
      'Rivenditore Autorizzato • Biglietti Mobile Immediati • Supporto 24/7',
    condensedDisclaimer:
      'Piattaforma indipendente di confronto e affiliazione senza costi aggiuntivi per te. Prenotazioni, biglietti e rimborsi sono gestiti direttamente dal partner ufficiale al checkout.',
    copyright:
      '© 2026 BuySmartTickets.com · Tutti i diritti riservati · 36 Destinazioni nel Mondo',
  },
  cityDetail: {
    allCitiesBtn: 'Tutte le 36 Città',
    backToCityBtn: 'Tutte le attrazioni di {city}',
    experiencesInCityShort: '{filtered}/{total} a {city}',
    experiencesOfTotal: '{filtered} di {total}',
    searchPlaceholder: 'Cerca attrazione a {city}...',
    searchAriaLabel: 'Cerca monumento o attrazione a {city}',
    clearSearchAriaLabel: 'Cancella ricerca attrazioni',
    experiencesAvailable: '{count} Esperienze Disponibili',
    heroHeading:
      '{city} Biglietti Salta la Fila Musei & Pass Attrazioni',
    bulletOptions: 'Scegli Standard, Audioguida o Tour Guidato',
    bulletLowestPrice: 'Tariffe ufficiali dei partner con ingresso immediato',
    bulletInstantQr: 'Biglietti QR mobili istantanei',
    availableTicketTypesIn: 'Tipologie di biglietto disponibili a {city}:',
    curatedHeading:
      '{city}: Opzioni Biglietti · Partner Ufficiali',
    curatedBodyPrefix:
      'Clicca su qualsiasi esperienza qui sotto per confrontare le opzioni di visita, i prezzi indicativi e la disponibilità live.',
    affiliateDisclosureStrong: 'Informativa Affiliazione:',
    curatedBodyDisclosure:
      'Potremmo ricevere una commissione dalle prenotazioni effettuate tramite i link partner in uscita senza costi extra per te.',
    readDisclosureBtn: 'Leggi Informativa',
    noAttractionsMatch: 'Nessuna attrazione trovata per "{query}" a {city}.',
    noExperiencesCategory: 'Nessuna esperienza trovata in questa categoria.',
    showAllExperiencesBtn: 'Mostra Tutte le Esperienze',
    flexibleEntryLabel: 'Ingresso Flessibile',
    timedEntryLabel: 'Ingresso Orario',
    standardAdultTicket: 'Biglietto Adulto Standard',
    perAdultUnit: '/ adulto',
    selectTicketsBtn: 'Scegli Biglietti',
    ticketOptionsHeading: 'Opzioni Biglietti & Partner',
    whyBookHeading: 'Perché prenotare biglietti {attraction} salta la fila',
    whyBookCityHeading: 'Perché prenotare biglietti salta la fila a {city}',
    whyBookPoints: [
      {
        title: 'Salta la fila alle casse',
        body: 'Prenota online l’accesso prioritario evitando l’attesa alle biglietterie in loco.',
      },
      {
        title: 'Confronta le tariffe ufficiali',
        body: 'Scegli tra ingresso Standard, Audioguida e Tour Guidato di partner ufficiali senza costi nascosti.',
      },
      {
        title: 'Biglietto QR su smartphone',
        body: 'Ricevi subito il voucher digitale dopo il pagamento e mostralo direttamente dal telefono.',
      },
      {
        title: 'Cancellazione flessibile',
        body: 'Molte opzioni includono cancellazione gratuita fino a 24 ore prima, mostrata prima del pagamento.',
      },
    ],
    visitorInfoHeading: 'Informazioni Utili e Consigli',
    visitorInfoLocationLabel: 'Destinazione',
    visitorInfoEntryLabel: 'Tipo di Ingresso',
    visitorInfoHoursLabel: 'Orari di Apertura e Accesso',
    visitorInfoDurationLabel: 'Durata Consigliata',
    visitorInfoTipLabel: 'Consiglio di Visita',
    visitorInfoTipText:
      'Arriva 15–20 minuti prima per i controlli di sicurezza, salva il QR offline al 100% di luminosità, porta uno zaino piccolo e un documento d’identità per eventuali riduzioni.',
    timedHoursNote:
      'Le fasce orarie disponibili in tempo reale sono visibili al Passo 1 sopra.',
    relatedHeading: 'Biglietti Popolari – {city}',
    cityTipsHeading: 'Informazioni Utili e Consigli per {city}',
    cityTipsBody:
      'Organizza la visita a {city} tra i luoghi iconici come {landmark}, prenotando biglietti orari e pass salta la fila tra {count} esperienze verificate con QR mobile.',
    exploreOtherCitiesHeading: 'Esplora Altre Città Popolari',
    categories: {
      All: 'Tutto',
      'Skip-the-Line': 'Salta la Fila',
      Museums: 'Musei',
      'Events & Tours': 'Eventi & Tour',
      'City Passes': 'City Pass',
    },
    entryTypes: {
      'Skip-the-Line Mobile Ticket': 'Biglietto Mobile Salta la Fila',
      'Timed Mobile Entry': 'Ingresso Mobile Orario',
      'Flexible Open-Entry Ticket': 'Biglietto Aperto Flessibile',
      'Flexible Digital Pass': 'Pass Digitale Flessibile',
      'Timed Multi-Attraction Pass': 'Pass Multi-Attrazione Orario',
      'Guided Tour / Audio Guide': 'Tour guidato / Audioguida',
    },
    durations: {
      '30 mins': '30 min',
      '40 mins': '40 min',
      '45 mins': '45 min',
      '1 hour': '1 ora',
      '1.2 hours': '1,2 ore',
      '1.5 hours': '1,5 ore',
      '2 hours': '2 ore',
      '2.5 hours': '2,5 ore',
      '3 hours': '3 ore',
      '3.5 hours': '3,5 ore',
      '4 hours': '4 ore',
      '4.5 hours': '4,5 ore',
      '5 hours': '5 ore',
      '5.5 hours': '5,5 ore',
      '6 hours': '6 ore',
      '7 hours': '7 ore',
      '7.5 hours': '7,5 ore',
      '8 hours': '8 ore',
      '8.5 hours': '8,5 ore',
      '9 hours': '9 ore',
      '9.5 hours': '9,5 ore',
      '10 hours': '10 ore',
      '10.5 hours': '10,5 ore',
      '10–11 hrs': '10–11 ore',
      '11 hours': '11 ore',
      '12 hours': '12 ore',
      '13–14 hrs': '13–14 ore',
      '14 hours': '14 ore',
      'Half day': 'Mezza giornata',
      'Full day': 'Giornata intera',
      '24 hours': '24 ore',
      '24–48 hrs': '24–48 ore',
      '48 hours': '48 ore',
      '72 hours': '72 ore',
      '1 day valid': 'Valido 1 giorno',
      '2 days valid': 'Valido 2 giorni',
      '3 days valid': 'Valido 3 giorni',
      '5 days valid': 'Valido 5 giorni',
      '9 days valid': 'Valido 9 giorni',
      '60 days valid': 'Valido 60 giorni',
      '1 year valid': 'Valido 1 anno',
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
      'Half day': 'Mezza giorn.',
      'Full day': 'Giornata',
      '24 hours': '24h',
      '24–48 hrs': '24–48h',
      '48 hours': '48h',
      '72 hours': '72h',
      '1 day valid': '1 giorno',
      '2 days valid': '2 giorni',
      '3 days valid': '3 giorni',
      '5 days valid': '5 giorni',
      '9 days valid': '9 giorni',
      '60 days valid': '60 giorni',
      '1 year valid': '1 anno',
    },
    suggestedDurationPrefix: 'Durata consigliata:',
  },
  modal: {
    closeAriaLabel: 'Chiudi selezione biglietti per {title}',
    concessionNotice:
      'La tariffa online copre il biglietto verificato Adulto Standard. Eventuali riduzioni per studenti o persone con disabilità (ove previste dal sito) richiedono un documento d’identità o certificato valido all’ingresso.',
    step1Heading: 'FASE 1 • SCEGLI DATA E ORARIO',
    flexibleOpenHourEntry: 'Ingresso libero durante gli orari di apertura',
    timedEntrySlots: 'Fasce orarie di ingresso',
    selectVisitDateAria: 'Seleziona la data di visita per {title}',
    hideCalendar: 'Nascondi Calendario ▴',
    changeDate: 'Cambia Data ▾',
    flexibleEntryStatus:
      'Ingresso Flessibile • Aperto fino alle {openUntil} (Ultimo ingresso: {lastEntry})',
    noFixedSlotRequired: 'Nessuna fascia oraria fissa richiesta',
    noAvailabilityDate: 'Nessuna disponibilità per questa data',
    openUntilLabel: 'Aperto fino alle {openUntil} (Ultimo ingresso: {lastEntry})',
    closedWeekdayReason: 'Sito chiuso il {dayName}',
    soldOutDateReason: 'Esaurito per questa data',
    lastEntryPassedReason: 'Ultimo ingresso di oggi ({lastEntry}) già passato',
    selectNextAvailableDate: 'Scegli la prossima data disponibile ({date})',
    availableTimesOn: 'Orari disponibili il',
    noSlotsRemainingTodayBadge: 'Nessun orario rimasto oggi ({date})',
    soldOutOnBadge: 'Esaurito il {date}',
    sellingFastBadge: 'In esaurimento il {date} · {open} liberi{soldOutSuffix}',
    soldOutSuffix: ' · {count} esauriti',
    availableSlotsBadge: 'Disponibile il {date} · {open} orari aperti',
    noAvailabilitySlot: '— Esaurito',
    soldOutSlotTitle: 'Esaurito — Nessun posto disponibile per questo orario',
    noRemainingSlotsTodayMsg:
      'Nessun orario rimasto per oggi — seleziona un’altra data',
    noRemainingSlotsDateMsg:
      'Nessun orario disponibile il {date} — seleziona un’altra data',
    selectTomorrowBtn: 'Seleziona Domani ({date})',
    selectNextDayBtn: 'Seleziona Giorno Successivo',
    step2Heading: 'FASE 2 • SCEGLI IL TIPO DI BIGLIETTO',
    perAdultShort: '/ adulto',
    numberOfAdultsHeading: 'Numero di Adulti',
    adultsSubtitle: 'Biglietto Adulto Standard · {entryType}',
    decreaseAdultsAria: 'Riduci numero di adulti per {title}',
    increaseAdultsAria: 'Aumenta numero di adulti per {title}',
    adultSingular: 'Adulto',
    adultPlural: 'Adulti',
    orderSummaryHeading: 'Riepilogo Ordine',
    lowestVerifiedPrice: 'Tariffa Ufficiale Partner:',
    ticketTypeLabel: 'Tipo di Biglietto',
    visitDateAndEntryLabel: 'Data & Ingresso',
    dateAndTimeLabel: 'Data & Ora',
    flexibleShort: 'Flessibile (Ultimo ingresso {lastEntry})',
    noSlotsLeftTodayShort: 'Nessun posto oggi',
    noAvailabilityShort: 'Esaurito',
    adultsLabel: 'Adulti',
    totalPriceLabel: 'Totale',
    chargedInPartnerCurrency: '{currency} · Addebito nella valuta del partner',
    estimateInLabel: '',
    convertCurrencyAria: '',
    approxPrefix: '',
    currencyDisclaimer:
      'Prezzo indicativo 2026 · Tariffe live e condizioni finali confermate sul sito del partner.',
    directPartnerCheckout: 'Checkout Diretto Partner:',
    paymentMethods: {
      card: 'Carta',
      apple_pay: 'Apple Pay',
      google_pay: 'Google Pay',
      paypal: 'PayPal',
    },
    selectDateToBook: 'Seleziona {date} per prenotare',
    selectTomorrowToBook: 'Seleziona Domani ({date}) per prenotare',
    selectNextDayToBook: 'Seleziona giorno seguente per prenotare',
    continueToPayment: 'Continua al Checkout Ufficiale del Partner →',
    priceFromLabel: 'Da',
    finalPricePartnerNote:
      'I prezzi finali vengono confermati direttamente al checkout del partner.',
    yourTicketHeading: 'IL TUO BIGLIETTO',
    yourTicketGuide:
      'Il tuo biglietto selezionato appare PER PRIMO in alto nella pagina del partner — con data e partecipanti già impostati.',
    officialBookingPartnerLabel: 'Partner Ufficiale di Prenotazione:',
    partnerCheckoutHeading: 'Checkout Sicuro tramite Partner Ufficiale',
    partnerCheckoutReassurance:
      'Completerai il pagamento in totale sicurezza tramite il nostro Partner Ufficiale (GetYourGuide / Tiqets / Klook). Stesso prezzo ufficiale, zero costi extra e biglietto mobile immediato.',
    acceptedPaymentMethodsAria: 'Metodi di pagamento accettati',
    redirectTitle: 'Reindirizzamento al Pagamento Sicuro del Partner',
    redirectResponsibilityMessage:
      'Verrai reindirizzato alla pagina di pagamento sicura del nostro partner ufficiale. L’elaborazione del pagamento e la responsabilità della transazione spettano esclusivamente al fornitore partner.',
    redirectCountdownNote:
      'Reindirizzamento automatico tra {seconds} s — oppure clicca Continua.',
    redirectReadyNote: 'La pagina di pagamento sicura del partner è pronta.',
    redirectContinueBtn: 'Continua',
    redirectCancelBtn: 'Annulla',
    trustInstantTicket: 'Biglietto Digitale Immediato',
    trustOfficialCheckout: 'Checkout Partner Ufficiale',
    trustFreeCancellation: 'Cancellazione Gratuita (24h)',
    authorizedMerchantNotice:
      'Checkout Partner Autorizzato: {partner}. Pagamenti, emissione biglietti, cancellazioni e rimborsi sono gestiti direttamente da {partner}.',
    options: {
      fastTrackLabel: 'Ingresso Salta la Fila',
      fastTrackSummary: 'Biglietto QR mobile diretto saltando la coda in biglietteria',
      fastTrackAudioLabel: 'Salta la Fila + Audioguida',
      fastTrackAudioSummary:
        'Accesso rapido più racconti audio autoguidati sul tuo telefono',
      fastTrackGuidedLabel: 'Salta la Fila + Guida dal Vivo',
      fastTrackGuidedSummary:
        'Accesso prioritario in gruppo guidato da un esperto storico locale',
      openEntryLabel: 'Ingresso Aperto Flessibile',
      openEntrySummary:
        'Entra in qualsiasi momento negli orari di apertura con QR immediato',
      timedEntryLabel: 'Ingresso Mobile Orario',
      timedEntrySummary: 'Fascia oraria confermata con codice QR immediato',
      entryAudioLabel: 'Ingresso + Audioguida Digitale',
      entryAudioSummary: 'Commento curato delle opere principali su smartphone',
      smallGroupLabel: 'Visita Guidata Piccolo Gruppo',
      smallGroupSummary: 'Ingresso salta la fila con esperto d’arte e storia',
      standardAccessLabel: 'Accesso Standard',
      standardAccessSummary:
        'Posto o visita riservata alle tariffe ufficiali dei partner',
      flexibleRescheduleLabel: 'Cambio Orario Flessibile',
      flexibleRescheduleSummary:
        'Modifica data o orario fino a 2 ore prima della partenza',
      priorityVipLabel: 'Priorità / Vista Migliore',
      priorityVipSummary: 'Posti superiori o imbarco prioritario confermato',
      standardPassLabel: 'Pass Digitale Standard',
      standardPassSummary: 'Pass QR immediato valido per i monumenti inclusi',
      passPlusTransitLabel: 'Pass + Audioguida della Città',
      passPlusTransitSummary:
        'Include itinerari pedonali digitali e mappe offline',
      extendedPassLabel: 'Validità Estesa (+1 Giorno)',
      extendedPassSummary: 'Un’intera giornata extra per visitare con calma',
    },
  },
  calendar: {
    weekdays: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
    selectVisitDateHeading: 'Seleziona Data di Visita',
    closeCalendarAria: 'Chiudi calendario',
    previousMonthAria: 'Mese precedente',
    nextMonthAria: 'Mese successivo',
    today: 'Oggi',
    tomorrow: 'Domani',
    nextSaturday: 'Prossimo Sabato',
    selectedLabel: 'Selezionato:',
    selectVisitDateInCity: 'Seleziona data a {city}:',
    hideCalendar: 'Nascondi Calendario',
    fullCalendar: 'Calendario Completo',
  },
  faq: {
    heading: 'Domande Frequenti',
    items: [
      {
        question: 'Questi biglietti sono tariffe Adulto Standard? Offrite riduzioni?',
        answer: 'I nostri link partner coprono biglietti Adulto Standard verificati con conferma istantanea. Eventuali biglietti ridotti per studenti o persone con disabilità (ove offerti in loco) richiedono un documento d’identità valido o tesserino all’ingresso.',
      },
      {
        question: 'Riceverò subito i biglietti sul mio smartphone?',
        answer: 'Sì. Subito dopo aver completato la prenotazione sulla pagina ufficiale del partner riceverai un biglietto QR digitale via e-mail e su cellulare, scansionabile direttamente ai tornelli senza stampa cartacea.',
      },
      {
        question: 'Come funzionano prezzi e disponibilità?',
        answer: 'I prezzi indicativi riflettono le tariffe ufficiali dei nostri partner autorizzati, dove puoi controllare disponibilità in tempo reale e ingresso mobile immediato.',
      },
      {
        question: 'Come scelgo tra Salta la Fila, Audioguida o Tour Guidato?',
        answer: 'Apri qualsiasi attrazione, seleziona data e orario nella Fase 1 e scegli tra Ingresso Rapido, Audioguida o Guida dal Vivo nella Fase 2 prima del pagamento.',
      },
      {
        question: 'Chi gestisce pagamento, modifiche o rimborsi?',
        answer: 'BuySmartTickets.com è una guida comparativa indipendente. Pagamenti sicuri, emissione biglietti ed eventuali cancellazioni sono gestiti direttamente dal partner ufficiale chiaramente indicato prima dell’acquisto.',
      },
    ],
  },
  cookies: {
    ariaLabel: 'Preferenze cookie',
    message:
      'Utilizziamo cookie essenziali e di riferimento per assicurare il funzionamento del sito e mostrare le attuali tariffe ufficiali dei partner.',
    cookiePolicy: 'Informativa sui Cookie',
    privacyPolicy: 'Informativa sulla Privacy',
    cookieSettingsBtn: 'Impostazioni Cookie',
    essentialOnly: 'Solo Essenziali',
    acceptContinue: 'Accetta Tutti',
    modalTitle: 'Impostazioni Cookie',
    modalSubtitle:
      'Gestisci le tue preferenze sulla privacy per BuySmartTickets.com. I cookie strettamente necessari e di tracciamento partner restano sempre attivi.',
    closeSettingsAriaLabel: 'Chiudi impostazioni cookie',
    essentialTitle: 'Cookie Strettamente Necessari',
    essentialAlwaysActive: 'Sempre Attivi',
    essentialDescription:
      'Necessari per la funzionalità del sito (lingua, data, selezione biglietti, sicurezza) e per il tracciamento tecnico di riferimento (referral tracking) verso il partner ufficiale.',
    analyticsTitle: 'Cookie Statistici / Analytics (Opzionali)',
    analyticsDescription:
      'Utilizzati tramite Google Analytics 4 (Consent Mode v2). Se disattivati, GA4 opera esclusivamente in modalità anonima senza salvare cookie personali sul dispositivo.',
    affiliateTitle: 'Tracciamento Affiliazione / Referral',
    affiliateDescription:
      'Incluso nei Cookie Strettamente Necessari: indispensabile per il funzionamento del sito e per l’attribuzione tecnica della prenotazione al partner ufficiale senza costi aggiuntivi.',
    toggleOnLabel: 'Attivo',
    toggleOffLabel: 'Modalità anonima',
    acceptAllBtn: 'Accetta Tutti',
    savePreferencesBtn: 'Salva Preferenze',
  },
  legal: {
    modalHeading: 'BuySmartTickets.com — Note Legali & Conformità',
    closeAriaLabel: 'Chiudi note legali',
    closeBtn: 'Chiudi',
    effectiveDate: 'In vigore: Dicembre 2026 · buysmarttickets.com',
    tabs: {
      disclaimer: 'Note Legali & Affiliazione',
      privacy: 'Informativa sulla Privacy (GDPR)',
      cookies: 'Informativa sui Cookie',
      terms: 'Termini d’Uso',
    },
    disclaimer: {
      heading: 'Ruolo Esclusivo di Affiliazione & Responsabilità degli Organizzatori',
      p1Lead: 'BuySmartTickets.com opera',
      p1Body:
        'esclusivamente come guida indipendente di selezione e segnalazione in affiliazione. Attraverso ricerche dedicate selezioniamo biglietti salta la fila per musei, pass, tour ed eventi indirizzando i viaggiatori direttamente alle biglietterie partner autorizzate alle tariffe ufficiali dei partner. I prezzi finali dei biglietti e la disponibilità sono determinati dinamicamente dal fornitore ufficiale al momento del checkout.',
      p2Strong: 'Trasparenza di Selezione (Direttiva UE Omnibus):',
      p2Body:
        'Per ogni esperienza, BuySmartTickets.com mette in evidenza le tariffe ufficiali dei partner tra i fornitori autorizzati. I prezzi finali e la disponibilità vengono determinati dinamicamente al checkout dal fornitore ufficiale, e la selezione considera affidabilità del checkout, flessibilità di cancellazione e accordi di affiliazione — senza costi extra per te.',
      p3Strong: 'Nessuna Vendita Diretta né Organizzazione Eventi:',
      p3Body:
        'BuySmartTickets.com non vende biglietti direttamente, non organizza eventi, non gestisce musei o tour e non elabora pagamenti con carta o PayPal. Ogni acquisto avviene esclusivamente tra te e il fornitore terzo autorizzato indicato al passaggio di checkout.',
      p4Strong: 'Responsabilità Esclusiva del Fornitore:',
      p4Mid:
        'La piena responsabilità legale, operativa e organizzativa relativa a ogni evento, tour o ingresso — inclusi accessi, sicurezza, orari, validità e rimborsi — ricade',
      p4End:
        'unicamente sul fornitore dei biglietti e sull’organizzatore dell’evento, e non su BuySmartTickets.com.',
      p5Strong: 'Informativa sulle Commissioni di Affiliazione:',
      p5Body:
        'BuySmartTickets.com percepisce una commissione di segnalazione quando completi un acquisto tramite i nostri link in uscita, senza alcun sovrapprezzo sul biglietto.',
      trademarkNote:
        'Tutti i marchi, nomi di monumenti e attrazioni appartengono ai rispettivi titolari e siti.',
    },
    privacy: {
      heading: 'Informativa sulla Privacy & Conformità GDPR',
      intro:
        'Rispettiamo la tua privacy e raccogliamo solo i dati tecnici minimi necessari al funzionamento del sito. BuySmartTickets.com non raccoglie, conserva né elabora numeri di carta di credito, passaporti o indirizzi di fatturazione.',
      p1Strong: '1. Dati Raccolti:',
      p1Body:
        'Quando cerchi una città o selezioni data e numero di viaggiatori, tali preferenze restano localmente nella sessione del browser per mostrarti la disponibilità corretta.',
      p2Strong: '2. Checkout presso Terzi:',
      p2Body:
        'Una volta reindirizzato alla pagina di pagamento del partner verificato, i dati di prenotazione sono disciplinati dalla sua Privacy Policy e dagli standard di sicurezza PCI-DSS.',
      p3Strong: '3. I Tuoi Diritti GDPR:',
      p3Body:
        'Ai sensi del Regolamento Europeo GDPR hai diritto di accesso, rettifica, limitazione o cancellazione dei dati personali. Contatta per richieste privacy:',
    },
    cookies: {
      heading: 'Cookie Policy & Attribuzione Partner',
      p1Strong:
        'Cookie Essenziali di Sessione & Attribuzione Affiliata (Obbligatori):',
      p1Body:
        'Strettamente necessari per salvare destinazione, data di viaggio e numero biglietti selezionati e trasmettere un identificativo anonimo di riferimento (valido 28–45 giorni) ai partner autorizzati per mantenere gratuito il nostro servizio.',
      p2Strong: 'Cookie Analitici di Prestazione:',
      p2Body:
        'Aiutano a comprendere le richieste per città, l’usabilità da mobile o desktop e i metodi preferiti senza memorizzare identità o dati di pagamento.',
      p3Start: 'Puoi scegliere in ogni momento tra',
      p3Accept: 'Accetta Tutti',
      p3Or: 'oppure',
      p3Essential: 'Solo Essenziali',
      p3End:
        'dalle Impostazioni Cookie nel piè di pagina. I cookie essenziali mantengono lingua, data selezionata e attribuzione partner.',
    },
    terms: {
      heading: 'Termini d’Uso, Prezzi & Cancellazioni',
      p1Strong: '1. Precisione di Prezzi & Disponibilità:',
      p1Body:
        'I prezzi indicati su BuySmartTickets.com sono orientativi per il 2026. Tutti i prezzi finali, la disponibilità effettiva e le fasce orarie sono determinati dinamicamente dal fornitore ufficiale al momento del checkout prima del pagamento.',
      p2Strong: '2. Cancellazioni & Rimborsi:',
      p2Body:
        'Termini di cancellazione (es. cancellazione gratuita entro 24h) e regole di modifica sono stabiliti da ciascun operatore ed esposti chiaramente prima del pagamento.',
      p3Strong: '3. Organizzazione & Limitazione di Responsabilità:',
      p3Body:
        'BuySmartTickets.com funge esclusivamente da servizio di segnalazione affiliato. Ogni responsabilità su gestione, personale, chiusure straordinarie, meteo o cambi d’orario spetta unicamente al venditore del biglietto e all’organizzatore locale.',
    },
  },
  descriptionTemplates: {
    passValidity: [
      'Attivalo in digitale sul tuo telefono per {range} e visita le attrazioni aderenti a {city} in libertà prima delle {lastEntry}.',
      'Goditi un ingresso flessibile valido per {range} (aperto fino alle {openUntil}) senza orari di partenza rigidi.',
    ],
    flexibleOpen: [
      'Mostra il biglietto QR mobile in qualsiasi momento durante l’apertura fino alle {openUntil} (ultimo ingresso {lastEntry}) considerando circa {range} di visita.',
      'L’ingresso flessibile ti consente di arrivare prima delle {lastEntry}, dedicando in media {range} all’esperienza.',
    ],
    eventsAndTours: [
      'Seleziona l’orario di partenza preferito per il check-in mobile confermato e metti in conto circa {range}.',
      'Il voucher digitale conferma orario di partenza e punto d’incontro per una durata complessiva di circa {range}.',
    ],
    timedEntry: [
      'Conferma online la tua fascia oraria per un accesso fluido; la maggior parte dei visitatori trascorre {range} all’interno.',
      'Metti in conto circa {range} per la visita e mostra il biglietto QR mobile direttamente al varco orario.',
    ],
    rangePhrases: {
      '30 mins': '30 minuti',
      '40 mins': '40 minuti',
      '45 mins': '45 minuti',
      '1 hour': '1 - 1,5 ore',
      '1.2 hours': 'circa 1 ora e 15',
      '1.5 hours': '1,5 - 2 ore',
      '2 hours': '2 - 2,5 ore',
      '2.5 hours': '2,5 - 3 ore',
      '3 hours': '3 - 3,5 ore',
      '3.5 hours': '3,5 - 4 ore',
      '4 hours': '4 - 4,5 ore',
      '4.5 hours': '4,5 - 5 ore',
      '5 hours': '5 - 5,5 ore',
      '5.5 hours': '5,5 - 6 ore',
      '6 hours': '6 - 6,5 ore',
      '7 hours': '7 - 7,5 ore',
      '7.5 hours': '7,5 - 8 ore',
      '8 hours': '8 - 8,5 ore',
      '8.5 hours': '8,5 - 9 ore',
      '9 hours': '9 - 9,5 ore',
      '9.5 hours': '9,5 - 10 ore',
      '10 hours': '10 - 10,5 ore',
      '10.5 hours': '10,5 - 11 ore',
      '10–11 hrs': '10 - 11 ore',
      '11 hours': '11 - 11,5 ore',
      '12 hours': '11,5 - 12 ore',
      '13–14 hrs': '13 - 14 ore',
      '14 hours': 'circa 14 ore',
      'Half day': 'circa mezza giornata',
      'Full day': 'un’intera giornata',
      '24 hours': '24 ore dall’attivazione',
      '24–48 hrs': '24 - 48 ore di utilizzo flessibile',
      '48 hours': '48 ore di utilizzo flessibile',
      '72 hours': '72 ore di utilizzo flessibile',
      '1 day valid': '1 giorno di calendario',
      '2 days valid': '2 giorni consecutivi',
      '3 days valid': '3 giorni consecutivi',
      '5 days valid': '5 giorni consecutivi',
      '9 days valid': '9 giorni consecutivi',
      '60 days valid': '60 giorni dall’attivazione',
      '1 year valid': '12 mesi interi',
    },
  },
};

export const IT_CITIES: Record<string, TranslatedCitySeed> = {
  athens: {
    name: 'Atene',
    country: 'Grecia',
    landmark: 'Acropoli & Partenone',
    tagline:
      'Salta le file all’Acropoli e al Partenone, visita il Museo dell’Acropoli e l’Antica Agorà o abbina più siti con l’Athens Ancient Sites Combo Pass.',
    cityPageIntro:
      'Dai templi classici in marmo e tesori micenei ai tramonti a Capo Sunio ed escursioni a Delfi, confronta biglietti mobili immediati su 16 esperienze ad Atene.',
  },
  istanbul: {
    name: 'Istanbul',
    country: 'Turchia',
    landmark: 'Santa Sofia & Bosforo',
    tagline:
      'Prenota l’ingresso prioritario per Santa Sofia, Cisterna Basilica e Palazzo Topkapi, o sblocca 100+ attrazioni con l’Istanbul 3-Day City Pass.',
    cityPageIntro:
      'Scopri mosaici bizantini, palazzi imperiali ottomani, cerimonie dei dervisci rotanti e crociere al tramonto tra Europa e Asia con QR ufficiali dei partner.',
  },
  london: {
    name: 'Londra',
    country: 'Regno Unito',
    landmark: 'Big Ben & Westminster Bridge',
    tagline:
      'Assicurati l’accesso rapido per London Eye, Torre di Londra, Abbazia di Westminster e crociere sul Tamigi, o risparmia con il London Go City Pass.',
    cityPageIntro:
      'Abbina palazzi reali come Hampton Court e Kensington alla terrazza di The Shard a 310 m, al British Museum, agli Studios di Harry Potter e alle gite a Windsor in 16 esperienze a Londra.',
  },
  paris: {
    name: 'Parigi',
    country: 'Francia',
    landmark: 'Torre Eiffel & Louvre',
    tagline:
      'Salta le code a Torre Eiffel, Museo del Louvre, Reggia di Versailles, Museo d’Orsay e Catacombe, oppure scegli tour di Montmartre e crociere sulla Senna.',
    cityPageIntro:
      'Dalle vetrate della Sainte-Chapelle, Disneyland Paris e Moulin Rouge fino alle gite a Giverny, Valle della Loira, Champagne e Mont Saint-Michel: confronta 16 esperienze selezionate a Parigi.',
  },
  rome: {
    name: 'Roma',
    country: 'Italia',
    landmark: 'Colosseo & Vaticano',
    tagline:
      'Salta le file a Colosseo, Musei Vaticani & Cappella Sistina, Pantheon e Galleria Borghese, o riunisci i simboli della città col Pass Roma & Vaticano 72h.',
    cityPageIntro:
      'Dal Foro Romano e la Cupola di San Pietro all’Ara Pacis e alle ville di Tivoli, prenota in pochi secondi biglietti ufficiali per Roma con ingresso immediato.',
  },
  barcelona: {
    name: 'Barcellona',
    country: 'Spagna',
    landmark: 'Sagrada Família & Park Güell',
    tagline:
      'Prenota l’ingresso per Sagrada Família, Park Güell, Casa Batlló e Sant Pau Modernista, o combina attrazioni e metro con un pass di 3 giorni.',
    cityPageIntro:
      'Confronta biglietti 2026 a Barcellona tra opere di Gaudí, Museo Picasso, Fundació Joan Miró, funivia di Montjuïc, Montserrat e Museo FC Barcelona.',
  },
  amsterdam: {
    name: 'Amsterdam',
    country: 'Paesi Bassi',
    landmark: 'Rijksmuseum & Cerchia dei Canali',
    tagline:
      'Prenota l’ingresso orario per Van Gogh Museum, Rijksmuseum, Palazzo Reale e Heineken Experience, o naviga sui canali con l’Amsterdam All-Inclusive Pass.',
    cityPageIntro:
      'Abbina maestri olandesi del Secolo d’Oro e street art al Moco a crociere serali sui canali, mulini di Zaanse Schans e giardini di tulipani a Keukenhof.',
  },
  venice: {
    name: 'Venezia',
    country: 'Italia',
    landmark: 'Canal Grande & San Marco',
    tagline:
      'Evita le code a Palazzo Ducale e Basilica di San Marco, solca il Canal Grande in gondola o viaggia liberamente con il Pass Vaporetto & Turbopass.',
    cityPageIntro:
      'Scopri le Scuole Grandi rinascimentali, il Teatro La Fenice e le isole lagunari di Murano, Burano & Torcello con biglietti mobili istantanei.',
  },
  florence: {
    name: 'Firenze',
    country: 'Italia',
    landmark: 'Duomo & Galleria degli Uffizi',
    tagline:
      'Goditi l’ingresso prioritario a Uffizi, Accademia (David di Michelangelo) e Cupola del Brunelleschi, o visita ogni monumento col Florence Digital Pass.',
    cityPageIntro:
      'Entra a Palazzo Pitti, Giardini di Boboli, Santa Croce e Cappelle Medicee, oppure parti per degustazioni nel Chianti e gite alle Cinque Terre.',
  },
  madrid: {
    name: 'Madrid',
    country: 'Spagna',
    landmark: 'Museo del Prado & Palazzo Reale',
    tagline:
      'Salta le code al Museo del Prado, Palazzo Reale e Reina Sofía, o esplora il Triangolo d’Oro dell’Arte con il Pass Paseo dell\'Arte di Madrid.',
    cityPageIntro:
      'Abbina capolavori di Goya, Velázquez e Picasso al tour dello Stadio Bernabéu, spettacoli di flamenco ed escursioni guidate a Toledo e Segovia.',
  },
  vienna: {
    name: 'Vienna',
    country: 'Austria',
    landmark: 'Castello di Schönbrunn & Belvedere',
    tagline:
      'Visita la Reggia di Schönbrunn, il Belvedere Superiore (Il Bacio di Klimt) e il Museo di Sisi all’Hofburg, o accedi a 90+ siti con il Vienna PASS 2 Giorni.',
    cityPageIntro:
      'Vivi i concerti di Mozart e Strauss al Musikverein, i capolavori dell’Albertina, la Ruota Panoramica del Prater e crociere sul Danubio con e-ticket.',
  },
  prague: {
    name: 'Praga',
    country: 'Repubblica Ceca',
    landmark: 'Castello di Praga & Ponte Carlo',
    tagline:
      'Accesso prioritario al Castello di Praga, Torre dell’Orologio Astronomico e Quartiere Ebraico, o abbina crociere e mezzi col Prague Visitor Pass.',
    cityPageIntro:
      'Passeggia sul Ponte Carlo dopo una cena in barca sulla Moldava, scopri Palazzo Lobkowicz e Museo Mucha o raggiungi la fiabesca Český Krumlov.',
  },
  lisbon: {
    name: 'Lisbona',
    country: 'Portogallo',
    landmark: 'Torre di Belém & Jerónimos',
    tagline:
      'Esplora il Monastero dos Jerónimos, la Torre di Belém, l’Oceanário e il Palazzo da Pena a Sintra, o viaggia gratis sui tram con la Lisboa Card 48h.',
    cityPageIntro:
      'Combina architettura manuelina UNESCO, Museo dell’Azulejo, vele al tramonto sul Tago e serate di autentico Fado ad Alfama alle tariffe ufficiali dei partner.',
  },
  berlin: {
    name: 'Berlino',
    country: 'Germania',
    landmark: 'Porta di Brandeburgo & Isola dei Musei',
    tagline:
      'Sali veloce sulla Torre della TV di Berlino, visita i cinque musei UNESCO dell’Isola dei Musei e viaggia con sconti grazie alla Berlin WelcomeCard 72h.',
    cityPageIntro:
      'Ammira il busto di Nefertiti al Neues Museum, la storia della Guerra Fredda, crociere sulla Sprea e il Palazzo Sanssouci a Potsdam con QR mobile.',
  },
  munich: {
    name: 'Monaco',
    country: 'Germania',
    landmark: 'Neuschwanstein & Residenz',
    tagline:
      'Prenota tour al Castello di Neuschwanstein, Residenz di Monaco, Palazzo Nymphenburg e Allianz Arena, o riunisci le attrazioni col Munich Turbopass.',
    cityPageIntro:
      'Esplora i tesori reali bavaresi, il Deutsches Museum, le visite al Memoriale di Dachau e i panorami dall’Olympiapark con biglietti digitali immediati.',
  },
  milan: {
    name: 'Milano',
    country: 'Italia',
    landmark: 'Duomo di Milano & Ultima Cena',
    tagline:
      'Sali sulle Terrazze del Duomo di Milano, ammira L’Ultima Cena di Leonardo e visita San Siro, o abbina metro e musei con il Milan 48-Hour Pass.',
    cityPageIntro:
      'Scopri il Teatro alla Scala, il Codice Atlantico all’Ambrosiana, gli aperitivi sui Navigli e le gite sul Lago di Como alle tariffe ufficiali dei partner.',
  },
  edinburgh: {
    name: 'Edimburgo',
    country: 'Scozia, UK',
    landmark: 'Castello di Edimburgo & Royal Mile',
    tagline:
      'Prenota l’ingresso al Castello di Edimburgo, Palazzo di Holyroodhouse e Royal Yacht Britannia, o riuniscili tutti nel Royal Edinburgh 48h Ticket.',
    cityPageIntro:
      'Scendi nei suggestivi sotterranei storici, degusta whisky scozzese lungo il Royal Mile o parti verso le Highlands e il mitico Loch Ness.',
  },
  dublin: {
    name: 'Dublino',
    country: 'Irlanda',
    landmark: 'Book of Kells & Guinness',
    tagline:
      'Prenota l’orario per Guinness Storehouse, Book of Kells al Trinity College e Distilleria Jameson, o risparmia su 35+ tappe col Dublin Go City Pass.',
    cityPageIntro:
      'Esplora il Castello di Dublino, la Cattedrale di San Patrizio, il museo EPIC e le spettacolari Scogliere di Moher con pratici biglietti QR.',
  },
  budapest: {
    name: 'Budapest',
    country: 'Ungheria',
    landmark: 'Parlamento & Terme Széchenyi',
    tagline:
      'Rilassati alle Terme Széchenyi e Gellért, visita il Parlamento Ungherese e naviga sul Danubio, o abbina terme e trasporti con l’Official Budapest Card.',
    cityPageIntro:
      'Unisci i panorami del Bastione dei Pescatori, la cupola di Santo Stefano e il Castello di Buda alle crociere con cena sul Danubio illuminato.',
  },
  krakow: {
    name: 'Cracovia',
    country: 'Polonia',
    landmark: 'Castello del Wawel & Miniera di Sale',
    tagline:
      'Prenota tour salta la fila per la Miniera di Sale di Wieliczka, Fabbrica di Schindler e Castello del Wawel, o visita 35+ musei col Kraków City Pass.',
    cityPageIntro:
      'Combina Basilica di Santa Maria, visite guidate ad Auschwitz-Birkenau, crociere sulla Vistola ed escursioni sui monti Tatra a Zakopane con e-ticket.',
  },
  santorini: {
    name: 'Santorini',
    country: 'Grecia',
    landmark: 'Caldera di Oia & Akrotiri',
    tagline:
      'Esplora l’antica Akrotiri, naviga in catamarano al tramonto nella Caldera e degusta vini vulcanici, o abbina i siti col Santorini 3-Site Heritage Pass.',
    cityPageIntro:
      'Scopri affreschi minoici, sorgenti termali del cratere, belvedere di Oia e degustazioni sulle scogliere delle Cicladi con prenotazione mobile verificata.',
  },
  dubrovnik: {
    name: 'Dubrovnik',
    country: 'Croazia',
    landmark: 'Mura Antiche & Funivia',
    tagline:
      'Passeggia sulle celebri Mura di Dubrovnik, sali sul Monte Srđ in funivia e visita il Palazzo del Rettore, o sblocca 10+ musei col Dubrovnik Pass.',
    cityPageIntro:
      'Pagaia in kayak attorno all’isola di Lokrum, visita Forte Lovrijenac, esplora le isole Elafiti o parti per escursioni panoramiche lungo l’Adriatico.',
  },
  copenhagen: {
    name: 'Copenaghen',
    country: 'Danimarca',
    landmark: 'Giardini di Tivoli & Nyhavn',
    tagline:
      'Accesso rapido ai Giardini di Tivoli, Gioielli della Corona a Rosenborg e tour nei canali di Nyhavn, o visita 80+ siti con la Copenhagen Card Discover.',
    cityPageIntro:
      'Visita Palazzo Christiansborg, il Museo d’Arte Moderna Louisiana, il giardino d’inverno della Glyptoteket e Kronborg con biglietti su smartphone.',
  },
  seville: {
    name: 'Siviglia',
    country: 'Spagna',
    landmark: 'Real Alcázar & Cattedrale',
    tagline:
      'Salta le code a Real Alcázar, Cattedrale & Giralda e Setas de Sevilla, o abbina monumenti e bus turistico con il Seville Digital Pass.',
    cityPageIntro:
      'Vivi intimi spettacoli di flamenco a Triana, i cortili mudéjar di Casa de Pilatos, crociere sul Guadalquivir e gite guidate a Cordova.',
  },
  'new-york': {
    name: 'New York',
    country: 'Stati Uniti',
    landmark: 'Empire State & MoMA',
    tagline:
      'Salta le file a Empire State Building, SUMMIT One Vanderbilt, Top of the Rock e Statua della Libertà, o risparmia fino al 40% col New York CityPASS.',
    cityPageIntro:
      'Abbina MoMA, Met e Museo dell’11 Settembre a Edge Hudson Yards, tour in bici a Central Park e musical di Broadway alle tariffe ufficiali dei partner.',
  },
  tokyo: {
    name: 'Tokyo',
    country: 'Giappone',
    landmark: 'Shibuya Sky & teamLab',
    tagline:
      'Prenota l’ingresso orario per teamLab Planets, SHIBUYA SKY, Tokyo Skytree e Tokyo DisneySea, o viaggia illimitatamente col Tokyo Subway 72h Pass.',
    cityPageIntro:
      'Scopri teamLab Borderless, passeggiate a Sensō-ji, Museo Nazionale di Tokyo ed escursioni al Monte Fuji con treno veloce Shinkansen e voucher QR.',
  },
  dubai: {
    name: 'Dubai',
    country: 'Emirati Arabi Uniti',
    landmark: 'Burj Khalifa & Museo del Futuro',
    tagline:
      'Sali sul Burj Khalifa At the Top, entra nel Museo del Futuro e al Dubai Frame, o abbina safari nel deserto con il Dubai Go City Explorer Pass.',
    cityPageIntro:
      'Combina The View at The Palm, parco acquatico Aquaventure, Miracle Garden e crociere con cena alla Marina alle tariffe ufficiali dei partner.',
  },
  singapore: {
    name: 'Singapore',
    country: 'Singapore',
    landmark: 'Gardens by the Bay & Marina Bay',
    tagline:
      'Visita la Cloud Forest di Gardens by the Bay, Marina Bay Sands SkyPark e Universal Studios, o sblocca 40+ attrazioni col Singapore Go City Pass.',
    cityPageIntro:
      'Esplora il tram del Night Safari, le funivie di Sentosa, il S.E.A. Aquarium e la National Gallery Singapore con ingresso mobile QR istantaneo.',
  },
  bangkok: {
    name: 'Bangkok',
    country: 'Thailandia',
    landmark: 'Gran Palazzo & Wat Arun',
    tagline:
      'Visita Gran Palazzo & Buddha di Smeraldo, cammina sul Mahanakhon SkyWalk e naviga sul Chao Phraya, o raggruppa le tappe col Bangkok Go City Pass.',
    cityPageIntro:
      'Scopri il Mercato Galleggiante Damnoen Saduak, i templi di Wat Arun, incontri di Muay Thai dal vivo e rovine di Ayutthaya con biglietti mobili.',
  },
  cairo: {
    name: 'Il Cairo',
    country: 'Egitto',
    landmark: 'Piramidi di Giza & GEM',
    tagline:
      'Ingresso prioritario alle Piramidi di Giza, Sfinge e Grand Egyptian Museum, o abbina meraviglie antiche e crociere sul Nilo col Cairo All-in-One Pass.',
    cityPageIntro:
      'Esplora le mummie reali, la Cittadella di Saladino, i bazar del Cairo islamico e la Piramide a Gradoni di Saqqara con conferma immediata.',
  },
  sydney: {
    name: 'Sydney',
    country: 'Australia',
    landmark: 'Opera House & Harbour Bridge',
    tagline:
      'Entra nella Sydney Opera House, sali sul pilone dell’Harbour Bridge e prendi il traghetto per Taronga Zoo, o risparmia col Sydney Go City Explorer Pass.',
    cityPageIntro:
      'Abbina i panorami del Sydney Tower Eye, SEA LIFE Darling Harbour, passeggiate costiere a Bondi ed escursioni nelle Blue Mountains alle tariffe ufficiali dei partner.',
  },
  'rio-de-janeiro': {
    name: 'Rio de Janeiro',
    country: 'Brasile',
    landmark: 'Cristo Redentore & Pan di Zucchero',
    tagline:
      'Prendi il treno del Corcovado per il Cristo Redentore, sali sul Pan di Zucchero e visita il Maracanã, o riunisci tutto col Rio Highlights Pass.',
    cityPageIntro:
      'Scopri il Museo del Domani, la Scalinata Selarón, la foresta di Tijuca in jeep e vele al tramonto nella Baia di Guanabara con prenotazione QR.',
  },
  marrakech: {
    name: 'Marrakech',
    country: 'Marocco',
    landmark: 'Jardin Majorelle & Palazzo Bahia',
    tagline:
      'Salta le code a Jardin Majorelle, Museo YSL, Palazzo Bahia e Medersa Ben Youssef, o abbina i monumenti col Marrakech Palaces & Gardens Pass.',
    cityPageIntro:
      'Unisci Le Jardin Secret, museo Dar El Bacha, cammelli al tramonto nel deserto di Agafay ed escursioni sull’Alto Atlante alle tariffe ufficiali dei partner.',
  },
  kyoto: {
    name: 'Kyoto',
    country: 'Giappone',
    landmark: 'Fushimi Inari & Kinkaku-ji',
    tagline:
      'Ingresso prioritario al Castello Nijō, Sagano Scenic Railway e tour a Fushimi Inari, o viaggia libero con il Kyoto & Kansai 2-Day Heritage Pass.',
    cityPageIntro:
      'Vivi passeggiate serali a Gion, autentiche cerimonie del tè matcha, la foresta di bambù di Arashiyama e gite al Parco di Nara su smartphone.',
  },
  'los-angeles': {
    name: 'Los Angeles',
    country: 'Stati Uniti',
    landmark: 'Universal Studios & Getty',
    tagline:
      'Salta le code a Universal Studios Hollywood, Warner Bros. Studio Tour e Academy Museum, o abbina parchi e musei col Los Angeles Go City Pass.',
    cityPageIntro:
      'Esplora Osservatorio Griffith, SoFi Stadium, Petersen Automotive Museum, Getty Center e giostre sul molo di Santa Monica con biglietti digitali.',
  },
  toronto: {
    name: 'Toronto',
    country: 'Canada',
    landmark: 'CN Tower & Royal Ontario Museum',
    tagline:
      'Cammina sul pavimento in vetro della CN Tower, esplora Ripley’s Aquarium, Casa Loma e il ROM, o risparmia il 38% su 5 attrazioni con Toronto CityPASS.',
    cityPageIntro:
      'Abbina crociere nel porto, Hockey Hall of Fame ed escursioni giornaliere in battello alle Cascate del Niagara alle tariffe ufficiali dei partner.',
  },
};
