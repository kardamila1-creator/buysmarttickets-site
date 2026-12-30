import type { LocaleCode } from '../i18n/types';

export interface TrendingTicketRef {
  cityId: string;
  attractionId: string;
  fallbackLabel: string;
}

export const TRENDING_TICKET_REFS: readonly TrendingTicketRef[] = [
  {
    cityId: 'dubai',
    attractionId: 'dubai-burj-khalifa-124',
    fallbackLabel: 'Burj Khalifa Levels 124 & 125',
  },
  {
    cityId: 'rome',
    attractionId: 'rome-colosseum-arena',
    fallbackLabel: 'Colosseum Arena Floor & Roman Forum',
  },
  {
    cityId: 'new-york',
    attractionId: 'new-york-ny-citypass',
    fallbackLabel: 'New York CityPASS',
  },
  {
    cityId: 'madrid',
    attractionId: 'madrid-bernabeu-tour',
    fallbackLabel: 'Santiago Bernabéu Stadium Tour',
  },
  {
    cityId: 'madrid',
    attractionId: 'madrid-warner-madrid',
    fallbackLabel: 'Parque Warner Madrid',
  },
  {
    cityId: 'barcelona',
    attractionId: 'barcelona-sagrada-familia',
    fallbackLabel: 'Sagrada Família Fast-Track',
  },
  {
    cityId: 'athens',
    attractionId: 'athens-acropolis-parthenon',
    fallbackLabel: 'Acropolis & Parthenon',
  },
  {
    cityId: 'paris',
    attractionId: 'paris-louvre-priority',
    fallbackLabel: 'Louvre Museum Timed Entry',
  },
] as const;

export interface TrendingSectionCopy {
  kicker: string;
  heading: string;
  subheading: string;
  viewTicketLabel: string;
}

export const TRENDING_SECTION_COPY: Record<LocaleCode, TrendingSectionCopy> = {
  en: {
    kicker: 'High-Demand Passes & Landmarks · Instant Mobile QR',
    heading: 'Trending & Most-Booked Tickets (2027)',
    subheading:
      'Jump straight to our most searched skip-the-line attraction tickets and city passes with official partner availability.',
    viewTicketLabel: 'View Ticket & Tips',
  },
  el: {
    kicker: 'Δημοφιλή Εισιτήρια & Κάρτες · Άμεσο Mobile QR',
    heading: 'Δημοφιλή & Κορυφαία Εισιτήρια (2027)',
    subheading:
      'Μεταβείτε απευθείας στα πιο περιζήτητα εισιτήρια χωρίς αναμονή και κάρτες πόλης με επίσημη διαθεσιμότητα συνεργατών.',
    viewTicketLabel: 'Δείτε Εισιτήριο & Tips',
  },
  es: {
    kicker: 'Entradas y Pases Más Buscados · QR Móvil Instantáneo',
    heading: 'Entradas Tendencia y Más Reservadas (2027)',
    subheading:
      'Accede directamente a las entradas sin colas y pases más populares con disponibilidad oficial de socios.',
    viewTicketLabel: 'Ver Entrada y Consejos',
  },
  de: {
    kicker: 'Meistgesuchte Tickets & Pässe · Sofort-QR-Code',
    heading: 'Beliebte & Meistgebuchte Tickets (2027)',
    subheading:
      'Direkt zu den gefragtesten Tickets ohne Anstehen und City-Pässen mit offizieller Partner-Verfügbarkeit.',
    viewTicketLabel: 'Ticket & Tipps ansehen',
  },
  fr: {
    kicker: 'Billets & Pass les Plus Demandés · E-Billet QR',
    heading: 'Billets Tendance & Les Plus Réservés (2027)',
    subheading:
      'Accédez directement aux billets coupe-file et pass les plus recherchés avec disponibilité partenaire officielle.',
    viewTicketLabel: 'Voir Billet & Conseils',
  },
  it: {
    kicker: 'Biglietti e Pass Più Richiesti · QR Mobile Immediato',
    heading: 'Biglietti di Tendenza e Più Prenotati (2027)',
    subheading:
      'Vai subito ai biglietti salta la fila e ai pass città più cercati con disponibilità ufficiale dei partner.',
    viewTicketLabel: 'Vedi Biglietto e Consigli',
  },
};

export interface TicketComparisonRow {
  tier: string;
  access: string;
  bestFor: string;
}

export interface AttractionEnrichmentEntry {
  bestTime: string;
  included: string;
  mobileEntry: string;
  comparisonRows: [TicketComparisonRow, TicketComparisonRow, TicketComparisonRow];
}

export interface EnrichmentLabels {
  heading: string;
  bestTimeLabel: string;
  includedLabel: string;
  mobileEntryLabel: string;
  colTier: string;
  colAccess: string;
  colBestFor: string;
}

export const ENRICHMENT_LABELS: Record<LocaleCode, EnrichmentLabels> = {
  en: {
    heading: 'Visitor Tips & Ticket Comparison (2027)',
    bestTimeLabel: 'Best Time to Avoid Crowds',
    includedLabel: 'Fast-Track / Skip-the-Line Inclusions',
    mobileEntryLabel: 'Mobile Entry Instructions',
    colTier: 'Ticket Option',
    colAccess: 'Entry & Access',
    colBestFor: 'Best For',
  },
  el: {
    heading: 'Συμβουλές Επισκεπτών & Σύγκριση Εισιτηρίων (2027)',
    bestTimeLabel: 'Ιδανική Ώρα Χωρίς Κόσμο',
    includedLabel: 'Τι Περιλαμβάνει η Γρήγορη Είσοδος',
    mobileEntryLabel: 'Οδηγίες Εισόδου από Κινητό',
    colTier: 'Επιλογή Εισιτηρίου',
    colAccess: 'Είσοδος & Πρόσβαση',
    colBestFor: 'Ιδανικό Για',
  },
  es: {
    heading: 'Consejos y Comparativa de Entradas (2027)',
    bestTimeLabel: 'Mejor Hora para Evitar Colas',
    includedLabel: 'Qué Incluye el Acceso Sin Colas',
    mobileEntryLabel: 'Instrucciones de Entrada Móvil',
    colTier: 'Tipo de Entrada',
    colAccess: 'Acceso e Inclusiones',
    colBestFor: 'Ideal Para',
  },
  de: {
    heading: 'Besuchertipps & Ticket-Vergleich (2027)',
    bestTimeLabel: 'Beste Besuchszeit ohne Andrang',
    includedLabel: 'Leistungen bei Ohne-Anstehen-Tickets',
    mobileEntryLabel: 'Hinweise zum mobilen Einlass',
    colTier: 'Ticketoption',
    colAccess: 'Einlass & Leistungen',
    colBestFor: 'Ideal Für',
  },
  fr: {
    heading: 'Conseils de Visite & Comparatif Billets (2027)',
    bestTimeLabel: 'Meilleur Horaire Anti-Foule',
    includedLabel: 'Inclus dans l’Accès Coupe-File',
    mobileEntryLabel: 'Instructions d’Entrée Mobile',
    colTier: 'Formule de Billet',
    colAccess: 'Accès & Inclus',
    colBestFor: 'Idéal Pour',
  },
  it: {
    heading: 'Consigli e Confronto Biglietti (2027)',
    bestTimeLabel: 'Orario Migliore per Evitare Folla',
    includedLabel: 'Cosa Include l’Ingresso Salta la Fila',
    mobileEntryLabel: 'Istruzioni per l’Ingresso Mobile',
    colTier: 'Opzione Biglietto',
    colAccess: 'Accesso e Servizi',
    colBestFor: 'Ideale Per',
  },
};

export const ATTRACTION_SEO_ENRICHMENT: Record<
  string,
  Record<LocaleCode, AttractionEnrichmentEntry>
> = {
  'dubai-burj-khalifa-124': {
    en: {
      bestTime:
        'Book 08:30–10:00 for crisp morning skyline views and minimal elevator waits, or 20:00+ to watch the Dubai Fountain from above without peak sunset pricing.',
      included:
        'Timed entry via high-speed elevator directly to Levels 124 & 125 observation decks, panoramic telescopes, open-air terrace access, and optional Level 148 lounge or aquarium combo.',
      mobileEntry:
        'Enter through the Dubai Mall Lower Ground At the Top entrance. Show your smartphone QR barcode at the pre-booked ticket gate 15–20 minutes prior to your time slot.',
      comparisonRows: [
        { tier: 'Non-Prime (124 & 125)', access: 'Timed elevator + both decks', bestFor: 'Best value & morning light' },
        { tier: 'Sunset Prime Hours', access: 'Day-to-night panoramic slot', bestFor: 'Photography & fountain show' },
        { tier: 'SKY (124, 125 & 148)', access: 'Fast-track security + lounge', bestFor: 'Skip elevator queues' },
      ],
    },
    el: {
      bestTime:
        'Επιλέξτε 08:30–10:00 για καθαρή θέα και μικρές ουρές ανελκυστήρα ή μετά τις 20:00 για το σιντριβάνι του Ντουμπάι χωρίς τις υψηλές τιμές ηλιοβασιλέματος.',
      included:
        'Προκαθορισμένη είσοδος με γρήγορο ανελκυστήρα στα επίπεδα 124 & 125, πανοραμικά τηλεσκόπια, υπαίθρια βεράντα και προαιρετικό συνδυασμό με επίπεδο 148 ή ενυδρείο.',
      mobileEntry:
        'Είσοδος από το Dubai Mall (Lower Ground, At the Top). Δείξτε το QR code στο κινητό σας στην πύλη κρατήσεων 15–20 λεπτά πριν την ώρα σας.',
      comparisonRows: [
        { tier: 'Κανονική Ώρα (124 & 125)', access: 'Ανελκυστήρας με ώρα + 2 επίπεδα', bestFor: 'Καλύτερη τιμή & πρωινή θέα' },
        { tier: 'Ώρα Ηλιοβασιλέματος', access: 'Θέα ημέρας & νύχτας', bestFor: 'Φωτογραφίες & σιντριβάνι' },
        { tier: 'SKY (124, 125 & 148)', access: 'Ταχεία ασφάλεια + lounge', bestFor: 'Μηδενική αναμονή' },
      ],
    },
    es: {
      bestTime:
        'Reserva de 08:30 a 10:00 para vistas nítidas y poca espera en ascensores, o a partir de las 20:00 para ver las fuentes iluminadas a mejor tarifa.',
      included:
        'Acceso con hora fija en ascensor de alta velocidad a las plantas 124 y 125, telescopios panorámicos, terraza exterior y opción combinada con planta 148 o acuario.',
      mobileEntry:
        'Accede por la planta Lower Ground de Dubai Mall (At the Top). Escanea tu código QR móvil en el torno reservado 15–20 minutos antes de tu turno.',
      comparisonRows: [
        { tier: 'Horario General (124 y 125)', access: 'Ascensor horario + 2 miradores', bestFor: 'Mejor precio y claridad' },
        { tier: 'Atardecer Prime', access: 'Transición día-noche', bestFor: 'Fotos y show de fuentes' },
        { tier: 'SKY (124, 125 y 148)', access: 'Seguridad rápida + lounge', bestFor: 'Evitar colas de ascensor' },
      ],
    },
    de: {
      bestTime:
        'Ideal sind 08:30–10:00 Uhr für klare Fernsicht und kurze Wartezeiten am Aufzug oder ab 20:00 Uhr für die beleuchteten Dubai Fountains zum günstigeren Tarif.',
      included:
        'Zeitfenster-Einlass per Hochgeschwindigkeitsaufzug auf die Etagen 124 & 125, Panoramaterrasse, Ferngläser sowie optional Etage 148 Lounge oder Aquarium-Kombi.',
      mobileEntry:
        'Zugang über die Lower Ground Ebene der Dubai Mall (At the Top). QR-Code auf dem Smartphone 15–20 Minuten vor dem gebuchten Slot scannen.',
      comparisonRows: [
        { tier: 'Standardzeit (124 & 125)', access: 'Aufzug mit Slot + 2 Decks', bestFor: 'Bestes Preis-Leistungs-Verhältnis' },
        { tier: 'Sonnenuntergang Prime', access: 'Tag-zu-Nacht-Panorama', bestFor: 'Fotos & Fontänenshow' },
        { tier: 'SKY (124, 125 & 148)', access: 'Fast-Track + Lounge', bestFor: 'Ohne Aufzug-Warteschlange' },
      ],
    },
    fr: {
      bestTime:
        'Privilégiez 08:30–10:00 pour une vue dégagée et peu d’attente aux ascenseurs, ou après 20:00 pour admirer les fontaines sans le supplément coucher de soleil.',
      included:
        'Accès horodaté en ascenseur rapide aux étages 124 & 125, terrasse extérieure panoramique, télescopes et options combinées étage 148 ou aquarium.',
      mobileEntry:
        'Entrée par le niveau Lower Ground du Dubai Mall (At the Top). Présentez votre billet QR sur smartphone 15–20 minutes avant votre créneau.',
      comparisonRows: [
        { tier: 'Hors pointe (124 & 125)', access: 'Ascenseur horodaté + 2 niveaux', bestFor: 'Meilleur rapport qualité-prix' },
        { tier: 'Coucher de soleil', access: 'Vue jour et nuit', bestFor: 'Photos & spectacle des fontaines' },
        { tier: 'SKY (124, 125 & 148)', access: 'Coupe-file + salon lounge', bestFor: 'Éviter l’attente ascenseur' },
      ],
    },
    it: {
      bestTime:
        'Scegli 08:30–10:00 per una vista limpida e poche code agli ascensori, oppure dopo le 20:00 per le fontane illuminate evitando la fascia tramonto più cara.',
      included:
        'Ingresso orario con ascensore veloce ai piani 124 e 125, terrazza panoramica esterna, telescopi e opzione combinata con piano 148 o acquario.',
      mobileEntry:
        'Ingresso dal piano Lower Ground del Dubai Mall (At the Top). Mostra il codice QR sul telefono al varco prenotato 15–20 minuti prima della fascia oraria.',
      comparisonRows: [
        { tier: 'Standard (124 e 125)', access: 'Ascensore orario + 2 piani', bestFor: 'Miglior prezzo e luce mattutina' },
        { tier: 'Fascia Tramonto', access: 'Panorama giorno-notte', bestFor: 'Foto e fontane danzanti' },
        { tier: 'SKY (124, 125 e 148)', access: 'Sicurezza rapida + lounge', bestFor: 'Saltare la coda ascensori' },
      ],
    },
  },
  'rome-colosseum-arena': {
    en: {
      bestTime:
        'Pick the first morning entry (08:30–09:15) or late afternoon after 15:30 to avoid midday heat and peak tour-group congestion inside the amphitheater.',
      included:
        'Skip-the-ticket-line entry to the Colosseum (plus Gladiator Arena Floor on Arena options), Roman Forum, and Palatine Hill valid for 24 hours across the archaeological park.',
      mobileEntry:
        'Tickets are strictly named: bring a valid photo ID/passport matching your booking alongside your mobile QR voucher. Arrive 20 minutes early at the Stern/Gladiators Gate for security.',
      comparisonRows: [
        { tier: 'Standard Combined Ticket', access: 'Colosseum + Forum + Palatine', bestFor: 'Budget self-guided visit' },
        { tier: 'Arena Floor Access', access: 'Gladiator Gate + restricted floor', bestFor: 'Best photos & shorter entry' },
        { tier: 'Guided Arena Tour', access: 'Priority slot + historian guide', bestFor: 'Deep Roman history context' },
      ],
    },
    el: {
      bestTime:
        'Επιλέξτε την πρώτη πρωινή είσοδο (08:30–09:15) ή μετά τις 15:30 για να αποφύγετε τη ζέστη και τον συνωστισμό από μεγάλα γκρουπ.',
      included:
        'Είσοδος χωρίς ουρά εκδοτηρίου στο Κολοσσαίο (και στην Αρένα των Μονομάχων στις αντίστοιχες επιλογές), στη Ρωμαϊκή Αγορά και στον Παλατίνο Λόφο για 24 ώρες.',
      mobileEntry:
        'Τα εισιτήρια είναι ονομαστικά: έχετε μαζί σας ταυτότητα ή διαβατήριο που να ταιριάζει με την κράτηση και το QR στο κινητό. Φτάστε 20 λεπτά νωρίτερα για έλεγχο ασφαλείας.',
      comparisonRows: [
        { tier: 'Βασικό Συνδυαστικό', access: 'Κολοσσαίο + Forum + Παλατίνος', bestFor: 'Οικονομική αυτόνομη επίσκεψη' },
        { tier: 'Πρόσβαση στην Αρένα', access: 'Πύλη Μονομάχων + δάπεδο αρένας', bestFor: 'Καλύτερες φωτογραφίες' },
        { tier: 'Ξενάγηση στην Αρένα', access: 'Προτεραιότητα + ιστορικός ξεναγός', bestFor: 'Πλήρης ιστορική αφήγηση' },
      ],
    },
    es: {
      bestTime:
        'Elige la primera hora (08:30–09:15) o después de las 15:30 para evitar el calor del mediodía y la mayor concentración de grupos turísticos.',
      included:
        'Entrada sin colas en taquilla al Coliseo (con suelo de la Arena en las tarifas Arena), Foro Romano y monte Palatino válida 24 horas.',
      mobileEntry:
        'Las entradas son nominativas: lleva DNI o pasaporte coincidente con la reserva junto al código QR móvil. Llega 20 minutos antes para el control de seguridad.',
      comparisonRows: [
        { tier: 'Combinada Estándar', access: 'Coliseo + Foro + Palatino', bestFor: 'Visita libre económica' },
        { tier: 'Acceso a la Arena', access: 'Puerta de los Gladiadores + pista', bestFor: 'Mejores fotos y menos espera' },
        { tier: 'Tour Guiado Arena', access: 'Acceso prioritario + guía experto', bestFor: 'Historia romana en detalle' },
      ],
    },
    de: {
      bestTime:
        'Buchen Sie den ersten Einlass (08:30–09:15 Uhr) oder ab 15:30 Uhr, um Mittagshitze und volle Reisegruppen im Amphitheater zu umgehen.',
      included:
        'Einlass ohne Kassenschlange ins Kolosseum (inkl. Gladiatoren-Arena bei Arena-Tarifen), Forum Romanum und Palatin (24 Stunden gültig).',
      mobileEntry:
        'Personalisierte Tickets: Bringen Sie Ausweis/Reisepass passend zur Buchung sowie Ihr mobiles QR-Ticket mit. 20 Minuten vorher an der Sicherheitskontrolle erscheinen.',
      comparisonRows: [
        { tier: 'Standard-Kombi', access: 'Kolosseum + Forum + Palatin', bestFor: 'Günstige Selbst-Entdeckung' },
        { tier: 'Arena-Zugang', access: 'Gladiatorentor + Innenfläche', bestFor: 'Top-Fotos & schneller Einlass' },
        { tier: 'Geführte Arena-Tour', access: 'Prioritäts-Slot + Guide', bestFor: 'Vertiefte römische Geschichte' },
      ],
    },
    fr: {
      bestTime:
        'Choisissez la première entrée (08:30–09:15) ou la fin d’après-midi après 15:30 pour éviter la chaleur et les grands groupes.',
      included:
        'Entrée coupe-file au Colisée (plus sol de l’Arène sur les formules Arène), Forum Romain et mont Palatin valable 24 heures.',
      mobileEntry:
        'Billets nominatifs : présentez une pièce d’identité/passeport identique à la réservation avec votre billet QR mobile, 20 minutes avant le créneau.',
      comparisonRows: [
        { tier: 'Combiné Standard', access: 'Colisée + Forum + Palatin', bestFor: 'Visite libre économique' },
        { tier: 'Accès Arène', access: 'Porte des Gladiateurs + arène', bestFor: 'Meilleures vues & moins d’attente' },
        { tier: 'Visite Guidée Arène', access: 'Créneau prioritaire + guide', bestFor: 'Récit historique complet' },
      ],
    },
    it: {
      bestTime:
        'Scegli il primo turno (08:30–09:15) o dopo le 15:30 per evitare il caldo centrale e il picco di gruppi turistici dentro l’anfiteatro.',
      included:
        'Ingresso salta-cassa al Colosseo (con piano dell’Arena nelle opzioni Arena), Foro Romano e Colle Palatino valido 24 ore.',
      mobileEntry:
        'Biglietti nominativi: porta documento d’identità/passaporto corrispondente alla prenotazione insieme al codice QR sullo smartphone. Arriva 20 minuti prima.',
      comparisonRows: [
        { tier: 'Combinato Standard', access: 'Colosseo + Foro + Palatino', bestFor: 'Visita autonoma conveniente' },
        { tier: 'Accesso Arena', access: 'Porta dei Gladiatori + arena', bestFor: 'Foto migliori e coda ridotta' },
        { tier: 'Tour Guidato Arena', access: 'Turno prioritario + guida', bestFor: 'Approfondimento storico' },
      ],
    },
  },
  'new-york-ny-citypass': {
    en: {
      bestTime:
        'Start your 9-consecutive-day pass mid-week (Tuesday–Thursday) and reserve sunrise/early-morning slots for Empire State Building and Top of the Rock before weekend demand.',
      included:
        'Prepaid entry to 5 top NYC attractions: Empire State Building, American Museum of Natural History, plus 3 picks from Top of the Rock, Statue of Liberty Ferry, 9/11 Museum, Circle Line Cruise, Intrepid, or Guggenheim.',
      mobileEntry:
        'Receive your mobile pass QR code instantly by email. Use the included reservation link inside your voucher to lock timed-entry windows at each chosen attraction before arrival.',
      comparisonRows: [
        { tier: 'Classic CityPASS (5)', access: '2 fixed + 3 flexible picks', bestFor: 'First-time NYC trips (3–5 days)' },
        { tier: 'Individual Tickets', access: 'Separate checkouts per site', bestFor: '1–2 specific attractions only' },
        { tier: 'Guided NYC Add-On', access: 'Live guide at top icons', bestFor: 'Deep neighborhood context' },
      ],
    },
    el: {
      bestTime:
        'Ξεκινήστε την κάρτα 9 συνεχόμενων ημερών Τρίτη–Πέμπτη και κλείστε πρωινές ώρες για Empire State Building και Top of the Rock πριν γεμίσουν τα Σαββατοκύριακα.',
      included:
        'Προπληρωμένη είσοδος σε 5 κορυφαία αξιοθέατα: Empire State Building, Μουσείο Φυσικής Ιστορίας και 3 επιλογές από Top of the Rock, Άγαλμα Ελευθερίας, Μουσείο 11/9, Circle Line Cruise, Intrepid ή Guggenheim.',
      mobileEntry:
        'Λαμβάνετε άμεσα το ψηφιακό QR πάσο στο κινητό σας. Χρησιμοποιήστε τον σύνδεσμο κρατήσεων στο voucher για να κλείσετε ώρες εισόδου πριν φτάσετε.',
      comparisonRows: [
        { tier: 'CityPASS (5 Αξιοθέατα)', access: '2 σταθερά + 3 επιλογές', bestFor: 'Πρώτη επίσκεψη 3–5 ημερών' },
        { tier: 'Μεμονωμένα Εισιτήρια', access: 'Ξεχωριστή κράτηση ανά χώρο', bestFor: 'Μόνο 1–2 αξιοθέατα' },
        { tier: 'Ξενάγηση Πόλης', access: 'Ζωντανός ξεναγός', bestFor: 'Πλήρης ξενάγηση στη Νέα Υόρκη' },
      ],
    },
    es: {
      bestTime:
        'Empieza tu pase de 9 días consecutivos entre martes y jueves y reserva temprano Empire State Building y Top of the Rock para evitar colas de fin de semana.',
      included:
        'Entrada prepagada a 5 iconos de NYC: Empire State Building, Museo de Historia Natural y 3 a elegir entre Top of the Rock, Estatua de la Libertad, Museo 11-S, crucero Circle Line, Intrepid o Guggenheim.',
      mobileEntry:
        'Recibes tu pase digital QR al instante. Usa el enlace incluido en tu bono para reservar las horas de entrada en cada atracción antes de ir.',
      comparisonRows: [
        { tier: 'CityPASS (5 Atracciones)', access: '2 fijas + 3 a elegir', bestFor: 'Primer viaje (3–5 días)' },
        { tier: 'Entradas Sueltas', access: 'Reserva individual por sitio', bestFor: 'Solo 1–2 visitas puntuales' },
        { tier: 'Tour Guiado NYC', access: 'Guía en vivo en iconos', bestFor: 'Contexto local e historia' },
      ],
    },
    de: {
      bestTime:
        'Starten Sie den 9-Tage-Pass idealerweise Dienstag–Donnerstag und reservieren Sie morgendliche Slots für Empire State Building und Top of the Rock vor dem Wochenende.',
      included:
        'Vorausbezahlter Einlass zu 5 Top-Sehenswürdigkeiten: Empire State Building, Natural History Museum sowie 3 Wahlen aus Top of the Rock, Freiheitsstatue, 9/11 Museum, Circle Line Cruise, Intrepid oder Guggenheim.',
      mobileEntry:
        'Digitaler QR-Pass sofort aufs Smartphone. Nutzen Sie den Reservierungslink im Voucher, um für jede gewählte Attraktion feste Zeitfenster vorab zu sichern.',
      comparisonRows: [
        { tier: 'CityPASS (5 Top-Sites)', access: '2 feste + 3 flexible Ziele', bestFor: 'Erster NYC-Trip (3–5 Tage)' },
        { tier: 'Einzeltickets', access: 'Separate Buchung je Ort', bestFor: 'Nur 1–2 Wunsch-Attraktionen' },
        { tier: 'Geführte NYC-Tour', access: 'Live-Guide an Wahrzeichen', bestFor: 'Hintergrundwissen & Storys' },
      ],
    },
    fr: {
      bestTime:
        'Activez votre pass de 9 jours consécutifs entre mardi et jeudi et réservez tôt vos créneaux pour l’Empire State Building et le Top of the Rock.',
      included:
        'Accès prépayé à 5 sites majeurs : Empire State Building, Natural History Museum + 3 choix parmi Top of the Rock, Statue de la Liberté, Musée du 11/9, croisière Circle Line, Intrepid ou Guggenheim.',
      mobileEntry:
        'Pass QR reçu instantanément sur mobile. Utilisez le lien de réservation du bon pour bloquer vos horaires avant votre arrivée à chaque site.',
      comparisonRows: [
        { tier: 'CityPASS (5 Sites)', access: '2 inclus + 3 au choix', bestFor: 'Premier séjour NYC (3–5 jours)' },
        { tier: 'Billets Individuels', access: 'Achat séparé par lieu', bestFor: '1 ou 2 visites seulement' },
        { tier: 'Visite Guidée NYC', access: 'Guide en direct', bestFor: 'Découverte approfondie' },
      ],
    },
    it: {
      bestTime:
        'Inizia il pass da 9 giorni consecutivi tra martedì e giovedì e prenota al mattino presto Empire State Building e Top of the Rock per evitare i picchi del weekend.',
      included:
        'Ingresso prepagato a 5 attrazioni top: Empire State Building, Museo di Storia Naturale e 3 a scelta tra Top of the Rock, Statua della Libertà, 9/11 Museum, Circle Line Cruise, Intrepid o Guggenheim.',
      mobileEntry:
        'Pass QR mobile immediato. Usa il link di prenotazione indicato sul voucher per confermare le fasce orarie di ogni attrazione prima della visita.',
      comparisonRows: [
        { tier: 'CityPASS (5 Attrazioni)', access: '2 fisse + 3 a scelta', bestFor: 'Prima volta a NYC (3–5 giorni)' },
        { tier: 'Biglietti Singoli', access: 'Prenotazione separata', bestFor: 'Solo 1–2 attrazioni mirate' },
        { tier: 'Tour Guidato NYC', access: 'Guida dal vivo', bestFor: 'Storia e quartieri iconici' },
      ],
    },
  },
  'madrid-bernabeu-tour': {
    en: {
      bestTime:
        'Visit weekday mornings (09:30–11:30) on non-match days to explore the museum, panoramic pitch views, and trophies without afternoon crowds.',
      included:
        'Timed entry to the Real Madrid Museum, historic European Cup trophy gallery, panoramic stadium viewpoint, and interactive audiovisual zones (pitch access varies on event days).',
      mobileEntry:
        'Scan your digital QR ticket directly at the Bernabéu Tour gate (Paseo de la Castellana 140) — no paper voucher needed. Plan around 60–90 minutes.',
      comparisonRows: [
        { tier: 'Classic Self-Guided', access: 'Museum + panoramic stadium', bestFor: 'Flexible solo/family visit' },
        { tier: 'Flexible Open-Time', access: 'Any entry hour on chosen day', bestFor: 'Unpredictable travel plans' },
        { tier: 'Guided Stadium Tour', access: 'Official guide + club lore', bestFor: 'Die-hard football fans' },
      ],
    },
    el: {
      bestTime:
        'Επισκεφτείτε το πρωί καθημερινής (09:30–11:30) σε ημέρα χωρίς αγώνα για να απολαύσετε το μουσείο και την πανοραμική θέα χωρίς κόσμο.',
      included:
        'Προκαθορισμένη είσοδος στο Μουσείο της Ρεάλ Μαδρίτης, την αίθουσα τροπαίων, το πανοραμικό σημείο του γηπέδου και τις διαδραστικές ζώνες.',
      mobileEntry:
        'Σκανάρετε το ψηφιακό QR εισιτήριο στην είσοδο του Tour Bernabéu (Paseo de la Castellana 140) χωρίς εκτύπωση. Υπολογίστε 60–90 λεπτά.',
      comparisonRows: [
        { tier: 'Αυτόνομη Επίσκεψη', access: 'Μουσείο + πανοραμική θέα', bestFor: 'Ευέλικτη επίσκεψη' },
        { tier: 'Ευέλικτη Ώρα Εισόδου', access: 'Οποιαδήποτε ώρα την ημέρα', bestFor: 'Άνετο πρόγραμμα ταξιδιού' },
        { tier: 'Ξενάγηση Σταδίου', access: 'Επίσημος ξεναγός', bestFor: 'Φανατικούς του ποδοσφαίρου' },
      ],
    },
    es: {
      bestTime:
        'Ve entre semana por la mañana (09:30–11:30) en días sin partido para recorrer el museo, los trofeos y la vista panorámica con total comodidad.',
      included:
        'Entrada horaria al Museo del Real Madrid, vitrinas de Copas de Europa, mirador panorámico del estadio y zonas audiovisuales interactivas.',
      mobileEntry:
        'Escanea tu entrada QR directamente en la puerta del Tour Bernabéu (Paseo de la Castellana 140) sin imprimir. Duración media: 60–90 minutos.',
      comparisonRows: [
        { tier: 'Clásica por libre', access: 'Museo + panorámica del estadio', bestFor: 'Familias y visita flexible' },
        { tier: 'Entrada Flexible', access: 'Acceso a cualquier hora del día', bestFor: 'Planes sin hora fija' },
        { tier: 'Tour Guiado', access: 'Guía oficial + historia del club', bestFor: 'Aficionados madridistas' },
      ],
    },
    de: {
      bestTime:
        'Kommen Sie werktags vormittags (09:30–11:30 Uhr) an spielfreien Tagen, um Museum, Pokalsammlung und Stadionblick entspannt zu erleben.',
      included:
        'Zeitfenster-Einlass ins Real-Madrid-Museum, Trophäengalerie, Panorama-Tribünenblick und interaktive Erlebnisbereiche (Zugang variiert an Spieltagen).',
      mobileEntry:
        'Digitales QR-Ticket direkt am Tour-Bernabéu-Eingang (Paseo de la Castellana 140) vorzeigen — kein Ausdruck nötig. Dauer: ca. 60–90 Minuten.',
      comparisonRows: [
        { tier: 'Standard Selbstgeführt', access: 'Museum + Stadionpanorama', bestFor: 'Flexible Solo- & Familienreise' },
        { tier: 'Flexibles Tagesticket', access: 'Einlass zu jeder Öffnungszeit', bestFor: 'Spontane Tagesplanung' },
        { tier: 'Geführte Stadiontour', access: 'Guide + Clubgeschichte', bestFor: 'Echte Fußballfans' },
      ],
    },
    fr: {
      bestTime:
        'Visitez en matinée en semaine (09:30–11:30) hors jours de match pour parcourir le musée et admirer le stade sans foule.',
      included:
        'Entrée horodatée au Musée du Real Madrid, galerie des trophées européens, vue panoramique sur la pelouse et espaces interactifs.',
      mobileEntry:
        'Scannez votre billet QR à l’entrée du Tour Bernabéu (Paseo de la Castellana 140) sans impression. Prévoyez 60 à 90 minutes sur place.',
      comparisonRows: [
        { tier: 'Visite Libre Classique', access: 'Musée + vue panoramique', bestFor: 'Visite flexible en famille' },
        { tier: 'Billet Horaire Souple', access: 'Entrée libre sur la journée', bestFor: 'Programme adaptable' },
        { tier: 'Visite Guidée', access: 'Guide officiel + histoire', bestFor: 'Passionnés de football' },
      ],
    },
    it: {
      bestTime:
        'Visita la mattina nei giorni feriali (09:30–11:30) senza partite in programma per goderti museo, trofei e vista panoramica senza folla.',
      included:
        'Ingresso orario al Museo del Real Madrid, sala dei trofei europei, belvedere panoramico dello stadio e aree interattive multimediali.',
      mobileEntry:
        'Scansiona il biglietto QR direttamente all’ingresso del Tour Bernabéu (Paseo de la Castellana 140) senza stampare nulla. Durata: 60–90 minuti.',
      comparisonRows: [
        { tier: 'Classico Autonomo', access: 'Museo + vista panoramica', bestFor: 'Famiglie e visita libera' },
        { tier: 'Ingresso Flessibile', access: 'Orario libero nel giorno scelto', bestFor: 'Programmi flessibili' },
        { tier: 'Tour Guidato', access: 'Guida ufficiale + aneddoti', bestFor: 'Tifosi e appassionati' },
      ],
    },
  },
  'madrid-warner-madrid': {
    en: {
      bestTime:
        'Arrive 20 minutes before opening on weekdays outside Spanish school holidays and tackle major coasters (Batman Gotham City Escape, Superman) before midday queues build.',
      included:
        'Direct full-day admission to all 5 themed lands (Hollywood Boulevard, Movie World Studios, DC Super Heroes World, Old West Territory & Cartoon Village) and live stunt shows.',
      mobileEntry:
        'Go straight to the entrance turnstiles and scan your mobile PDF/QR ticket — skip the ticket-booth purchase line completely.',
      comparisonRows: [
        { tier: '1-Day Dated Ticket', access: 'All 5 zones + live shows', bestFor: 'Best value weekday visits' },
        { tier: '2-Day Consecutive Pass', access: 'Two full park days', bestFor: 'Families with younger kids' },
        { tier: 'Fast-Track / Transfer', access: 'Priority queue or bus option', bestFor: 'Weekends & summer peak' },
      ],
    },
    el: {
      bestTime:
        'Φτάστε 20 λεπτά πριν το άνοιγμα καθημερινής (εκτός σχολικών διακοπών) και ξεκινήστε με τα μεγάλα roller coasters πριν σχηματιστούν ουρές το μεσημέρι.',
      included:
        'Ολοήμερη απευθείας είσοδος και στις 5 θεματικές ζώνες του πάρκου (DC Super Heroes, Hollywood Boulevard, Old West, Cartoon Village, Movie World) και στα live shows.',
      mobileEntry:
        'Πηγαίνετε κατευθείαν στα τουρνικέ της εισόδου και σκανάρετε το QR εισιτήριο από το κινητό σας, αποφεύγοντας πλήρως τα εκδοτήρια.',
      comparisonRows: [
        { tier: 'Εισιτήριο 1 Ημέρας', access: '5 θεματικές ζώνες + shows', bestFor: 'Καθημερινές σε καλή τιμή' },
        { tier: 'Πάσο 2 Ημερών', access: '2 πλήρεις ημέρες στο πάρκο', bestFor: 'Οικογένειες με παιδιά' },
        { tier: 'Fast-Track / Μεταφορά', access: 'Προτεραιότητα ή λεωφορείο', bestFor: 'Σαββατοκύριακα & καλοκαίρι' },
      ],
    },
    es: {
      bestTime:
        'Llega 20 minutos antes de la apertura entre semana (fuera de vacaciones escolares) y sube primero a las atracciones estrella (Batman, Superman) antes del mediodía.',
      included:
        'Entrada directa de día completo a las 5 áreas temáticas (Hollywood Boulevard, Movie World, DC Super Heroes, Old West y Cartoon Village) y espectáculos en vivo.',
      mobileEntry:
        'Ve directamente a los tornos de acceso y escanea el código QR de tu entrada móvil sin pasar por las taquillas del parque.',
      comparisonRows: [
        { tier: 'Entrada 1 Día con Fecha', access: '5 zonas + espectáculos', bestFor: 'Mejor precio entre semana' },
        { tier: 'Entrada 2 Días', access: '2 jornadas completas', bestFor: 'Familias con niños pequeños' },
        { tier: 'Correcaminos / Bus', access: 'Acceso rápido o traslado', bestFor: 'Fines de semana y verano' },
      ],
    },
    de: {
      bestTime:
        'Seien Sie werktags außerhalb der Schulferien 20 Minuten vor Parköffnung da und fahren Sie die Top-Achterbahnen (Batman, Superman) gleich morgens.',
      included:
        'Ganztägiger Direkteinlass in alle 5 Themenbereiche (Hollywood Boulevard, Movie World, DC Super Heroes, Old West & Cartoon Village) inklusive Live-Shows.',
      mobileEntry:
        'Gehen Sie direkt zu den Drehkreuzen am Eingang und scannen Sie Ihr mobiles QR-Ticket — kein Anstehen an den Tageskassen.',
      comparisonRows: [
        { tier: '1-Tages-Ticket', access: 'Alle 5 Bereiche + Shows', bestFor: 'Günstiger Werktagsbesuch' },
        { tier: '2-Tages-Pass', access: 'Zwei volle Parktage', bestFor: 'Familien mit jüngeren Kindern' },
        { tier: 'Fast-Track / Transfer', access: 'Expresszugang oder Bus', bestFor: 'Wochenenden & Hauptsaison' },
      ],
    },
    fr: {
      bestTime:
        'Arrivez 20 minutes avant l’ouverture en semaine (hors vacances scolaires) et commencez par les grands coasters (Batman, Superman) avant midi.',
      included:
        'Accès journée complète aux 5 zones thématiques (Hollywood Boulevard, Movie World, DC Super Heroes, Old West & Cartoon Village) et spectacles en direct.',
      mobileEntry:
        'Présentez-vous directement aux portiques d’entrée avec votre billet QR sur smartphone afin d’éviter totalement la file des guichets.',
      comparisonRows: [
        { tier: 'Billet 1 Jour Daté', access: '5 zones + spectacles inclus', bestFor: 'Visite en semaine économique' },
        { tier: 'Pass 2 Jours', access: 'Deux journées complètes', bestFor: 'Familles avec enfants' },
        { tier: 'Coupe-File / Navette', access: 'Accès rapide ou bus', bestFor: 'Week-ends et été' },
      ],
    },
    it: {
      bestTime:
        'Arriva 20 minuti prima dell’apertura nei giorni feriali (fuori dalle festività scolastiche) e prova subito le montagne russe principali prima di mezzogiorno.',
      included:
        'Ingresso diretto giornaliero alle 5 aree tematiche (Hollywood Boulevard, Movie World, DC Super Heroes, Old West e Cartoon Village) e spettacoli dal vivo.',
      mobileEntry:
        'Vai direttamente ai tornelli d’ingresso e scansiona il biglietto QR dal telefono saltando completamente le casse del parco.',
      comparisonRows: [
        { tier: 'Biglietto 1 Giorno', access: '5 aree tematiche + show', bestFor: 'Giornate feriali convenienti' },
        { tier: 'Pass 2 Giorni', access: 'Due intere giornate', bestFor: 'Famiglie con bambini' },
        { tier: 'Salta-Fila / Transfer', access: 'Accesso rapido o bus', bestFor: 'Weekend e alta stagione' },
      ],
    },
  },
  'barcelona-sagrada-familia': {
    en: {
      bestTime:
        'Enter at 09:00 for serene morning blue/green stained-glass light, or 16:00–17:00 for dramatic warm orange-gold light across the Nativity and Passion columns.',
      included:
        'Skip-the-line timed admission to Gaudí’s Basilica, downloadable official multilingual audio guide app, and optional elevator access to either the Nativity or Passion Tower.',
      mobileEntry:
        'Show your digital QR ticket directly on your phone at the Carrer de la Marina entrance 10–15 minutes before your slot. Bring headphones for the included audio guide.',
      comparisonRows: [
        { tier: 'Fast-Track + Audio Guide', access: 'Timed basilica entry + app', bestFor: 'Independent travelers' },
        { tier: 'Fast-Track + Tower', access: 'Basilica + 1 tower lift', bestFor: 'Skyline views of Barcelona' },
        { tier: 'Guided Tour', access: 'Skip-the-line + live expert', bestFor: 'Gaudí symbolism & history' },
      ],
    },
    el: {
      bestTime:
        'Μπείτε στις 09:00 για ήρεμο πρωινό μπλε-πράσινο φως στα βιτρό ή 16:00–17:00 για εντυπωσιακούς ζεστούς χρυσοπορτοκαλί τόνους στο εσωτερικό.',
      included:
        'Είσοδος χωρίς ουρά με προκαθορισμένη ώρα στη Βασιλική του Γκαουντί, επίσημος πολυγλωσσικός ηχητικός οδηγός στο κινητό και προαιρετική ανάβαση σε πύργο.',
      mobileEntry:
        'Δείξτε το ψηφιακό QR εισιτήριο στην είσοδο Carrer de la Marina 10–15 λεπτά πριν την ώρα σας. Έχετε ακουστικά για τον ηχητικό οδηγό.',
      comparisonRows: [
        { tier: 'Fast-Track + Ηχητικός Οδηγός', access: 'Είσοδος με ώρα + app', bestFor: 'Αυτόνομους ταξιδιώτες' },
        { tier: 'Fast-Track + Πύργος', access: 'Βασιλική + ανελκυστήρας πύργου', bestFor: 'Πανοραμική θέα Βαρκελώνης' },
        { tier: 'Ξενάγηση με Ξεναγό', access: 'Χωρίς ουρά + ειδικός ξεναγός', bestFor: 'Συμβολισμούς του Γκαουντί' },
      ],
    },
    es: {
      bestTime:
        'Entra a las 09:00 para disfrutar los vitrales en tonos fríos azules y verdes, o de 16:00 a 17:00 para la espectacular luz cálida dorada del atardecer.',
      included:
        'Acceso rápido con hora fija a la Basílica de Gaudí, audioguía oficial descargable en varios idiomas y opción de subida en ascensor a una torre.',
      mobileEntry:
        'Muestra tu entrada QR en la puerta de Carrer de la Marina 10–15 minutos antes de tu turno. Lleva auriculares para aprovechar la audioguía incluida.',
      comparisonRows: [
        { tier: 'Acceso Rápido + Audioguía', access: 'Basílica con hora + app', bestFor: 'Visita a tu ritmo' },
        { tier: 'Acceso Rápido + Torre', access: 'Basílica + ascensor torre', bestFor: 'Vistas aéreas de Barcelona' },
        { tier: 'Visita Guiada', access: 'Sin colas + guía experto', bestFor: 'Entender la obra de Gaudí' },
      ],
    },
    de: {
      bestTime:
        'Ideal sind 09:00 Uhr für ruhiges blau-grünes Morgenlicht durch die Glasfenster oder 16:00–17:00 Uhr für warmes goldenes Nachmittagslicht.',
      included:
        'Schnelleinlass mit Zeitfenster in Gaudís Basilika, mehrsprachige offizielle Audioguide-App sowie optional Aufzugfahrt auf einen der Türme.',
      mobileEntry:
        'Zeigen Sie Ihr digitales QR-Ticket 10–15 Minuten vor Ihrem Slot am Eingang Carrer de la Marina. Kopfhörer für den Audioguide mitbringen.',
      comparisonRows: [
        { tier: 'Fast-Track + Audioguide', access: 'Basilika mit Slot + App', bestFor: 'Individuelle Besucher' },
        { tier: 'Fast-Track + Turm', access: 'Basilika + Turmaufzug', bestFor: 'Panorama über Barcelona' },
        { tier: 'Geführte Tour', access: 'Ohne Anstehen + Guide', bestFor: 'Gaudí-Symbolik & Geschichte' },
      ],
    },
    fr: {
      bestTime:
        'Entrez à 09:00 pour une lumière bleue et verte paisible sur les vitraux, ou entre 16:00 et 17:00 pour une ambiance dorée et chaleureuse.',
      included:
        'Entrée coupe-file horodatée à la Basilique de Gaudí, application audioguide officielle multilingue et option montée en ascenseur dans une tour.',
      mobileEntry:
        'Présentez votre billet QR à l’entrée Carrer de la Marina 10–15 minutes avant votre créneau. Prévoyez des écouteurs pour l’audioguide inclus.',
      comparisonRows: [
        { tier: 'Coupe-File + Audioguide', access: 'Basilique horodatée + app', bestFor: 'Voyageurs indépendants' },
        { tier: 'Coupe-File + Tour', access: 'Basilique + ascenseur tour', bestFor: 'Vue panoramique sur la ville' },
        { tier: 'Visite Guidée', access: 'Coupe-file + guide expert', bestFor: 'Comprendre l’art de Gaudí' },
      ],
    },
    it: {
      bestTime:
        'Entra alle 09:00 per la luce fredda azzurro-verde delle vetrate mattutine oppure tra le 16:00 e le 17:00 per i toni caldi dorati del pomeriggio.',
      included:
        'Ingresso salta la fila a orario alla Basilica di Gaudí, app audioguida ufficiale multilingue e opzione salita in ascensore su una torre.',
      mobileEntry:
        'Mostra il biglietto QR dal telefono all’ingresso di Carrer de la Marina 10–15 minuti prima del tuo turno. Porta gli auricolari per l’audioguida.',
      comparisonRows: [
        { tier: 'Salta la Fila + Audioguida', access: 'Basilica oraria + app', bestFor: 'Viaggiatori indipendenti' },
        { tier: 'Salta la Fila + Torre', access: 'Basilica + ascensore torre', bestFor: 'Vista dall’alto su Barcellona' },
        { tier: 'Tour Guidato', access: 'Salta la fila + guida', bestFor: 'Storia e simboli di Gaudí' },
      ],
    },
  },
  'athens-acropolis-parthenon': {
    en: {
      bestTime:
        'Book the 08:00–09:00 opening slot to beat both midday Greek summer heat and cruise-ship groups, or choose late afternoon after 17:00 in summer for golden Parthenon light.',
      included:
        'Skip-the-ticket-office timed entry to the Acropolis hill, Parthenon, Erechtheion, Temple of Athena Nike, and Theatre of Dionysus (optional audio guide or archaeologist tour).',
      mobileEntry:
        'Use the quieter South Slope entrance near Akropoli Metro Station. Scan your smartphone QR/PDF voucher directly at the electronic gate within your confirmed time window.',
      comparisonRows: [
        { tier: 'Timed Entry Ticket', access: 'Acropolis & Parthenon slot', bestFor: 'Quick self-guided visit' },
        { tier: 'Entry + Audio Guide', access: 'Skip-the-line + phone stories', bestFor: 'Explore at your own pace' },
        { tier: 'Licensed Guide Tour', access: 'Priority entry + archaeologist', bestFor: 'Complete ancient history' },
      ],
    },
    el: {
      bestTime:
        'Κλείστε το πρώτο slot 08:00–09:00 για να αποφύγετε τη ζέστη και τα γκρουπ κρουαζιέρας ή αργά το απόγευμα (μετά τις 17:00 το καλοκαίρι) για υπέροχο φως.',
      included:
        'Είσοδος χωρίς ουρά εκδοτηρίου με κρατημένη ώρα στην Ακρόπολη, τον Παρθενώνα, το Ερέχθειο, τον Ναό της Αθηνάς Νίκης και το Θέατρο του Διονύσου.',
      mobileEntry:
        'Προτιμήστε την είσοδο της Νότιας Κλιτύος (δίπλα στο μετρό Ακρόπολη). Σκανάρετε το QR/PDF εισιτήριο από το κινητό σας στην ηλεκτρονική πύλη.',
      comparisonRows: [
        { tier: 'Εισιτήριο με Ώρα', access: 'Ακρόπολη & Παρθενώνας', bestFor: 'Γρήγορη αυτόνομη επίσκεψη' },
        { tier: 'Είσοδος + Ηχητικός Οδηγός', access: 'Χωρίς ουρά + ακουστικός οδηγός', bestFor: 'Επίσκεψη με δικό σας ρυθμό' },
        { tier: 'Ξενάγηση με Αρχαιολόγο', access: 'Προτεραιότητα + ξεναγός', bestFor: 'Ολοκληρωμένη ιστορική εμπειρία' },
      ],
    },
    es: {
      bestTime:
        'Reserva el primer turno de 08:00 a 09:00 para evitar el calor y los grupos de cruceros, o a partir de las 17:00 en verano para la luz dorada sobre el Partenón.',
      included:
        'Acceso con hora fija sin cola de taquilla a la Acrópolis, el Partenón, el Erecteión, el Templo de Atenea Niké y el Teatro de Dioniso.',
      mobileEntry:
        'Usa la entrada de la Ladera Sur (junto al metro Akropoli). Escanea tu código QR/PDF móvil directamente en el torno electrónico en tu franja horaria.',
      comparisonRows: [
        { tier: 'Entrada con Hora', access: 'Acrópolis y Partenón', bestFor: 'Visita libre rápida' },
        { tier: 'Entrada + Audioguía', access: 'Sin colas + audio en móvil', bestFor: 'Recorrer a tu ritmo' },
        { tier: 'Tour con Arqueólogo', access: 'Acceso prioritario + guía', bestFor: 'Historia clásica en detalle' },
      ],
    },
    de: {
      bestTime:
        'Buchen Sie den 08:00–09:00-Uhr-Slot gegen Sommerhitze und Kreuzfahrtgruppen oder ab 17:00 Uhr im Sommer für goldenes Abendlicht am Parthenon.',
      included:
        'Zeitfenster-Einlass ohne Kassenschlange auf die Akropolis inkl. Parthenon, Erechtheion, Tempel der Athena Nike und Dionysos-Theater.',
      mobileEntry:
        'Nutzen Sie den ruhigeren Südhang-Eingang (nahe Metro Akropoli). Scannen Sie Ihr digitales QR/PDF-Ticket direkt am elektronischen Drehkreuz.',
      comparisonRows: [
        { tier: 'Zeitfenster-Ticket', access: 'Akropolis & Parthenon', bestFor: 'Schneller Selbst-Besuch' },
        { tier: 'Ticket + Audioguide', access: 'Ohne Anstehen + Audio-App', bestFor: 'Eigenes Tempo' },
        { tier: 'Führung mit Guide', access: 'Prioritätszugang + Experte', bestFor: 'Antike Geschichte vertieft' },
      ],
    },
    fr: {
      bestTime:
        'Réservez le créneau 08:00–09:00 pour éviter la chaleur et les groupes de croisiéristes, ou après 17:00 en été pour la lumière dorée sur le Parthénon.',
      included:
        'Entrée horodatée sans file aux guichets pour l’Acropole, le Parthénon, l’Érechthéion, le temple d’Athéna Niké et le théâtre de Dionysos.',
      mobileEntry:
        'Passez par le versant Sud (près du métro Akropoli). Scannez votre billet QR/PDF directement sur smartphone au portique électronique.',
      comparisonRows: [
        { tier: 'Billet Horodaté', access: 'Acropole & Parthénon', bestFor: 'Visite libre rapide' },
        { tier: 'Entrée + Audioguide', access: 'Coupe-file + guide audio', bestFor: 'À votre rythme' },
        { tier: 'Visite Guidée', access: 'Prioritaire + archéologue', bestFor: 'Histoire antique complète' },
      ],
    },
    it: {
      bestTime:
        'Prenota la fascia 08:00–09:00 per evitare il caldo e i gruppi delle crociere oppure dopo le 17:00 in estate per la luce dorata sul Partenone.',
      included:
        'Ingresso orario senza coda alle casse per l’Acropoli, il Partenone, l’Eretteo, il Tempio di Atena Nike e il Teatro di Dioniso.',
      mobileEntry:
        'Usa l’ingresso del Pendio Sud vicino alla metro Acropoli. Scansiona il voucher QR/PDF dal telefono direttamente al varco elettronico.',
      comparisonRows: [
        { tier: 'Biglietto Orario', access: 'Acropoli e Partenone', bestFor: 'Visita rapida in autonomia' },
        { tier: 'Ingresso + Audioguida', access: 'Salta la fila + audio app', bestFor: 'Esplorare ai propri ritmi' },
        { tier: 'Tour con Archeologo', access: 'Priorità + guida esperta', bestFor: 'Approfondimento storico' },
      ],
    },
  },
  'paris-louvre-priority': {
    en: {
      bestTime:
        'Enter at 09:00 sharp mid-week or during Friday late-evening openings (until 21:00) for noticeably quieter galleries around the Mona Lisa and Venus de Milo.',
      included:
        'Guaranteed timed skip-the-ticket-line entry to the Louvre permanent collections, temporary exhibitions, and free same-day admission to the Musée Eugène-Delacroix.',
      mobileEntry:
        'Follow the dedicated "Visitors with Tickets" lane at the Pyramid or use the underground Carrousel du Louvre entrance. Display your mobile QR code for fast scanning.',
      comparisonRows: [
        { tier: 'Timed Entry Ticket', access: 'All permanent & temp galleries', bestFor: 'Independent art lovers' },
        { tier: 'Entry + Host / Audio', access: 'Priority escort + commentary', bestFor: 'Smooth Mona Lisa routing' },
        { tier: 'Guided Masterpieces', access: 'Skip-the-line + live expert', bestFor: 'First-time Paris trips' },
      ],
    },
    el: {
      bestTime:
        'Επισκεφτείτε το στις 09:00 καθημερινής ή στη βραδινή λειτουργία της Παρασκευής (έως 21:00) για πιο ήρεμες αίθουσες γύρω από τη Μόνα Λίζα.',
      included:
        'Εγγυημένη είσοδος με προκαθορισμένη ώρα στις μόνιμες συλλογές, τις περιοδικές εκθέσεις και δωρεάν αυθημερόν είσοδο στο Μουσείο Eugène-Delacroix.',
      mobileEntry:
        'Ακολουθήστε τη λωρίδα "Visitors with Tickets" στην Πυραμίδα ή μπείτε από το υπόγειο Carrousel du Louvre δείχνοντας το QR στο κινητό σας.',
      comparisonRows: [
        { tier: 'Εισιτήριο με Ώρα', access: 'Όλες οι συλλογές & εκθέσεις', bestFor: 'Αυτόνομους επισκέπτες' },
        { tier: 'Είσοδος + Host / Audio', access: 'Συνοδεία εισόδου + ξενάγηση', bestFor: 'Άμεση πρόσβαση στη Μόνα Λίζα' },
        { tier: 'Ξενάγηση Αριστουργημάτων', access: 'Χωρίς ουρά + ειδικός ξεναγός', bestFor: 'Πρώτη επίσκεψη στο Παρίσι' },
      ],
    },
    es: {
      bestTime:
        'Entra a las 09:00 entre semana o aprovecha la apertura nocturna de los viernes (hasta las 21:00) para ver la Mona Lisa y las salas principales con menos gente.',
      included:
        'Acceso garantizado sin cola en taquilla a las colecciones permanentes, exposiciones temporales y entrada gratuita el mismo día al Museo Eugène-Delacroix.',
      mobileEntry:
        'Usa la fila «Visitors with Tickets» en la Pirámide o el acceso subterráneo de Carrousel du Louvre mostrando tu código QR en el móvil.',
      comparisonRows: [
        { tier: 'Entrada con Hora', access: 'Colecciones y exposiciones', bestFor: 'Amantes del arte por libre' },
        { tier: 'Entrada + Anfitrión', access: 'Acceso guiado + audioguía', bestFor: 'Ruta directa a la Mona Lisa' },
        { tier: 'Tour Obras Maestras', access: 'Sin colas + guía experto', bestFor: 'Primera visita a París' },
      ],
    },
    de: {
      bestTime:
        'Starten Sie werktags um 09:00 Uhr oder nutzen Sie die lange Freitagabend-Öffnung (bis 21:00 Uhr) für spürbar ruhigere Säle rund um die Mona Lisa.',
      included:
        'Garantierter Zeitfenster-Einlass ohne Kassenschlange zu allen Dauerausstellungen, Sonderausstellungen sowie freier Eintritt am selben Tag ins Musée Delacroix.',
      mobileEntry:
        'Nutzen Sie die Spur „Visitors with Tickets“ an der Pyramide oder den Eingang Carrousel du Louvre und halten Sie Ihr QR-Ticket auf dem Handy bereit.',
      comparisonRows: [
        { tier: 'Zeitfenster-Ticket', access: 'Alle Dauer- & Sonderausst.', bestFor: 'Individuelle Kunstfans' },
        { tier: 'Einlass + Host / Audio', access: 'Begleiteter Zugang + Audio', bestFor: 'Direktweg zur Mona Lisa' },
        { tier: 'Meisterwerke-Führung', access: 'Ohne Anstehen + Guide', bestFor: 'Erster Paris-Besuch' },
      ],
    },
    fr: {
      bestTime:
        'Entrez à 09:00 en semaine ou lors de la nocturne du vendredi (jusqu’à 21:00) pour profiter de galeries plus calmes autour de la Joconde.',
      included:
        'Accès garanti horodaté sans file aux caisses aux collections permanentes, expositions temporaires et au musée Eugène-Delacroix le jour même.',
      mobileEntry:
        'Empruntez la file « Visiteurs munis de billets » à la Pyramide ou l’entrée souterraine Carrousel du Louvre avec votre billet QR sur smartphone.',
      comparisonRows: [
        { tier: 'Billet Horodaté', access: 'Collections & expositions', bestFor: 'Visite libre des chefs-d’œuvre' },
        { tier: 'Entrée + Accompagnant', access: 'Accès rapide + audioguide', bestFor: 'Itinéraire direct Joconde' },
        { tier: 'Visite Guidée', access: 'Coupe-file + conférencier', bestFor: 'Première découverte de Paris' },
      ],
    },
    it: {
      bestTime:
        'Entra alle 09:00 nei giorni feriali oppure sfrutta l’apertura serale del venerdì (fino alle 21:00) per visitare le sale della Gioconda con meno folla.',
      included:
        'Ingresso orario garantito salta-cassa alle collezioni permanenti, mostre temporanee e accesso gratuito nello stesso giorno al Museo Eugène-Delacroix.',
      mobileEntry:
        'Segui la corsia «Visitors with Tickets» alla Piramide o usa l’ingresso sotterraneo Carrousel du Louvre mostrando il codice QR sullo smartphone.',
      comparisonRows: [
        { tier: 'Biglietto Orario', access: 'Collezioni e mostre temp.', bestFor: 'Visita autonoma del museo' },
        { tier: 'Ingresso + Host / Audio', access: 'Accompagnamento + audio', bestFor: 'Percorso rapido Gioconda' },
        { tier: 'Tour Capolavori', access: 'Salta la fila + guida', bestFor: 'Prima volta a Parigi' },
      ],
    },
  },
};
