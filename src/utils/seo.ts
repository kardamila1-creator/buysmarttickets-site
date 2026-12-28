import type { FaqItem } from '../components/ProductFaq';
import { DEFAULT_FLEXIBLE_HOURS } from '../data/cityHelpers';
import { formatTemplate } from '../i18n';
import type { LocaleCode, LocaleUi } from '../i18n/types';
import type { AttractionItem, CityData } from '../types';

export function getCurrentSeoYear(): number {
  return new Date().getFullYear();
}

const MAX_TITLE_LENGTH = 65;
const MAX_DESCRIPTION_LENGTH = 155;

function cleanWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function truncateAtWordBoundary(text: string, maxLength: number): string {
  const normalized = cleanWhitespace(text);
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const safeSlice =
    lastSpace > maxLength * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${safeSlice.replace(/[.,;:\-–—|]+$/, '').trim()}…`;
}

export function stripTrailingAttractionModifiers(rawTitle: string): string {
  let cleaned = cleanWhitespace(rawTitle);
  // Remove parenthetical notes like "(Egon Schiele & Gustav Klimt)" or "(La Pedrera)" only when shortening
  cleaned = cleaned.replace(/\s*\([^)]*\)/g, '');

  const trailingPatterns = [
    /\s*\+\s*audio\s*guide$/i,
    /\s*\+\s*digital\s*audio\s*guide$/i,
    /\s*\+\s*terrace$/i,
    /\s*skip[-\s]the[-\s]line(\s+tickets?)?$/i,
    /\s*fast[-\s]track(\s+(ticket|entry|boarding|admission)s?)?$/i,
    /\s*reserved\s+timed\s+admission$/i,
    /\s*reserved\s+entry(\s*\+\s*audio\s*guide)?$/i,
    /\s*timed\s+(entry\s+)?ticket$/i,
    /\s*admission\s+ticket$/i,
    /\s*entry\s+ticket$/i,
    /\s*tickets?$/i,
    /\s*entry$/i,
    /\s*είσοδος(\s+χωρίς\s+αναμονή)?$/i,
    /\s*εισιτήρι[οα](\s+χωρίς\s+αναμονή)?$/i,
    /\s*entradas?(\s+sin\s+colas)?$/i,
    /\s*billets?(\s+coupe[-\s]file)?$/i,
    /\s*bigliett[io](\s+salta\s+la\s+fila)?$/i,
  ];

  let changed = true;
  while (changed) {
    changed = false;
    for (const pattern of trailingPatterns) {
      const next = cleaned.replace(pattern, '').trim();
      if (next && next !== cleaned) {
        cleaned = next;
        changed = true;
      }
    }
  }

  return cleaned.replace(/[–—\-:,]+$/, '').trim() || cleanWhitespace(rawTitle);
}

function stripLeadingTicketWord(rawTitle: string): string {
  return cleanWhitespace(rawTitle)
    .replace(/^(εισιτήρια\s+για\s+|εισιτήρια\s+|entradas\s+|billets\s+|biglietti\s+)/i, '')
    .trim();
}

function alreadyHasTicketOrPassWord(name: string): boolean {
  return /\b(ticket|tickets|pass|passes|card|cards|tour|tours|experience|experiences|concert|show|cruise)\b|εισιτήρι|κάρτα|πάσο|entradas|pase|billets|passe|biglietti|eintritt|pässe/i.test(
    name
  );
}

function endsWithTicketWord(name: string): boolean {
  return /\b(ticket|tickets|pass|passes|card|cards|karte|karten|pässe|eintritt)\b$|εισιτήρι[οα]$|κάρτα$|πάσο$|entradas?$|billets?$|bigliett[io]$/i.test(
    name.trim()
  );
}

export function formatAttractionHeadlineName(
  rawTitle: string,
  locale: LocaleCode,
  ticketsSuffix: string
): string {
  const cleaned = cleanWhitespace(rawTitle);
  if (endsWithTicketWord(cleaned)) {
    return cleaned;
  }

  const base = stripTrailingAttractionModifiers(cleaned);
  if (endsWithTicketWord(base)) {
    return base;
  }

  if (/\b(ticket|tickets|entradas?|billets?|bigliett[io]|eintritt|karte|pässe)\b|εισιτήρι[οα]/i.test(base)) {
    return base;
  }

  if (locale === 'el') {
    if (/εισιτήρι|κάρτα|πάσο/i.test(base)) return base;
    return `${ticketsSuffix} ${stripLeadingTicketWord(base)}`;
  }
  if (locale === 'es' || locale === 'fr' || locale === 'it') {
    if (alreadyHasTicketOrPassWord(base) && /pass|pase|passe|pässe|card|carte|carta/i.test(base)) {
      return base;
    }
    return `${ticketsSuffix} ${stripLeadingTicketWord(base)}`;
  }
  if (alreadyHasTicketOrPassWord(base) && /\b(pass|passes|card|cards|karte|pässe)\b/i.test(base)) {
    return base;
  }
  return `${base} ${ticketsSuffix}`;
}

export function buildHighCtrTitle(params: {
  locale: LocaleCode;
  ui: LocaleUi;
  activeCity: CityData | null;
  activeAttraction?: AttractionItem | null;
}): string {
  const { locale, ui, activeCity, activeAttraction } = params;
  const year = String(getCurrentSeoYear());

  if (activeCity && activeAttraction) {
    const fullHeadline = formatAttractionHeadlineName(
      activeAttraction.title,
      locale,
      ui.seo.ticketsSuffix
    );
    const coreName = stripTrailingAttractionModifiers(activeAttraction.title);
    const coreHeadline = formatAttractionHeadlineName(
      coreName,
      locale,
      ui.seo.ticketsSuffix
    );

    const suffixByLocale: Record<
      LocaleCode,
      { full: string; medium: string }
    > = {
      en: {
        full: `(${year}) – Skip the Line & Best Prices`,
        medium: `(${year}) – Best Prices`,
      },
      el: {
        full: `(${year}) – Χωρίς Ουρά & Καλύτερες Τιμές`,
        medium: `(${year}) – Καλύτερες Τιμές`,
      },
      es: {
        full: `(${year}) – Sin Colas y Mejores Precios`,
        medium: `(${year}) – Mejores Precios`,
      },
      de: {
        full: `(${year}) – Ohne Anstehen & Beste Preise`,
        medium: `(${year}) – Beste Preise`,
      },
      fr: {
        full: `(${year}) – Coupe-File & Meilleurs Prix`,
        medium: `(${year}) – Meilleurs Prix`,
      },
      it: {
        full: `(${year}) – Salta la Fila & Migliori Prezzi`,
        medium: `(${year}) – Migliori Prezzi`,
      },
    };

    const s = suffixByLocale[locale];
    const candidates = [
      `${fullHeadline} ${s.full}`,
      `${coreHeadline} ${s.full}`,
      `${fullHeadline} ${s.medium}`,
      `${coreHeadline} ${s.medium}`,
      `${coreHeadline} (${year})`,
    ];

    for (const candidate of candidates) {
      if (candidate.length <= MAX_TITLE_LENGTH) {
        return candidate;
      }
    }

    // Compact split at comma/colon if a very long compound title exceeds 65 chars
    const primarySegment = coreName.split(/[,:–—]/)[0]?.trim();
    if (primarySegment && primarySegment.length >= 6) {
      const segHeadline = formatAttractionHeadlineName(
        primarySegment,
        locale,
        ui.seo.ticketsSuffix
      );
      const segFull = `${segHeadline} ${s.full}`;
      if (segFull.length <= MAX_TITLE_LENGTH) return segFull;
      const segMed = `${segHeadline} ${s.medium}`;
      if (segMed.length <= MAX_TITLE_LENGTH) return segMed;
      const segYear = `${segHeadline} (${year})`;
      if (segYear.length <= MAX_TITLE_LENGTH) return segYear;
    }

    return truncateAtWordBoundary(`${coreHeadline} (${year})`, MAX_TITLE_LENGTH);
  }

  if (activeCity) {
    const cityCandidatesByLocale: Record<LocaleCode, string[]> = {
      en: [
        `Best ${activeCity.name} Attraction Tickets & Skip-the-Line Passes (${year})`,
        `Best ${activeCity.name} Tickets & Skip-the-Line Passes (${year})`,
        `${activeCity.name} Attraction Tickets & Passes (${year})`,
      ],
      el: [
        `Καλύτερα Εισιτήρια για ${activeCity.name} & Κάρτες Χωρίς Αναμονή (${year})`,
        `${activeCity.name}: Εισιτήρια Χωρίς Αναμονή & Κάρτες (${year})`,
      ],
      es: [
        `Mejores Entradas en ${activeCity.name} y Pases Sin Colas (${year})`,
        `${activeCity.name}: Entradas Sin Colas y Pases (${year})`,
      ],
      de: [
        `Beste ${activeCity.name} Tickets & Pässe Ohne Anstehen (${year})`,
        `${activeCity.name} Tickets & Pässe (${year})`,
      ],
      fr: [
        `Meilleurs Billets ${activeCity.name} & Pass Coupe-File (${year})`,
        `${activeCity.name} Billets Coupe-File & Pass (${year})`,
      ],
      it: [
        `Migliori Biglietti ${activeCity.name} e Pass Salta la Fila (${year})`,
        `${activeCity.name} Biglietti Salta la Fila & Pass (${year})`,
      ],
    };

    for (const candidate of cityCandidatesByLocale[locale]) {
      if (candidate.length <= MAX_TITLE_LENGTH) {
        return candidate;
      }
    }
    return truncateAtWordBoundary(
      cityCandidatesByLocale[locale][cityCandidatesByLocale[locale].length - 1],
      MAX_TITLE_LENGTH
    );
  }

  return formatTemplate(ui.seo.homeTitle, { year });
}

const GREEK_CITY_LOCATIVE: Record<string, string> = {
  'Αθήνα': 'στην Αθήνα',
  'Κωνσταντινούπολη': 'στην Κωνσταντινούπολη',
  'Λονδίνο': 'στο Λονδίνο',
  'Παρίσι': 'στο Παρίσι',
  'Ρώμη': 'στη Ρώμη',
  'Βαρκελώνη': 'στη Βαρκελώνη',
  'Άμστερνταμ': 'στο Άμστερνταμ',
  'Βενετία': 'στη Βενετία',
  'Φλωρεντία': 'στη Φλωρεντία',
  'Μαδρίτη': 'στη Μαδρίτη',
  'Βιέννη': 'στη Βιέννη',
  'Πράγα': 'στην Πράγα',
  'Λισαβόνα': 'στη Λισαβόνα',
  'Βερολίνο': 'στο Βερολίνο',
  'Μόναχο': 'στο Μόναχο',
  'Μιλάνο': 'στο Μιλάνο',
  'Εδιμβούργο': 'στο Εδιμβούργο',
  'Δουβλίνο': 'στο Δουβλίνο',
  'Βουδαπέστη': 'στη Βουδαπέστη',
  'Κρακοβία': 'στην Κρακοβία',
  'Σαντορίνη': 'στη Σαντορίνη',
  'Ντουμπρόβνικ': 'στο Ντουμπρόβνικ',
  'Κοπεγχάγη': 'στην Κοπεγχάγη',
  'Σεβίλλη': 'στη Σεβίλλη',
  'Νέα Υόρκη': 'στη Νέα Υόρκη',
  'Τόκιο': 'στο Τόκιο',
  'Ντουμπάι': 'στο Ντουμπάι',
  'Σιγκαπούρη': 'στη Σιγκαπούρη',
  'Μπανγκόκ': 'στην Μπανγκόκ',
  'Κάιρο': 'στο Κάιρο',
  'Σίδνεϊ': 'στο Σίδνεϊ',
  'Ρίο ντε Τζανέιρο': 'στο Ρίο ντε Τζανέιρο',
  'Μαρακές': 'στο Μαρακές',
  'Κιότο': 'στο Κιότο',
  'Λος Άντζελες': 'στο Λος Άντζελες',
  'Τορόντο': 'στο Τορόντο',
};

function formatGreekInCity(cityName: string): string {
  return GREEK_CITY_LOCATIVE[cityName] || `σε ${cityName}`;
}

export function buildHighCtrDescription(params: {
  locale: LocaleCode;
  ui: LocaleUi;
  activeCity: CityData | null;
  activeAttraction?: AttractionItem | null;
}): string {
  const { locale, ui, activeCity, activeAttraction } = params;
  const year = String(getCurrentSeoYear());

  if (activeCity && activeAttraction) {
    const coreName = stripLeadingTicketWord(
      stripTrailingAttractionModifiers(activeAttraction.title)
    );
    const shortSeg = coreName.split(/[,:–—]/)[0]?.trim() || coreName;
    const cityName = activeCity.name;

    const candidatesByLocale: Record<LocaleCode, string[]> = {
      en: [
        `Book ${coreName} tickets online (${year}). Skip the line, compare official & guided tour prices & get instant mobile entry in ${cityName}.`,
        `Book ${shortSeg} tickets online (${year}). Skip the line, compare official rates & get instant mobile QR entry in ${cityName}.`,
        `Book ${shortSeg} tickets (${year}) in ${cityName}. Skip the line & get instant mobile QR entry.`,
      ],
      el: [
        `Κλείστε εισιτήρια ${coreName} online (${year}). Χωρίς ουρά, συγκρίνετε επίσημες τιμές & μπείτε άμεσα με QR ${formatGreekInCity(cityName)}.`,
        `Εισιτήρια ${shortSeg} (${year}) ${formatGreekInCity(cityName)}: χωρίς ουρά, επίσημες τιμές & άμεση είσοδος QR στο κινητό.`,
        `Εισιτήρια ${shortSeg} (${year}) ${formatGreekInCity(cityName)}. Άμεση είσοδος QR χωρίς αναμονή στις επίσημες τιμές.`,
      ],
      es: [
        `Reserva entradas para ${coreName} online (${year}). Evita colas, compara precios oficiales y accede con QR móvil en ${cityName}.`,
        `Entradas ${shortSeg} (${year}) en ${cityName}: sin colas, precios oficiales y acceso móvil inmediato.`,
      ],
      de: [
        `${coreName} Tickets online buchen (${year}). Ohne Anstehen, offizielle Preise vergleichen & sofort per QR in ${cityName} eintreten.`,
        `${shortSeg} Tickets (${year}) in ${cityName}: ohne Anstehen, offizielle Preise & Sofort-Handyticket.`,
      ],
      fr: [
        `Réservez vos billets ${coreName} en ligne (${year}). Coupe-file, tarifs officiels comparés et billet QR mobile à ${cityName}.`,
        `Billets ${shortSeg} (${year}) à ${cityName} : accès coupe-file, tarifs officiels et billet mobile instantané.`,
      ],
      it: [
        `Prenota biglietti ${coreName} online (${year}). Salta la fila, confronta prezzi ufficiali e accedi con QR mobile a ${cityName}.`,
        `Biglietti ${shortSeg} (${year}) a ${cityName}: salta la fila, tariffe ufficiali e ingresso QR immediato.`,
      ],
    };

    for (const candidate of candidatesByLocale[locale]) {
      if (candidate.length <= MAX_DESCRIPTION_LENGTH) {
        return candidate;
      }
    }
    return truncateAtWordBoundary(
      candidatesByLocale[locale][candidatesByLocale[locale].length - 1],
      MAX_DESCRIPTION_LENGTH
    );
  }

  if (activeCity) {
    const cityName = activeCity.name;
    const spot1 = stripTrailingAttractionModifiers(
      activeCity.attractions[0]?.title || activeCity.landmark
    )
      .split(/[,:–—]/)[0]
      .trim();
    const spot2 = activeCity.attractions[1]
      ? stripTrailingAttractionModifiers(activeCity.attractions[1].title)
          .split(/[,:–—]/)[0]
          .trim()
      : '';
    const twoSpots = spot2 ? `${spot1} & ${spot2}` : spot1;

    const candidatesByLocale: Record<LocaleCode, string[]> = {
      en: [
        `Book ${cityName} attraction tickets online (${year}). Skip the line at ${twoSpots}, compare official prices & get instant mobile QR entry.`,
        `Book ${cityName} tickets online (${year}). Skip the line at ${spot1}, compare official partner prices & get instant mobile QR entry.`,
        `Compare & book ${cityName} skip-the-line museum tickets and attraction passes (${year}) with instant mobile QR entry.`,
      ],
      el: [
        `Κλείστε εισιτήρια ${formatGreekInCity(cityName)} online (${year}). Αποφύγετε ουρές σε ${twoSpots}, συγκρίνετε επίσημες τιμές & μπείτε άμεσα με QR.`,
        `Εισιτήρια χωρίς αναμονή ${formatGreekInCity(cityName)} (${year}): συγκρίνετε επίσημες τιμές για ${spot1} & αξιοθέατα με άμεσο QR στο κινητό.`,
      ],
      es: [
        `Reserva entradas en ${cityName} online (${year}). Evita colas en ${twoSpots}, compara precios oficiales y obtén acceso móvil QR.`,
        `Entradas sin colas en ${cityName} (${year}): compara precios oficiales para ${spot1} y pases turísticos con acceso QR.`,
      ],
      de: [
        `${cityName} Tickets online buchen (${year}). Ohne Anstehen bei ${twoSpots}, offizielle Preise vergleichen & sofort per QR einchecken.`,
        `${cityName} Tickets ohne Anstehen (${year}): offizielle Preise für ${spot1} & City-Pässe vergleichen mit mobilem QR-Einlass.`,
      ],
      fr: [
        `Réservez vos billets à ${cityName} (${year}). Coupe-file pour ${twoSpots}, tarifs officiels comparés et accès QR mobile immédiat.`,
        `Billets coupe-file à ${cityName} (${year}) : comparez les tarifs officiels pour ${spot1} avec billet mobile instantané.`,
      ],
      it: [
        `Prenota biglietti a ${cityName} (${year}). Salta la fila per ${twoSpots}, confronta prezzi ufficiali e ottieni ingresso QR mobile.`,
        `Biglietti salta la fila a ${cityName} (${year}): confronta prezzi ufficiali per ${spot1} con ingresso QR immediato.`,
      ],
    };

    for (const candidate of candidatesByLocale[locale]) {
      if (candidate.length <= MAX_DESCRIPTION_LENGTH) {
        return candidate;
      }
    }
    return truncateAtWordBoundary(
      candidatesByLocale[locale][candidatesByLocale[locale].length - 1],
      MAX_DESCRIPTION_LENGTH
    );
  }

  return truncateAtWordBoundary(
    formatTemplate(ui.seo.homeDescription, { year }),
    MAX_DESCRIPTION_LENGTH
  );
}

export function buildAttractionFaqItems(params: {
  locale: LocaleCode;
  city: CityData;
  attraction: AttractionItem;
}): FaqItem[] {
  const { locale, city, attraction } = params;
  const name = stripTrailingAttractionModifiers(attraction.title);
  const cityName = city.name;
  const isFlexible = attraction.entryMode === 'flexible';
  const hasFreeCancel = attraction.offers.some((o) => o.freeCancellation);
  const lastEntry =
    attraction.openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;
  const openUntil =
    attraction.openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;

  if (locale === 'el') {
    return [
      {
        question: `Πώς αποφεύγω την αναμονή στην ουρά στο ${name};`,
        answer: isFlexible
          ? `Κάνοντας κράτηση online για το ${name} (${attraction.entryType}), παρακάμπτετε τα εκδοτήρια και εισέρχεστε απευθείας έως τις ${lastEntry} (ανοιχτά έως ${openUntil}) με το QR εισιτήριό σας. Όλοι οι επισκέπτες περνούν από τον τυπικό έλεγχο ασφαλείας.`
          : `Επιλέγοντας προκαθορισμένη ώρα εισόδου (${attraction.entryType}) online για το ${name}, προσπερνάτε τις ουρές των εκδοτηρίων και κατευθύνεστε στην πύλη προτεραιότητας με το QR εισιτήριο στο κινητό. Εφαρμόζεται τυπικός έλεγχος ασφαλείας.`,
      },
      {
        question: `Γίνονται δεκτά τα εισιτήρια από κινητό στο ${name};`,
        answer: `Ναι. Όλα τα ψηφιακά εισιτήρια (QR/PDF) για το ${name} ${formatGreekInCity(cityName)} γίνονται δεκτά απευθείας από την οθόνη του κινητού σας — δεν χρειάζεται εκτύπωση. Η προτεινόμενη διάρκεια επίσκεψης είναι ${attraction.duration}.`,
      },
      {
        question: `Ποια είναι η πολιτική ακύρωσης για τα εισιτήρια ${name};`,
        answer: hasFreeCancel
          ? `Οι περισσότερες επιλογές για το ${name} περιλαμβάνουν δωρεάν ακύρωση έως και 24 ώρες πριν την ημερομηνία επίσκεψης. Οι ακριβείς όροι ακύρωσης και αλλαγής εμφαίνονται καθαρά στο ταμείο του επίσημου συνεργάτη πριν την πληρωμή.`
          : `Οι όροι ακύρωσης και επαναπρογραμματισμού καθορίζονται από τον επίσημο πάροχο του ${name} και προβάλλονται αναλυτικά πριν την ολοκλήρωση πληρωμής.`,
      },
      {
        question: `Ποιες επιλογές εισιτηρίων υπάρχουν για το ${name};`,
        answer: `Επίσημες τιμές συνεργατών με ζωντανή διαθεσιμότητα. Μπορείτε να επιλέξετε είσοδο χωρίς αναμονή, ηχητική ξενάγηση ή ζωντανή ξενάγηση από εξουσιοδοτημένους συνεργάτες με άμεση επιβεβαίωση.`,
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        question: `¿Cómo evito las colas en ${name}?`,
        answer: isFlexible
          ? `Reservando tu entrada móvil (${attraction.entryType}) online evitas las taquillas y accedes directamente hasta las ${lastEntry} en ${cityName}. Todos los visitantes pasan el control de seguridad habitual.`
          : `Al reservar una franja horaria (${attraction.entryType}) para ${name}, evitas la cola de taquilla y accedes por la entrada prioritaria mostrando tu código QR móvil.`,
      },
      {
        question: `¿Se aceptan entradas en el móvil para ${name}?`,
        answer: `Sí, las entradas digitales QR en tu smartphone son válidas para ${name} sin necesidad de imprimir. Duración recomendada: ${attraction.duration}.`,
      },
      {
        question: `¿Cuál es la política de cancelación de ${name}?`,
        answer: hasFreeCancel
          ? `La mayoría de opciones para ${name} ofrecen cancelación gratuita hasta 24 horas antes. Las condiciones exactas se muestran antes de pagar en el sitio oficial del socio.`
          : `Las normas de cancelación se indican claramente antes del pago en el checkout del proveedor autorizado.`,
      },
      {
        question: `¿Qué tipos de entrada hay para ${name}?`,
        answer: `Tarifas oficiales de socios con disponibilidad en vivo. Puedes elegir entre acceso estándar sin colas, audioguía digital o visita guiada en vivo con confirmación inmediata.`,
      },
    ];
  }

  if (locale === 'de') {
    return [
      {
        question: `Wie vermeide ich Warteschlangen bei ${name}?`,
        answer: isFlexible
          ? `Mit einem Online-Ticket (${attraction.entryType}) umgehen Sie die Tageskasse und treten in ${cityName} bis ${lastEntry} direkt ein. Eine reguläre Sicherheitskontrolle findet statt.`
          : `Mit einem vorab gebuchten Zeitfenster-Ticket (${attraction.entryType}) für ${name} überspringen Sie die Kassenschlange und nutzen den bevorzugten Mobile-QR-Einlass.`,
      },
      {
        question: `Werden mobile Tickets bei ${name} akzeptiert?`,
        answer: `Ja, digitale QR-Tickets auf dem Smartphone werden direkt am Eingang von ${name} akzeptiert — kein Ausdrucken nötig. Empfohlene Dauer: ${attraction.duration}.`,
      },
      {
        question: `Wie lautet die Stornierungsrichtlinie für ${name}?`,
        answer: hasFreeCancel
          ? `Viele Optionen für ${name} bieten kostenlose Stornierung bis 24 Stunden vor dem Besuch. Die genauen Bedingungen sehen Sie vor dem Kauf beim offiziellen Partner.`
          : `Die jeweiligen Stornierungs- und Umbuchungsbedingungen werden Ihnen vor dem Bezahlvorgang beim autorisierten Ticketpartner transparent angezeigt.`,
      },
      {
        question: `Welche Ticketoptionen gibt es für ${name}?`,
        answer: `Offizielle Partnertarife mit Live-Verfügbarkeit. Wählen Sie zwischen Standard-Einlass ohne Anstehen, Audioguide-Paketen und geführten Touren mit sofortiger Bestätigung.`,
      },
    ];
  }

  if (locale === 'fr') {
    return [
      {
        question: `Comment éviter la file d’attente à ${name} ?`,
        answer: isFlexible
          ? `En réservant votre billet mobile (${attraction.entryType}) en ligne, vous évitez les guichets et accédez directement jusqu’à ${lastEntry} à ${cityName} (hors contrôle de sécurité standard).`
          : `Avec un créneau horodaté (${attraction.entryType}) pour ${name}, vous passez la file des caisses et présentez directement votre billet QR sur smartphone.`,
      },
      {
        question: `Les billets sur mobile sont-ils acceptés à ${name} ?`,
        answer: `Oui, les billets numériques QR sur smartphone sont acceptés à l’entrée de ${name} sans impression papier. Durée conseillée : ${attraction.duration}.`,
      },
      {
        question: `Quelle est la politique d’annulation pour ${name} ?`,
        answer: hasFreeCancel
          ? `La plupart des formules pour ${name} incluent l’annulation gratuite jusqu’à 24 h avant la visite. Les conditions exactes sont affichées avant le paiement partenaire.`
          : `Les modalités d’annulation sont détaillées clairement avant le paiement sur la page du partenaire agréé.`,
      },
      {
        question: `Quelles options de billets sont disponibles pour ${name} ?`,
        answer: `Tarifs partenaires officiels avec disponibilités en direct. Choisissez entre accès coupe-file standard, audioguide ou visite guidée avec confirmation immédiate.`,
      },
    ];
  }

  if (locale === 'it') {
    return [
      {
        question: `Come saltare la fila per ${name}?`,
        answer: isFlexible
          ? `Prenotando online (${attraction.entryType}) eviti le biglietterie a ${cityName} e accedi fino alle ${lastEntry} con biglietto QR mobile. I controlli di sicurezza restano obbligatori.`
          : `Con un ingresso orario prenotato (${attraction.entryType}) per ${name}, salti la coda alle casse e accedi direttamente con il tuo biglietto QR su smartphone.`,
      },
      {
        question: `I biglietti su smartphone sono accettati a ${name}?`,
        answer: `Sì, i biglietti digitali QR/PDF sono accettati all’ingresso di ${name} senza stampare nulla. Durata consigliata: ${attraction.duration}.`,
      },
      {
        question: `Qual è la politica di cancellazione per ${name}?`,
        answer: hasFreeCancel
          ? `La maggior parte delle opzioni per ${name} include cancellazione gratuita fino a 24 ore prima. I termini esatti sono mostrati prima del pagamento sul sito del partner.`
          : `Le condizioni di cancellazione e modifica vengono mostrate chiaramente prima del pagamento nella pagina ufficiale del partner.`,
      },
      {
        question: `Quali opzioni di biglietto sono disponibili per ${name}?`,
        answer: `Tariffe ufficiali dei partner con disponibilità in tempo reale. Scegli tra ingresso salta la fila, audioguida o tour guidato con conferma immediata.`,
      },
    ];
  }

  // Default English
  return [
    {
      question: `How do I skip the line at ${name}?`,
      answer: isFlexible
        ? `Booking ${name} online (${attraction.entryType}) lets you bypass the on-site ticket counters in ${cityName} and scan your mobile voucher until ${lastEntry} (open until ${openUntil}). Standard venue security checks apply to all visitors.`
        : `Reserve a confirmed timed-entry slot (${attraction.entryType}) for ${name} online to bypass the main ticket-booth queues in ${cityName} and head directly to the priority entrance with your mobile QR pass. Standard security screening still applies.`,
    },
    {
      question: `Are mobile tickets accepted at ${name}?`,
      answer: `Yes. Digital QR and PDF tickets are accepted directly on your smartphone screen for ${name} in ${cityName} — no printing required. Most visitors spend around ${attraction.duration} inside.`,
    },
    {
      question: `What is the cancellation policy for ${name} tickets?`,
      answer: hasFreeCancel
        ? `Most partner ticket options for ${name} include free cancellation up to 24 hours before your visit date. Exact cancellation and rescheduling rules are displayed clearly before you pay at official partner checkout.`
        : `Cancellation and rescheduling rules depend on the selected ${name} ticket tier and are displayed transparently on the official partner checkout page prior to payment.`,
    },
    {
      question: `What ticket options are available for ${name}?`,
      answer: `Official partner rates with live availability. Choose between Standard / Skip-the-Line entry, Digital Audio Guide bundles, and Live Guided Tours from authorized partners with instant confirmation.`,
    },
  ];
}

export function buildCityFaqItems(params: {
  locale: LocaleCode;
  city: CityData;
}): FaqItem[] {
  const { locale, city } = params;
  const top1 = stripTrailingAttractionModifiers(
    city.attractions[0]?.title || city.landmark
  );
  const top2 = city.attractions[1]
    ? stripTrailingAttractionModifiers(city.attractions[1].title)
    : '';
  const topMention = top2 ? `${top1} and ${top2}` : top1;

  if (locale === 'el') {
    return [
      {
        question: `Πώς αποφεύγω τις ουρές στα κορυφαία αξιοθέατα ${formatGreekInCity(city.name)};`,
        answer: `Κλείνοντας εισιτήρια με προκαθορισμένη ώρα ή προτεραιότητα online για μνημεία όπως ${top1}, παρακάμπτετε τα εκδοτήρια και εισέρχεστε με άμεσο κωδικό QR στο κινητό.`,
      },
      {
        question: `Πώς καθορίζονται οι τιμές για τα εισιτήρια ${formatGreekInCity(city.name)};`,
        answer: `Οι ενδεικτικές τιμές εκκίνησης βασίζονται σε επίσημες τιμές συνεργατών. Μπορείτε να δείτε μεμονωμένα εισιτήρια, ξεναγήσεις και κάρτες πολλαπλών αξιοθέατων απευθείας στις σελίδες των επίσημων συνεργατών.`,
      },
      {
        question: `Γίνονται δεκτά τα ψηφιακά εισιτήρια QR ${formatGreekInCity(city.name)};`,
        answer: `Ναι, τα περισσότερα μουσεία και αξιοθέατα ${formatGreekInCity(city.name)} δέχονται απευθείας το ψηφιακό QR εισιτήριο στην οθόνη του κινητού σας χωρίς εκτύπωση.`,
      },
      {
        question: `Ποια είναι η πολιτική ακύρωσης για κρατήσεις ${formatGreekInCity(city.name)};`,
        answer: `Πολλά εισιτήρια ${formatGreekInCity(city.name)} προσφέρουν δωρεάν ακύρωση έως 24 ώρες πριν. Οι ακριβείς όροι εμφανίζονται καθαρά πριν την πληρωμή στη σελίδα του εξουσιοδοτημένου συνεργάτη.`,
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        question: `¿Cómo evito las colas en las atracciones de ${city.name}?`,
        answer: `Al reservar entradas con hora programada o acceso prioritario online para monumentos como ${top1}, evitas las taquillas y entras directamente con tu código QR en el móvil.`,
      },
      {
        question: `¿Cómo se determinan los precios en ${city.name}?`,
        answer: `Las tarifas orientativas reflejan precios oficiales de socios en ${city.attractions.length} monumentos, museos, tours y pases combinados en ${city.name}, confirmados directamente en el sitio de cada socio.`,
      },
      {
        question: `¿Se aceptan entradas QR en el móvil en ${city.name}?`,
        answer: `Sí. La mayoría de museos y monumentos en ${city.name} aceptan entradas digitales QR o PDF directamente en la pantalla de tu smartphone sin imprimir.`,
      },
      {
        question: `¿Puedo cancelar o modificar mis entradas en ${city.name}?`,
        answer: `Muchas opciones de socios en ${city.name} incluyen cancelación gratuita hasta 24 horas antes de la visita. Las condiciones exactas se muestran antes de pagar.`,
      },
    ];
  }

  if (locale === 'de') {
    return [
      {
        question: `Wie buche ich Tickets ohne Anstehen in ${city.name}?`,
        answer: `Wählen Sie oben eine Sehenswürdigkeit wie ${top1}, legen Sie Besuchsdatum und Zeitfenster fest und buchen Sie direkt beim Partner mit sofortigem QR-Ticket.`,
      },
      {
        question: `Wie gelten die Preise für Sehenswürdigkeiten in ${city.name}?`,
        answer: `Die Richtpreise basieren auf offiziellen Partnertarifen für ${city.attractions.length} kuratierte Museen, Touren und City-Pässe in ${city.name}, direkt beim jeweiligen Partner bestätigt.`,
      },
      {
        question: `Werden mobile QR-Tickets in ${city.name} akzeptiert?`,
        answer: `Ja. Fast alle Attraktionen in ${city.name} akzeptieren digitale QR- oder PDF-Tickets direkt auf Ihrem Smartphone ohne Ausdruck.`,
      },
      {
        question: `Kann ich Tickets in ${city.name} stornieren oder umbuchen?`,
        answer: `Viele Partnerangebote in ${city.name} beinhalten kostenlose Stornierung bis 24 Stunden vorab. Die genauen Bedingungen sehen Sie vor der Zahlung.`,
      },
    ];
  }

  if (locale === 'fr') {
    return [
      {
        question: `Comment réserver des billets coupe-file à ${city.name} ?`,
        answer: `Sélectionnez un monument ci-dessus comme ${top1}, choisissez votre date et créneau horaire, puis réservez directement auprès d’un partenaire agréé avec billet QR immédiat.`,
      },
      {
        question: `Comment fonctionnent les tarifs des attractions à ${city.name} ?`,
        answer: `Les tarifs indicatifs reposent sur les tarifs partenaires officiels pour ${city.attractions.length} monuments, musées, visites et pass à ${city.name}, confirmés directement chez le partenaire.`,
      },
      {
        question: `Les billets QR sur mobile sont-ils acceptés à ${city.name} ?`,
        answer: `Oui. La quasi-totalité des sites à ${city.name} acceptent les billets numériques QR ou PDF directement sur smartphone, sans impression papier.`,
      },
      {
        question: `Puis-je annuler ou modifier mes billets à ${city.name} ?`,
        answer: `De nombreuses offres à ${city.name} incluent l’annulation gratuite jusqu’à 24 h avant la visite. Les conditions exactes s’affichent avant le paiement.`,
      },
    ];
  }

  if (locale === 'it') {
    return [
      {
        question: `Come prenotare biglietti salta la fila a ${city.name}?`,
        answer: `Seleziona un’attrazione sopra come ${top1}, scegli data e fascia oraria e prenota direttamente con i partner ufficiali ricevendo subito il biglietto QR.`,
      },
      {
        question: `Come funzionano i prezzi per le attrazioni a ${city.name}?`,
        answer: `I prezzi indicativi riflettono le tariffe ufficiali dei partner su ${city.attractions.length} monumenti, musei, tour e pass cittadini a ${city.name}, confermati direttamente sul sito del partner.`,
      },
      {
        question: `I biglietti QR su smartphone sono accettati a ${city.name}?`,
        answer: `Sì. Quasi tutte le attrazioni a ${city.name} accettano biglietti digitali QR o PDF direttamente sullo schermo del telefono senza stampa cartacea.`,
      },
      {
        question: `Posso cancellare o modificare i biglietti a ${city.name}?`,
        answer: `Molte opzioni partner a ${city.name} offrono cancellazione gratuita fino a 24 ore prima della visita. I termini esatti sono mostrati prima del pagamento.`,
      },
    ];
  }

  return [
    {
      question: `How do I book skip-the-line tickets in ${city.name}?`,
      answer: `Select any landmark above — such as ${topMention} — pick your visit date and entry time, and book directly with authorized partners to bypass the main ticket-buying lines with instant QR confirmation.`,
    },
    {
      question: `How does pricing work for ${city.name} attraction tickets?`,
      answer: `Indicative starting prices reflect official partner rates across ${city.attractions.length} curated landmarks, museums, tours, and multi-attraction city passes in ${city.name}, confirmed directly on each official partner site.`,
    },
    {
      question: `Are mobile QR tickets accepted across ${city.name} attractions?`,
      answer: `Yes. Almost all attractions in ${city.name} accept digital QR or PDF tickets shown directly on your smartphone screen, with no paper printing required.`,
    },
    {
      question: `Can I cancel or reschedule my ${city.name} tickets?`,
      answer: `Many partner options in ${city.name} include free 24-hour cancellation before your visit date. Exact cancellation terms are shown clearly on the partner checkout page before you pay.`,
    },
  ];
}
