import type { LocaleCode } from '../i18n/types';
import type { AttractionInsiderTip, AttractionItem, CityData } from '../types';
import { formatGreekInCity } from '../utils/seo';

export interface CityTipsCopy {
  guideLinkLabel: string;
  sectionHeading: string;
  sectionIntroBeforeLink: string;
  sectionIntroLinkLabel: string;
  sectionIntroAfterLink: string;
  viewTicketCta: string;
  moreLinksHeading: string;
  allTicketsLinkLabel: string;
  cardBestTimeTitle: string;
  cardBestTimeBody: string;
  cardMobileEntryTitle: string;
  cardMobileEntryBody: string;
  cardSecurityTitle: string;
  cardSecurityBody: string;
  cardComboTitle: string;
  cardComboBody: string;
  pocketPassHintPrefix: string;
  pocketPassHintLink: string;
  bestTimeLabel: string;
  mobileLabel: string;
  securityLabel: string;
  comboLabel: string;
}

const CITY_TIPS_COPY: Record<LocaleCode, CityTipsCopy> = {
  en: {
    guideLinkLabel: 'Local Travel Tips & Skip-the-Line Guide',
    sectionHeading: '{city} Travel Tips & Skip-the-Line Guide (2027)',
    sectionIntroBeforeLink:
      'Use these practical 2027 tips to beat peak queues, clear security smoothly, and save across all {count} experiences in our ',
    sectionIntroLinkLabel: '{city} tickets hub',
    sectionIntroAfterLink: '.',
    viewTicketCta: 'View ticket',
    moreLinksHeading: 'More popular tickets in {city}:',
    allTicketsLinkLabel: 'Browse all {count} {city} tickets',
    cardBestTimeTitle: 'Best Time to Avoid Queues',
    cardBestTimeBody:
      'Book the opening slot (first 60 minutes) or late afternoon (after 15:30) on weekdays for shorter security lines at {attraction}. Midday weekends sell out fastest in 2027.',
    cardMobileEntryTitle: 'Mobile QR Entry Steps',
    cardMobileEntryBody:
      'Download your confirmation PDF offline before arriving at {attraction}, raise screen brightness to 100%, and walk straight to the online ticket scan lane.',
    cardSecurityTitle: 'Security, Bags & Dress Rules',
    cardSecurityBody:
      'Arrive 15–20 minutes early for screening at {attraction}. Travel light with a small daypack (no large luggage or sharp items) and carry photo ID for reduced fares.',
    cardComboTitle: 'Combo-Pass Savings (2027)',
    cardComboBody:
      'Visiting 2–3+ major sights in {city}? Compare single tickets against {attraction} to lock in multi-stop savings and one mobile pass.',
    pocketPassHintPrefix: 'Save more in {city}: compare with',
    pocketPassHintLink: '{title}',
    bestTimeLabel: 'Best Time:',
    mobileLabel: 'Mobile Entry:',
    securityLabel: 'Bags & Rules:',
    comboLabel: 'Savings Tip:',
  },
  el: {
    guideLinkLabel: 'Τοπικά Tips & Οδηγός Χωρίς Αναμονή',
    sectionHeading: 'Ταξιδιωτικά Tips & Οδηγός Χωρίς Αναμονή για {city} (2027)',
    sectionIntroBeforeLink:
      'Δείτε πρακτικές συμβουλές 2027 για να αποφύγετε τις ουρές, να περάσετε γρήγορα τον έλεγχο ασφαλείας και να εξοικονομήσετε στις {count} εμπειρίες του οδηγού ',
    sectionIntroLinkLabel: 'εισιτηρίων {city}',
    sectionIntroAfterLink: '.',
    viewTicketCta: 'Δείτε εισιτήριο',
    moreLinksHeading: 'Περισσότερα δημοφιλή εισιτήρια σε {city}:',
    allTicketsLinkLabel: 'Όλα τα {count} εισιτήρια σε {city}',
    cardBestTimeTitle: 'Καλύτερη Ώρα Χωρίς Ουρές',
    cardBestTimeBody:
      'Επιλέξτε το πρώτο πρωινό slot (πρώτα 60 λεπτά) ή μετά τις 15:30 τις καθημερινές για μικρότερη αναμονή στο {attraction}. Τα μεσημέρια του Σαββατοκύριακου εξαντλούνται πρώτα.',
    cardMobileEntryTitle: 'Είσοδος με Mobile QR',
    cardMobileEntryBody:
      'Αποθηκεύστε το PDF offline πριν φτάσετε στο {attraction}, ανεβάστε τη φωτεινότητα οθόνης στο 100% και κατευθυνθείτε απευθείας στη γραμμή σάρωσης online εισιτηρίων.',
    cardSecurityTitle: 'Έλεγχος, Τσάντες & Κανόνες',
    cardSecurityBody:
      'Φτάστε 15–20 λεπτά νωρίτερα για έλεγχο ασφαλείας στο {attraction}. Προτιμήστε μικρό σακίδιο (όχι μεγάλες αποσκευές) και έχετε ταυτότητα για μειωμένα εισιτήρια.',
    cardComboTitle: 'Εξοικονόμηση με Combo Pass (2027)',
    cardComboBody:
      'Θα δείτε 2–3+ βασικά αξιοθέατα σε {city}; Συγκρίνετε μεμονωμένα εισιτήρια με το {attraction} για καλύτερη τιμή και ενιαίο mobile pass.',
    pocketPassHintPrefix: 'Εξοικονομήστε ({city}): δείτε και',
    pocketPassHintLink: '{title}',
    bestTimeLabel: 'Ιδανική Ώρα:',
    mobileLabel: 'Mobile Είσοδος:',
    securityLabel: 'Τσάντες & Έλεγχος:',
    comboLabel: 'Οικονομία:',
  },
  es: {
    guideLinkLabel: 'Consejos Locales y Guía Sin Colas',
    sectionHeading: 'Consejos de Viaje y Guía Sin Colas en {city} (2027)',
    sectionIntroBeforeLink:
      'Sigue estos consejos prácticos de 2027 para evitar filas, pasar el control rápido y ahorrar en las {count} experiencias de nuestra ',
    sectionIntroLinkLabel: 'guía de entradas de {city}',
    sectionIntroAfterLink: '.',
    viewTicketCta: 'Ver entrada',
    moreLinksHeading: 'Más entradas populares en {city}:',
    allTicketsLinkLabel: 'Ver las {count} entradas en {city}',
    cardBestTimeTitle: 'Mejor Hora para Evitar Colas',
    cardBestTimeBody:
      'Reserva el primer turno de la mañana o después de las 15:30 entre semana para menos espera en {attraction}. Las horas centrales del fin de semana se agotan rápido en 2027.',
    cardMobileEntryTitle: 'Acceso Móvil con QR',
    cardMobileEntryBody:
      'Guarda el PDF sin conexión antes de llegar a {attraction}, sube el brillo de la pantalla al 100% y ve directo al carril de escaneo digital.',
    cardSecurityTitle: 'Seguridad, Mochilas y Normas',
    cardSecurityBody:
      'Llega 15–20 minutos antes para el control en {attraction}. Lleva una mochila pequeña (sin maletas grandes) y documento de identidad para tarifas reducidas.',
    cardComboTitle: 'Ahorro con Pase Combinado (2027)',
    cardComboBody:
      '¿Visitas 2–3+ imprescindibles en {city}? Compara entradas sueltas frente a {attraction} para ahorrar y llevar un solo pase en el móvil.',
    pocketPassHintPrefix: 'Ahorra más en {city}: compara con',
    pocketPassHintLink: '{title}',
    bestTimeLabel: 'Mejor Hora:',
    mobileLabel: 'Acceso Móvil:',
    securityLabel: 'Seguridad:',
    comboLabel: 'Ahorro:',
  },
  de: {
    guideLinkLabel: 'Lokale Reisetipps & Guide ohne Anstehen',
    sectionHeading: '{city} Reisetipps & Guide ohne Anstehen (2027)',
    sectionIntroBeforeLink:
      'Mit diesen konkreten 2027-Tipps umgehen Sie Warteschlangen, passieren Kontrollen schneller und sparen bei allen {count} Erlebnissen auf unserer ',
    sectionIntroLinkLabel: '{city}-Tickets-Übersicht',
    sectionIntroAfterLink: '.',
    viewTicketCta: 'Ticket ansehen',
    moreLinksHeading: 'Weitere beliebte Tickets in {city}:',
    allTicketsLinkLabel: 'Alle {count} Tickets in {city}',
    cardBestTimeTitle: 'Beste Uhrzeit ohne Warteschlange',
    cardBestTimeBody:
      'Wählen Sie werktags die erste Öffnungsstunde oder nach 15:30 Uhr für kürzere Schlangen an {attraction}. Wochenend-Mittagszeiten sind 2027 oft früh ausverkauft.',
    cardMobileEntryTitle: 'Mobile-QR-Einlass Schritt für Schritt',
    cardMobileEntryBody:
      'Speichern Sie das PDF offline vor der Ankunft bei {attraction}, stellen Sie die Displayhelligkeit auf 100 % und nutzen Sie direkt die Online-Ticket-Spur.',
    cardSecurityTitle: 'Sicherheit, Taschen & Regeln',
    cardSecurityBody:
      'Planen Sie 15–20 Minuten vorab für die Kontrolle an {attraction} ein. Nehmen Sie nur einen kleinen Tagesrucksack (keine Koffer) und einen Ausweis für Ermäßigungen mit.',
    cardComboTitle: 'Spar-Tipp mit Kombi-Pass (2027)',
    cardComboBody:
      'Sie planen 2–3+ Top-Highlights in {city}? Vergleichen Sie Einzeltickets mit {attraction} für deutliche Kombi-Ersparnisse auf einem Handy-Pass.',
    pocketPassHintPrefix: 'Mehr sparen in {city}: vergleichen mit',
    pocketPassHintLink: '{title}',
    bestTimeLabel: 'Beste Zeit:',
    mobileLabel: 'Mobile-Einlass:',
    securityLabel: 'Taschen & Regeln:',
    comboLabel: 'Spar-Tipp:',
  },
  fr: {
    guideLinkLabel: 'Conseils Locaux & Guide Coupe-File',
    sectionHeading: 'Conseils Voyage & Guide Coupe-File à {city} (2027)',
    sectionIntroBeforeLink:
      'Appliquez ces conseils pratiques 2027 pour éviter les files, passer la sécurité sans stress et économiser sur les {count} expériences de notre ',
    sectionIntroLinkLabel: 'guide billetterie {city}',
    sectionIntroAfterLink: '.',
    viewTicketCta: 'Voir le billet',
    moreLinksHeading: 'Autres billets populaires à {city} :',
    allTicketsLinkLabel: 'Voir les {count} billets à {city}',
    cardBestTimeTitle: 'Meilleur Horaire Sans File',
    cardBestTimeBody:
      'Privilégiez le premier créneau du matin ou après 15h30 en semaine pour limiter l’attente à {attraction}. Les créneaux de midi le week-end partent vite en 2027.',
    cardMobileEntryTitle: 'Entrée Mobile QR',
    cardMobileEntryBody:
      'Téléchargez le PDF hors ligne avant d’arriver à {attraction}, réglez la luminosité à 100 % et rejoignez directement la file de scan des e-billets.',
    cardSecurityTitle: 'Sécurité, Sacs & Tenue',
    cardSecurityBody:
      'Arrivez 15 à 20 minutes en avance pour le contrôle à {attraction}. Prévoyez un petit sac (pas de valise) et une pièce d’identité pour tout tarif réduit.',
    cardComboTitle: 'Économies Pass Combiné (2027)',
    cardComboBody:
      'Vous visitez 2 à 3+ incontournables à {city} ? Comparez les billets individuels avec {attraction} pour économiser avec un seul pass mobile.',
    pocketPassHintPrefix: 'Économisez à {city} : comparez avec',
    pocketPassHintLink: '{title}',
    bestTimeLabel: 'Meilleur Horaire :',
    mobileLabel: 'E-Billet QR :',
    securityLabel: 'Sacs & Sécurité :',
    comboLabel: 'Bon Plan :',
  },
  it: {
    guideLinkLabel: 'Consigli Locali e Guida Salta la Fila',
    sectionHeading: 'Consigli di Viaggio e Guida Salta la Fila – {city} (2027)',
    sectionIntroBeforeLink:
      'Segui questi consigli pratici 2027 per evitare le code, superare i controlli rapidamente e risparmiare sulle {count} esperienze nella nostra ',
    sectionIntroLinkLabel: 'guida biglietti di {city}',
    sectionIntroAfterLink: '.',
    viewTicketCta: 'Vedi biglietto',
    moreLinksHeading: 'Altri biglietti popolari a {city}:',
    allTicketsLinkLabel: 'Vedi tutti i {count} biglietti per {city}',
    cardBestTimeTitle: 'Orario Migliore Senza Code',
    cardBestTimeBody:
      'Scegli la prima fascia del mattino o dopo le 15:30 nei giorni feriali per trovare meno fila a {attraction}. I turni centrali del weekend vanno esauriti presto nel 2027.',
    cardMobileEntryTitle: 'Ingresso Mobile con QR',
    cardMobileEntryBody:
      'Salva il PDF offline prima di arrivare a {attraction}, alza la luminosità dello schermo al 100% e vai direttamente alla corsia di scansione digitale.',
    cardSecurityTitle: 'Sicurezza, Borse e Regole',
    cardSecurityBody:
      'Arriva 15–20 minuti prima per i controlli a {attraction}. Porta solo uno zaino piccolo (niente bagagli ingombranti) e un documento per le riduzioni.',
    cardComboTitle: 'Risparmio con Pass Combinato (2027)',
    cardComboBody:
      'Visiti 2–3+ attrazioni principali a {city}? Confronta i biglietti singoli con {attraction} per risparmiare con un unico pass su smartphone.',
    pocketPassHintPrefix: 'Risparmia di più a {city}: confronta con',
    pocketPassHintLink: '{title}',
    bestTimeLabel: 'Orario Ideale:',
    mobileLabel: 'Ingresso QR:',
    securityLabel: 'Borse e Regole:',
    comboLabel: 'Risparmio:',
  },
};

export function getCityTipsCopy(
  locale: LocaleCode,
  cityName?: string
): CityTipsCopy {
  const base = CITY_TIPS_COPY[locale] ?? CITY_TIPS_COPY.en;
  if (locale !== 'el' || !cityName) {
    return base;
  }
  const locative = formatGreekInCity(cityName);
  return {
    ...base,
    moreLinksHeading: base.moreLinksHeading.replace('σε {city}', locative),
    allTicketsLinkLabel: base.allTicketsLinkLabel.replace('σε {city}', locative),
    cardComboBody: base.cardComboBody.replace('σε {city}', locative),
    pocketPassHintPrefix: base.pocketPassHintPrefix
      .replace('σε {city}', locative)
      .replace('({city})', locative),
  };
}

export function getCityTipsGuideLinkLabel(locale: LocaleCode): string {
  return getCityTipsCopy(locale).guideLinkLabel;
}

/**
 * Curated, concrete 2027 insider tips for high-impression trending attractions
 * and major flagship landmarks outside the existing core-city curated maps.
 */
export const CURATED_EXTRA_INSIDER_TIPS: Record<
  string,
  Record<LocaleCode, AttractionInsiderTip[]>
> = {
  'madrid-warner-madrid': {
    en: [
      { label: 'Best Time:', text: 'Arrive 25 minutes before gate opening to ride Superman and Batman coasters with sub-20-minute queues.' },
      { label: 'Mobile Entry:', text: 'Keep your QR barcode downloaded offline and head directly to the turnstiles; skip the box-office window.' },
      { label: 'Bags & Rules:', text: 'Wear closed shoes for thrill rides and bring a refillable bottle—outside large coolers are checked at entry.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Φτάστε 25 λεπτά πριν ανοίξουν οι πύλες για Superman και Batman με αναμονή κάτω από 20 λεπτά.' },
      { label: 'Mobile Είσοδος:', text: 'Έχετε το QR offline και πηγαίνετε κατευθείαν στα τουρνικέ χωρίς στάση στα εκδοτήρια.' },
      { label: 'Τσάντες & Κανόνες:', text: 'Φορέστε κλειστά παπούτσια για τα roller coasters και κρατήστε παγούρι—μεγάλα ψυγεία δεν επιτρέπονται.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Llega 25 minutos antes de abrir para subir primero a Superman y Batman con colas menores de 20 minutos.' },
      { label: 'Acceso Móvil:', text: 'Lleva el código QR guardado sin conexión y ve directo a los tornos sin pasar por taquilla.' },
      { label: 'Seguridad:', text: 'Calzado cerrado para atracciones intensas y mochila compacta; revisan bolsas grandes en la entrada.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Kommen Sie 25 Minuten vor Parköffnung für Superman und Batman mit Wartezeiten unter 20 Minuten.' },
      { label: 'Mobile-Einlass:', text: 'QR-Code offline bereithalten und direkt zu den Drehkreuzen gehen – Kassen können übersprungen werden.' },
      { label: 'Taschen & Regeln:', text: 'Geschlossene Schuhe für Achterbahnen tragen; große Kühlboxen sind am Einlass nicht erlaubt.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Arrivez 25 min avant l’ouverture pour faire Superman et Batman avec moins de 20 min d’attente.' },
      { label: 'E-Billet QR :', text: 'Enregistrez le QR hors ligne et passez directement aux tourniquets sans faire la queue aux caisses.' },
      { label: 'Sacs & Sécurité :', text: 'Chaussures fermées conseillées pour les grands huit ; les grandes glacières sont contrôlées à l’entrée.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Arriva 25 minuti prima dell’apertura per Superman e Batman con attese sotto i 20 minuti.' },
      { label: 'Ingresso QR:', text: 'Salva il codice QR offline e vai dritto ai tornelli saltando le biglietterie.' },
      { label: 'Borse e Regole:', text: 'Scarpe chiuse per le montagne russe e zaino leggero; borse frigo grandi non consentite all’ingresso.' },
    ],
  },
  'madrid-bernabeu-tour': {
    en: [
      { label: 'Best Time:', text: 'Book the first morning slot (around 09:30–10:30) or non-matchday Tuesdays–Thursdays for calmer museum galleries.' },
      { label: 'Mobile Entry:', text: 'Scan your QR ticket at the Tour Bernabéu gate on Paseo de la Castellana—no printed voucher required.' },
      { label: 'Matchday Note:', text: 'On home match days the tour route closes roughly 5 hours before kickoff, so confirm hours before visiting.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε πρωινό slot (09:30–10:30) ή Τρίτη–Πέμπτη εκτός αγώνα για πιο ήσυχες αίθουσες.' },
      { label: 'Mobile Είσοδος:', text: 'Σκανάρετε το QR στην πύλη Tour Bernabéu (Paseo de la Castellana) χωρίς εκτύπωση.' },
      { label: 'Ημέρα Αγώνα:', text: 'Τις ημέρες αγώνα η διαδρομή κλείνει ~5 ώρες πριν τη σέντρα—ελέγξτε πάντα το ωράριο.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva de 09:30 a 10:30 o de martes a jueves sin partido para recorrer el museo con calma.' },
      { label: 'Acceso Móvil:', text: 'Escanea el QR en la puerta del Tour Bernabéu (Paseo de la Castellana) sin imprimir entrada.' },
      { label: 'Día de Partido:', text: 'En días de partido el tour cierra unas 5 horas antes del saque inicial; revisa horarios antes.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Morgens zwischen 09:30 und 10:30 Uhr oder Di–Do ohne Spieltag sind die Galerien deutlich ruhiger.' },
      { label: 'Mobile-Einlass:', text: 'QR-Ticket direkt am Tour-Bernabéu-Tor (Paseo de la Castellana) scannen – kein Ausdruck nötig.' },
      { label: 'Spieltag-Hinweis:', text: 'An Heimspieltagen schließt der Rundgang etwa 5 Stunden vor Anpfiff; Uhrzeiten vorher prüfen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez entre 09h30 et 10h30 ou du mardi au jeudi hors match pour une visite plus fluide.' },
      { label: 'E-Billet QR :', text: 'Scannez votre QR à l’entrée Tour Bernabéu (Paseo de la Castellana) sans billet papier.' },
      { label: 'Jour de Match :', text: 'Les jours de match, le circuit ferme environ 5 h avant le coup d’envoi ; vérifiez l’horaire.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Prenota tra le 09:30 e le 10:30 o dal martedì al giovedì senza partita per meno folla.' },
      { label: 'Ingresso QR:', text: 'Scansiona il QR al cancello Tour Bernabéu (Paseo de la Castellana) senza stampare.' },
      { label: 'Giorno Partita:', text: 'Nei giorni di gara il tour chiude circa 5 ore prima del calcio d’inizio: controlla gli orari.' },
    ],
  },
  'new-york-ny-citypass': {
    en: [
      { label: 'Best Time:', text: 'Reserve Empire State Building sunset slots and Statue of Liberty ferries immediately after buying your pass.' },
      { label: 'Savings Tip:', text: 'Start on day one and pair high-ticket observatories to maximize the 40%+ bundle discount across 9 valid days.' },
      { label: 'Mobile Entry:', text: 'Keep the pass QR in your wallet app; most Midtown stops scan straight at timed-entry checkpoints.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε slots για Empire State (ηλιοβασίλεμα) και Statue of Liberty μόλις αγοράσετε το pass.' },
      { label: 'Οικονομία:', text: 'Ξεκινήστε από την 1η ημέρα και συνδυάστε τα ακριβότερα παρατηρητήρια μέσα στις 9 ημέρες ισχύος.' },
      { label: 'Mobile Είσοδος:', text: 'Κρατήστε το QR στο κινητό—τα περισσότερα αξιοθέατα σκανάρουν απευθείας στο timed-entry.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva el atardecer del Empire State y el ferry a la Estatua de la Libertad nada más comprar el pase.' },
      { label: 'Ahorro:', text: 'Empieza el día 1 y combina los miradores más caros durante los 9 días de validez para ahorrar más.' },
      { label: 'Acceso Móvil:', text: 'Guarda el pase QR en el móvil; se escanea directo en los controles de hora reservada.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Empire-State-Sonnenuntergang und Freiheitsstatue-Fähre direkt nach dem Passkauf vorab reservieren.' },
      { label: 'Spar-Tipp:', text: 'Ab Tag 1 die teuersten Aussichtsplattformen nutzen – der Pass gilt volle 9 Tage ab Aktivierung.' },
      { label: 'Mobile-Einlass:', text: 'QR-Pass auf dem Handy speichern; an den meisten Checkpoints wird direkt mobil gescannt.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez l’Empire State au coucher du soleil et le ferry de la Liberté dès l’achat du pass.' },
      { label: 'Bon Plan :', text: 'Activez dès le jour 1 et ciblez les observatoires majeurs sur les 9 jours de validité.' },
      { label: 'E-Billet QR :', text: 'Gardez le QR dans votre portefeuille mobile pour un scan rapide aux files dédiées.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Prenota subito tramonto sull’Empire State e traghetto Statua della Libertà dopo l’acquisto.' },
      { label: 'Risparmio:', text: 'Inizia dal giorno 1 abbinando gli osservatori più costosi nei 9 giorni di validità.' },
      { label: 'Ingresso QR:', text: 'Salva il pass QR sullo smartphone per la scansione diretta agli accessi orari.' },
    ],
  },
  'venice-doges-palace-skip': {
    en: [
      { label: 'Best Time:', text: 'Enter at 09:00 opening or after 15:00 to cross the Bridge of Sighs without heavy tour-group bottlenecks.' },
      { label: 'Bags & Rules:', text: 'All backpacks must be checked at the free cloakroom inside before entering the historic apartments.' },
      { label: 'Savings Tip:', text: 'Use your combined St. Mark’s Museums ticket within validity to visit Museo Correr on the same square.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Μπείτε στις 09:00 ή μετά τις 15:00 για να διασχίσετε τη Γέφυρα των Στεναγμών με λιγότερο κόσμο.' },
      { label: 'Τσάντες & Κανόνες:', text: 'Τα σακίδια παραδίδονται υποχρεωτικά στο δωρεάν βεστιάριο πριν τις ιστορικές αίθουσες.' },
      { label: 'Οικονομία:', text: 'Αξιοποιήστε το συνδυαστικό εισιτήριο για το Museo Correr στην ίδια πλατεία.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Entra a las 09:00 o después de las 15:00 para cruzar el Puente de los Suspiros sin aglomeraciones.' },
      { label: 'Seguridad:', text: 'Las mochilas se dejan obligatoriamente en el guardarropa gratuito antes de subir a las salas.' },
      { label: 'Ahorro:', text: 'Aprovecha la entrada combinada de los Museos de San Marcos para visitar el Museo Correr.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Direkt um 09:00 Uhr oder nach 15:00 Uhr kommen, um die Seufzerbrücke entspannter zu überqueren.' },
      { label: 'Taschen & Regeln:', text: 'Rucksäcke müssen vor den Sälen an der kostenlosen Garderobe abgegeben werden.' },
      { label: 'Spar-Tipp:', text: 'Mit dem Kombi-Ticket ist oft auch das Museo Correr direkt am Markusplatz abgedeckt.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Entrez à 09h00 ou après 15h00 pour traverser le Pont des Soupirs sans foule.' },
      { label: 'Sacs & Sécurité :', text: 'Les sacs à dos doivent être déposés au vestiaire gratuit avant l’accès aux salles.' },
      { label: 'Bon Plan :', text: 'Profitez du billet combiné des musées de Saint-Marc pour visiter le Museo Correr.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Entra alle 09:00 o dopo le 15:00 per attraversare il Ponte dei Sospiri con meno ressa.' },
      { label: 'Borse e Regole:', text: 'Gli zaini vanno depositati gratuitamente al guardaroba prima di salire nelle sale.' },
      { label: 'Risparmio:', text: 'Sfrutta il biglietto cumulativo dei Musei di Piazza San Marco per includere il Museo Correr.' },
    ],
  },
  'florence-accademia-david': {
    en: [
      { label: 'Best Time:', text: 'Reserve 08:15–09:00 or after 16:30 (closed Mondays) for unhurried views of Michelangelo’s David.' },
      { label: 'Mobile Entry:', text: 'Go to the reserved-entry line on Via Ricasoli 15 minutes before your slot; skip the standby queue.' },
      { label: 'Bags & Rules:', text: 'Large backpacks and water bottles over 500 ml are restricted—travel light to breeze through metal detectors.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε 08:15–09:00 ή μετά τις 16:30 (κλειστά Δευτέρα) για πιο άνετη θέα του Δαβίδ.' },
      { label: 'Mobile Είσοδος:', text: 'Σταθείτε στη γραμμή κρατήσεων στη Via Ricasoli 15 λεπτά πριν την ώρα σας.' },
      { label: 'Τσάντες & Κανόνες:', text: 'Μεγάλα σακίδια και μπουκάλια άνω των 500 ml δεν επιτρέπονται—ελάτε με ελαφριά τσάντα.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva de 08:15 a 09:00 o después de las 16:30 (cerrado los lunes) para ver el David sin prisas.' },
      { label: 'Acceso Móvil:', text: 'Ve a la fila de reservas en Via Ricasoli 15 minutos antes y evita la cola general.' },
      { label: 'Seguridad:', text: 'Mochilas grandes y botellas de más de 500 ml están limitadas en el control.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: '08:15–09:00 Uhr oder nach 16:30 Uhr (montags geschlossen) für ruhige Sicht auf den David.' },
      { label: 'Mobile-Einlass:', text: '15 Minuten vorab in die Reservierungs-Spur in der Via Ricasoli einreihen.' },
      { label: 'Taschen & Regeln:', text: 'Große Rucksäcke und Flaschen über 500 ml sind am Einlass eingeschränkt.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez entre 08h15 et 09h00 ou après 16h30 (fermé le lundi) pour admirer le David au calme.' },
      { label: 'E-Billet QR :', text: 'Rejoignez la file réservée Via Ricasoli 15 min avant votre créneau.' },
      { label: 'Sacs & Sécurité :', text: 'Grands sacs à dos et bouteilles de plus de 500 ml sont restreints au contrôle.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Prenota 08:15–09:00 o dopo le 16:30 (chiuso il lunedì) per ammirare il David con calma.' },
      { label: 'Ingresso QR:', text: 'Vai alla fila prenotati in Via Ricasoli 15 minuti prima del tuo turno.' },
      { label: 'Borse e Regole:', text: 'Zaini grandi e bottiglie oltre 500 ml hanno restrizioni ai controlli di sicurezza.' },
    ],
  },
  'istanbul-hagia-sophia-skip': {
    en: [
      { label: 'Best Time:', text: 'Arrive around 09:00 or mid-afternoon outside Friday prayer closure to enter the upper gallery smoothly.' },
      { label: 'Dress Code:', text: 'Shoulders and knees must be covered; women should bring a headscarf (or borrow one before entry).' },
      { label: 'Mobile Entry:', text: 'Download your QR voucher and use the dedicated foreign-visitor upper gallery entrance ramp.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Πηγαίνετε στις 09:00 ή νωρίς το απόγευμα, εκτός της προσευχής Παρασκευής, για την άνω γκαλερί.' },
      { label: 'Ενδυμασία:', text: 'Καλυμμένοι ώμοι και γόνατα—οι γυναίκες καλό είναι να έχουν μαζί μαντήλα.' },
      { label: 'Mobile Είσοδος:', text: 'Αποθηκεύστε το QR και χρησιμοποιήστε την είσοδο επισκεπτών για την άνω γκαλερί.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ve sobre las 09:00 o a media tarde fuera del rezo del viernes para acceder sin esperas a la galería.' },
      { label: 'Vestimenta:', text: 'Hombros y rodillas cubiertos; se recomienda llevar pañuelo para la cabeza (también disponible allí).' },
      { label: 'Acceso Móvil:', text: 'Descarga el QR y entra por la rampa dedicada a visitantes extranjeros.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Gegen 09:00 Uhr oder nachmittags außerhalb des Freitagsgebets ist der Zugang zur Galerie am flüssigsten.' },
      { label: 'Kleiderordnung:', text: 'Schultern und Knie bedeckt halten; Frauen bringen idealerweise ein Kopftuch mit.' },
      { label: 'Mobile-Einlass:', text: 'QR-Voucher offline laden und den separaten Eingang zur oberen Galerie nutzen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Arrivez vers 09h00 ou en milieu d’après-midi hors prière du vendredi pour un accès fluide.' },
      { label: 'Tenue :', text: 'Épaules et genoux couverts ; foulard recommandé pour les femmes (prêt possible sur place).' },
      { label: 'E-Billet QR :', text: 'Téléchargez le QR et empruntez la rampe dédiée aux visiteurs étrangers.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Arriva verso le 09:00 o nel pomeriggio fuori dalla preghiera del venerdì per la galleria superiore.' },
      { label: 'Abbigliamento:', text: 'Spalle e ginocchia coperte; per le donne consigliato portare un foulard.' },
      { label: 'Ingresso QR:', text: 'Scarica il QR e usa l’ingresso dedicato ai visitatori internazionali.' },
    ],
  },
  'rome-baths-of-caracalla': {
    en: [
      { label: 'Best Time:', text: 'Visit at opening (09:00) or 90 minutes before sunset for golden light on the soaring brick vaults.' },
      { label: 'Mobile Entry:', text: 'Open your QR code offline before walking down Viale delle Terme di Caracalla; scan straight at the turnstile.' },
      { label: 'Good to Know:', text: 'Closed on Mondays in standard schedules; wear supportive shoes for uneven Roman mosaic paths.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επισκεφθείτε στις 09:00 ή 90 λεπτά πριν το ηλιοβασίλεμα για ιδανικό φως στα αρχαία τόξα.' },
      { label: 'Mobile Είσοδος:', text: 'Ανοίξτε το QR offline πριν μπείτε από τη Viale delle Terme di Caracalla.' },
      { label: 'Να Ξέρετε:', text: 'Συνήθως κλειστά τη Δευτέρα—φορέστε άνετα παπούτσια για τα αρχαία μωσαϊκά μονοπάτια.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Visita a las 09:00 o 90 minutos antes del atardecer para la mejor luz en las bóvedas romanas.' },
      { label: 'Acceso Móvil:', text: 'Prepara el QR sin conexión antes de llegar por Viale delle Terme di Caracalla.' },
      { label: 'Consejo:', text: 'Suele cerrar los lunes; lleva calzado cómodo para caminar sobre mosaicos y grava.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Um 09:00 Uhr oder 90 Minuten vor Sonnenuntergang für warmes Licht auf den gewaltigen Ziegelbögen.' },
      { label: 'Mobile-Einlass:', text: 'QR-Code offline an der Viale delle Terme di Caracalla bereithalten und direkt scannen.' },
      { label: 'Gut zu wissen:', text: 'Regulär montags geschlossen; festes Schuhwerk für unebene antike Wege empfohlen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Visitez à 09h00 ou 90 min avant le coucher du soleil pour la lumière dorée sur les voûtes.' },
      { label: 'E-Billet QR :', text: 'Ouvrez le QR hors ligne avant l’entrée sur Viale delle Terme di Caracalla.' },
      { label: 'À Savoir :', text: 'Généralement fermé le lundi ; chaussures confortables pour les sols antiques.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Visita alle 09:00 o 90 minuti prima del tramonto per la luce calda sulle volte antiche.' },
      { label: 'Ingresso QR:', text: 'Prepara il QR offline prima di entrare da Viale delle Terme di Caracalla.' },
      { label: 'Da Sapere:', text: 'Generalmente chiuso il lunedì; scarpe comode per i percorsi sui mosaici romani.' },
    ],
  },
  'rome-colosseum-arena': {
    en: [
      { label: 'Best Time:', text: 'Book the first morning slot (08:30–09:30) or late afternoon to avoid harsh midday heat inside the bowl.' },
      { label: 'ID Required:', text: 'Tickets are strictly nominative in 2027—bring the exact matching passport or national ID for every guest.' },
      { label: 'Bags & Rules:', text: 'Only small bags allowed (no large backpacks or glass); pair with Roman Forum & Palatine Hill inside 24 h.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επιλέξτε 08:30–09:30 ή αργά το απόγευμα για να αποφύγετε τη ζέστη στην αρένα.' },
      { label: 'Απαραίτητη Ταυτότητα:', text: 'Τα εισιτήρια είναι ονομαστικά—κάθε επισκέπτης πρέπει να έχει διαβατήριο ή ταυτότητα.' },
      { label: 'Τσάντες & Κανόνες:', text: 'Μόνο μικρές τσάντες επιτρέπονται· συνδυάστε με Ρωμαϊκή Αγορά & Παλατίνο Λόφο εντός 24 ωρών.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Elige 08:30–09:30 o última hora de la tarde para evitar el calor fuerte en la arena.' },
      { label: 'DNI Obligatorio:', text: 'Las entradas son nominativas en 2027: lleva pasaporte o DNI coincidente para cada visitante.' },
      { label: 'Seguridad:', text: 'Solo bolsos pequeños (sin mochilas grandes); incluye Foro Romano y Palatino en 24 h.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Ersten Morgen-Slot (08:30–09:30 Uhr) oder späten Nachmittag wählen, um die Mittagshitze zu meiden.' },
      { label: 'Ausweispflicht:', text: 'Tickets sind 2027 streng personalisiert – passenden Reisepass oder Ausweis für alle mitführen.' },
      { label: 'Taschen & Regeln:', text: 'Nur kleine Taschen erlaubt; Forum Romanum & Palatin innerhalb von 24 Std. mitnehmen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Choisissez 08h30–09h30 ou la fin d’après-midi pour éviter la chaleur de midi.' },
      { label: 'Pièce d’Identité :', text: 'Billets strictement nominatifs en 2027 : apportez passeport ou carte d’identité pour chacun.' },
      { label: 'Sacs & Sécurité :', text: 'Petits sacs uniquement ; combinez avec le Forum Romain et le Palatin sous 24 h.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Scegli 08:30–09:30 o tardo pomeriggio per evitare il caldo intenso nell’arena.' },
      { label: 'Documento Obbligatorio:', text: 'Biglietti nominativi nel 2027: porta passaporto o carta d’identità per ogni ospite.' },
      { label: 'Borse e Regole:', text: 'Solo borse piccole ammesse; abbina Foro Romano e Palatino entro 24 ore.' },
    ],
  },
  'rome-vatican-sistine': {
    en: [
      { label: 'Best Time:', text: 'Book 08:00–09:00 or post-15:00 slots Tuesday–Thursday; avoid Wednesdays (Papal Audience) and busy Fridays.' },
      { label: 'Dress Code:', text: 'Cover shoulders and knees strictly for both the Sistine Chapel and St. Peter’s access—no hats inside.' },
      { label: 'Mobile Entry:', text: 'Arrive 20 minutes early at Viale Vaticano with your voucher barcode and ID ready for airport-style screening.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε 08:00–09:00 ή μετά τις 15:00 Τρίτη–Πέμπτη· αποφύγετε Τετάρτες λόγω Παπικής Ακρόασης.' },
      { label: 'Ενδυμασία:', text: 'Αυστηρός κανόνας για καλυμμένους ώμους και γόνατα στην Καπέλα Σιξτίνα.' },
      { label: 'Mobile Είσοδος:', text: 'Φτάστε 20 λεπτά νωρίτερα στη Viale Vaticano με έτοιμο QR και ταυτότητα.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva 08:00–09:00 o desde las 15:00 de martes a jueves; evita los miércoles por la Audiencia Papal.' },
      { label: 'Vestimenta:', text: 'Hombros y rodillas estrictamente cubiertos en la Capilla Sixtina y sin gorras.' },
      { label: 'Acceso Móvil:', text: 'Llega 20 minutos antes a Viale Vaticano con el código de barras listo para el control.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Di–Do von 08:00–09:00 Uhr oder ab 15:00 Uhr; mittwochs wegen Generalaudienz deutlich voller.' },
      { label: 'Kleiderordnung:', text: 'Schultern und Knie müssen in der Sixtinischen Kapelle strikt bedeckt sein.' },
      { label: 'Mobile-Einlass:', text: '20 Minuten vorab am Viale Vaticano mit QR-Code und Ausweis zur Kontrolle erscheinen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Mardi–jeudi de 08h00 à 09h00 ou après 15h00 ; évitez le mercredi matin (Audience papale).' },
      { label: 'Tenue :', text: 'Épaules et genoux strictement couverts dans la Chapelle Sixtine.' },
      { label: 'E-Billet QR :', text: 'Arrivez 20 min avant sur Viale Vaticano avec votre QR prêt pour le contrôle.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Martedì–giovedì 08:00–09:00 o dopo le 15:00; evita il mercoledì per l’Udienza Papale.' },
      { label: 'Abbigliamento:', text: 'Spalle e ginocchia rigorosamente coperte nella Cappella Sistina.' },
      { label: 'Ingresso QR:', text: 'Arriva 20 minuti prima su Viale Vaticano con QR e documento pronti.' },
    ],
  },
  'athens-cycladic-art-museum': {
    en: [
      { label: 'Best Time:', text: 'Visit weekday mornings (10:00–12:00) for quiet Kolonaki galleries; note the museum is closed on Tuesdays.' },
      { label: 'Mobile Entry:', text: 'Scan your QR ticket at the Neofytou Douka reception desk and pick up the free gallery map.' },
      { label: 'Savings Tip:', text: 'Combine with the Benaki Museum just 3 minutes away on foot using a multi-museum Athens pass.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επισκεφθείτε καθημερινές 10:00–12:00 στο Κολωνάκι—προσοχή, το μουσείο κλείνει κάθε Τρίτη.' },
      { label: 'Mobile Είσοδος:', text: 'Σκανάρετε το QR στη ρεσεψιόν (Νεοφύτου Δούκα) για άμεση είσοδο.' },
      { label: 'Οικονομία:', text: 'Συνδυάστε το με το Μουσείο Μπενάκη σε 3 λεπτά περπάτημα μέσω ενιαίας κάρτας μουσείων.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ve entre semana de 10:00 a 12:00 por las salas tranquilas de Kolonaki; cierra los martes.' },
      { label: 'Acceso Móvil:', text: 'Escanea tu QR en la recepción de Neofytou Douka para entrar sin filas.' },
      { label: 'Ahorro:', text: 'Combínalo con el Museo Benaki (a 3 minutos a pie) mediante un pase multimuseo.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Werktags 10:00–12:00 Uhr in Kolonaki besonders ruhig; dienstags geschlossen.' },
      { label: 'Mobile-Einlass:', text: 'QR-Code direkt an der Rezeption in der Neofytou Douka scannen.' },
      { label: 'Spar-Tipp:', text: 'Mit dem Benaki-Museum (3 Min. Fußweg) per Kombi-Museumspass clever verbinden.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'En semaine de 10h00 à 12h00 à Kolonaki ; fermé le mardi.' },
      { label: 'E-Billet QR :', text: 'Scannez votre QR à l’accueil (Neofytou Douka) pour entrer rapidement.' },
      { label: 'Bon Plan :', text: 'Combinez avec le musée Benaki à 3 minutes à pied via un pass multi-musées.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: 'Nei feriali 10:00–12:00 nel quartiere di Kolonaki; chiuso il martedì.' },
      { label: 'Ingresso QR:', text: 'Scansiona il QR alla reception in Neofytou Douka per entrare subito.' },
      { label: 'Risparmio:', text: 'Abbinalo al Museo Benaki (3 minuti a piedi) con un pass multi-museo.' },
    ],
  },
  'athens-national-archaeological-museum': {
    en: [
      { label: 'Best Time:', text: 'Go right at opening (08:30–10:00) or after 15:00 to enjoy the Mask of Agamemnon room in peace.' },
      { label: 'Bags & Rules:', text: 'Large backpacks go in the free cloakroom; keep small valuables with you and flash photography off.' },
      { label: 'Good to Know:', text: 'Allow 2–2.5 hours minimum—start on the ground floor Mycenaean & Classical sculpture wings first.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Πηγαίνετε 08:30–10:00 ή μετά τις 15:00 για να δείτε ήρεμα τη Χρυσή Μάσκα του Αγαμέμνονα.' },
      { label: 'Τσάντες & Κανόνες:', text: 'Μεγάλα σακίδια παραδίδονται στο δωρεάν βεστιάριο· φωτογραφίες χωρίς φλας.' },
      { label: 'Να Ξέρετε:', text: 'Υπολογίστε τουλάχιστον 2–2,5 ώρες ξεκινώντας από τις Μυκηναϊκές και Κλασικές αίθουσες.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ve de 08:30 a 10:00 o después de las 15:00 para ver la Máscara de Agamenón sin multitudes.' },
      { label: 'Seguridad:', text: 'Las mochilas grandes se dejan en el guardarropa gratuito; fotos sin flash.' },
      { label: 'Consejo:', text: 'Reserva 2–2,5 horas y empieza por las salas micénicas y esculturas clásicas.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: '08:30–10:00 Uhr oder nach 15:00 Uhr für ruhigen Blick auf die Maske des Agamemnon.' },
      { label: 'Taschen & Regeln:', text: 'Große Rucksäcke kostenfrei abgeben; Fotografieren nur ohne Blitz.' },
      { label: 'Gut zu wissen:', text: 'Mindestens 2–2,5 Stunden einplanen und im Erdgeschoss (Mykene) starten.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: '08h30–10h00 ou après 15h00 pour admirer le masque d’Agamemnon au calme.' },
      { label: 'Sacs & Sécurité :', text: 'Grands sacs déposés au vestiaire gratuit ; photos sans flash.' },
      { label: 'À Savoir :', text: 'Prévoyez 2 h à 2 h 30 en commençant par les salles mycéniennes.' },
    ],
    it: [
      { label: 'Orario Ideale:', text: '08:30–10:00 o dopo le 15:00 per ammirare la Maschera di Agamennone senza folla.' },
      { label: 'Borse e Regole:', text: 'Zaini grandi al guardaroba gratuito; foto senza flash.' },
      { label: 'Da Sapere:', text: 'Considera almeno 2–2,5 ore partendo dalle sale micenee al piano terra.' },
    ],
  },
};

function shortAttractionName(title: string): string {
  const cleaned = title.split(/[–—|]/)[0]?.trim() || title.trim();
  return cleaned.length > 52 ? `${cleaned.slice(0, 49).trim()}…` : cleaned;
}

/**
 * Generates deterministic, attraction-specific 2027 insider tips so no two
 * attractions ever fall back to generic duplicated filler bullets.
 */
export function buildAttractionSpecificTips(
  attraction: AttractionItem,
  cityName: string,
  locale: LocaleCode,
  passAttraction?: AttractionItem | null
): AttractionInsiderTip[] {
  const copy = getCityTipsCopy(locale);
  const name = shortAttractionName(attraction.title);
  const isFlexible = attraction.entryMode === 'flexible';

  const bestTimeText: Record<LocaleCode, string> = {
    en: isFlexible
      ? `Visit ${name} right after opening or late afternoon on weekdays for calmer galleries in ${cityName}.`
      : `Choose the first morning slot or post-15:30 entry for ${name} to skip peak 2027 tour-group lines in ${cityName}.`,
    el: isFlexible
      ? `Επισκεφθείτε το ${name} νωρίς το πρωί ή αργά το απόγευμα τις καθημερινές για πιο ήσυχη εμπειρία ${formatGreekInCity(cityName)}.`
      : `Επιλέξτε το πρώτο πρωινό slot ή μετά τις 15:30 για το ${name} ώστε να αποφύγετε τις ουρές αιχμής ${formatGreekInCity(cityName)}.`,
    es: isFlexible
      ? `Visita ${name} a primera hora o a última de la tarde entre semana para menos afluencia en ${cityName}.`
      : `Elige el primer turno o después de las 15:30 en ${name} para evitar grupos grandes en ${cityName}.`,
    de: isFlexible
      ? `Besuchen Sie ${name} werktags direkt nach Öffnung oder am späten Nachmittag für ruhigere Bereiche in ${cityName}.`
      : `Wählen Sie den ersten Morgen-Slot oder nach 15:30 Uhr für ${name}, um Warteschlangen in ${cityName} zu sparen.`,
    fr: isFlexible
      ? `Visitez ${name} à l’ouverture ou en fin d’après-midi en semaine pour profiter de ${cityName} au calme.`
      : `Choisissez le premier créneau ou après 15h30 pour ${name} afin d’éviter les files de groupe à ${cityName}.`,
    it: isFlexible
      ? `Visita ${name} all’apertura o nel tardo pomeriggio nei giorni feriali per meno folla a ${cityName}.`
      : `Scegli la prima fascia o dopo le 15:30 per ${name} per saltare i picchi dei gruppi a ${cityName}.`,
  };

  const mobileText: Record<LocaleCode, string> = {
    en: `Save your ${name} QR voucher offline, set brightness to 100%, and arrive 15–20 min early for security screening.`,
    el: `Αποθηκεύστε το QR του ${name} offline, φωτεινότητα στο 100% και προσέλθετε 15–20 λεπτά νωρίτερα για έλεγχο.`,
    es: `Guarda el QR de ${name} sin conexión, brillo al 100% y llega 15–20 min antes para el control.`,
    de: `Speichern Sie den ${name}-QR-Code offline (100 % Helligkeit) und erscheinen Sie 15–20 Min. vorab.`,
    fr: `Enregistrez le QR de ${name} hors ligne (luminosité 100 %) et arrivez 15–20 min avant le contrôle.`,
    it: `Salva il QR di ${name} offline (luminosità 100%) e arriva 15–20 min prima per i controlli.`,
  };

  const comboOrSecurityText: Record<LocaleCode, string> = passAttraction && passAttraction.id !== attraction.id
    ? {
        en: `Travel light (small bag only) and compare single tickets with ${shortAttractionName(passAttraction.title)} if seeing 2–3+ sights.`,
        el: `Μικρό σακίδιο μόνο· αν δείτε 2–3+ αξιοθέατα, συγκρίνετε με το ${shortAttractionName(passAttraction.title)}.`,
        es: `Lleva mochila pequeña y compara con ${shortAttractionName(passAttraction.title)} si visitas 2–3+ lugares.`,
        de: `Nur kleiner Rucksack; bei 2–3+ Zielen lohnt sich der Vergleich mit ${shortAttractionName(passAttraction.title)}.`,
        fr: `Petit sac conseillé ; pour 2–3+ visites, comparez avec ${shortAttractionName(passAttraction.title)}.`,
        it: `Solo zaino piccolo; per 2–3+ attrazioni confronta con ${shortAttractionName(passAttraction.title)}.`,
      }
    : {
        en: `Pack a small daypack (large luggage needs cloakrooms) and bring photo ID for any reduced-rate ${name} ticket.`,
        el: `Προτιμήστε μικρό σακίδιο και έχετε ταυτότητα για μειωμένα εισιτήρια στο ${name}.`,
        es: `Lleva mochila compacta (maletas en consigna) y documento de identidad para tarifas reducidas en ${name}.`,
        de: `Kleiner Rucksack statt Großgepäck und Ausweis für ermäßigte ${name}-Tickets bereithalten.`,
        fr: `Petit sac recommandé et pièce d’identité obligatoire pour tout tarif réduit à ${name}.`,
        it: `Zaino compatto (bagagli al deposito) e documento per eventuali biglietti ridotti a ${name}.`,
      };

  return [
    { label: copy.bestTimeLabel, text: bestTimeText[locale] ?? bestTimeText.en },
    { label: copy.mobileLabel, text: mobileText[locale] ?? mobileText.en },
    {
      label: passAttraction && passAttraction.id !== attraction.id ? copy.comboLabel : copy.securityLabel,
      text: comboOrSecurityText[locale] ?? comboOrSecurityText.en,
    },
  ];
}

/**
 * Replaces the single duplicated boilerplate sentence inside #visitor-info on
 * every attraction page with a concise, attraction-specific 2027 arrival note.
 */
export function buildAttractionVisitorNote(
  attraction: AttractionItem,
  cityName: string,
  locale: LocaleCode
): string {
  const name = shortAttractionName(attraction.title);
  const isFlexible = attraction.entryMode === 'flexible';
  const durationHint = attraction.suggestedDuration || attraction.durationBadge || '';

  const notes: Record<LocaleCode, string> = {
    en: isFlexible
      ? `Save your ${name} mobile QR voucher offline and carry a small bag for fast security screening in ${cityName}. Plan roughly ${durationHint || '1.5–2 hrs'} and bring photo ID for reduced fares.`
      : `Arrive 15–20 minutes before your reserved ${name} slot for mandatory security checks in ${cityName}, with your offline QR ticket at 100% brightness and photo ID if claiming concessions.`,
    el: isFlexible
      ? `Αποθηκεύστε το mobile QR του ${name} offline και κρατήστε μικρή τσάντα για γρήγορο έλεγχο ${formatGreekInCity(cityName)}. Υπολογίστε περίπου ${durationHint || '1,5–2 ώρες'} και φέρτε ταυτότητα για εκπτώσεις.`
      : `Προσέλθετε 15–20 λεπτά πριν την κλεισμένη ώρα για το ${name} ${formatGreekInCity(cityName)}, με το offline QR σε μέγιστη φωτεινότητα και ταυτότητα για τυχόν μειωμένο εισιτήριο.`,
    es: isFlexible
      ? `Guarda el QR móvil de ${name} sin conexión y lleva mochila pequeña para pasar rápido en ${cityName}. Calcula ${durationHint || '1,5–2 h'} y porta documento de identidad si aplica descuento.`
      : `Llega 15–20 minutos antes de tu franja reservada en ${name} (${cityName}) con el QR sin conexión al 100% de brillo y documento de identidad para tarifas reducidas.`,
    de: isFlexible
      ? `Speichern Sie das ${name}-QR-Ticket offline und reisen Sie mit kleinem Rucksack für schnelle Kontrollen in ${cityName}. Planen Sie ca. ${durationHint || '1,5–2 Std.'} sowie Ausweis für Ermäßigungen ein.`
      : `Erscheinen Sie 15–20 Minuten vor Ihrem reservierten ${name}-Zeitfenster in ${cityName} mit offline gespeichertem QR-Code (100 % Helligkeit) und Ausweis für Ermäßigungen.`,
    fr: isFlexible
      ? `Enregistrez le QR mobile de ${name} hors ligne et prévoyez un petit sac pour la sécurité à ${cityName}. Comptez environ ${durationHint || '1 h 30–2 h'} et une pièce d’identité si tarif réduit.`
      : `Présentez-vous 15 à 20 minutes avant votre créneau pour ${name} à ${cityName}, QR hors ligne luminosité à 100 %, avec pièce d’identité pour les réductions.`,
    it: isFlexible
      ? `Salva offline il QR mobile di ${name} e porta uno zaino piccolo per controlli rapidi a ${cityName}. Considera circa ${durationHint || '1,5–2 ore'} e un documento per tariffe ridotte.`
      : `Arriva 15–20 minuti prima della fascia prenotata per ${name} a ${cityName}, con QR offline a luminosità massima e documento d’identità per eventuali riduzioni.`,
  };

  return notes[locale] ?? notes.en;
}

export interface CityTipCardModel {
  kind: 'bestTime' | 'mobileEntry' | 'security' | 'combo';
  title: string;
  body: string;
  target: AttractionItem;
}

export function pickCityTipsBundle(
  city: CityData,
  locale: LocaleCode
): {
  cards: CityTipCardModel[];
  extraLinks: AttractionItem[];
} {
  const copy = getCityTipsCopy(locale);
  const all = city.attractions;
  const used = new Set<string>();

  const take = (predicate: (a: AttractionItem) => boolean): AttractionItem | null => {
    const found = all.find((a) => !used.has(a.id) && predicate(a));
    if (found) {
      used.add(found.id);
      return found;
    }
    const fallback = all.find((a) => !used.has(a.id));
    if (fallback) {
      used.add(fallback.id);
      return fallback;
    }
    return all[0] ?? null;
  };

  const skipTarget = take((a) => a.category === 'Skip-the-Line');
  const museumTarget = take((a) => a.category === 'Museums');
  const tourTarget = take((a) => a.category === 'Events & Tours');
  const passTarget = take((a) => a.category === 'City Passes');

  const cards: CityTipCardModel[] = [];
  if (skipTarget) {
    cards.push({
      kind: 'bestTime',
      title: copy.cardBestTimeTitle,
      body: copy.cardBestTimeBody,
      target: skipTarget,
    });
  }
  if (museumTarget) {
    cards.push({
      kind: 'mobileEntry',
      title: copy.cardMobileEntryTitle,
      body: copy.cardMobileEntryBody,
      target: museumTarget,
    });
  }
  if (tourTarget) {
    cards.push({
      kind: 'security',
      title: copy.cardSecurityTitle,
      body: copy.cardSecurityBody,
      target: tourTarget,
    });
  }
  if (passTarget) {
    cards.push({
      kind: 'combo',
      title: copy.cardComboTitle,
      body: copy.cardComboBody,
      target: passTarget,
    });
  }

  const extraLinks = all.filter((a) => !used.has(a.id)).slice(0, 6);
  return { cards, extraLinks };
}
