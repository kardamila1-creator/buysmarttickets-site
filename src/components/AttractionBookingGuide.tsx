import React from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Headphones,
  Landmark,
  Lightbulb,
  ShieldCheck,
  Smartphone,
  Ticket,
  Users,
} from 'lucide-react';
import type { LocaleCode } from '../i18n/types';
import type { AttractionCategory, AttractionInsiderTip, AttractionItem } from '../types';
import type { PartnerCurrency } from '../utils/currency';
import {
  formatStartingPrice,
  getAttractionMinPrice,
  getStartingPriceDisclaimer,
} from '../utils/pricing';
import { BARCELONA_INSIDER_TIPS } from '../data/barcelonaCuratedData';
import { DUBAI_INSIDER_TIPS } from '../data/dubaiCuratedData';
import { LONDON_INSIDER_TIPS } from '../data/londonCuratedData';
import { PARIS_INSIDER_TIPS } from '../data/parisCuratedData';
import {
  buildAttractionSpecificTips,
  CURATED_EXTRA_INSIDER_TIPS,
  getCityTipsCopy,
} from '../data/cityTipsData';
import { formatTemplate } from '../i18n';
import { buildLocalizedPath } from '../i18n/routing';
import { CurrencyConverter } from './CurrencyConverter';
import { RaynaPromoPill } from './RaynaPromoPill';
import { buildAttractionImageAlt } from '../utils/seo';

interface GuideCopy {
  planHeading: string;
  selfGuidedLabel: string;
  selfGuidedCopy: string;
  guidedLabel: string;
  guidedCopy: string;
  dayTripSelfLabel: string;
  dayTripSelfCopy: string;
  dayTripGuidedLabel: string;
  dayTripGuidedCopy: string;
  passSelfLabel: string;
  passSelfCopy: string;
  passGuidedLabel: string;
  passGuidedCopy: string;
  insiderTipsHeading: string;
  primaryBadge: string;
  primaryCta: string;
  stickyCta: string;
  bookTicketsCta: string;
  trustMicroCopy: string;
  trustMobile: string;
  trustCancel: string;
  unavailableBadge: string;
  unavailableCopy: string;
  nextDestinationHeading: string;
  categoryAccentLabels: Record<AttractionCategory, string>;
  defaultTips: Record<AttractionCategory, AttractionInsiderTip[]>;
  tipLabels: {
    bestTime: string;
    entrance: string;
    goodToKnow: string;
  };
  durationPresets: {
    shortSelf: string;
    shortGuided: string;
    standardSelf: string;
    standardGuided: string;
    museumSelf: string;
    museumGuided: string;
    halfDaySelf: string;
    halfDayGuided: string;
    fullDaySelf: string;
    fullDayGuided: string;
    passSelf: string;
    passGuided: string;
  };
}

const GUIDE_COPY: Record<LocaleCode, GuideCopy> = {
  en: {
    planHeading: 'Quick Visit Guide & Insider Tips',
    selfGuidedLabel: 'Self-Guided / Audio Guide',
    selfGuidedCopy:
      'Skip the ticket-office line and explore at your own pace.',
    guidedLabel: 'With Live Guide',
    guidedCopy:
      'A licensed guide shares the history and stories behind the sights.',
    dayTripSelfLabel: 'Transfer & Independent Time',
    dayTripSelfCopy:
      'Relax on round-trip transport and explore the destination freely.',
    dayTripGuidedLabel: 'Full Guided Excursion',
    dayTripGuidedCopy:
      'Includes an expert guide sharing stories and local context along the way.',
    passSelfLabel: 'Flexible Digital Pass',
    passSelfCopy:
      'Activate once on your phone and visit included stops at your own pace.',
    passGuidedLabel: 'Guided Highlights Combo',
    passGuidedCopy:
      'Pair key entries with commentary or guided tours for deeper context.',
    insiderTipsHeading: 'Pocket Insider Tips',
    primaryBadge: 'Official Partner',
    primaryCta: 'Check Availability & Prices',
    stickyCta: 'Check Availability & Prices',
    bookTicketsCta: 'Book Tickets',
    trustMicroCopy:
      '✓ Instant Mobile Ticket • ✓ Official Booking Partner • ✓ Free Cancellation (where eligible)',
    trustMobile: 'Instant mobile QR',
    trustCancel: 'Free cancellation options',
    unavailableBadge: 'Temporarily Unavailable',
    unavailableCopy:
      'Tickets for this attraction are currently unavailable through our verified booking partners.',
    nextDestinationHeading: 'Next Destination?',
    categoryAccentLabels: {
      'Skip-the-Line': 'Skip-the-Line Monument · Instant QR',
      Museums: 'Museum & Gallery · Mobile QR',
      'Events & Tours': 'Tour & Experience · Live Rates',
      'City Passes': 'Multi-Attraction Pass · Flexible',
    },
    tipLabels: {
      bestTime: 'Best Time:',
      entrance: 'Entrance Tip:',
      goodToKnow: 'Good to Know:',
    },
    defaultTips: {
      'Skip-the-Line': [
        {
          label: 'Best Time:',
          text: 'Go right at opening or late afternoon for calmer paths and softer light.',
        },
        {
          label: 'Entrance Tip:',
          text: 'Arrive 15 minutes early with your phone QR ticket ready for security checks.',
        },
        {
          label: 'Good to Know:',
          text: 'Wear comfortable walking shoes and bring ID if booking reduced tickets.',
        },
      ],
      Museums: [
        {
          label: 'Best Time:',
          text: 'Weekday mornings and late afternoons are usually the quietest inside.',
        },
        {
          label: 'Entrance Tip:',
          text: 'Head straight to the online ticket scan lane—large bags often need cloakroom storage.',
        },
        {
          label: 'Good to Know:',
          text: 'Download audio guides on Wi-Fi beforehand and check if flash photography is off.',
        },
      ],
      'Events & Tours': [
        {
          label: 'Best Time:',
          text: 'Book a day or two ahead in high season to lock in your preferred departure slot.',
        },
        {
          label: 'Meeting Tip:',
          text: 'Double-check the exact meeting pin on your voucher and arrive 15 minutes early.',
        },
        {
          label: 'Good to Know:',
          text: 'Bring water, sun protection, and a light layer depending on the weather.',
        },
      ],
      'City Passes': [
        {
          label: 'Best Time:',
          text: 'Start early on day one to get the highest value from consecutive-day passes.',
        },
        {
          label: 'Logistics Tip:',
          text: 'Check if any headline landmark requires reserving a free timed entry slot in advance.',
        },
        {
          label: 'Good to Know:',
          text: 'Keep your phone charged and offline maps handy between included stops.',
        },
      ],
    },
    durationPresets: {
      shortSelf: '~45–60 mins',
      shortGuided: '~1.5 hrs',
      standardSelf: '~1.5–2 hrs',
      standardGuided: '~2.5–3 hrs',
      museumSelf: '~1.5–2.5 hrs',
      museumGuided: '~2.5–3 hrs',
      halfDaySelf: '~4–5 hrs',
      halfDayGuided: '~5–6 hrs',
      fullDaySelf: '~8–10 hrs',
      fullDayGuided: '~9–11 hrs',
      passSelf: 'Flexible multi-stop',
      passGuided: '1–3 days suggested',
    },
  },
  el: {
    planHeading: 'Ταξιδιωτικός Οδηγός & Μυστικά Επίσκεψης',
    selfGuidedLabel: 'Απλή Είσοδος / Ακουστικός Οδηγός',
    selfGuidedCopy:
      'Μπαίνετε χωρίς ουρά στα εκδοτήρια και εξερευνείτε με τον δικό σας ρυθμό.',
    guidedLabel: 'Με Ζωντανό Ξεναγό',
    guidedCopy:
      'Αδειούχος ξεναγός σας εξηγεί την ιστορία και τα μυστικά του μνημείου.',
    dayTripSelfLabel: 'Μεταφορά & Ελεύθερος Χρόνος',
    dayTripSelfCopy:
      'Άνετη μεταφορά με επιστροφή και ελεύθερος χρόνος να εξερευνήσετε.',
    dayTripGuidedLabel: 'Οργανωμένη Εκδρομή με Ξεναγό',
    dayTripGuidedCopy:
      'Περιλαμβάνει έμπειρο ξεναγό που σας παρουσιάζει την ιστορία και τα τοπικά μυστικά.',
    passSelfLabel: 'Ευέλικτη Ψηφιακή Κάρτα',
    passSelfCopy:
      'Ενεργοποιείται στο κινητό και επισκέπτεστε τα αξιοθέατα όποτε θέλετε.',
    passGuidedLabel: 'Συνδυασμός με Ξενάγηση',
    passGuidedCopy:
      'Συνδυάστε βασικές εισόδους με ξενάγηση για πιο ολοκληρωμένη εικόνα.',
    insiderTipsHeading: 'Χρήσιμα Tips για την Επίσκεψη',
    primaryBadge: 'Επίσημος συνεργάτης κρατήσεων',
    primaryCta: 'Έλεγχος Διαθεσιμότητας & Τιμών',
    stickyCta: 'Έλεγχος Διαθεσιμότητας & Τιμών',
    bookTicketsCta: 'Κράτηση Εισιτηρίων',
    trustMicroCopy:
      '✓ Άμεσο Εισιτήριο στο Κινητό • ✓ Επίσημος Συνεργάτης • ✓ Δωρεάν Ακύρωση (όπου ισχύει)',
    trustMobile: 'Άμεσο mobile QR',
    trustCancel: 'Επιλογές δωρεάν ακύρωσης',
    unavailableBadge: 'Προσωρινά Μη Διαθέσιμο',
    unavailableCopy:
      'Τα εισιτήρια για αυτό το αξιοθέατο δεν είναι διαθέσιμα αυτή τη στιγμή μέσω των επιβεβαιωμένων συνεργατών μας.',
    nextDestinationHeading: 'Επόμενος Προορισμός;',
    categoryAccentLabels: {
      'Skip-the-Line': 'Μνημείο Χωρίς Ουρά · Άμεσο QR',
      Museums: 'Μουσείο & Συλλογή · Mobile QR',
      'Events & Tours': 'Εκδρομή & Εμπειρία · Live Τιμές',
      'City Passes': 'Κάρτα Πόλης · Ευέλικτη Χρήση',
    },
    tipLabels: {
      bestTime: 'Ιδανική Ώρα:',
      entrance: 'Καλύτερη Είσοδος:',
      goodToKnow: 'Να Ξέρετε:',
    },
    defaultTips: {
      'Skip-the-Line': [
        {
          label: 'Ιδανική Ώρα:',
          text: 'Πηγαίνετε νωρίς στο άνοιγμα ή αργά το απόγευμα για λιγότερο κόσμο και ζέστη.',
        },
        {
          label: 'Καλύτερη Είσοδος:',
          text: 'Φτάστε 15 λεπτά νωρίτερα με έτοιμο το QR στο κινητό για τον έλεγχο ασφαλείας.',
        },
        {
          label: 'Να Ξέρετε:',
          text: 'Φορέστε άνετα παπούτσια και έχετε ταυτότητα αν δικαιούστε μειωμένο εισιτήριο.',
        },
      ],
      Museums: [
        {
          label: 'Ιδανική Ώρα:',
          text: 'Τα πρωινά καθημερινών και τα απογεύματα έχουν συνήθως τη λιγότερη κίνηση.',
        },
        {
          label: 'Είσοδος:',
          text: 'Πηγαίνετε κατευθείαν στη λωρίδα online εισιτηρίων — μεγάλες τσάντες μπαίνουν σε βεστιάριο.',
        },
        {
          label: 'Να Ξέρετε:',
          text: 'Κατεβάστε τον ηχητικό οδηγό με Wi-Fi πριν φτάσετε και απενεργοποιήστε το φλας.',
        },
      ],
      'Events & Tours': [
        {
          label: 'Ιδανική Ώρα:',
          text: 'Κλείστε 1–2 μέρες νωρίτερα σε υψηλή σεζόν για να βρείτε την ώρα που σας βολεύει.',
        },
        {
          label: 'Σημείο Συνάντησης:',
          text: 'Ελέγξτε την ακριβή τοποθεσία στο voucher και φτάστε 15 λεπτά πριν την αναχώρηση.',
        },
        {
          label: 'Να Ξέρετε:',
          text: 'Πάρτε μαζί νερό, αντηλιακό και ένα ελαφρύ πανωφόρι ανάλογα με τον καιρό.',
        },
      ],
      'City Passes': [
        {
          label: 'Ιδανική Ώρα:',
          text: 'Ξεκινήστε νωρίς την πρώτη μέρα για να αξιοποιήσετε στο έπακρο την κάρτα σας.',
        },
        {
          label: 'Χρήσιμο Tip:',
          text: 'Δείτε αν κάποιο κορυφαίο μνημείο χρειάζεται δωρεάν κράτηση ώρας εκ των προτέρων.',
        },
        {
          label: 'Να Ξέρετε:',
          text: 'Έχετε φορτισμένο κινητό και offline χάρτες για εύκολες μετακινήσεις.',
        },
      ],
    },
    durationPresets: {
      shortSelf: '~45–60 λεπτά',
      shortGuided: '~1,5 ώρες',
      standardSelf: '~1,5–2 ώρες',
      standardGuided: '~2,5–3 ώρες',
      museumSelf: '~1,5–2,5 ώρες',
      museumGuided: '~2,5–3 ώρες',
      halfDaySelf: '~4–5 ώρες',
      halfDayGuided: '~5–6 ώρες',
      fullDaySelf: '~8–10 ώρες',
      fullDayGuided: '~9–11 ώρες',
      passSelf: 'Ευέλικτη επίσκεψη',
      passGuided: 'Προτείνονται 1–3 μέρες',
    },
  },
  es: {
    planHeading: 'Guía Rápida y Consejos Prácticos',
    selfGuidedLabel: 'Sin guía / Audioguía',
    selfGuidedCopy:
      'Evita la cola de la taquilla y recorre el lugar a tu propio ritmo.',
    guidedLabel: 'Con guía en vivo',
    guidedCopy:
      'Un guía oficial te cuenta la historia y las curiosidades del sitio.',
    dayTripSelfLabel: 'Traslado y Tiempo Libre',
    dayTripSelfCopy:
      'Viaja cómodo con ida y vuelta y explora el destino a tu aire.',
    dayTripGuidedLabel: 'Excursión Guiada Completa',
    dayTripGuidedCopy:
      'Incluye un guía experto que explica la historia y el contexto local.',
    passSelfLabel: 'Pase Digital Flexible',
    passSelfCopy:
      'Actívalo en tu móvil y visita los lugares incluidos a tu ritmo.',
    passGuidedLabel: 'Combinado con Visita Guiada',
    passGuidedCopy:
      'Suma entradas clave con explicaciones guiadas para aprovechar mejor la visita.',
    insiderTipsHeading: 'Consejos de Bolsillo',
    primaryBadge: 'Socio Oficial',
    primaryCta: 'Ver Disponibilidad y Precios',
    stickyCta: 'Ver Disponibilidad y Precios',
    bookTicketsCta: 'Reservar Entradas',
    trustMicroCopy:
      '✓ Entrada Móvil Instantánea • ✓ Socio Oficial • ✓ Cancelación Gratuita (según tarifa)',
    trustMobile: 'QR móvil al instante',
    trustCancel: 'Opciones con cancelación gratuita',
    unavailableBadge: 'No Disponible Temporalmente',
    unavailableCopy:
      'Las entradas para esta atracción no están disponibles actualmente a través de nuestros socios verificados.',
    nextDestinationHeading: '¿Próximo Destino?',
    categoryAccentLabels: {
      'Skip-the-Line': 'Monumento Sin Colas · QR Instantáneo',
      Museums: 'Museo y Galería · QR Móvil',
      'Events & Tours': 'Tour y Experiencia · Precios en Vivo',
      'City Passes': 'Pase Turístico · Flexible',
    },
    tipLabels: {
      bestTime: 'Mejor Hora:',
      entrance: 'Entrada Recomendada:',
      goodToKnow: 'Ten en Cuenta:',
    },
    defaultTips: {
      'Skip-the-Line': [
        {
          label: 'Mejor Hora:',
          text: 'Ve a primera hora o a última de la tarde para evitar multitudes y calor.',
        },
        {
          label: 'Entrada Recomendada:',
          text: 'Llega 15 minutos antes con tu QR listo en el móvil para el control de seguridad.',
        },
        {
          label: 'Ten en Cuenta:',
          text: 'Usa calzado cómodo y lleva documento si reservas entrada reducida.',
        },
      ],
      Museums: [
        {
          label: 'Mejor Hora:',
          text: 'Entre semana por la mañana o por la tarde suele haber menos gente.',
        },
        {
          label: 'Entrada:',
          text: 'Ve directo a la fila de entradas online; las mochilas grandes suelen ir a consigna.',
        },
        {
          label: 'Ten en Cuenta:',
          text: 'Descarga la audioguía con Wi-Fi antes de ir y revisa si está prohibido el flash.',
        },
      ],
      'Events & Tours': [
        {
          label: 'Mejor Hora:',
          text: 'Reserva con 1–2 días de antelación en temporada alta para asegurar tu horario.',
        },
        {
          label: 'Punto de Encuentro:',
          text: 'Revisa el mapa del bono y llega 15 minutos antes de la salida.',
        },
        {
          label: 'Ten en Cuenta:',
          text: 'Lleva agua, protección solar y una prenda ligera según el tiempo.',
        },
      ],
      'City Passes': [
        {
          label: 'Mejor Hora:',
          text: 'Empieza temprano el primer día para sacar el máximo partido a tu pase.',
        },
        {
          label: 'Consejo Práctico:',
          text: 'Comprueba si algún monumento principal exige reservar franja horaria gratis.',
        },
        {
          label: 'Ten en Cuenta:',
          text: 'Lleva batería en el móvil y mapas sin conexión entre paradas.',
        },
      ],
    },
    durationPresets: {
      shortSelf: '~45–60 min',
      shortGuided: '~1,5 h',
      standardSelf: '~1,5–2 h',
      standardGuided: '~2,5–3 h',
      museumSelf: '~1,5–2,5 h',
      museumGuided: '~2,5–3 h',
      halfDaySelf: '~4–5 h',
      halfDayGuided: '~5–6 h',
      fullDaySelf: '~8–10 h',
      fullDayGuided: '~9–11 h',
      passSelf: 'Flexible multiparada',
      passGuided: '1–3 días recomendados',
    },
  },
  de: {
    planHeading: 'Besucher-Guide & Insider-Tipps',
    selfGuidedLabel: 'Ohne Guide / Audioguide',
    selfGuidedCopy:
      'Spar dir die Kassenschlange und entdecke alles in deinem eigenen Tempo.',
    guidedLabel: 'Mit Live-Guide',
    guidedCopy:
      'Ein lizenzierter Guide teilt spannende Hintergründe und Geschichten.',
    dayTripSelfLabel: 'Transfer & Freizeit vor Ort',
    dayTripSelfCopy:
      'Bequem hin und zurück fahren und das Ziel ganz entspannt selbst erkunden.',
    dayTripGuidedLabel: 'Geführter Tagesausflug',
    dayTripGuidedCopy:
      'Inklusive fachkundigem Guide mit spannenden Infos und lokalem Wissen.',
    passSelfLabel: 'Flexibler Digital-Pass',
    passSelfCopy:
      'Einmal auf dem Handy aktivieren und alle enthaltenen Orte frei besuchen.',
    passGuidedLabel: 'Kombi mit Führung',
    passGuidedCopy:
      'Kombiniere wichtige Eintritte mit einer Führung für mehr Tiefgang.',
    insiderTipsHeading: 'Praktische Insider-Tipps',
    primaryBadge: 'Offizieller Partner',
    primaryCta: 'Verfügbarkeit & Preise prüfen',
    stickyCta: 'Verfügbarkeit & Preise prüfen',
    bookTicketsCta: 'Tickets buchen',
    trustMicroCopy:
      '✓ Sofortiges Mobile-Ticket • ✓ Offizieller Partner • ✓ Kostenlose Stornierung (falls verfügbar)',
    trustMobile: 'Sofortiges Mobile-QR',
    trustCancel: 'Kostenlose Stornierungsoptionen',
    unavailableBadge: 'Derzeit Nicht Verfügbar',
    unavailableCopy:
      'Tickets für diese Attraktion sind derzeit über unsere geprüften Buchungspartner nicht verfügbar.',
    nextDestinationHeading: 'Nächstes Reiseziel?',
    categoryAccentLabels: {
      'Skip-the-Line': 'Denkmal ohne Anstehen · Sofort-QR',
      Museums: 'Museum & Galerie · Mobile-QR',
      'Events & Tours': 'Tour & Erlebnis · Live-Preise',
      'City Passes': 'City-Pass · Flexibel',
    },
    tipLabels: {
      bestTime: 'Beste Zeit:',
      entrance: 'Eingangs-Tipp:',
      goodToKnow: 'Gut zu Wissen:',
    },
    defaultTips: {
      'Skip-the-Line': [
        {
          label: 'Beste Zeit:',
          text: 'Direkt zur Öffnung oder am späten Nachmittag ist es meist ruhiger und kühler.',
        },
        {
          label: 'Eingangs-Tipp:',
          text: 'Sei 15 Minuten früher da und halte dein QR-Ticket für die Kontrolle bereit.',
        },
        {
          label: 'Gut zu Wissen:',
          text: 'Trag bequeme Schuhe und bring deinen Ausweis für ermäßigte Tickets mit.',
        },
      ],
      Museums: [
        {
          label: 'Beste Zeit:',
          text: 'Werktags morgens und am späteren Nachmittag ist oft am wenigsten los.',
        },
        {
          label: 'Eingang:',
          text: 'Direkt zur Online-Ticket-Spur — große Rucksäcke kommen meist in die Garderobe.',
        },
        {
          label: 'Gut zu Wissen:',
          text: 'Audioguide vorab im WLAN laden und Blitzlicht in den Sälen ausschalten.',
        },
      ],
      'Events & Tours': [
        {
          label: 'Beste Zeit:',
          text: 'In der Hauptsaison 1–2 Tage vorher buchen, um die Wunschzeit zu sichern.',
        },
        {
          label: 'Treffpunkt:',
          text: 'Prüfe den genauen Pin auf deinem Voucher und sei 15 Minuten früher vor Ort.',
        },
        {
          label: 'Gut zu Wissen:',
          text: 'Wasser, Sonnenschutz und je nach Wetter eine leichte Jacke einpacken.',
        },
      ],
      'City Passes': [
        {
          label: 'Beste Zeit:',
          text: 'Starte am ersten Tag früh, damit sich dein Pass voll auszahlt.',
        },
        {
          label: 'Praxis-Tipp:',
          text: 'Schau nach, ob Hauptattraktionen eine kostenlose Zeitfenster-Reservierung brauchen.',
        },
        {
          label: 'Gut zu Wissen:',
          text: 'Handy vollladen und Offline-Karten für unterwegs bereithalten.',
        },
      ],
    },
    durationPresets: {
      shortSelf: '~45–60 Min.',
      shortGuided: '~1,5 Std.',
      standardSelf: '~1,5–2 Std.',
      standardGuided: '~2,5–3 Std.',
      museumSelf: '~1,5–2,5 Std.',
      museumGuided: '~2,5–3 Std.',
      halfDaySelf: '~4–5 Std.',
      halfDayGuided: '~5–6 Std.',
      fullDaySelf: '~8–10 Std.',
      fullDayGuided: '~9–11 Std.',
      passSelf: 'Flexibel mehrtägig',
      passGuided: '1–3 Tage empfohlen',
    },
  },
  fr: {
    planHeading: 'Guide Pratique & Conseils de Visite',
    selfGuidedLabel: 'Sans guide / Audioguide',
    selfGuidedCopy:
      'Évitez la queue au guichet et visitez à votre propre rythme.',
    guidedLabel: 'Avec guide en direct',
    guidedCopy:
      'Un guide agréé partage l’histoire et les anecdotes derrière le lieu.',
    dayTripSelfLabel: 'Transfert & Temps Libre',
    dayTripSelfCopy:
      'Profitez du transport aller-retour et explorez librement sur place.',
    dayTripGuidedLabel: 'Excursion Guidée Complète',
    dayTripGuidedCopy:
      'Inclut un guide passionné pour découvrir l’histoire et la culture locale.',
    passSelfLabel: 'Pass Digital Flexible',
    passSelfCopy:
      'Activez-le sur votre mobile et enchaînez les visites à votre rythme.',
    passGuidedLabel: 'Formule avec Guide',
    passGuidedCopy:
      'Associez vos entrées principales à une visite commentée plus complète.',
    insiderTipsHeading: 'Astuces de Visite',
    primaryBadge: 'Partenaire de réservation officiel',
    primaryCta: 'Voir Disponibilités et Prix',
    stickyCta: 'Voir Disponibilités et Prix',
    bookTicketsCta: 'Réserver',
    trustMicroCopy:
      '✓ E-Billet Immédiat • ✓ Partenaire Officiel • ✓ Annulation Gratuite (selon option)',
    trustMobile: 'QR mobile instantané',
    trustCancel: 'Options d’annulation gratuite',
    unavailableBadge: 'Temporairement Indisponible',
    unavailableCopy:
      'Les billets pour cette attraction ne sont pas disponibles actuellement auprès de nos partenaires vérifiés.',
    nextDestinationHeading: 'Prochaine Destination ?',
    categoryAccentLabels: {
      'Skip-the-Line': 'Monument Coupe-File · QR Instantané',
      Museums: 'Musée & Galerie · QR Mobile',
      'Events & Tours': 'Visite & Expérience · Tarifs Live',
      'City Passes': 'Pass Ville · Flexible',
    },
    tipLabels: {
      bestTime: 'Meilleur Horaire :',
      entrance: 'Côté Entrée :',
      goodToKnow: 'Bon à Savoir :',
    },
    defaultTips: {
      'Skip-the-Line': [
        {
          label: 'Meilleur Horaire :',
          text: 'Arrivez dès l’ouverture ou en fin d’après-midi pour éviter foule et chaleur.',
        },
        {
          label: 'Côté Entrée :',
          text: 'Venez 15 minutes en avance avec votre QR code prêt pour le contrôle de sécurité.',
        },
        {
          label: 'Bon à Savoir :',
          text: 'Portez des chaussures confortables et prévoyez une pièce d’identité pour les tarifs réduits.',
        },
      ],
      Museums: [
        {
          label: 'Meilleur Horaire :',
          text: 'Les matinées en semaine et fins d’après-midi sont généralement les plus calmes.',
        },
        {
          label: 'Entrée :',
          text: 'Rejoignez directement la file billets en ligne — les grands sacs vont au vestiaire.',
        },
        {
          label: 'Bon à Savoir :',
          text: 'Téléchargez l’audioguide en Wi-Fi avant votre visite et coupez le flash.',
        },
      ],
      'Events & Tours': [
        {
          label: 'Meilleur Horaire :',
          text: 'Réservez 1 à 2 jours à l’avance en haute saison pour choisir votre créneau.',
        },
        {
          label: 'Point de RDV :',
          text: 'Vérifiez l’adresse exacte sur votre billet et arrivez 15 minutes avant le départ.',
        },
        {
          label: 'Bon à Savoir :',
          text: 'Emportez de l’eau, de la protection solaire et un vêtement léger selon la météo.',
        },
      ],
      'City Passes': [
        {
          label: 'Meilleur Horaire :',
          text: 'Commencez tôt le premier jour pour rentabiliser pleinement votre pass.',
        },
        {
          label: 'Astuce :',
          text: 'Vérifiez si certains sites majeurs demandent une réservation gratuite de créneau.',
        },
        {
          label: 'Bon à Savoir :',
          text: 'Gardez votre téléphone chargé et des cartes hors ligne entre chaque visite.',
        },
      ],
    },
    durationPresets: {
      shortSelf: '~45–60 min',
      shortGuided: '~1,5 h',
      standardSelf: '~1,5–2 h',
      standardGuided: '~2,5–3 h',
      museumSelf: '~1,5–2,5 h',
      museumGuided: '~2,5–3 h',
      halfDaySelf: '~4–5 h',
      halfDayGuided: '~5–6 h',
      fullDaySelf: '~8–10 h',
      fullDayGuided: '~9–11 h',
      passSelf: 'Flexible multi-sites',
      passGuided: '1–3 jours conseillés',
    },
  },
  it: {
    planHeading: 'Guida Rapida e Consigli Utili',
    selfGuidedLabel: 'Senza guida / Audioguida',
    selfGuidedCopy:
      'Salta la coda in biglietteria e visita tutto con i tuoi tempi.',
    guidedLabel: 'Con guida dal vivo',
    guidedCopy:
      'Una guida abilitata racconta storia e curiosità dietro ogni tappa.',
    dayTripSelfLabel: 'Transfer e Tempo Libero',
    dayTripSelfCopy:
      'Viaggia comodo andata e ritorno ed esplora liberamente la meta.',
    dayTripGuidedLabel: 'Escursione Guidata Completa',
    dayTripGuidedCopy:
      'Include una guida esperta che condivide storia e consigli locali.',
    passSelfLabel: 'Pass Digitale Flessibile',
    passSelfCopy:
      'Attivalo sullo smartphone e visita le attrazioni incluse quando vuoi.',
    passGuidedLabel: 'Formula con Guida',
    passGuidedCopy:
      'Abbina gli ingressi principali a un tour guidato per vivere di più.',
    insiderTipsHeading: 'Consigli Furbi',
    primaryBadge: 'Partner Ufficiale',
    primaryCta: 'Verifica Disponibilità e Prezzi',
    stickyCta: 'Verifica Disponibilità e Prezzi',
    bookTicketsCta: 'Prenota Biglietti',
    trustMicroCopy:
      '✓ Biglietto Mobile Immediato • ✓ Partner Ufficiale • ✓ Cancellazione Gratuita (ove prevista)',
    trustMobile: 'QR mobile immediato',
    trustCancel: 'Opzioni con cancellazione gratuita',
    unavailableBadge: 'Temporaneamente Non Disponibile',
    unavailableCopy:
      'I biglietti per questa attrazione non sono al momento disponibili tramite i nostri partner verificati.',
    nextDestinationHeading: 'Prossima Destinazione?',
    categoryAccentLabels: {
      'Skip-the-Line': 'Monumento Salta-Fila · QR Immediato',
      Museums: 'Museo e Galleria · QR Mobile',
      'Events & Tours': 'Tour ed Esperienza · Prezzi Live',
      'City Passes': 'Pass Città · Flessibile',
    },
    tipLabels: {
      bestTime: 'Orario Migliore:',
      entrance: 'Ingresso Consigliato:',
      goodToKnow: 'Buono a Sapersi:',
    },
    defaultTips: {
      'Skip-the-Line': [
        {
          label: 'Orario Migliore:',
          text: 'Vai all’apertura o nel tardo pomeriggio per trovare meno folla e caldo.',
        },
        {
          label: 'Ingresso Consigliato:',
          text: 'Arriva 15 minuti prima con il QR pronto sul telefono per i controlli.',
        },
        {
          label: 'Buono a Sapersi:',
          text: 'Indossa scarpe comode e porta un documento per eventuali riduzioni.',
        },
      ],
      Museums: [
        {
          label: 'Orario Migliore:',
          text: 'Le mattine feriali e il tardo pomeriggio sono di solito più tranquilli.',
        },
        {
          label: 'Ingresso:',
          text: 'Vai subito alla fila biglietti online — zaini grandi spesso vanno al guardaroba.',
        },
        {
          label: 'Buono a Sapersi:',
          text: 'Scarica l’audioguida in Wi-Fi prima di entrare e tieni il flash spento.',
        },
      ],
      'Events & Tours': [
        {
          label: 'Orario Migliore:',
          text: 'Prenota 1–2 giorni prima in alta stagione per scegliere la fascia ideale.',
        },
        {
          label: 'Punto di Incontro:',
          text: 'Controlla la posizione esatta sul voucher e arriva 15 minuti prima.',
        },
        {
          label: 'Buono a Sapersi:',
          text: 'Porta acqua, protezione solare e una giacca leggera in base al meteo.',
        },
      ],
      'City Passes': [
        {
          label: 'Orario Migliore:',
          text: 'Inizia presto il primo giorno per sfruttare al massimo il tuo pass.',
        },
        {
          label: 'Consiglio Utile:',
          text: 'Verifica se i monumenti principali richiedono la prenotazione gratuita dell’orario.',
        },
        {
          label: 'Buono a Sapersi:',
          text: 'Tieni il telefono carico e le mappe offline pronte tra una tappa e l’altra.',
        },
      ],
    },
    durationPresets: {
      shortSelf: '~45–60 min',
      shortGuided: '~1,5 ore',
      standardSelf: '~1,5–2 ore',
      standardGuided: '~2,5–3 ore',
      museumSelf: '~1,5–2,5 ore',
      museumGuided: '~2,5–3 ore',
      halfDaySelf: '~4–5 ore',
      halfDayGuided: '~5–6 ore',
      fullDaySelf: '~8–10 ore',
      fullDayGuided: '~9–11 ore',
      passSelf: 'Flessibile multi-tappa',
      passGuided: '1–3 giorni consigliati',
    },
  },
};

const CURATED_INSIDER_TIPS: Record<string, Record<LocaleCode, AttractionInsiderTip[]>> = {
  'athens-acropolis-parthenon': {
    en: [
      { label: 'Best Time:', text: 'Go at 08:00–09:30 or late afternoon to avoid midday crowds and heat.' },
      { label: 'Entrance Tip:', text: 'Use the South Slope entrance (near Acropolis metro) for shorter lines.' },
      { label: 'Good to Know:', text: 'Wear grippy shoes (marble is slippery) and bring ID for reduced EU youth/senior tickets.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Ελάτε 08:00–09:30 ή αργά το απόγευμα για λιγότερο κόσμο και ζέστη.' },
      { label: 'Καλύτερη Είσοδος:', text: 'Διαλέξτε τη Νότια Κλιτύ (δίπλα στο μετρό Ακρόπολη) για πιο γρήγορη είσοδο.' },
      { label: 'Να Ξέρετε:', text: 'Φορέστε παπούτσια που δεν γλιστράνε (τα μάρμαρα γλιστράνε) και έχετε ταυτότητα για μειωμένα ΕΕ.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ve de 08:00 a 09:30 o a última hora de la tarde para evitar el calor y la multitud.' },
      { label: 'Entrada Recomendada:', text: 'Entra por la Ladera Sur (junto al metro Akropoli) para hacer menos cola.' },
      { label: 'Ten en Cuenta:', text: 'Lleva calzado con buen agarre (el mármol resbala) y tu DNI para tarifas reducidas UE.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Komm zwischen 08:00–09:30 Uhr oder am späten Nachmittag für weniger Hitze und Andrang.' },
      { label: 'Eingangs-Tipp:', text: 'Nimm den Südhang-Eingang (nahe Metro Akropoli) für kürzere Warteschlangen.' },
      { label: 'Gut zu Wissen:', text: 'Rutschfeste Schuhe tragen (der Marmor ist glatt) und Ausweis für EU-Ermäßigungen mitbringen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Venez entre 08:00 et 09:30 ou en fin d’après-midi pour éviter la foule et la chaleur.' },
      { label: 'Côté Entrée :', text: 'Passez par le versant Sud (près du métro Akropoli) pour une file plus courte.' },
      { label: 'Bon à Savoir :', text: 'Prévoyez des chaussures antidérapantes (le marbre glisse) et une pièce d’identité UE.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Vai tra le 08:00 e le 09:30 o nel tardo pomeriggio per evitare folla e caldo.' },
      { label: 'Ingresso Consigliato:', text: 'Usa l’ingresso del Pendio Sud (vicino alla metro Acropoli) per trovare meno fila.' },
      { label: 'Buono a Sapersi:', text: 'Scarpe con buona suola (il marmo scivola) e documento per le riduzioni UE.' },
    ],
  },
  'athens-acropolis-museum': {
    en: [
      { label: 'Best Time:', text: 'Visit midday to escape the Athens sun after seeing the Acropolis hill.' },
      { label: 'Entrance Tip:', text: 'Only 300m from the South Slope exit and steps from Acropoli Metro station.' },
      { label: 'Good to Know:', text: 'Do not miss the glass-floor ruins below and the top-floor Parthenon Gallery.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επισκεφτείτε το μεσημέρι για δροσιά, αμέσως μετά την Ακρόπολη.' },
      { label: 'Εύκολη Πρόσβαση:', text: 'Μόλις 300 μ. από τη Νότια Κλιτύ και δίπλα στη στάση μετρό Ακρόπολη.' },
      { label: 'Να Ξέρετε:', text: 'Μη χάσετε τα γυάλινα πατώματα με την ανασκαφή και την αίθουσα του Παρθενώνα.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ideal al mediodía para resguardarte del sol tras visitar la Acrópolis.' },
      { label: 'Acceso Fácil:', text: 'A 300 m de la salida Ladera Sur y junto a la estación de metro Akropoli.' },
      { label: 'Ten en Cuenta:', text: 'No te pierdas el suelo de cristal sobre las ruinas ni la galería del Partenón.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Perfekt zur Mittagszeit, um nach der Akropolis der Sonne zu entkommen.' },
      { label: 'Zugang:', text: 'Nur 300 m vom Südhang-Ausgang und direkt an der Metrostation Akropoli.' },
      { label: 'Gut zu Wissen:', text: 'Unbedingt die Glasböden über den Ausgrabungen und die Parthenon-Galerie ansehen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Parfait à midi pour profiter de la climatisation après la visite de l’Acropole.' },
      { label: 'Accès Facile :', text: 'À 300 m de la sortie versant Sud et tout près du métro Akropoli.' },
      { label: 'Bon à Savoir :', text: 'Ne manquez pas les sols en verre au-dessus des fouilles et la galerie du Parthénon.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Ideale a mezzogiorno per rinfrescarsi dopo la salita all’Acropoli.' },
      { label: 'Accesso Facile:', text: 'A 300 m dall’uscita del Pendio Sud e accanto alla metro Acropoli.' },
      { label: 'Buono a Sapersi:', text: 'Imperdibili i pavimenti in vetro sugli scavi e la Galleria del Partenone.' },
    ],
  },
  'athens-ancient-agora': {
    en: [
      { label: 'Best Time:', text: 'Morning light hits the Temple of Hephaestus cleanly with plenty of shade from olive trees.' },
      { label: 'Entrance Tip:', text: 'Enter via Adrianou Street in Monastiraki for the smoothest walk to the ruins.' },
      { label: 'Good to Know:', text: 'Allow extra time for the Stoa of Attalos museum inside the grounds.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Το πρωί ο Ναός του Ηφαίστου έχει υπέροχο φως και σκιά από τις ελιές.' },
      { label: 'Είσοδος:', text: 'Μπείτε από την οδό Αδριανού στο Μοναστηράκι για πιο εύκολη πρόσβαση.' },
      { label: 'Να Ξέρετε:', text: 'Αφιερώστε λίγο χρόνο και στο μουσείο της Στοάς του Αττάλου.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'La luz de la mañana ilumina el Templo de Hefesto y hay sombra entre los olivos.' },
      { label: 'Entrada:', text: 'Accede por la calle Adrianou en Monastiraki para un paseo muy cómodo.' },
      { label: 'Ten en Cuenta:', text: 'Reserva unos minutos para visitar el museo de la Stoa de Átalo.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Morgens liegt der Hephaistos-Tempel in schönem Licht mit schattigen Olivenbäumen.' },
      { label: 'Eingang:', text: 'Über die Adrianou-Straße in Monastiraki gelangst du am bequemsten hinein.' },
      { label: 'Gut zu Wissen:', text: 'Plane etwas Zeit für das Museum in der Stoa des Attalos ein.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Le matin, le temple d’Héphaïstos est baigné de lumière avec l’ombre des oliviers.' },
      { label: 'Entrée :', text: 'Entrez par la rue Adrianou à Monastiraki pour rejoindre facilement les ruines.' },
      { label: 'Bon à Savoir :', text: 'Gardez un moment pour le musée de la Stoa d’Attale sur le site.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Al mattino il Tempio di Efesto ha una luce splendida e i viali sono ombreggiati.' },
      { label: 'Ingresso:', text: 'Entra da via Adrianou a Monastiraki per raggiungere comodamente il sito.' },
      { label: 'Buono a Sapersi:', text: 'Dedica tempo anche al museo dentro la Stoà di Attalo.' },
    ],
  },
  'athens-cape-sounion-sunset': {
    en: [
      { label: 'Best Time:', text: 'Depart mid-afternoon so you catch golden hour and sunset right over the Aegean.' },
      { label: 'Seating Tip:', text: 'On the coastal drive from Athens, sit on the right-hand side for sea views.' },
      { label: 'Good to Know:', text: 'Bring a light jacket—cliffside sea breezes get cooler right after sundown.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Ξεκινήστε απόγευμα για να προλάβετε τη χρυσή ώρα και το ηλιοβασίλεμα στο Αιγαίο.' },
      { label: 'Θέση στο Λεωφορείο:', text: 'Στη διαδρομή από Αθήνα, καθίστε δεξιά για θέα θάλασσα.' },
      { label: 'Να Ξέρετε:', text: 'Πάρτε ένα ελαφρύ μπουφάν — στον βράχο φυσάει δροσιά μόλις πέσει ο ήλιος.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Sal a media tarde para disfrutar la hora dorada y el atardecer sobre el Egeo.' },
      { label: 'Consejo de Viaje:', text: 'En el trayecto costero desde Atenas, siéntate a la derecha para ver el mar.' },
      { label: 'Ten en Cuenta:', text: 'Lleva una chaqueta ligera: junto al acantilado refresca tras la puesta de sol.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Nachmittags starten, um goldene Stunde und Sonnenuntergang über der Ägäis zu erleben.' },
      { label: 'Sitzplatz-Tipp:', text: 'Auf der Küstenfahrt ab Athen rechts sitzen für freien Meerblick.' },
      { label: 'Gut zu Wissen:', text: 'Leichte Jacke einpacken — nach Sonnenuntergang weht an der Klippe eine kühle Brise.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Partez en milieu d’après-midi pour le coucher de soleil au-dessus de la mer Égée.' },
      { label: 'Conseil Trajet :', text: 'Sur la route côtière depuis Athènes, placez-vous à droite pour la vue sur la mer.' },
      { label: 'Bon à Savoir :', text: 'Prenez une veste légère : la brise marine fraîchit vite au sommet de la falaise.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Parti nel pomeriggio per goderti l’ora d’oro e il tramonto sull’Egeo.' },
      { label: 'Posto Consigliato:', text: 'Lungo la strada costiera da Atene, siediti a destra per la vista mare.' },
      { label: 'Buono a Sapersi:', text: 'Porta una giacca leggera: sulla scogliera rinfresca subito dopo il tramonto.' },
    ],
  },
  'athens-delphi-day-trip': {
    en: [
      { label: 'Best Time:', text: 'Early morning departures beat day-trip crowds at the Temple of Apollo.' },
      { label: 'Packing Tip:', text: 'Bring sturdy walking shoes—the ancient path climbs uphill along Mount Parnassus.' },
      { label: 'Good to Know:', text: 'Check whether site entry tickets are included or paid separately at the gate.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Οι πρωινές αναχωρήσεις αποφεύγουν τον πολύ κόσμο στον Ναό του Απόλλωνα.' },
      { label: 'Τι να Πάρετε:', text: 'Άνετα παπούτσια πεζοπορίας — ο αρχαιολογικός χώρος έχει ανηφορικά μονοπάτια.' },
      { label: 'Να Ξέρετε:', text: 'Ελέγξτε αν τα εισιτήρια εισόδου περιλαμβάνονται ή πληρώνονται επί τόπου.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Salir temprano evita la hora punta en el Templo de Apolo.' },
      { label: 'Qué Llevar:', text: 'Calzado firme: el recorrido sube por la ladera del monte Parnaso.' },
      { label: 'Ten en Cuenta:', text: 'Comprueba si las entradas al recinto están incluidas o se pagan aparte.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Frühe Abfahrten umgehen den größten Andrang am Apollon-Tempel.' },
      { label: 'Pack-Tipp:', text: 'Bequeme Schuhe mit Profil — der Weg führt bergauf am Parnass-Hang entlang.' },
      { label: 'Gut zu Wissen:', text: 'Prüfe, ob die Eintrittstickets bereits enthalten sind oder vor Ort gezahlt werden.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Un départ matinal permet d’éviter la foule au temple d’Apollon.' },
      { label: 'À Prévoir :', text: 'De bonnes chaussures de marche : le site grimpe sur les pentes du mont Parnasse.' },
      { label: 'Bon à Savoir :', text: 'Vérifiez si les billets d’entrée sont inclus ou à régler sur place.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Partire presto al mattino evita la folla al Tempio di Apollo.' },
      { label: 'Cosa Portare:', text: 'Scarpe comode: il percorso sale lungo il pendio del Monte Parnaso.' },
      { label: 'Buono a Sapersi:', text: 'Controlla se i biglietti di ingresso sono inclusi o si pagano in loco.' },
    ],
  },
  'athens-saronic-three-islands': {
    en: [
      { label: 'Best Time:', text: 'Board 30 minutes early at the port to grab shaded upper-deck seats.' },
      { label: 'Island Tip:', text: 'Hydra is car-free—wear light sandals or sneakers for strolling the stone harbor lanes.' },
      { label: 'Good to Know:', text: 'Pack sunscreen, sunglasses, swimwear, and a light layer for the sea breeze.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επιβιβαστείτε 30 λεπτά νωρίτερα για καλές σκιερές θέσεις στο κατάστρωμα.' },
      { label: 'Tip για τα Νησιά:', text: 'Στην Ύδρα δεν κυκλοφορούν αυτοκίνητα — φορέστε άνετα παπούτσια για περπάτημα.' },
      { label: 'Να Ξέρετε:', text: 'Πάρτε αντηλιακό, γυαλιά, μαγιό και ένα ελαφρύ ρούχο για το αεράκι.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Embarca 30 minutos antes para elegir asientos con sombra en cubierta.' },
      { label: 'Consejo Isleño:', text: 'En Hidra no hay coches: lleva calzado cómodo para caminar por el puerto.' },
      { label: 'Ten en Cuenta:', text: 'Lleva protector solar, gafas, bañador y algo ligero para la brisa marina.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: '30 Minuten früher an Bord gehen für schattige Plätze auf dem Oberdeck.' },
      { label: 'Insel-Tipp:', text: 'Hydra ist autofrei — bequeme Schuhe für die Gassen rund um den Hafen mitnehmen.' },
      { label: 'Gut zu Wissen:', text: 'Sonnenschutz, Sonnenbrille, Badesachen und eine leichte Schicht für den Fahrtwind.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Embarquez 30 minutes avant pour avoir de bonnes places à l’ombre sur le pont.' },
      { label: 'Astuce Île :', text: 'Hydra est sans voiture : prévoyez des chaussures confortables pour le port.' },
      { label: 'Bon à Savoir :', text: 'Crème solaire, lunettes, maillot et un vêtement léger pour la brise en mer.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Imbarcati 30 minuti prima per assicurarti posti all’ombra sul ponte.' },
      { label: 'Consiglio Isola:', text: 'Idra è senza auto: indossa scarpe comode per passeggiare sul porto.' },
      { label: 'Buono a Sapersi:', text: 'Porta crema solare, occhiali, costume e qualcosa di leggero per la brezza.' },
    ],
  },
  'athens-epidaurus-mycenae-nafplio': {
    en: [
      { label: 'Acoustic Spot:', text: 'Stand at the center stone of Epidaurus’ round orchestra—even a whisper reaches the top row.' },
      { label: 'What to Bring:', text: 'Wear comfy walking shoes, sunscreen, and a hat for the open hillside paths at Mycenae.' },
      { label: 'Nafplio Break:', text: 'Use free time along the waterfront for a quick Greek lunch or gelato before heading back.' },
    ],
    el: [
      { label: 'Μυστικό Ακουστικής:', text: 'Σταθείτε στο κέντρο της ορχήστρας στην Επίδαυρο — ακόμα κι ένας ψίθυρος ακούγεται πάνω-πάνω.' },
      { label: 'Τι να Πάρετε:', text: 'Άνετα παπούτσια, αντηλιακό και καπέλο για τα ανοιχτά μονοπάτια στις Μυκήνες.' },
      { label: 'Στάση στο Ναύπλιο:', text: 'Αξιοποιήστε τον ελεύθερο χρόνο στην παραλία για καφέ, φαγητό ή παγωτό πριν την επιστροφή.' },
    ],
    es: [
      { label: 'Punto Acústico:', text: 'Colócate en la piedra central de la orquesta de Epidauro: hasta un susurro llega arriba.' },
      { label: 'Qué Llevar:', text: 'Calzado cómodo, protector solar y gorra para los senderos al sol de Micenas.' },
      { label: 'Pausa en Nauplia:', text: 'Aprovecha el tiempo libre frente al mar para comer algo griego o tomar un helado.' },
    ],
    de: [
      { label: 'Akustik-Tipp:', text: 'Stell dich auf den Mittelstein in Epidauros – selbst ein Flüstern hört man bis ganz oben.' },
      { label: 'Pack-Tipp:', text: 'Bequeme Schuhe, Sonnenschutz und Hut für die offenen Wege in Mykene einpacken.' },
      { label: 'Pause in Nafplio:', text: 'Nutze die freie Zeit an der Uferpromenade für ein leichtes Mittagessen oder Eis.' },
    ],
    fr: [
      { label: 'Point Acoustique :', text: 'Placez-vous au centre de l’orchestre d’Épidaure : même un murmure porte jusqu’en haut.' },
      { label: 'À Prévoir :', text: 'De bonnes chaussures, de la crème solaire et un chapeau pour les sentiers de Mycènes.' },
      { label: 'Pause à Nauplie :', text: 'Profitez du temps libre sur le port pour déjeuner ou goûter une glace avant le retour.' },
    ],
    it: [
      { label: 'Punto Acustico:', text: 'Mettiti al centro dell’orchestra di Epidauro: anche un sussurro arriva fino in cima.' },
      { label: 'Cosa Portare:', text: 'Scarpe comode, crema solare e cappello per i sentieri esposti al sole di Micene.' },
      { label: 'Sosta a Nauplia:', text: 'Sfrutta il tempo libero sul lungomare per un pranzo veloce o un gelato prima del rientro.' },
    ],
  },
  'athens-meteora-monasteries-day-trip': {
    en: [
      { label: 'Dress Code:', text: 'Monasteries require covered shoulders and knees—bring a light scarf or wrap skirt for easy entry.' },
      { label: 'Best Packing:', text: 'Wear grippy shoes for the carved stone steps and carry water and snacks for the scenic ride.' },
      { label: 'Photo Tip:', text: 'Ask which hillside viewpoints are included—golden hour light on the rock pillars is unforgettable.' },
    ],
    el: [
      { label: 'Κώδικας Ενδυμασίας:', text: 'Τα μοναστήρια ζητούν καλυμμένους ώμους και γόνατα — πάρτε ένα ελαφρύ φουλάρι ή φούστα.' },
      { label: 'Τι να Πάρετε:', text: 'Παπούτσια που δεν γλιστράνε για τα σκαλιά και λίγο νερό ή σνακ για τη διαδρομή.' },
      { label: 'Tip Φωτογραφίας:', text: 'Τα σημεία θέας στους βράχους έχουν μαγικό φως, ειδικά όσο πλησιάζει το απόγευμα.' },
    ],
    es: [
      { label: 'Código de Vestimenta:', text: 'Los monasterios exigen hombros y rodillas cubiertos; lleva un pañuelo ligero o falda.' },
      { label: 'Qué Llevar:', text: 'Calzado antideslizante para los escalones de piedra, agua y algún snack para el trayecto.' },
      { label: 'Consejo de Fotos:', text: 'Pregunta por las paradas panorámicas: la luz dorada sobre las rocas es inolvidable.' },
    ],
    de: [
      { label: 'Kleiderordnung:', text: 'In den Klöstern müssen Schultern und Knie bedeckt sein – ein leichtes Tuch ist ideal.' },
      { label: 'Pack-Tipp:', text: 'Rutschfeste Schuhe für die Steinstufen sowie Wasser und Snacks für die lange Fahrt.' },
      { label: 'Foto-Tipp:', text: 'Nach den Aussichtspunkten fragen – das warme Licht auf den Felssäulen ist unvergesslich.' },
    ],
    fr: [
      { label: 'Tenue Exigée :', text: 'Épaules et genoux couverts dans les monastères : prévoyez un foulard léger ou une jupe.' },
      { label: 'À Prévoir :', text: 'Des chaussures adhérentes pour les marches en pierre, de l’eau et un en-cas pour le trajet.' },
      { label: 'Astuce Photo :', text: 'Demandez les arrêts panoramiques : la lumière dorée sur les falaises est spectaculaire.' },
    ],
    it: [
      { label: 'Abbigliamento:', text: 'Nei monasteri servono spalle e ginocchia coperte: porta un foulard leggero o una gonna.' },
      { label: 'Cosa Portare:', text: 'Scarpe con buona presa per i gradini in pietra, acqua e uno snack per il lungo viaggio.' },
      { label: 'Consiglio Foto:', text: 'Goditi i belvedere lungo la strada: la luce dorata sui pilastri di roccia è indimenticabile.' },
    ],
  },
  'athens-benaki-museum': {
    en: [
      { label: 'Box Office vs. Pass:', text: 'Standalone €12 single-entry tickets are sold only at the Benaki Museum box office (Koumpari 1, Kolonaki).' },
      { label: 'What This Pass Covers:', text: 'One €39 digital ticket includes Benaki Museum plus the Museum of Cycladic Art and the Acropolis Museum.' },
      { label: 'Opening Days:', text: 'Closed on Tuesdays — plan your visit Wednesday through Monday and don’t miss the rooftop café terrace.' },
    ],
    el: [
      { label: 'Ταμείο vs. Πάσο:', text: 'Τα μεμονωμένα εισιτήρια (€12) πωλούνται μόνο στο ταμείο του Μουσείου Μπενάκη (Κουμπάρη 1, Κολωνάκι).' },
      { label: 'Τι Περιλαμβάνει:', text: 'Αυτό το ψηφιακό πάσο (€39) καλύπτει Μουσείο Μπενάκη, Κυκλαδικής Τέχνης και Μουσείο Ακρόπολης μαζί.' },
      { label: 'Ημέρες Λειτουργίας:', text: 'Κλειστό κάθε Τρίτη — προγραμματίστε Τετάρτη έως Δευτέρα και απολαύστε το café στην ταράτσα.' },
    ],
    es: [
      { label: 'Taquilla vs. Pase:', text: 'Las entradas individuales (€12) se venden solo en la taquilla del Museo Benaki (Koumpari 1, Kolonaki).' },
      { label: 'Qué Incluye:', text: 'Este pase digital (€39) cubre Museo Benaki, Arte Cicládico y Museo de la Acrópolis en una sola entrada.' },
      { label: 'Días de Apertura:', text: 'Cerrado los martes — planifica tu visita de miércoles a lunes y disfruta de la cafetería en la azotea.' },
    ],
    de: [
      { label: 'Kasse vs. Pass:', text: 'Einzeltickets (€12) sind nur direkt an der Museumskasse des Benaki-Museums (Koumpari 1, Kolonaki) erhältlich.' },
      { label: 'Im Pass Enthalten:', text: 'Dieser Digital-Pass (€39) umfasst Benaki-Museum, Museum für Kykladische Kunst und Akropolismuseum.' },
      { label: 'Öffnungstage:', text: 'Dienstags geschlossen — planen Sie Mittwoch bis Montag und genießen Sie die Dachterrasse.' },
    ],
    fr: [
      { label: 'Billetterie vs. Pass :', text: 'Les billets simples (12 €) sont vendus uniquement au guichet du Musée Benaki (1 rue Koumpari, Kolonaki).' },
      { label: 'Inclus dans ce Pass :', text: 'Ce billet numérique (39 €) couvre le Musée Benaki, le Musée d’Art Cycladique et le Musée de l’Acropole.' },
      { label: 'Jours d’Ouverture :', text: 'Fermé le mardi — planifiez du mercredi au lundi et profitez du café en terrasse.' },
    ],
    it: [
      { label: 'Biglietteria vs. Pass:', text: 'I biglietti singoli (€12) si acquistano solo in biglietteria al Museo Benaki (Koumpari 1, Kolonaki).' },
      { label: 'Cosa Include:', text: 'Questo pass digitale (€39) copre Museo Benaki, Arte Cicladica e Museo dell’Acropoli in un unico biglietto.' },
      { label: 'Giorni di Apertura:', text: 'Chiuso il martedì — programma la visita dal mercoledì al lunedì e scopri la terrazza panoramica.' },
    ],
  },
  'rome-domus-aurea': {
    en: [
      { label: 'Opening Days:', text: 'Open Fridays–Sundays only with guided VR timed-entry slots.' },
      { label: 'What to Wear:', text: 'Bring a light jacket — underground halls stay cool around 10°C year-round.' },
      { label: 'Location:', text: 'Entrance inside Colle Oppio Park, just a short walk above the Colosseum.' },
    ],
    el: [
      { label: 'Ημέρες Λειτουργίας:', text: 'Ανοιχτά μόνο Παρασκευή έως Κυριακή με προκαθορισμένες ξεναγήσεις VR.' },
      { label: 'Τι να Φορέσετε:', text: 'Πάρτε ένα ελαφρύ μπουφάν — οι υπόγειες αίθουσες έχουν σταθερή δροσιά (~10°C).' },
      { label: 'Τοποθεσία:', text: 'Είσοδος μέσα στο πάρκο Colle Oppio, λίγα λεπτά πάνω από το Κολοσσαίο.' },
    ],
    es: [
      { label: 'Días de Apertura:', text: 'Abierto solo de viernes a domingo con visitas guiadas VR por franja horaria.' },
      { label: 'Qué Llevar:', text: 'Trae una chaqueta ligera: el interior subterráneo ronda los 10°C todo el año.' },
      { label: 'Ubicación:', text: 'Entrada en el parque Colle Oppio, a pocos minutos caminando del Coliseo.' },
    ],
    de: [
      { label: 'Öffnungstage:', text: 'Nur Freitag bis Sonntag mit geführten VR-Zeitfenstern geöffnet.' },
      { label: 'Kleidung:', text: 'Leichte Jacke mitnehmen — in den unterirdischen Sälen herrschen ganzjährig etwa 10°C.' },
      { label: 'Lage:', text: 'Eingang im Park Colle Oppio, nur wenige Gehminuten oberhalb des Kolosseums.' },
    ],
    fr: [
      { label: 'Jours d’Ouverture :', text: 'Ouvert uniquement du vendredi au dimanche avec créneaux guidés VR.' },
      { label: 'Tenue Conseillée :', text: 'Prévoyez une veste légère : il fait environ 10°C toute l’année sous terre.' },
      { label: 'Accès :', text: 'Entrée dans le parc du Colle Oppio, juste au-dessus du Colisée.' },
    ],
    it: [
      { label: 'Giorni di Apertura:', text: 'Aperto solo dal venerdì alla domenica con turni guidati e visori VR.' },
      { label: 'Cosa Portare:', text: 'Porta una giacca leggera: nelle sale sotterranee ci sono circa 10°C tutto l’anno.' },
      { label: 'Posizione:', text: 'Ingresso nel Parco del Colle Oppio, pochi minuti a piedi dal Colosseo.' },
    ],
  },
  'rome-borghese-gallery': {
    en: [
      { label: 'Closed Days:', text: 'Closed on Mondays. Advance timed-slot booking is mandatory for every visitor.' },
      { label: 'Duration:', text: 'Each entry grants a strict 2-hour visit window inside the gallery.' },
      { label: 'Tip:', text: 'Check bags at the cloakroom at least 20 minutes before your entry time.' },
    ],
    el: [
      { label: 'Κλειστά:', text: 'Κλειστό κάθε Δευτέρα. Η προκράτηση με καθορισμένη ώρα είναι υποχρεωτική.' },
      { label: 'Διάρκεια:', text: 'Κάθε είσοδος δίνει αυστηρό χρονικό περιθώριο 2 ωρών εντός της γκαλερί.' },
      { label: 'Συμβουλή:', text: 'Αφήστε τσάντες στη γκαρνταρόμπα τουλάχιστον 20 λεπτά πριν την είσοδό σας.' },
    ],
    es: [
      { label: 'Cierre:', text: 'Cerrado los lunes. La reserva previa con franja horaria es obligatoria.' },
      { label: 'Duración:', text: 'Cada entrada ofrece un turno estricto de 2 horas dentro de la galería.' },
      { label: 'Consejo:', text: 'Deja bolsos en consigna al menos 20 minutos antes de tu hora de acceso.' },
    ],
    de: [
      { label: 'Ruhetag:', text: 'Montags geschlossen. Eine vorherige Zeitfenster-Reservierung ist verpflichtend.' },
      { label: 'Dauer:', text: 'Jeder Einlass gilt für ein festes 2-Stunden-Zeitfenster in der Galerie.' },
      { label: 'Tipp:', text: 'Taschen mindestens 20 Minuten vor dem Einlass an der Garderobe abgeben.' },
    ],
    fr: [
      { label: 'Fermeture :', text: 'Fermé le lundi. La réservation préalable d’un créneau horaire est obligatoire.' },
      { label: 'Durée :', text: 'Chaque billet donne droit à une visite stricte de 2 heures dans la galerie.' },
      { label: 'Conseil :', text: 'Déposez vos sacs au vestiaire au moins 20 minutes avant votre créneau.' },
    ],
    it: [
      { label: 'Chiusura:', text: 'Chiuso il lunedì. La prenotazione anticipata con orario fisso è obbligatoria.' },
      { label: 'Durata:', text: 'Ogni ingresso consente una visita di 2 ore esatte all’interno della galleria.' },
      { label: 'Consiglio:', text: 'Deposita borse al guardaroba almeno 20 minuti prima del turno d’ingresso.' },
    ],
  },
  'rome-pantheon-rome': {
    en: [
      { label: 'Audio Guide:', text: 'Includes Audio Guide commentary covering the 2,000-year-old concrete dome and oculus.' },
      { label: 'Dress Code:', text: 'Shoulders and knees must be covered as the Pantheon is an active basilica.' },
    ],
    el: [
      { label: 'Ηχητικός Οδηγός:', text: 'Περιλαμβάνει ηχητικό οδηγό για τον 2.000 ετών τρούλο και τον διάσημο οφθαλμό.' },
      { label: 'Ενδυμασία:', text: 'Απαιτείται κάλυψη ώμων και γονάτων καθώς πρόκειται για ενεργή βασιλική.' },
    ],
    es: [
      { label: 'Audioguía:', text: 'Incluye audioguía sobre la cúpula de hormigón de 2.000 años y su óculo.' },
      { label: 'Vestimenta:', text: 'Hombros y rodillas cubiertos, ya que el Panteón es una basílica activa.' },
    ],
    de: [
      { label: 'Audioguide:', text: 'Inklusive Audioguide zur 2.000 Jahre alten Betonkuppel und dem Oculus.' },
      { label: 'Kleiderordnung:', text: 'Schultern und Knie bedecken, da das Pantheon eine aktive Kirche ist.' },
    ],
    fr: [
      { label: 'Audioguide :', text: 'Inclut un audioguide consacré à la coupole antique de 2 000 ans et à son oculus.' },
      { label: 'Tenue :', text: 'Épaules et genoux couverts requis dans ce lieu de culte actif.' },
    ],
    it: [
      { label: 'Audioguida:', text: 'Include audioguida dedicata alla cupola in calcestruzzo di 2.000 anni fa e all’oculo.' },
      { label: 'Abbigliamento:', text: 'Spalle e ginocchia coperte, poiché il Pantheon è una basilica attiva.' },
    ],
  },
  'rome-roman-catacombs': {
    en: [
      { label: 'Access Rule:', text: 'Guided Tour Required — independent self-guided entry inside the catacombs is not permitted.' },
      { label: 'What to Bring:', text: 'Bring a light layer and comfortable shoes; underground tunnels stay cool.' },
    ],
    el: [
      { label: 'Κανόνας Εισόδου:', text: 'Απαιτείται υποχρεωτική ξενάγηση — δεν επιτρέπεται αυτόνομη είσοδος στις κατακόμβες.' },
      { label: 'Τι να Φέρετε:', text: 'Ελαφρύ πανωφόρι και άνετα παπούτσια· οι υπόγειες στοές έχουν σταθερή δροσιά.' },
    ],
    es: [
      { label: 'Regla de Acceso:', text: 'Visita guiada obligatoria: no se permite el acceso por libre a las catacumbas.' },
      { label: 'Qué Llevar:', text: 'Ropa ligera de abrigo y calzado cómodo; los túneles subterráneos son frescos.' },
    ],
    de: [
      { label: 'Zutrittsregel:', text: 'Führung verpflichtend — ein individueller Besuch ohne Guide ist nicht erlaubt.' },
      { label: 'Mitbringen:', text: 'Leichte Jacke und bequeme Schuhe; in den Grabstollen ist es ganzjährig kühl.' },
    ],
    fr: [
      { label: 'Règle d’Accès :', text: 'Visite guidée obligatoire — la visite libre des catacombes n’est pas autorisée.' },
      { label: 'À Prévoir :', text: 'Vêtement léger et chaussures confortables ; les galeries souterraines sont fraîches.' },
    ],
    it: [
      { label: 'Regola d’Accesso:', text: 'Visita guidata obbligatoria: non è consentito l’accesso autonomo alle catacombe.' },
      { label: 'Cosa Portare:', text: 'Una giacca leggera e scarpe comode; i corridoi sotterranei sono freschi.' },
    ],
  },
};

export function getGuideCopy(locale: LocaleCode): GuideCopy {
  return GUIDE_COPY[locale] ?? GUIDE_COPY.en;
}

export function getStickyLiveRatesCta(locale: LocaleCode): string {
  return getGuideCopy(locale).stickyCta;
}

export function getBookTicketsCta(locale: LocaleCode): string {
  return getGuideCopy(locale).bookTicketsCta;
}

export function getTrustMicroCopy(locale: LocaleCode): string {
  return getGuideCopy(locale).trustMicroCopy;
}

export function getNextDestinationHeading(locale: LocaleCode): string {
  return getGuideCopy(locale).nextDestinationHeading;
}

export function getCategoryAccentLabel(
  locale: LocaleCode,
  category: AttractionCategory
): string {
  return getGuideCopy(locale).categoryAccentLabels[category];
}

function resolveGuideMode(attraction: AttractionItem): 'standard' | 'dayTrip' | 'pass' {
  if (attraction.category === 'City Passes') return 'pass';
  const raw = `${attraction.duration} ${attraction.title}`.toLowerCase();
  if (
    /full day|day trip|excursion|cruise|island|delphi|sounion|half day|\b([5-9]|1[0-4])\s*(?:\.\d)?\s*hours?\b/.test(
      raw
    )
  ) {
    return 'dayTrip';
  }
  return 'standard';
}

function resolveDurations(
  attraction: AttractionItem,
  copy: GuideCopy
): { selfDuration: string; guidedDuration: string } {
  if (attraction.selfGuidedDuration && attraction.guidedDuration) {
    return {
      selfDuration: attraction.selfGuidedDuration,
      guidedDuration: attraction.guidedDuration,
    };
  }
  const d = attraction.duration.toLowerCase();
  const mode = resolveGuideMode(attraction);

  if (mode === 'pass') {
    return {
      selfDuration: attraction.durationBadge || copy.durationPresets.passSelf,
      guidedDuration: copy.durationPresets.passGuided,
    };
  }
  if (d.includes('full day') || /\b([7-9]|1[0-4])\s*(?:\.\d)?\s*hours?\b/.test(d)) {
    return {
      selfDuration: copy.durationPresets.fullDaySelf,
      guidedDuration: copy.durationPresets.fullDayGuided,
    };
  }
  if (d.includes('half day') || /\b([4-6])\s*(?:\.\d)?\s*hours?\b/.test(d)) {
    return {
      selfDuration: copy.durationPresets.halfDaySelf,
      guidedDuration: copy.durationPresets.halfDayGuided,
    };
  }
  if (/\b(30|40|45)\s*mins?\b/.test(d)) {
    return {
      selfDuration: copy.durationPresets.shortSelf,
      guidedDuration: copy.durationPresets.shortGuided,
    };
  }
  if (attraction.category === 'Museums') {
    return {
      selfDuration: copy.durationPresets.museumSelf,
      guidedDuration: copy.durationPresets.museumGuided,
    };
  }
  return {
    selfDuration: copy.durationPresets.standardSelf,
    guidedDuration: copy.durationPresets.standardGuided,
  };
}

function resolveInsiderTips(
  attraction: AttractionItem,
  locale: LocaleCode,
  copy: GuideCopy,
  cityName?: string,
  cityPassAttraction?: AttractionItem | null
): AttractionInsiderTip[] {
  if (attraction.insiderTips && attraction.insiderTips.length > 0) {
    return attraction.insiderTips.slice(0, 3);
  }
  const curated =
    CURATED_INSIDER_TIPS[attraction.id] ||
    CURATED_EXTRA_INSIDER_TIPS[attraction.id] ||
    PARIS_INSIDER_TIPS[attraction.id] ||
    LONDON_INSIDER_TIPS[attraction.id] ||
    BARCELONA_INSIDER_TIPS[attraction.id] ||
    DUBAI_INSIDER_TIPS[attraction.id];
  if (curated) {
    return curated[locale] ?? curated.en;
  }
  if (cityName) {
    return buildAttractionSpecificTips(
      attraction,
      cityName,
      locale,
      cityPassAttraction
    );
  }
  return copy.defaultTips[attraction.category];
}

function getCategoryIcon(category: AttractionCategory) {
  switch (category) {
    case 'Museums':
      return Building2;
    case 'Events & Tours':
      return Compass;
    case 'City Passes':
      return Ticket;
    case 'Skip-the-Line':
    default:
      return Landmark;
  }
}

function getCategoryBarTheme(category: AttractionCategory): string {
  switch (category) {
    case 'Museums':
      return 'from-[#0F2B6B] via-[#1B4299] to-[#2B5CC7]';
    case 'Events & Tours':
      return 'from-[#C2410C] via-[#EA580C] to-[#F97316]';
    case 'City Passes':
      return 'from-[#065F46] via-[#047857] to-[#059669]';
    case 'Skip-the-Line':
    default:
      return 'from-[#0F2B6B] via-[#0055E6] to-[#0077FF]';
  }
}

export const AttractionCardBanner: React.FC<{
  attraction: AttractionItem;
  locale: LocaleCode;
  href: string;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  fallbackImage?: string;
  cityName?: string;
}> = ({ attraction, locale, href, onClick, fallbackImage, cityName }) => {
  const label = getCategoryAccentLabel(locale, attraction.category);
  const CategoryIcon = getCategoryIcon(attraction.category);
  const barTheme = getCategoryBarTheme(attraction.category);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

  const primarySrc = attraction.image?.trim() || '';
  const safeFallback = fallbackImage?.trim() || '';
  const resolvedSrc =
    primarySrc && primarySrc !== failedSrc ? primarySrc : safeFallback;
  const resolvedAlt = buildAttractionImageAlt({
    title: attraction.title,
    cityName,
    locale,
  });

  if (resolvedSrc) {
    return (
      <a
        href={href}
        onClick={onClick}
        className="relative block aspect-[21/9] w-full overflow-hidden bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF]"
      >
        <img
          src={resolvedSrc}
          alt={resolvedAlt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (primarySrc && resolvedSrc === primarySrc && safeFallback) {
              setFailedSrc(primarySrc);
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/45 via-transparent to-slate-950/15"
          aria-hidden="true"
        />
        <span className="absolute left-3 top-2.5 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-lg border border-white/25 bg-[#0F2B6B]/85 px-2.5 py-1 text-[11px] font-bold leading-tight text-white shadow-sm backdrop-blur-xs">
          <CategoryIcon className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </span>
      </a>
    );
  }

  return (
    <a
      href={href}
      onClick={onClick}
      className={`flex items-center gap-2 bg-gradient-to-r ${barTheme} px-4 py-2.5 text-[11px] font-bold text-white transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF]`}
    >
      <CategoryIcon className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </a>
  );
};

interface AttractionBookingGuideProps {
  cityId: string;
  cityName?: string;
  attraction: AttractionItem;
  cityPassAttraction?: AttractionItem | null;
  onSelectAttraction?: (attractionId: string) => void;
  locale: LocaleCode;
  intlLocale: string;
  partnerCurrency?: PartnerCurrency;
  primaryUrl?: string;
  primaryPartnerId?: string;
  primaryPartnerName?: string;
  hasDubaiRaynaPromo?: boolean;
  onPrimaryClick?: (url: string, partnerId?: string) => void;
}

export const AttractionBookingGuide: React.FC<AttractionBookingGuideProps> = ({
  cityId,
  cityName,
  attraction,
  cityPassAttraction,
  onSelectAttraction,
  locale,
  intlLocale,
  partnerCurrency = 'EUR',
  primaryUrl,
  primaryPartnerId,
  primaryPartnerName,
  hasDubaiRaynaPromo = false,
  onPrimaryClick,
}) => {
  const copy = getGuideCopy(locale);
  const tipsCopy = getCityTipsCopy(locale);
  const mode = resolveGuideMode(attraction);
  const { selfDuration, guidedDuration } = resolveDurations(attraction, copy);
  const tips = resolveInsiderTips(
    attraction,
    locale,
    copy,
    cityName,
    cityPassAttraction
  );

  const option1Title =
    mode === 'pass'
      ? copy.passSelfLabel
      : mode === 'dayTrip'
        ? copy.dayTripSelfLabel
        : copy.selfGuidedLabel;
  const option1Copy =
    mode === 'pass'
      ? copy.passSelfCopy
      : mode === 'dayTrip'
        ? copy.dayTripSelfCopy
        : copy.selfGuidedCopy;
  const option2Title =
    mode === 'pass'
      ? copy.passGuidedLabel
      : mode === 'dayTrip'
        ? copy.dayTripGuidedLabel
        : copy.guidedLabel;
  const option2Copy =
    mode === 'pass'
      ? copy.passGuidedCopy
      : mode === 'dayTrip'
        ? copy.dayTripGuidedCopy
        : copy.guidedCopy;

  const minPrice = getAttractionMinPrice(attraction);
  const cleanPrimaryUrl = primaryUrl?.trim() || '';
  const hasPrimaryUrl = Boolean(cleanPrimaryUrl && /^https?:\/\//i.test(cleanPrimaryUrl));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]">
          {copy.planHeading}
        </h3>
        {hasDubaiRaynaPromo && cityId === 'dubai' && (
          <RaynaPromoPill locale={locale} compact />
        )}
      </div>

      {/* 2-Option Visit Guide */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 sm:p-4">
          <Headphones
            className="mt-0.5 h-5 w-5 shrink-0 text-[#0066FF]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h4 className="text-sm font-bold text-[#0F2B6B] wrap-break-word">
                {option1Title}
              </h4>
              <span className="font-mono text-xs font-extrabold text-[#0066FF] whitespace-nowrap">
                {selfDuration}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {option1Copy}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 sm:p-4">
          <Users
            className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h4 className="text-sm font-bold text-[#0F2B6B] wrap-break-word">
                {option2Title}
              </h4>
              <span className="font-mono text-xs font-extrabold text-[#FF5A1F] whitespace-nowrap">
                {guidedDuration}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {option2Copy}
            </p>
          </div>
        </div>
      </div>

      {/* Slim Pocket Insider Tips Bar */}
      <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-3 text-xs text-emerald-950 sm:px-4">
        <div className="flex items-center gap-1.5 font-extrabold text-emerald-900">
          <Lightbulb
            className="h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>{copy.insiderTipsHeading}</span>
        </div>
        <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3 sm:gap-3">
          {tips.map((tip) => (
            <li
              key={`${tip.label}-${tip.text.slice(0, 16)}`}
              className="leading-snug text-emerald-950/95 wrap-break-word"
            >
              <strong className="font-bold text-emerald-900">
                {tip.label}
              </strong>{' '}
              {tip.text}
            </li>
          ))}
        </ul>
        {cityPassAttraction &&
          cityPassAttraction.id !== attraction.id &&
          cityName && (
            <p className="mt-2 border-t border-emerald-200/70 pt-2 text-[11px] font-medium text-emerald-900">
              {formatTemplate(tipsCopy.pocketPassHintPrefix, { city: cityName })}{' '}
              <a
                href={buildLocalizedPath(locale, cityId, cityPassAttraction.id)}
                onClick={(e) => {
                  if (onSelectAttraction) {
                    e.preventDefault();
                    onSelectAttraction(cityPassAttraction.id);
                  }
                }}
                className="font-bold underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-950"
              >
                {formatTemplate(tipsCopy.pocketPassHintLink, {
                  title: cityPassAttraction.title,
                })}
              </a>
              .
            </p>
          )}
      </div>

      {/* Original Indicative Starting Price, Live ECB Converter & Official Partner CTA */}
      <div className="mt-5 border-t border-slate-100 pt-5">
        <div className="flex flex-col gap-4 rounded-xl border border-blue-200/80 bg-blue-50/55 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0 flex-1">
            {minPrice !== null && (
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-2xl font-extrabold tracking-tight text-[#0F2B6B] sm:text-3xl">
                    {formatStartingPrice(locale, minPrice, partnerCurrency)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-bold text-[#0F2B6B]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0 text-[#0066FF]"
                      aria-hidden="true"
                    />
                    <span>
                      {primaryPartnerName
                        ? `${copy.primaryBadge}: ${primaryPartnerName}`
                        : copy.primaryBadge}
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {getStartingPriceDisclaimer(locale)}
                </p>
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone
                  className="h-3.5 w-3.5 shrink-0 text-[#0066FF]"
                  aria-hidden="true"
                />
                <span>{copy.trustMobile}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{copy.trustCancel}</span>
              </span>
            </div>

            {minPrice !== null && (
              <CurrencyConverter
                amount={minPrice}
                baseCurrency={partnerCurrency}
                locale={locale}
                intlLocale={intlLocale}
                idSuffix={attraction.id}
              />
            )}
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:min-w-[280px] sm:max-w-[360px]">
            {hasPrimaryUrl ? (
              <>
                <a
                  href={cleanPrimaryUrl}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  onClick={() =>
                    onPrimaryClick?.(cleanPrimaryUrl, primaryPartnerId)
                  }
                  className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-6 py-3.5 text-center text-sm font-extrabold text-white shadow-md transition-colors hover:bg-[#E04812] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2B6B]"
                >
                  <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{copy.primaryCta}</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <p className="text-center text-[11px] font-semibold leading-snug text-slate-600">
                  {copy.trustMicroCopy}
                </p>
              </>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-900">
                <div className="font-extrabold">{copy.unavailableBadge}</div>
                <p className="mt-0.5 text-[11px]">{copy.unavailableCopy}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
