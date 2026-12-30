import type { LocaleUi, TranslatedCitySeed } from '../../types';

export const ES_UI: LocaleUi = {
  seo: {
    homeTitle:
      'Entradas Sin Colas a Museos y Pases Turísticos ({year})',
    homeDescription:
      'Reserva entradas sin colas para museos y pases en 36 ciudades ({year}): socio oficial autorizado y confirmación móvil instantánea con código QR hoy.',
    cityTitleTemplate:
      'Entradas {city} Sin Colas y Pases ({year})',
    cityDescriptionTemplate:
      'Reserva entradas en {city} ({year}) sin colas para {topSpots}. Reserva con socio oficial y confirmación móvil instantánea con código QR.',
    attractionTitleTemplate:
      'Entradas {attraction} ({year}) – Sin Colas y Acceso Móvil',
    attractionDescriptionTemplate:
      'Reserva entradas {attraction} en {city} ({year}). Acceso sin colas, reserva con socio oficial y confirmación móvil instantánea con código QR.',
    cityItemListTemplate:
      '{city}: Entradas Sin Colas a Museos y Pases Turísticos',
    homeItemListName:
      'Entradas Sin Colas a Museos y Pases Turísticos Mundiales',
    ticketsSuffix: 'Entradas',
    breadcrumbHome: 'Inicio',
    productReviewBody:
      'Confirmación instantánea, entrada sin colas con código QR en el móvil y tarifas oficiales de socios autorizados.',
    productReviewAuthor: 'Viajero Verificado',
  },
  header: {
    navAriaLabel: 'Navegación principal',
    citiesLink: '36 Ciudades',
    europeLink: 'Europa',
    howItWorksLink: 'Cómo Funciona',
    legalLink: 'Aviso Legal y Privacidad',
    allCitiesCta: 'Las 36 Ciudades',
    exploreCitiesCta: 'Explorar Ciudades',
    languageMenuLabel: 'Seleccionar idioma',
  },
  hero: {
    topWorldCities: '36 Grandes Ciudades del Mundo',
    includesAttractions:
      'Incluye los Monumentos, Museos y Eventos Más Famosos de Cada Ciudad',
    lowestVerified: 'Tarifas Oficiales de Socios',
    headline:
      'Entradas Sin Colas a Museos y Pases Turísticos Mundiales con Entrada Instantánea.',
    heroImageAlt:
      'Entradas Sin Colas a Museos y Pases Turísticos Mundiales',
    subheadline:
      'Elige primero tu ciudad de destino. Explora nuestra selección curada de entradas sin colas para museos, grandes monumentos, eventos y pases urbanos — con Acceso Rápido, Audioguía o Visita Guiada a tarifas oficiales de socios.',
    searchPlaceholder:
      'Busca ciudad o atracción (ej. Roma, París, Coliseo, Acrópolis)...',
    searchAriaLabel: 'Buscar ciudad de destino o atracción',
    clearSearchAriaLabel: 'Borrar búsqueda',
    findCityBtn: 'Buscar Ciudad',
    cityNotAvailable: 'Ciudad no disponible por el momento',
    browseAllCities: 'Ver las {count} ciudades disponibles ↓',
    jumpToCity: 'Ir a la ciudad ↓',
    quickJumpLabel:
      '1. Salta directamente a una ciudad popular — 2. Elige tus tipos de entrada dentro:',
    quickSpots: {
      athens: 'Acrópolis',
      istanbul: 'Santa Sofía',
      london: 'Big Ben y Torre',
      paris: 'Torre Eiffel y Louvre',
      rome: 'Coliseo y Vaticano',
      barcelona: 'Sagrada Família',
      'new-york': 'Empire State y Libertad',
      tokyo: 'Shibuya y teamLab',
    },
  },
  citiesGrid: {
    affiliateDisclosureLabel: 'Divulgación de afiliados',
    affiliateDisclosureStrong: 'Divulgación de Afiliados:',
    affiliateDisclosureBodyPre:
      'BuySmartTickets.com puede recibir una comisión por reservas cualificadas mediante nuestros enlaces oficiales de socios, sin',
    affiliateDisclosureBodyStrong: 'ningún coste adicional para ti',
    readFullDisclosure: 'Leer divulgación completa',
    kicker: '36 Destinos Turísticos Mundiales · Atracciones Más Famosas Incluidas',
    heading:
      'Elige tu Ciudad para Entradas Sin Colas a Museos y Pases Turísticos',
    subheading:
      'Abre cualquier destino para ver los monumentos imprescindibles seleccionados, entradas sin colas a museos, eventos y pases turísticos de proveedores de entradas autorizados.',
    filterAriaLabel: 'Filtrar ciudades por región',
    regionAll: 'Todas',
    regionEurope: 'Europa',
    regionGlobal: 'Mundial',
    fromPricePrefix: 'Desde',
    seeTicketsCta: 'Ver Entradas y Disponibilidad',
    showLess: 'Mostrar Menos',
    showAllDestinations: 'Ver Todos los Destinos ({count})',
  },
  popular: {
    trustPartnerTickets: 'Entradas de Socios Oficiales',
    trustInstantMobile: 'Entrega Móvil Instantánea',
    trustFreeCancellation: 'Cancelación Gratuita',
    kicker: 'Monumentos Icónicos Mundiales · Acceso Móvil Prioritario',
    heading: 'Atracciones Más Populares',
    subheading:
      'Accede directamente a entradas sin colas para los monumentos y museos más visitados del mundo.',
    fromPerAdult: 'Desde · por adulto',
    bookTickets: 'Reservar Entradas',
  },
  howItWorks: {
    kicker: 'Tu Elección, Socios Oficiales',
    heading: 'Cómo Funciona BuySmartTickets para Viajeros',
    step1Title: 'Elige tu Ciudad',
    step1Body:
      'Busca o selecciona cualquiera de nuestras 36 ciudades mundiales para explorar sus monumentos, museos, tours y pases.',
    step2Title: 'Consulta Consejos y Opciones de Entrada',
    step2Body:
      'Compara visita libre o guiada, lee consejos prácticos y revisa el formato de acceso antes de ir a nuestros socios autorizados.',
    step3Title: 'Consulta Disponibilidad y Reserva con QR Instantáneo',
    step3Body:
      'Continúa directamente al sitio del socio autorizado para consultar disponibilidad en vivo y recibir tu QR móvil al instante.',
  },
  footer: {
    affiliateDisclosureStrong: 'Divulgación de Afiliados:',
    affiliateDisclosureBody:
      'BuySmartTickets.com puede obtener una comisión por reservas cualificadas realizadas a través de enlaces de socios en este sitio sin coste extra para ti.',
    legalDisclaimerStrong: 'Aviso Legal:',
    legalDisclaimerBody:
      'BuySmartTickets.com opera exclusivamente como guía independiente de selección y referencia afiliada. No organizamos eventos, no operamos visitas ni procesamos pagos. La plena responsabilidad legal y operativa por la organización, acceso, emisión de entradas y reembolsos recae únicamente en el proveedor autorizado que gestiona el cobro.',
    contactPrompt: '¿Necesitas ayuda o tienes consultas de colaboración? Escríbenos a',
    respondWithin: '— Respondemos en menos de 24 horas.',
    voucherNote:
      'Para modificaciones o cancelaciones de entradas existentes, contacta con el proveedor indicado en tu bono de confirmación.',
    lowestPriceFirst: 'Tarifas Oficiales de Socios',
    instantMobileEntry: 'Entrada Móvil Instantánea',
    legalNavAriaLabel: 'Políticas legales y cumplimiento',
    legalDisclaimerLink: 'Aviso Legal',
    privacyPolicyLink: 'Política de Privacidad (RGPD)',
    cookiePolicyLink: 'Política de Cookies',
    termsOfUseLink: 'Condiciones de Uso',
    cookieSettingsLink: 'Configuración de Cookies',
    officialPartnersHeading: 'Socios Oficiales de Entradas',
    officialPartnersHighlights:
      'Distribuidor Autorizado • Entradas Móviles al Instante • Soporte 24/7',
    condensedDisclaimer:
      'Plataforma independiente de comparación y afiliación sin coste adicional para ti. Las reservas, entradas y reembolsos los gestiona directamente el socio oficial en el pago.',
    copyright:
      '© 2026 BuySmartTickets.com · Todos los derechos reservados · 36 Destinos Mundiales',
  },
  cityDetail: {
    allCitiesBtn: 'Las 36 Ciudades',
    backToCityBtn: 'Todas las atracciones de {city}',
    experiencesInCityShort: '{filtered}/{total} en {city}',
    experiencesOfTotal: '{filtered} de {total}',
    searchPlaceholder: 'Buscar monumento en {city}...',
    searchAriaLabel: 'Buscar monumento o atracción en {city}',
    clearSearchAriaLabel: 'Borrar búsqueda de monumento',
    experiencesAvailable: '{count} Experiencias Disponibles',
    heroHeading:
      '{city}: Entradas Sin Colas a Museos y Pases Turísticos',
    bulletOptions: 'Elige Estándar, Audioguía o Visita Guiada',
    bulletLowestPrice: 'Tarifas oficiales de socios con entrada instantánea',
    bulletInstantQr: 'Entradas QR móviles al instante',
    availableTicketTypesIn: 'Tipos de entrada disponibles en {city}:',
    curatedHeading:
      '{city}: Opciones de Entradas · Socios Oficiales',
    curatedBodyPrefix:
      'Haz clic en cualquier experiencia abajo para ver opciones de visita, precios orientativos y disponibilidad en vivo.',
    affiliateDisclosureStrong: 'Divulgación de Afiliados:',
    curatedBodyDisclosure:
      'Podemos recibir una comisión por reservas cualificadas mediante nuestros enlaces salientes sin coste adicional para ti.',
    readDisclosureBtn: 'Leer Divulgación',
    noAttractionsMatch: 'No hay atracciones que coincidan con "{query}" en {city}.',
    noExperiencesCategory: 'No se encontraron experiencias en esta categoría.',
    showAllExperiencesBtn: 'Ver Todas las Experiencias',
    flexibleEntryLabel: 'Entrada Flexible',
    timedEntryLabel: 'Hora Reservada',
    standardAdultTicket: 'Entrada Estándar Adulto',
    perAdultUnit: '/ adulto',
    selectTicketsBtn: 'Elegir Entradas',
    ticketOptionsHeading: 'Opciones de Entradas y Socios',
    whyBookHeading: 'Por qué reservar entradas sin colas para {attraction}',
    whyBookCityHeading: 'Por qué reservar entradas sin colas en {city}',
    whyBookPoints: [
      {
        title: 'Evita las colas de taquilla',
        body: 'Reserva acceso prioritario móvil online en lugar de esperar en taquillas presenciales.',
      },
      {
        title: 'Compara tarifas oficiales',
        body: 'Consulta precios Estándar, con Audioguía y Visita Guiada de socios autorizados sin cargos ocultos.',
      },
      {
        title: 'Entrega QR móvil al instante',
        body: 'Recibe tu billete digital de inmediato y escanéalo directamente desde tu smartphone.',
      },
      {
        title: 'Cancelación flexible',
        body: 'Muchas entradas incluyen cancelación gratuita hasta 24 horas antes mostrada antes del pago.',
      },
    ],
    visitorInfoHeading: 'Información y Consejos para Visitantes',
    visitorInfoLocationLabel: 'Destino',
    visitorInfoEntryLabel: 'Formato de Entrada',
    visitorInfoHoursLabel: 'Horario y Acceso',
    visitorInfoDurationLabel: 'Duración Sugerida',
    visitorInfoTipLabel: 'Consejo de Visita',
    visitorInfoTipText:
      'Llega 15–20 minutos antes para el control de seguridad, guarda tu código QR sin conexión al 100% de brillo, lleva mochila pequeña y porta documento de identidad para tarifas reducidas.',
    timedHoursNote:
      'Las franjas horarias disponibles aparecen en vivo en el Paso 1 arriba.',
    relatedHeading: 'Entradas Populares en {city}',
    cityTipsHeading: 'Información y Consejos para Visitar {city}',
    cityTipsBody:
      'Planifica tu visita a {city} alrededor de lugares como {landmark} reservando entradas con hora fija y pases sin colas entre {count} experiencias verificadas con acceso QR móvil.',
    exploreOtherCitiesHeading: 'Explorar Otras Ciudades Populares',
    categories: {
      All: 'Todas',
      'Skip-the-Line': 'Sin Colas',
      Museums: 'Museos',
      'Events & Tours': 'Eventos y Tours',
      'City Passes': 'Pases de Ciudad',
    },
    entryTypes: {
      'Skip-the-Line Mobile Ticket': 'Entrada Móvil Sin Colas',
      'Timed Mobile Entry': 'Entrada Móvil con Hora Fija',
      'Flexible Open-Entry Ticket': 'Entrada Flexible de Horario Abierto',
      'Flexible Digital Pass': 'Pase Digital Flexible',
      'Timed Multi-Attraction Pass': 'Pase Multi-Atracción con Hora',
      'Guided Tour / Audio Guide': 'Visita guiada / Audioguía',
    },
    durations: {
      '30 mins': '30 min',
      '40 mins': '40 min',
      '45 mins': '45 min',
      '1 hour': '1 hora',
      '1.2 hours': '1,2 horas',
      '1.5 hours': '1,5 horas',
      '2 hours': '2 horas',
      '2.5 hours': '2,5 horas',
      '3 hours': '3 horas',
      '3.5 hours': '3,5 horas',
      '4 hours': '4 horas',
      '4.5 hours': '4,5 horas',
      '5 hours': '5 horas',
      '5.5 hours': '5,5 horas',
      '6 hours': '6 horas',
      '7 hours': '7 horas',
      '7.5 hours': '7,5 horas',
      '8 hours': '8 horas',
      '8.5 hours': '8,5 horas',
      '9 hours': '9 horas',
      '9.5 hours': '9,5 horas',
      '10 hours': '10 horas',
      '10.5 hours': '10,5 horas',
      '10–11 hrs': '10–11 horas',
      '11 hours': '11 horas',
      '12 hours': '12 horas',
      '13–14 hrs': '13–14 horas',
      '14 hours': '14 horas',
      'Half day': 'Medio día',
      'Full day': 'Día completo',
      '24 hours': '24 horas',
      '24–48 hrs': '24–48 horas',
      '48 hours': '48 horas',
      '72 hours': '72 horas',
      '1 day valid': 'Válido 1 día',
      '2 days valid': 'Válido 2 días',
      '3 days valid': 'Válido 3 días',
      '5 days valid': 'Válido 5 días',
      '9 days valid': 'Válido 9 días',
      '60 days valid': 'Válido 60 días',
      '1 year valid': 'Válido 1 año',
    },
    durationBadgeMap: {
      '30 mins': '30 min',
      '40 mins': '40 min',
      '45 mins': '45 min',
      '1 hour': '1 hora',
      '1.2 hours': '1,2 horas',
      '1.5 hours': '1,5 horas',
      '2 hours': '2 horas',
      '2.5 hours': '2,5 horas',
      '3 hours': '3 horas',
      '3.5 hours': '3,5 horas',
      '4 hours': '4 horas',
      '4.5 hours': '4,5 horas',
      '5 hours': '5 horas',
      '5.5 hours': '5,5 horas',
      '6 hours': '6 horas',
      '7 hours': '7 horas',
      '7.5 hours': '7,5 horas',
      '8 hours': '8 horas',
      '8.5 hours': '8,5 horas',
      '9 hours': '9 horas',
      '9.5 hours': '9,5 horas',
      '10 hours': '10 horas',
      '10.5 hours': '10,5 horas',
      '10–11 hrs': '10–11 horas',
      '11 hours': '11 horas',
      '12 hours': '12 horas',
      '13–14 hrs': '13–14 horas',
      '14 hours': '14 horas',
      'Half day': 'Medio día',
      'Full day': 'Día completo',
      '24 hours': '24 horas',
      '24–48 hrs': '24–48 horas',
      '48 hours': '48 horas',
      '72 hours': '72 horas',
      '1 day valid': '1 día válido',
      '2 days valid': '2 días válido',
      '3 days valid': '3 días válido',
      '5 days valid': '5 días válido',
      '9 days valid': '9 días válido',
      '60 days valid': '60 días válido',
      '1 year valid': '1 año válido',
    },
    suggestedDurationPrefix: 'Duración sugerida:',
  },
  modal: {
    closeAriaLabel: 'Cerrar selección de entradas para {title}',
    concessionNotice:
      'La tarifa online cubre la Entrada Estándar de Adulto verificada. Los descuentos para estudiantes o personas con discapacidad (donde el recinto los ofrezca) requieren documento de identidad o carné acreditativo válido en la entrada.',
    step1Heading: 'PASO 1 • ELIGE FECHA Y HORA',
    flexibleOpenHourEntry: 'Entrada flexible dentro del horario',
    timedEntrySlots: 'Horarios de entrada disponibles',
    selectVisitDateAria: 'Seleccionar fecha de visita para {title}',
    hideCalendar: 'Ocultar Calendario ▴',
    changeDate: 'Cambiar Fecha ▾',
    flexibleEntryStatus:
      'Entrada Flexible • Abierto hasta las {openUntil} (Última entrada: {lastEntry})',
    noFixedSlotRequired: 'No requiere franja horaria fija',
    noAvailabilityDate: 'Sin disponibilidad para esta fecha',
    openUntilLabel: 'Abierto hasta las {openUntil} (Última entrada: {lastEntry})',
    closedWeekdayReason: 'Recinto cerrado los {dayName}',
    soldOutDateReason: 'Agotado para esta fecha',
    lastEntryPassedReason:
      'La última entrada de hoy ({lastEntry}) ya ha pasado',
    selectNextAvailableDate: 'Elegir Próxima Fecha Disponible ({date})',
    availableTimesOn: 'Horarios disponibles el',
    noSlotsRemainingTodayBadge: 'Sin turnos restantes hoy ({date})',
    soldOutOnBadge: 'Agotado el {date}',
    sellingFastBadge: 'Últimas plazas el {date} · {open} disponibles{soldOutSuffix}',
    soldOutSuffix: ' · {count} agotados',
    availableSlotsBadge: 'Disponible el {date} · {open} horarios',
    noAvailabilitySlot: '— Sin disponibilidad',
    soldOutSlotTitle: 'Agotado — No hay plazas disponibles en esta hora',
    noRemainingSlotsTodayMsg:
      'No quedan turnos hoy — elige otra fecha',
    noRemainingSlotsDateMsg:
      'No quedan turnos el {date} — elige otra fecha',
    selectTomorrowBtn: 'Elegir Mañana ({date})',
    selectNextDayBtn: 'Elegir Día Siguiente',
    step2Heading: 'PASO 2 • ELIGE TIPO DE ENTRADA',
    perAdultShort: '/ adulto',
    numberOfAdultsHeading: 'Número de Adultos',
    adultsSubtitle: 'Entrada Estándar Adulto · {entryType}',
    decreaseAdultsAria: 'Reducir adultos para {title}',
    increaseAdultsAria: 'Aumentar adultos para {title}',
    adultSingular: 'Adulto',
    adultPlural: 'Adultos',
    orderSummaryHeading: 'Resumen del Pedido',
    lowestVerifiedPrice: 'Tarifa Oficial de Socio:',
    ticketTypeLabel: 'Tipo de Entrada',
    visitDateAndEntryLabel: 'Fecha y Acceso',
    dateAndTimeLabel: 'Fecha y Hora',
    flexibleShort: 'Flexible (Últ. entrada {lastEntry})',
    noSlotsLeftTodayShort: 'Sin horarios hoy',
    noAvailabilityShort: 'Sin disponibilidad',
    adultsLabel: 'Adultos',
    totalPriceLabel: 'Total',
    chargedInPartnerCurrency: '{currency} · Cobrado en moneda del socio',
    estimateInLabel: '',
    convertCurrencyAria: '',
    approxPrefix: '',
    currencyDisclaimer:
      'Precio orientativo 2026 · Tarifas en vivo y condiciones finales confirmadas en la web del socio.',
    directPartnerCheckout: 'Pago Directo en Socio Oficial:',
    paymentMethods: {
      card: 'Tarjeta',
      apple_pay: 'Apple Pay',
      google_pay: 'Google Pay',
      paypal: 'PayPal',
    },
    selectDateToBook: 'Elegir {date} para Reservar',
    selectTomorrowToBook: 'Elegir Mañana ({date}) para Reservar',
    selectNextDayToBook: 'Elegir Día Siguiente para Reservar',
    continueToPayment: 'Continuar al Pago Oficial del Socio →',
    priceFromLabel: 'Desde',
    finalPricePartnerNote:
      'Los precios finales se confirman directamente en el pago del socio.',
    yourTicketHeading: 'TU ENTRADA',
    yourTicketGuide:
      'Tu entrada seleccionada aparece PRIMERA en la parte superior de la página del socio — con fecha y personas ya listas.',
    officialBookingPartnerLabel: 'Socio Oficial de Reservas:',
    partnerCheckoutHeading: 'Pago Seguro con Socio Oficial',
    partnerCheckoutReassurance:
      'Completarás tu pago de forma segura a través de nuestro Socio Oficial (GetYourGuide / Tiqets / Klook). Mismo precio oficial, cero cargos extra y entrada móvil al instante.',
    acceptedPaymentMethodsAria: 'Métodos de pago aceptados',
    redirectTitle: 'Redirección al Pago Seguro del Socio',
    redirectResponsibilityMessage:
      'Estás siendo redirigido a la página de pago segura de nuestro socio oficial. El procesamiento del pago y la responsabilidad de la transacción corresponden exclusivamente al proveedor asociado.',
    redirectCountdownNote:
      'Redirección automática en {seconds} s — o pulsa Continuar.',
    redirectReadyNote: 'El entorno de pago seguro del socio está listo.',
    redirectContinueBtn: 'Continuar',
    redirectCancelBtn: 'Cancelar',
    trustInstantTicket: 'Entrada Digital Instantánea',
    trustOfficialCheckout: 'Pasarela Oficial del Socio',
    trustFreeCancellation: 'Cancelación Gratuita (24h)',
    authorizedMerchantNotice:
      'Comercio Autorizado: {partner}. El procesamiento del pago, emisión de entradas, cancelaciones y reembolsos los gestiona directamente {partner}.',
    options: {
      fastTrackLabel: 'Entrada Sin Colas',
      fastTrackSummary: 'Ticket QR móvil directo sin colas en taquilla',
      fastTrackAudioLabel: 'Sin Colas + Audioguía',
      fastTrackAudioSummary:
        'Acceso rápido más audioguía autoguiada en tu teléfono',
      fastTrackGuidedLabel: 'Sin Colas + Guía en Vivo',
      fastTrackGuidedSummary:
        'Acceso prioritario en grupo liderado por un historiador local',
      openEntryLabel: 'Entrada Abierta Flexible',
      openEntrySummary:
        'Accede en cualquier momento dentro del horario con QR instantáneo',
      timedEntryLabel: 'Entrada Móvil con Hora',
      timedEntrySummary: 'Franja horaria confirmada con código QR al instante',
      entryAudioLabel: 'Entrada + Audioguía Digital',
      entryAudioSummary: 'Comentarios destacados seleccionados en tu smartphone',
      smallGroupLabel: 'Visita Guiada en Grupo Reducido',
      smallGroupSummary:
        'Entrada sin colas con experto en historia y arte en directo',
      standardAccessLabel: 'Acceso Estándar',
      standardAccessSummary:
        'Plaza reservada con tarifas oficiales de socios',
      flexibleRescheduleLabel: 'Cambio de Hora Flexible',
      flexibleRescheduleSummary:
        'Cambia la fecha u hora hasta 2 horas antes del inicio',
      priorityVipLabel: 'Prioritario / Mejor Vista',
      priorityVipSummary: 'Asientos mejorados o embarque prioritario',
      standardPassLabel: 'Pase Digital Estándar',
      standardPassSummary: 'Pase QR instantáneo válido en los monumentos incluidos',
      passPlusTransitLabel: 'Pase + Audioguía Urbana',
      passPlusTransitSummary:
        'Incluye rutas a pie digitales y mapas offline de la ciudad',
      extendedPassLabel: 'Validez Ampliada (+1 Día)',
      extendedPassSummary: 'Un día completo adicional para explorar sin prisas',
    },
  },
  calendar: {
    weekdays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    selectVisitDateHeading: 'Seleccionar Fecha de Visita',
    closeCalendarAria: 'Cerrar calendario',
    previousMonthAria: 'Mes anterior',
    nextMonthAria: 'Mes siguiente',
    today: 'Hoy',
    tomorrow: 'Mañana',
    nextSaturday: 'Próximo Sábado',
    selectedLabel: 'Seleccionada:',
    selectVisitDateInCity: 'Fecha de Visita en {city}:',
    hideCalendar: 'Ocultar Calendario',
    fullCalendar: 'Calendario Completo',
  },
  faq: {
    heading: 'Preguntas Frecuentes',
    items: [
      {
        question: '¿Estas entradas son tarifa Estándar Adulto? ¿Hay tarifas reducidas?',
        answer: 'Nuestros enlaces de socios cubren Entradas Estándar de Adulto verificadas con confirmación inmediata. Cuando un monumento ofrece tarifas reducidas para estudiantes o personas con discapacidad, es obligatorio presentar identificación o carné oficial vigente en el acceso.',
      },
      {
        question: '¿Recibiré mis entradas inmediatamente en mi teléfono?',
        answer: 'Sí. Justo tras completar tu compra en el checkout oficial del socio, recibirás tu entrada QR digital por correo electrónico y en tu móvil para escanearla directamente en la entrada sin imprimir.',
      },
      {
        question: '¿Cómo funcionan los precios y la disponibilidad?',
        answer: 'Los precios orientativos reflejan tarifas oficiales de nuestros socios autorizados, donde puedes consultar la disponibilidad real y el acceso móvil instantáneo.',
      },
      {
        question: '¿Cómo elijo entre Sin Colas, Audioguía o Tour Guiado?',
        answer: 'Abre cualquier atracción, elige tu fecha y franja horaria en el Paso 1 y selecciona Acceso Rápido, Audioguía Digital o Tour Guiado en Vivo en el Paso 2 antes de pagar.',
      },
      {
        question: '¿Quién gestiona los pagos, cancelaciones y reembolsos?',
        answer: 'BuySmartTickets.com es una guía independiente de comparación y afiliación. El pago seguro, la emisión de entradas y cualquier cambio o reembolso los gestiona directamente el socio oficial indicado antes del pago.',
      },
    ],
  },
  cookies: {
    ariaLabel: 'Preferencias de cookies',
    message:
      'Usamos cookies esenciales y de referencia para asegurar la navegación y mostrar las tarifas oficiales vigentes de nuestros socios.',
    cookiePolicy: 'Política de Cookies',
    privacyPolicy: 'Política de Privacidad',
    cookieSettingsBtn: 'Configuración de Cookies',
    essentialOnly: 'Solo Esenciales',
    acceptContinue: 'Aceptar Todas',
    modalTitle: 'Configuración de Cookies',
    modalSubtitle:
      'Gestiona tus preferencias de privacidad en BuySmartTickets.com. Las cookies estrictamente necesarias y de referencia de socios están siempre activas.',
    closeSettingsAriaLabel: 'Cerrar configuración de cookies',
    essentialTitle: 'Cookies Estrictamente Necesarias',
    essentialAlwaysActive: 'Siempre Activas',
    essentialDescription:
      'Imprescindibles para la funcionalidad del sitio (idioma, fecha, selección de entradas, seguridad) y el seguimiento técnico de referencia hacia el socio oficial.',
    analyticsTitle: 'Cookies de Estadísticas / Analytics (Opcionales)',
    analyticsDescription:
      'Se utilizan mediante Google Analytics 4 (Consent Mode v2). Si las desactivas, GA4 funciona en modo anónimo sin guardar cookies personales en tu dispositivo.',
    affiliateTitle: 'Seguimiento de Afiliados / Referencia',
    affiliateDescription:
      'Incluido en Estrictamente Necesarias: indispensable para la funcionalidad del sitio y la atribución técnica de tu reserva al socio oficial sin cargos extra.',
    toggleOnLabel: 'Activadas',
    toggleOffLabel: 'Modo anónimo',
    acceptAllBtn: 'Aceptar Todas',
    savePreferencesBtn: 'Guardar Opciones',
  },
  legal: {
    modalHeading: 'BuySmartTickets.com — Políticas Legales y Cumplimiento',
    closeAriaLabel: 'Cerrar políticas legales',
    closeBtn: 'Cerrar',
    effectiveDate: 'Vigente: Diciembre 2026 · buysmarttickets.com',
    tabs: {
      disclaimer: 'Aviso Legal y de Afiliados',
      privacy: 'Política de Privacidad (RGPD)',
      cookies: 'Política de Cookies',
      terms: 'Condiciones de Uso',
    },
    disclaimer: {
      heading: 'Rol Exclusivo de Afiliación y Responsabilidad de Terceros',
      p1Lead: 'BuySmartTickets.com opera',
      p1Body:
        'exclusivamente como guía independiente de selección y referencia de afiliados. Mediante investigación propia seleccionamos entradas sin colas, pases y tours, conectando a los viajeros directamente con pasarelas autorizadas con tarifas oficiales de socios. Los precios finales de las entradas y su disponibilidad se determinan dinámicamente por el proveedor oficial en el momento del pago.',
      p2Strong: 'Transparencia de Selección (Directiva UE Omnibus):',
      p2Body:
        'Para cada experiencia mostramos tarifas oficiales de socios entre nuestros proveedores autorizados. Los precios finales y la disponibilidad se determinan dinámicamente en el checkout del proveedor oficial, y la selección considera la fiabilidad del pago, flexibilidad de cancelación y acuerdos comerciales, sin coste adicional.',
      p3Strong: 'Sin Venta Directa ni Organización de Eventos:',
      p3Body:
        'BuySmartTickets.com no vende entradas directamente, no organiza eventos ni procesa pagos. Toda reserva se formaliza exclusivamente entre tú y el proveedor autorizado identificado en el pago.',
      p4Strong: 'Responsabilidad Exclusiva del Proveedor:',
      p4Mid:
        'La plena responsabilidad legal y operativa de la organización, acceso, horarios, validez de entradas, atención al cliente, cancelaciones y reembolsos corresponde',
      p4End:
        'únicamente al proveedor de entradas y al organizador, nunca a BuySmartTickets.com.',
      p5Strong: 'Divulgación de Comisión de Afiliación:',
      p5Body:
        'BuySmartTickets.com percibe una tarifa de referencia cuando completas una reserva a través de nuestros enlaces salientes, sin ningún recargo en tu entrada.',
      trademarkNote:
        'Todas las marcas, nombres de monumentos y títulos pertenecen a sus respectivos propietarios.',
    },
    privacy: {
      heading: 'Política de Privacidad y Cumplimiento RGPD',
      intro:
        'Respetamos tu privacidad y solo tratamos los datos técnicos mínimos para el funcionamiento del sitio. BuySmartTickets.com no recopila ni almacena tarjetas de crédito, pasaportes o direcciones de facturación.',
      p1Strong: '1. Datos Recopilados:',
      p1Body:
        'Al buscar una ciudad o seleccionar fecha y viajeros, esas preferencias permanecen localmente en tu navegador.',
      p2Strong: '2. Pasarela de Terceros:',
      p2Body:
        'Al continuar hacia la página de pago del socio verificado, tus datos pasan a regirse por la Política de Privacidad y normativa PCI-DSS de dicho socio.',
      p3Strong: '3. Tus Derechos RGPD:',
      p3Body:
        'Según el Reglamento General de Protección de Datos (RGPD), tienes derecho de acceso, rectificación, limitación y supresión. Para consultas de privacidad escribe a',
    },
    cookies: {
      heading: 'Política de Cookies y Atribución Requerida',
      p1Strong: 'Cookies Esenciales de Sesión y Atribución (Obligatorias):',
      p1Body:
        'Estrictamente necesarias para conservar tu destino, fecha, número de entradas y un identificador anónimo de referencia (28–45 días) para mantener el servicio 100% gratuito.',
      p2Strong: 'Cookies Analíticas de Rendimiento:',
      p2Body:
        'Nos ayudan a mejorar la usabilidad y la demanda por ciudad sin almacenar datos personales ni bancarios.',
      p3Start: 'Puedes elegir entre',
      p3Accept: 'Aceptar Todas',
      p3Or: 'o',
      p3Essential: 'Solo Esenciales',
      p3End:
        'en cualquier momento desde Configuración de Cookies en el pie de página.',
    },
    terms: {
      heading: 'Condiciones de Uso, Precios y Cancelaciones',
      p1Strong: '1. Exactitud de Precios y Disponibilidad:',
      p1Body:
        'Los precios mostrados en BuySmartTickets.com son orientativos para 2026. Todos los precios finales, la disponibilidad y las franjas horarias se determinan dinámicamente por el proveedor oficial en el checkout antes de pagar.',
      p2Strong: '2. Cancelaciones y Reembolsos:',
      p2Body:
        'Los plazos de cancelación (como cancelación gratuita 24h) los fija cada operador y aparecen claramente en la pantalla de pago del socio.',
      p3Strong: '3. Organización y Limitación de Responsabilidad:',
      p3Body:
        'BuySmartTickets.com actúa estrictamente como servicio de referencia. Toda responsabilidad operativa, cierres de recintos o cancelaciones meteorológicas recae en el proveedor y organizador local.',
    },
  },
  descriptionTemplates: {
    passValidity: [
      'Actívalo digitalmente en tu móvil durante {range} y visita los espacios incluidos en {city} a tu ritmo antes de las {lastEntry}.',
      'Disfruta de entrada abierta flexible válida durante {range} (abierto hasta las {openUntil}) sin horario rígido de salida.',
    ],
    flexibleOpen: [
      'Presenta tu ticket QR en cualquier momento dentro del horario hasta las {openUntil} (última entrada {lastEntry}) y calcula unos {range} en el recinto.',
      'La entrada abierta flexible te permite llegar antes de las {lastEntry}, con una duración media de {range}.',
    ],
    eventsAndTours: [
      'Selecciona tu hora de salida preferida para el registro móvil y reserva alrededor de {range} para la experiencia completa.',
      'Tu bono digital confirma la hora de salida y punto de encuentro, con una duración aproximada de {range}.',
    ],
    timedEntry: [
      'Confirma tu franja horaria online para una llegada fluida; la mayoría dedica {range} en el interior.',
      'Calcula aproximadamente {range} para tu visita y presenta tu código QR directamente en el acceso con hora.',
    ],
    rangePhrases: {
      '30 mins': '30 minutos',
      '40 mins': '40 minutos',
      '45 mins': '45 minutos',
      '1 hour': '1 hora',
      '1.2 hours': '1 hora y 15 minutos',
      '1.5 hours': '1,5 horas',
      '2 hours': '2 horas',
      '2.5 hours': '2,5 horas',
      '3 hours': '3 horas',
      '3.5 hours': '3,5 horas',
      '4 hours': '4 horas',
      '4.5 hours': '4,5 horas',
      '5 hours': '5 horas',
      '5.5 hours': '5,5 horas',
      '6 hours': '6 horas',
      '7 hours': '7 horas',
      '7.5 hours': '7,5 horas',
      '8 hours': '8 horas',
      '8.5 hours': '8,5 horas',
      '9 hours': '9 horas',
      '9.5 hours': '9,5 horas',
      '10 hours': '10 horas',
      '10.5 hours': '10,5 horas',
      '10–11 hrs': '10–11 horas',
      '11 hours': '11 horas',
      '12 hours': '12 horas',
      '13–14 hrs': '13–14 horas',
      '14 hours': '14 horas',
      'Half day': 'medio día',
      'Full day': 'un día completo',
      '24 hours': '24 horas',
      '24–48 hrs': '24–48 horas',
      '48 hours': '48 horas',
      '72 hours': '72 horas',
      '1 day valid': '1 día de validez',
      '2 days valid': '2 días de validez',
      '3 days valid': '3 días de validez',
      '5 days valid': '5 días de validez',
      '9 days valid': '9 días de validez',
      '60 days valid': '60 días de validez',
      '1 year valid': '1 año de validez',
    },
  },
};

export const ES_CITIES: Record<string, TranslatedCitySeed> = {
  athens: {
    name: 'Atenas',
    country: 'Grecia',
    landmark: 'Acrópolis y Partenón',
    tagline:
      'Evita las colas en la Acrópolis y el Partenón, explora el Museo de la Acrópolis y el Ágora Antigua o combina monumentos con el Athens Combo Pass.',
    cityPageIntro:
      'Desde templos de mármol clásicos y tesoros micénicos hasta puestas de sol en Cabo Sunión y excursiones a Delfos, compara entradas móviles en 16 experiencias en Atenas.',
  },
  istanbul: {
    name: 'Estambul',
    country: 'Turquía',
    landmark: 'Santa Sofía y Bósforo',
    tagline:
      'Reserva acceso prioritario a Santa Sofía, la Cisterna Basílica y el Palacio Topkapi o desbloquea más de 100 lugares con el Istanbul 3-Day City Pass.',
    cityPageIntro:
      'Descubre mosaicos bizantinos, palacios otomanos, ceremonias de derviches giróvagos y cruceros al atardecer por el Bósforo con entradas móviles de socios oficiales.',
  },
  london: {
    name: 'Londres',
    country: 'Reino Unido',
    landmark: 'Big Ben y Puente de Westminster',
    tagline:
      'Consigue acceso rápido para el London Eye, la Torre de Londres, la Abadía de Westminster y cruceros por el Támesis o ahorra con el London Go City Pass.',
    cityPageIntro:
      'Combina palacios reales como Hampton Court y Kensington con el mirador de The Shard a 310 m, el Museo Británico, los estudios de Harry Potter y excursiones a Windsor en 16 experiencias en Londres.',
  },
  paris: {
    name: 'París',
    country: 'Francia',
    landmark: 'Torre Eiffel y Louvre',
    tagline:
      'Salta las colas en la Torre Eiffel, el Museo del Louvre, el Palacio de Versalles, el Museo de Orsay y las Catacumbas, o disfruta de Montmartre y cruceros por el Sena.',
    cityPageIntro:
      'Desde las vidrieras de Sainte-Chapelle, Disneyland París y el Moulin Rouge hasta excursiones a Giverny, el Valle del Loira, Champaña y Mont Saint-Michel, compara 16 experiencias seleccionadas en París.',
  },
  rome: {
    name: 'Roma',
    country: 'Italia',
    landmark: 'Coliseo y Vaticano',
    tagline:
      'Evita las filas en el Coliseo, Museos Vaticanos y Capilla Sixtina, Panteón y Galería Borghese o combina atracciones con el Pase de Roma y Vaticano 72h.',
    cityPageIntro:
      'Desde recorridos subterráneos por el Foro Romano y la Cúpula de San Pedro hasta el Ara Pacis y Tívoli, reserva entradas en Roma de socios oficiales con entrada instantánea.',
  },
  barcelona: {
    name: 'Barcelona',
    country: 'España',
    landmark: 'Sagrada Família y Park Güell',
    tagline:
      'Reserva entrada con hora para Sagrada Família, Park Güell, Casa Batlló y Sant Pau Modernista, o combina monumentos y metro con un pase de 3 días.',
    cityPageIntro:
      'Compara entradas 2026 en Barcelona para iconos de Gaudí, Museo Picasso, Fundació Joan Miró, teleférico de Montjuïc, Montserrat y el Museo del FC Barcelona.',
  },
  amsterdam: {
    name: 'Ámsterdam',
    country: 'Países Bajos',
    landmark: 'Rijksmuseum y Canales',
    tagline:
      'Reserva acceso con hora al Museo Van Gogh, Rijksmuseum, Palacio Real y Heineken Experience o navega por los canales con el Amsterdam All-Inclusive Pass.',
    cityPageIntro:
      'Combina maestros holandeses del Siglo de Oro y arte callejero en Moco con cruceros nocturnos acristalados y molinos de Zaanse Schans.',
  },
  venice: {
    name: 'Venecia',
    country: 'Italia',
    landmark: 'Gran Canal y San Marcos',
    tagline:
      'Evita colas en el Palacio Ducal y la Basílica de San Marcos, pasea en góndola por el Gran Canal o viaja libremente con el Pase Vaporetto y Turbopass.',
    cityPageIntro:
      'Explora las galerías de la Accademia, el teatro La Fenice y las islas de Murano, Burano y Torcello con entradas móviles instantáneas.',
  },
  florence: {
    name: 'Florencia',
    country: 'Italia',
    landmark: 'Duomo y Galería Uffizi',
    tagline:
      'Disfruta de entrada prioritaria a la Galería Uffizi, la Academia (David de Miguel Ángel) y la Cúpula de Brunelleschi o accede a todo con el Pase Digital de Florencia.',
    cityPageIntro:
      'Visita el Palacio Pitti, los Jardines de Bóboli, Santa Croce y las Capillas de los Médici o descubre la Toscana con catas de vino en Chianti.',
  },
  madrid: {
    name: 'Madrid',
    country: 'España',
    landmark: 'Museo del Prado y Palacio Real',
    tagline:
      'Salta las colas en el Museo del Prado, Palacio Real de Madrid y Reina Sofía o recorre el Triángulo del Arte con el Pase Paseo del Arte.',
    cityPageIntro:
      'Combina obras maestras de Goya, Velázquez y Picasso con el Tour Bernabéu, espectáculos de flamenco y excursiones a Toledo y Segovia.',
  },
  vienna: {
    name: 'Viena',
    country: 'Austria',
    landmark: 'Palacio Schönbrunn y Belvedere',
    tagline:
      'Accede al Palacio de Schönbrunn, Belvedere Superior (El Beso de Klimt) y Museo de Sisi en Hofburg o visita más de 90 lugares con la Vienna PASS 2 Días.',
    cityPageIntro:
      'Disfruta conciertos de Mozart y Strauss en el edificio del Musikverein, Albertina, la Noria del Prater y escapadas al valle del Wachau con e-tickets.',
  },
  prague: {
    name: 'Praga',
    country: 'República Checa',
    landmark: 'Castillo de Praga y Puente de Carlos',
    tagline:
      'Consigue acceso prioritario al Castillo de Praga, Reloj Astronómico y Barrio Judío o combina cruceros y transporte con el Prague Visitor Pass.',
    cityPageIntro:
      'Camina por el Puente de Carlos tras una cena en barco por el Moldava, visita el Palacio Lobkowicz y el Museo Mucha o viaja a Český Krumlov.',
  },
  lisbon: {
    name: 'Lisboa',
    country: 'Portugal',
    landmark: 'Torre de Belém y Jerónimos',
    tagline:
      'Explora el Monasterio de los Jerónimos, la Torre de Belém, el Oceanário de Lisboa y el Palacio da Pena en Sintra o viaja gratis con la Lisboa Card 48h.',
    cityPageIntro:
      'Combina arquitectura manuelina UNESCO, el Museo del Azulejo, veleros al atardecer por el Tajo y noches de Fado en Alfama con tarifas oficiales de socios.',
  },
  berlin: {
    name: 'Berlín',
    country: 'Alemania',
    landmark: 'Puerta de Brandeburgo e Isla de los Museos',
    tagline:
      'Sube a la Torre de TV de Berlín, recorre los museos UNESCO de la Isla de los Museos y desbloquea transporte con la Berlin WelcomeCard 72h.',
    cityPageIntro:
      'Admira el busto de Nefertiti en el Neues Museum, el Museo de la RDA, cruceros por el Spree y el Palacio de Sanssouci en Potsdam.',
  },
  munich: {
    name: 'Múnich',
    country: 'Alemania',
    landmark: 'Neuschwanstein y Residenz',
    tagline:
      'Reserva tours al Castillo de Neuschwanstein, la Residenz de Múnich, Palacio de Nymphenburg y Allianz Arena o agrupa todo con el Munich Turbopass.',
    cityPageIntro:
      'Explora tesoros reales bávaros, el Deutsches Museum, visitas al Memorial de Dachau y vistas desde la Torre Olímpica con tarifas oficiales de socios.',
  },
  milan: {
    name: 'Milán',
    country: 'Italia',
    landmark: 'Duomo de Milán y Última Cena',
    tagline:
      'Sube a las terrazas del Duomo de Milán, contempla La Última Cena de Da Vinci y visita San Siro o combina metro y museos con el Pase Milán 48h.',
    cityPageIntro:
      'Descubre el Teatro alla Scala, la Pinacoteca Ambrosiana, aperitivos en los canales Navigli y cruceros por el Lago de Como.',
  },
  edinburgh: {
    name: 'Edimburgo',
    country: 'Escocia, RU',
    landmark: 'Castillo de Edimburgo y Royal Mile',
    tagline:
      'Reserva tu entrada al Castillo de Edimburgo, Palacio de Holyroodhouse y el Yate Real Britannia o combínalos con el Royal Edinburgh 48h Ticket.',
    cityPageIntro:
      'Explora las Bóvedas Subterráneas, destilerías de whisky escocés en la Royal Mile o escapadas a las Tierras Altas y el Lago Ness.',
  },
  dublin: {
    name: 'Dublín',
    country: 'Irlanda',
    landmark: 'Book of Kells y Guinness',
    tagline:
      'Reserva tu hora en la Guinness Storehouse, el Libro de Kells en Trinity College y la Destilería Jameson o ahorra en 35+ sitios con el Dublin Go City Pass.',
    cityPageIntro:
      'Explora el Castillo de Dublín, la Catedral de San Patricio, el Museo EPIC y excursiones a los Acantilados de Moher con tickets QR.',
  },
  budapest: {
    name: 'Budapest',
    country: 'Hungría',
    landmark: 'Parlamento y Balneario Széchenyi',
    tagline:
      'Relájate en los baños termales Széchenyi y Gellért, visita el Parlamento Húngaro y navega por el Danubio con la Budapest Card Oficial.',
    cityPageIntro:
      'Combina el Bastión de los Pescadores, la cúpula de San Esteban y el Castillo de Buda con cenas en barco por el Danubio iluminado.',
  },
  krakow: {
    name: 'Cracovia',
    country: 'Polonia',
    landmark: 'Castillo de Wawel y Minas de Sal',
    tagline:
      'Reserva tours sin colas a las Minas de Sal de Wieliczka, la Fábrica de Schindler y el Castillo Real de Wawel o accede a 35+ museos con el Kraków City Pass.',
    cityPageIntro:
      'Combina la Basílica de Santa María, visitas guiadas a Auschwitz-Birkenau, cruceros por el Vístula y excursiones a Zakopane.',
  },
  santorini: {
    name: 'Santorini',
    country: 'Grecia',
    landmark: 'Caldera de Oia y Akrotiri',
    tagline:
      'Explora la antigua Akrotiri, navega por la Caldera en catamarán al atardecer y cata vinos volcánicos con el Pase Patrimonial de 3 Sitios.',
    cityPageIntro:
      'Descubre frescos de la Edad del Bronce, aguas termales volcánicas, miradores de Oia y bodegas cicládicas con reserva móvil instantánea.',
  },
  dubrovnik: {
    name: 'Dubrovnik',
    country: 'Croacia',
    landmark: 'Murallas y Teleférico',
    tagline:
      'Recorre las icónicas Murallas de Dubrovnik, sube en el teleférico del Monte Srđ y visita el Palacio del Rector con el Dubrovnik City Pass.',
    cityPageIntro:
      'Navega en kayak alrededor de la isla de Lokrum, visita el Fuerte Lovrijenac, las islas Elafiti o realiza excursiones por la costa adriática.',
  },
  copenhagen: {
    name: 'Copenhague',
    country: 'Dinamarca',
    landmark: 'Jardines Tivoli y Nyhavn',
    tagline:
      'Disfruta acceso rápido en los Jardines de Tivoli, las Joyas de la Corona en Rosenborg y canales de Nyhavn con la Copenhagen Card Discover.',
    cityPageIntro:
      'Visita el Palacio de Christiansborg, el Museo Louisiana de Arte Moderno, Glyptoteket y el Castillo de Kronborg con entradas digitales.',
  },
  seville: {
    name: 'Sevilla',
    country: 'España',
    landmark: 'Real Alcázar y Catedral',
    tagline:
      'Salta las colas en el Real Alcázar, la Catedral de Sevilla y La Giralda y Setas de Sevilla o combina monumentos con el Seville Digital Pass.',
    cityPageIntro:
      'Vive espectáculos íntimos de flamenco en Triana, Casa de Pilatos, cruceros por el Guadalquivir y excursiones a la Mezquita de Córdoba.',
  },
  'new-york': {
    name: 'Nueva York',
    country: 'Estados Unidos',
    landmark: 'Empire State y MoMA',
    tagline:
      'Acceso rápido al Empire State Building, SUMMIT One Vanderbilt, Top of the Rock y Estatua de la Libertad o ahorra hasta un 40% con New York CityPASS.',
    cityPageIntro:
      'Combina MoMA, The Met y el Museo del 11-S con Edge Hudson Yards, paseos por Central Park y musicales de Broadway con tarifas oficiales de socios.',
  },
  tokyo: {
    name: 'Tokio',
    country: 'Japón',
    landmark: 'Shibuya Sky y teamLab',
    tagline:
      'Reserva entradas con hora para teamLab Planets, SHIBUYA SKY, Tokyo Skytree y Tokyo DisneySea o viaja sin límites con el Tokyo Subway 72h Pass.',
    cityPageIntro:
      'Explora teamLab Borderless, paseos culturales por Sensō-ji, el Museo Nacional de Tokio y excursiones al Monte Fuji con bonos digitales.',
  },
  dubai: {
    name: 'Dubái',
    country: 'EAU',
    landmark: 'Burj Khalifa y Museo del Futuro',
    tagline:
      'Sube a Burj Khalifa At the Top, entra al Museo del Futuro y Dubai Frame o agrupa safaris por el desierto con el Dubai Go City Explorer Pass.',
    cityPageIntro:
      'Combina The View at The Palm, el parque acuático Aquaventure, Miracle Garden y cenas en barco por Dubai Marina con tarifas oficiales de socios.',
  },
  singapore: {
    name: 'Singapur',
    country: 'Singapur',
    landmark: 'Gardens by the Bay y Marina Bay',
    tagline:
      'Visita Cloud Forest en Gardens by the Bay, Marina Bay Sands SkyPark y Universal Studios o más de 40 atracciones con el Singapore Go City Pass.',
    cityPageIntro:
      'Disfruta del Night Safari en tranvía, teleféricos de Sentosa, S.E.A. Aquarium y la Galería Nacional de Singapur con QR instantáneo.',
  },
  bangkok: {
    name: 'Bangkok',
    country: 'Tailandia',
    landmark: 'Gran Palacio y Wat Arun',
    tagline:
      'Visita el Gran Palacio y Buda Esmeralda, camina sobre Mahanakhon SkyWalk y navega por el Chao Phraya con el Bangkok Go City Pass.',
    cityPageIntro:
      'Descubre el Mercado Flotante Damnoen Saduak, el templo Wat Arun, veladas de Muay Thai y ruinas de Ayutthaya con entradas móviles.',
  },
  cairo: {
    name: 'El Cairo',
    country: 'Egipto',
    landmark: 'Pirámides de Guiza y GEM',
    tagline:
      'Reserva acceso prioritario a las Pirámides de Guiza, la Esfinge y el Gran Museo Egipcio o combínalo con cruceros por el Nilo con el Pase Todo en Uno.',
    cityPageIntro:
      'Explora las momias reales, la Ciudadela de Saladino, bazares islámicos y la Pirámide Escalonada de Saqqara con confirmación inmediata.',
  },
  sydney: {
    name: 'Sídney',
    country: 'Australia',
    landmark: 'Ópera de Sídney y Harbour Bridge',
    tagline:
      'Visita el interior de la Ópera de Sídney, sube al Harbour Bridge y cruza en ferry al Zoo de Taronga con el Sydney Go City Explorer Pass.',
    cityPageIntro:
      'Combina miradores en Sydney Tower Eye, acuario SEA LIFE, senderos costeros en Bondi y excursiones a las Montañas Azules.',
  },
  'rio-de-janeiro': {
    name: 'Río de Janeiro',
    country: 'Brasil',
    landmark: 'Cristo Redentor y Pan de Azúcar',
    tagline:
      'Sube en el tren del Corcovado al Cristo Redentor, asciende al Pan de Azúcar y recorre el Maracaná con el Pase Lo Mejor de Río.',
    cityPageIntro:
      'Explora el Museo del Mañana, la Escalinata Selarón, rutas en jeep por Tijuca y veleros por la Bahía de Guanabara con QR móvil.',
  },
  marrakech: {
    name: 'Marrakech',
    country: 'Marruecos',
    landmark: 'Jardín Majorelle y Palacio Bahía',
    tagline:
      'Salta las colas en el Jardín Majorelle, Museo YSL, Palacio Bahía y Madraza Ben Youssef o agrupa monumentos con el Pase Palacios y Jardines.',
    cityPageIntro:
      'Combina Le Jardin Secret, el museo Dar El Bacha, paseos en camello por el desierto de Agafay y excursiones al Alto Atlas.',
  },
  kyoto: {
    name: 'Kioto',
    country: 'Japón',
    landmark: 'Fushimi Inari y Kinkaku-ji',
    tagline:
      'Reserva acceso prioritario al Castillo Nijō, el tren panorámico Sagano y tours por Fushimi Inari o viaja con el Pase Ferroviario Kioto y Kansai 2 Días.',
    cityPageIntro:
      'Disfruta paseos por Gion, ceremonias auténticas de té matcha, el bosque de bambú de Arashiyama y el Parque de los Ciervos en Nara.',
  },
  'los-angeles': {
    name: 'Los Ángeles',
    country: 'Estados Unidos',
    landmark: 'Universal Studios y Getty',
    tagline:
      'Evita colas en Universal Studios Hollywood, Warner Bros. Studio Tour y el Academy Museum o agrupa parques con el Los Angeles Go City Pass.',
    cityPageIntro:
      'Explora el Observatorio Griffith, SoFi Stadium, Museo Automotriz Petersen, Getty Center y Santa Mónica con entradas digitales.',
  },
  toronto: {
    name: 'Toronto',
    country: 'Canadá',
    landmark: 'CN Tower y Museo Real de Ontario',
    tagline:
      'Disfruta las vistas desde el suelo de cristal de la CN Tower, Ripley’s Aquarium, Casa Loma y el ROM o ahorra un 38% con Toronto CityPASS.',
    cityPageIntro:
      'Combina cruceros por Harbourfront, el Salón de la Fama del Hockey y excursiones de día completo a las Cataratas del Niágara.',
  },
};
