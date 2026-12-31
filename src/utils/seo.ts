import type { FaqItem } from '../components/ProductFaq';
import { DEFAULT_FLEXIBLE_HOURS } from '../data/cityHelpers';
import { ATTRACTION_SEO_ENRICHMENT } from '../data/trendingSeoContent';
import { formatTemplate } from '../i18n';
import type { LocaleCode, LocaleUi } from '../i18n/types';
import type { AttractionItem, CityData } from '../types';
import { getPartnerCurrency } from './currency';
import { getCurrencySymbol } from './pricing';

export function getCurrentSeoYear(): number {
  return Math.max(2027, new Date().getFullYear());
}

const IMAGE_ALT_TICKETS_LABEL: Record<LocaleCode, string> = {
  en: 'tickets',
  el: 'εισιτήρια',
  es: 'entradas',
  de: 'Tickets',
  fr: 'billets',
  it: 'biglietti',
};

export function buildAttractionImageAlt(params: {
  title: string;
  cityName?: string;
  locale: LocaleCode;
}): string {
  const { title, cityName, locale } = params;
  const year = getCurrentSeoYear();
  const coreName = stripLeadingTicketWord(
    stripTrailingAttractionModifiers(title)
  );
  const ticketWord = IMAGE_ALT_TICKETS_LABEL[locale] ?? IMAGE_ALT_TICKETS_LABEL.en;
  const trimmedCity = cityName?.trim() || '';
  const hasCity =
    trimmedCity.length > 0 && includesNormalized(coreName, trimmedCity);
  const subject =
    trimmedCity && !hasCity ? `${coreName}, ${trimmedCity}` : coreName;

  if (locale === 'el' || locale === 'es' || locale === 'fr' || locale === 'it') {
    const capitalizedWord =
      ticketWord.charAt(0).toUpperCase() + ticketWord.slice(1);
    return `${capitalizedWord} ${subject} ${year}`;
  }
  if (locale === 'de') {
    return `${subject} Eintrittskarten ${year}`;
  }
  return `${subject} ${ticketWord} ${year}`;
}

export function buildAttractionTicketAnchor(params: {
  title: string;
  cityName?: string;
  locale: LocaleCode;
}): string {
  const { title, cityName, locale } = params;
  const year = getCurrentSeoYear();
  const coreName = stripLeadingTicketWord(
    stripTrailingAttractionModifiers(title)
  );
  const ticketWord = IMAGE_ALT_TICKETS_LABEL[locale] ?? IMAGE_ALT_TICKETS_LABEL.en;
  const trimmedCity = cityName?.trim() || '';
  const hasCity =
    trimmedCity.length > 0 && includesNormalized(coreName, trimmedCity);

  if (locale === 'el' || locale === 'es' || locale === 'fr' || locale === 'it') {
    const capitalizedWord =
      ticketWord.charAt(0).toUpperCase() + ticketWord.slice(1);
    const cityPart = trimmedCity && !hasCity ? ` (${trimmedCity})` : '';
    return `${capitalizedWord} ${coreName}${cityPart} ${year}`;
  }

  const cityPart = trimmedCity && !hasCity ? ` – ${trimmedCity}` : '';
  return `${coreName}${cityPart} ${ticketWord.charAt(0).toUpperCase() + ticketWord.slice(1)} ${year}`;
}

const MIN_TITLE_LENGTH = 45;
const MAX_TITLE_LENGTH = 65;
const MIN_DESCRIPTION_LENGTH = 145;
const MAX_DESCRIPTION_LENGTH = 160;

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

function pickBestLengthCandidate(
  candidates: string[],
  minLen: number,
  maxLen: number,
  preferredLen: number
): string {
  const normalized = candidates
    .map(cleanWhitespace)
    .filter((value, index, arr) => value.length > 0 && arr.indexOf(value) === index);

  const inIdealRange = normalized.filter(
    (c) => c.length >= minLen && c.length <= maxLen
  );
  if (inIdealRange.length > 0) {
    return inIdealRange.reduce((best, curr) =>
      Math.abs(curr.length - preferredLen) < Math.abs(best.length - preferredLen)
        ? curr
        : best
    );
  }

  const withinMax = normalized.filter((c) => c.length <= maxLen);
  if (withinMax.length > 0) {
    return withinMax.reduce((best, curr) =>
      curr.length > best.length ? curr : best
    );
  }

  return truncateAtWordBoundary(normalized[normalized.length - 1] || '', maxLen);
}

export function stripTrailingAttractionModifiers(rawTitle: string): string {
  let cleaned = cleanWhitespace(rawTitle);
  // Remove parenthetical notes only when shortening
  cleaned = cleaned.replace(/\s*\([^)]*\)/g, '');

  const trailingPatterns = [
    // Punctuation-separated multilingual ticket/entry suffixes (space+dash OR colon)
    /(?:\s+[–—-]\s+|:\s+)(?:skip[-\s]the[-\s]line|fast[-\s]track|timed\s+entry|reserved\s+entry|priority\s+entry|entry\s+ticket|admission\s+ticket|tickets?|entry)(?:\s*\+.*)?$/i,
    /(?:\s+[–—-]\s+|:\s+)(?:ταχεία\s+είσοδος|γρήγορη\s+είσοδος|χωρίς\s+αναμονή|χωρίς\s+ουρά|εισιτήρι[οα](?:\s+εισόδου|\s+με\s+ώρα|\s+προτεραιότητας|\s+χωρίς\s+αναμονή)?|κρατημένο\s+εισιτήριο|είσοδος(?:\s+με\s+ώρα|\s+χωρίς\s+αναμονή)?|πλήρης\s+πρόσβαση)(?:\s*\+.*)?$/i,
    /(?:\s+[–—-]\s+|:\s+)(?:entrada\s+(?:rápida|sin\s+colas|general|con\s+hora|prioritaria|oficial|horaria|reservada|interactiva)|sin\s+colas|acceso\s+rápido|entrada)(?:\s*\+.*)?$/i,
    /(?:\s+[–—-]\s+|:\s+)(?:schnelleinlass|ohne\s+anstehen|eintrittsticket|ticket\s+ohne\s+anstehen|prioritätsticket|zeitfenster|eintritt|ticket)(?:\s*\+.*)?$/i,
    /(?:\s+[–—-]\s+|:\s+)(?:billet\s+(?:coupe[-\s]file|d[’']entrée|prioritaire|horodaté)|entrée\s+(?:rapide|horodatée|interactive)|accès\s+(?:rapide|complet)|coupe[-\s]file|billet|entrée)(?:\s*\+.*)?$/i,
    /(?:\s+[–—-]\s+|:\s+)(?:biglietto\s+(?:salta\s+la\s+fila|d[’']ingresso|a\s+orario|prioritario)|ingresso\s+(?:rapido|salta\s+la\s+fila|a\s+orario|riservato(?:\s+a\s+orario)?)|salta\s+la\s+fila|biglietto|ingresso)(?:\s*\+.*)?$/i,
    // Plain trailing modifiers across locales
    /\s*\+\s*(?:digital\s+)?audio\s*guide$/i,
    /\s*\+\s*(?:ηχητική\s+ξενάγηση|audioguía|audioguide|audioguida)$/i,
    /\s*\+\s*terrace$/i,
    /\s+skip[-\s]the[-\s]line(\s+tickets?)?$/i,
    /\s+fast[-\s]track(\s+(ticket|entry|boarding|admission)s?)?$/i,
    /\s+reserved\s+timed\s+admission$/i,
    /\s+reserved\s+entry(\s*\+\s*audio\s*guide)?$/i,
    /\s+timed\s+(entry\s+)?ticket$/i,
    /\s+priority\s+(entry|ticket|access)$/i,
    /\s+admission\s+ticket$/i,
    /\s+entry\s+ticket$/i,
    /\s+tickets?$/i,
    /\s+entry$/i,
    /\s+ταχεία\s+είσοδος$/i,
    /\s+είσοδος(\s+(χωρίς\s+αναμονή|με\s+ώρα))?$/i,
    /\s+εισιτήρι[οα](\s+(εισόδου|χωρίς\s+αναμονή|προτεραιότητας|με\s+ώρα))?$/i,
    /\s+entrada(\s+(rápida|sin\s+colas|general|con\s+hora|prioritaria|oficial|horaria))?$/i,
    /\s+entradas(\s+sin\s+colas)?$/i,
    /\s+billets?(\s+coupe[-\s]file|\s+d[’']entrée)?$/i,
    /\s+entrée(\s+(rapide|horodatée))?$/i,
    /\s+bigliett[io](\s+(salta\s+la\s+fila|d[’']ingresso|a\s+orario))?$/i,
    /\s+ingresso(\s+(rapido|salta\s+la\s+fila|a\s+orario|riservato))?$/i,
    /\s+(?:schnelleinlass|eintrittsticket|ohne\s+anstehen)$/i,
  ];

  let changed = true;
  while (changed) {
    changed = false;
    for (const pattern of trailingPatterns) {
      const next = cleaned.replace(pattern, '').trim();
      if (next && next !== cleaned && next.length >= 4) {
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

function includesNormalized(haystack: string, needle: string): boolean {
  if (!needle) return true;
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  return norm(haystack).includes(norm(needle));
}

export function formatAttractionHeadlineName(
  rawTitle: string,
  locale: LocaleCode,
  ticketsSuffix: string
): string {
  const cleaned = cleanWhitespace(rawTitle);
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
    const coreName = stripLeadingTicketWord(
      stripTrailingAttractionModifiers(activeAttraction.title)
    );
    const shortSeg = coreName.split(/[,:–—]/)[0]?.trim() || coreName;
    const cityName = activeCity.name;
    const coreHasCity = includesNormalized(coreName, cityName);
    const segHasCity = includesNormalized(shortSeg, cityName);

    const coreHeadline = formatAttractionHeadlineName(
      coreName,
      locale,
      ui.seo.ticketsSuffix
    );
    const segHeadline = formatAttractionHeadlineName(
      shortSeg,
      locale,
      ui.seo.ticketsSuffix
    );
    const coreWithCity = coreHasCity ? coreName : `${coreName} ${cityName}`;
    const segWithCity = segHasCity ? shortSeg : `${shortSeg} ${cityName}`;
    const headlineWithCity = coreHasCity
      ? coreHeadline
      : `${coreHeadline} ${cityName}`;

    const shortCap = (str: string, max: number) =>
      str.length <= max ? str : str.slice(0, max).replace(/\s+\S*$/, '').trim() || str.slice(0, max).trim();

    const candidatesByLocale: Record<string, string[]> = {
      en: [
        `${coreName} Tickets (${year}) – Skip the Line & Mobile Entry`,
        `${segHeadline} (${year}) – Skip the Line & Mobile Entry`,
        `${coreWithCity} Tickets (${year}) – Skip the Line`,
        `${coreHeadline} (${year}) – Skip the Line & Mobile Entry`,
        `${coreHeadline} (${year}) – Skip the Line`,
        `${segWithCity} Tickets (${year}) – Skip the Line`,
        `${segHeadline} (${year}) – Skip the Line`,
        `${segHeadline} (${year})`,
        `${shortCap(shortSeg, 36)} Tickets (${year}) – Skip Line`,
        `${shortCap(shortSeg, 48)} Tickets (${year})`,
      ],
      el: [
        `Εισιτήρια ${coreName} (${year}) – Χωρίς Αναμονή & Άμεση Κράτηση`,
        `Εισιτήρια ${shortSeg} (${year}) – Χωρίς Αναμονή & Άμεση Κράτηση`,
        `Εισιτήρια ${coreName} (${year}) – Χωρίς Αναμονή`,
        `Εισιτήρια ${shortSeg} (${year}) – Χωρίς Αναμονή`,
        `${coreWithCity} Εισιτήρια (${year}) – Χωρίς Αναμονή`,
        `${segHeadline} (${year}) – Χωρίς Αναμονή`,
        `${segHeadline} (${year})`,
        `Εισιτήρια ${shortCap(shortSeg, 32)} (${year}) – Χωρίς Αναμονή`,
        `Εισιτήρια ${shortCap(shortSeg, 46)} (${year})`,
      ],
      es: [
        `Entradas ${coreName} (${year}) – Sin Colas y Acceso Móvil`,
        `Entradas ${shortSeg} (${year}) – Sin Colas y Acceso Móvil`,
        `Entradas ${coreWithCity} (${year}) – Sin Colas`,
        `Entradas ${coreName} (${year}) – Sin Colas`,
        `Entradas ${shortSeg} (${year}) – Sin Colas`,
        `${segHeadline} (${year}) – Sin Colas`,
        `${segHeadline} (${year})`,
        `Entradas ${shortCap(shortSeg, 36)} (${year}) – Sin Colas`,
        `Entradas ${shortCap(shortSeg, 47)} (${year})`,
      ],
      de: [
        `${coreName} Tickets (${year}) – Ohne Anstehen & Direkt-Ticket`,
        `${shortSeg} Tickets (${year}) – Ohne Anstehen & Direkt-Ticket`,
        `${coreWithCity} Tickets (${year}) – Ohne Anstehen`,
        `${coreName} Tickets (${year}) – Ohne Anstehen`,
        `${shortSeg} Tickets (${year}) – Ohne Anstehen`,
        `${segHeadline} (${year}) – Ohne Anstehen`,
        `${segHeadline} (${year})`,
        `${shortCap(shortSeg, 33)} Tickets (${year}) – Ohne Anstehen`,
        `${shortCap(shortSeg, 48)} Tickets (${year})`,
      ],
      fr: [
        `Billets ${coreName} (${year}) – Coupe-File & E-Billet Immédiat`,
        `Billets ${shortSeg} (${year}) – Coupe-File & E-Billet Immédiat`,
        `Billets ${coreWithCity} (${year}) – Coupe-File`,
        `Billets ${coreName} (${year}) – Coupe-File`,
        `Billets ${shortSeg} (${year}) – Coupe-File`,
        `${segHeadline} (${year}) – Coupe-File`,
        `${segHeadline} (${year})`,
        `Billets ${shortCap(shortSeg, 36)} (${year}) – Coupe-File`,
        `Billets ${shortCap(shortSeg, 48)} (${year})`,
      ],
      it: [
        `Biglietti ${coreName} (${year}) – Salta la Fila e Ingresso Rapido`,
        `Biglietti ${shortSeg} (${year}) – Salta la Fila e Ingresso Rapido`,
        `Biglietti ${coreWithCity} (${year}) – Salta la Fila`,
        `Biglietti ${coreName} (${year}) – Salta la Fila`,
        `Biglietti ${shortSeg} (${year}) – Salta la Fila`,
        `${segHeadline} (${year}) – Salta la Fila`,
        `${segHeadline} (${year})`,
        `Biglietti ${shortCap(shortSeg, 32)} (${year}) – Salta la Fila`,
        `Biglietti ${shortCap(shortSeg, 46)} (${year})`,
      ],
    };

    const candidates = candidatesByLocale[locale] ?? [
      formatTemplate(ui.seo.attractionTitleTemplate, {
        attraction: coreName,
        city: cityName,
        year,
      }),
      formatTemplate(ui.seo.attractionTitleTemplate, {
        attraction: shortSeg,
        city: cityName,
        year,
      }),
      `${headlineWithCity} (${year})`,
      `${segHeadline} (${year})`,
    ];

    return pickBestLengthCandidate(
      candidates,
      MIN_TITLE_LENGTH,
      MAX_TITLE_LENGTH,
      60
    );
  }

  if (activeCity) {
    const cityCandidatesByLocale: Record<string, string[]> = {
      en: [
        `${activeCity.name} Attraction Tickets & Skip-the-Line Passes (${year})`,
        `Best ${activeCity.name} Tickets & Skip-the-Line Passes (${year})`,
        `${activeCity.name} Tickets & Skip-the-Line Passes (${year})`,
        `${activeCity.name} Museum Tickets & Passes (${year})`,
      ],
      el: [
        `Εισιτήρια ${activeCity.name} Χωρίς Ουρά & Κάρτες Πόλης (${year})`,
        `Εισιτήρια ${activeCity.name} Χωρίς Ουρά & Κάρτες (${year})`,
        `Εισιτήρια Αξιοθέατων ${activeCity.name} (${year}) – Χωρίς Ουρά`,
        `${activeCity.name} Εισιτήρια & Κάρτες (${year})`,
      ],
      es: [
        `Entradas ${activeCity.name} Sin Colas y Pases Turísticos (${year})`,
        `Mejores Entradas ${activeCity.name} Sin Colas y Pases (${year})`,
        `Entradas ${activeCity.name} Sin Colas y Pases (${year})`,
        `Entradas ${activeCity.name} y Pases (${year})`,
      ],
      de: [
        `${activeCity.name} Tickets Ohne Anstehen & City-Pässe (${year})`,
        `Beste ${activeCity.name} Tickets & City-Pässe (${year})`,
        `${activeCity.name} Tickets Ohne Anstehen & Pässe (${year})`,
        `${activeCity.name} Tickets & Pässe (${year})`,
      ],
      fr: [
        `Billets ${activeCity.name} Coupe-File & Pass Touristiques (${year})`,
        `Meilleurs Billets ${activeCity.name} & City Pass (${year})`,
        `Billets ${activeCity.name} Coupe-File & City Pass (${year})`,
        `Billets ${activeCity.name} & Pass (${year})`,
      ],
      it: [
        `Biglietti ${activeCity.name} Salta la Fila & Pass Città (${year})`,
        `Biglietti ${activeCity.name} Salta la Fila & Pass Musei (${year})`,
        `Migliori Biglietti ${activeCity.name} Salta la Fila (${year})`,
        `Biglietti ${activeCity.name} Salta la Fila & Pass (${year})`,
        `Biglietti ${activeCity.name} & Pass (${year})`,
      ],
    };

    const candidates = cityCandidatesByLocale[locale] ?? [
      formatTemplate(ui.seo.cityTitleTemplate, { city: activeCity.name, year }),
      `${activeCity.name} ${ui.seo.ticketsSuffix} (${year})`,
    ];

    return pickBestLengthCandidate(
      candidates,
      MIN_TITLE_LENGTH,
      MAX_TITLE_LENGTH,
      58
    );
  }

  return pickBestLengthCandidate(
    [formatTemplate(ui.seo.homeTitle, { year })],
    MIN_TITLE_LENGTH,
    MAX_TITLE_LENGTH,
    58
  );
}

export const GREEK_CITY_LOCATIVE: Record<string, string> = {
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

export function formatGreekInCity(cityName: string): string {
  return GREEK_CITY_LOCATIVE[cityName] || `σε ${cityName}`;
}

function formatItalianInCity(cityName: string): string {
  return /^[aeiouàèéìòù]/i.test(cityName.trim())
    ? `ad ${cityName}`
    : `a ${cityName}`;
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
    const grCity = formatGreekInCity(cityName);
    const itCity = formatItalianInCity(cityName);

    const candidatesByLocale: Record<string, string[]> = {
      en: [
        `Book ${coreName} tickets in ${cityName} (${year}). Skip-the-line access, official partner booking & instant mobile confirmation with QR entry.`,
        `Book ${coreName} tickets in ${cityName} (${year}) with skip-the-line access, official partner booking, and instant mobile confirmation.`,
        `Book ${coreName} tickets (${year}): skip-the-line access, official partner booking & instant mobile confirmation with QR entry in ${cityName}.`,
        `Book ${shortSeg} tickets in ${cityName} (${year}). Skip-the-line access, official partner booking & instant mobile confirmation with QR entry.`,
        `Book ${shortSeg} tickets in ${cityName} (${year}) with skip-the-line access, official partner booking, and instant mobile confirmation today.`,
        `Book ${shortSeg} tickets (${year}) in ${cityName}: skip-the-line access, official partner booking & instant mobile confirmation.`,
        `Book ${shortSeg} (${year}): skip-the-line access, official partner booking & instant mobile confirmation with QR entry.`,
      ],
      el: [
        `Κλείστε εισιτήρια ${coreName} ${grCity} (${year}). Είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση στο κινητό με QR.`,
        `Εισιτήρια ${coreName} ${grCity} (${year}): είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση QR στο κινητό σας.`,
        `Κλείστε εισιτήρια ${shortSeg} ${grCity} (${year}). Είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση στο κινητό με QR.`,
        `Εισιτήρια ${shortSeg} ${grCity} (${year}): είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση QR στο κινητό σας.`,
        `Εισιτήρια ${shortSeg} (${year}) ${grCity}: χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση στο κινητό.`,
        `Εισιτήρια ${shortSeg} (${year}): είσοδος χωρίς αναμονή, επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση QR στο κινητό.`,
      ],
      es: [
        `Reserva entradas ${coreName} en ${cityName} (${year}). Acceso sin colas, reserva con socio oficial y confirmación móvil instantánea con código QR.`,
        `Entradas ${coreName} en ${cityName} (${year}): acceso sin colas, socio oficial autorizado y confirmación móvil instantánea para entrar hoy.`,
        `Reserva entradas ${shortSeg} en ${cityName} (${year}). Acceso sin colas, reserva con socio oficial y confirmación móvil instantánea con código QR.`,
        `Entradas ${shortSeg} en ${cityName} (${year}): acceso sin colas, socio oficial autorizado y confirmación móvil instantánea para entrar hoy.`,
        `Entradas ${shortSeg} (${year}) en ${cityName}: sin colas, socio oficial autorizado y confirmación móvil instantánea con código QR.`,
        `Entradas ${shortSeg} (${year}): acceso sin colas, reserva con socio oficial y confirmación móvil instantánea con código QR.`,
      ],
      de: [
        `${coreName} Tickets in ${cityName} (${year}): Einlass ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung als QR-Ticket.`,
        `Buche ${coreName} Tickets für ${cityName} (${year}): ohne Anstehen, offizielle Partnerbuchung & sofortige Bestätigung direkt aufs Smartphone.`,
        `${shortSeg} Tickets in ${cityName} (${year}): Einlass ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung als QR-Ticket.`,
        `Buche ${shortSeg} Tickets für ${cityName} (${year}): ohne Anstehen, offizielle Partnerbuchung & sofortige Bestätigung direkt aufs Smartphone.`,
        `${shortSeg} Tickets (${year}) in ${cityName}: ohne Anstehen, offizielle Partnerbuchung & sofortige mobile QR-Bestätigung online.`,
        `${shortSeg} Tickets (${year}): Einlass ohne Anstehen, offizielle Partnerbuchung & sofortige mobile Bestätigung direkt als QR-Ticket.`,
      ],
      fr: [
        `Réservez ${coreName} à ${cityName} (${year}) : accès coupe-file, réservation partenaire officiel et confirmation mobile immédiate par billet QR.`,
        `Billets ${coreName} à ${cityName} (${year}) : coupe-file garanti, partenaire officiel agréé et confirmation mobile instantanée sur smartphone.`,
        `Réservez ${shortSeg} à ${cityName} (${year}) : accès coupe-file, réservation partenaire officiel et confirmation mobile immédiate par billet QR.`,
        `Billets ${shortSeg} à ${cityName} (${year}) : coupe-file garanti, partenaire officiel agréé et confirmation mobile instantanée sur smartphone.`,
        `Billets ${shortSeg} (${year}) à ${cityName} : accès coupe-file, partenaire officiel agréé et confirmation mobile immédiate par billet QR.`,
        `Billets ${shortSeg} (${year}) : accès coupe-file, réservation partenaire officiel et confirmation mobile immédiate par billet QR.`,
      ],
      it: [
        `Prenota biglietti ${coreName} ${itCity} (${year}): ingresso salta la fila, prenotazione partner ufficiale e conferma mobile immediata con QR.`,
        `Biglietti ${coreName} ${itCity} (${year}): salta la fila, partner ufficiale autorizzato e conferma mobile istantanea sul tuo smartphone oggi.`,
        `Prenota biglietti ${shortSeg} ${itCity} (${year}): ingresso salta la fila, prenotazione partner ufficiale e conferma mobile immediata con QR.`,
        `Biglietti ${shortSeg} ${itCity} (${year}): salta la fila, partner ufficiale autorizzato e conferma mobile istantanea sul tuo smartphone oggi.`,
        `Biglietti ${shortSeg} (${year}) ${itCity}: salta la fila, partner ufficiale autorizzato e conferma mobile immediata con QR code.`,
        `Biglietti ${shortSeg} (${year}): ingresso salta la fila, prenotazione partner ufficiale e conferma mobile immediata con QR code.`,
      ],
    };

    const candidates = candidatesByLocale[locale] ?? [
      formatTemplate(ui.seo.attractionDescriptionTemplate, {
        attraction: coreName,
        city: cityName,
        year,
        description: activeAttraction.description,
        entryType: activeAttraction.entryType,
        duration: activeAttraction.duration,
      }),
      formatTemplate(ui.seo.attractionDescriptionTemplate, {
        attraction: shortSeg,
        city: cityName,
        year,
        description: activeAttraction.description,
        entryType: activeAttraction.entryType,
        duration: activeAttraction.duration,
      }),
    ];

    return pickBestLengthCandidate(
      candidates,
      MIN_DESCRIPTION_LENGTH,
      MAX_DESCRIPTION_LENGTH,
      152
    );
  }

  if (activeCity) {
    const cityName = activeCity.name;
    const grCity = formatGreekInCity(cityName);
    const itCity = formatItalianInCity(cityName);
    const spot1 = stripLeadingTicketWord(
      stripTrailingAttractionModifiers(
        activeCity.attractions[0]?.title || activeCity.landmark
      )
    )
      .split(/[,:–—]/)[0]
      .trim();
    const spot2 = activeCity.attractions[1]
      ? stripLeadingTicketWord(
          stripTrailingAttractionModifiers(activeCity.attractions[1].title)
        )
          .split(/[,:–—]/)[0]
          .trim()
      : '';
    const twoSpots = spot2 ? `${spot1} & ${spot2}` : spot1;

    const candidatesByLocale: Record<string, string[]> = {
      en: [
        `Book ${cityName} tickets (${year}) with skip-the-line access at ${twoSpots}. Official partner booking and instant mobile confirmation with QR entry.`,
        `Book ${cityName} museum & attraction tickets (${year}): skip-the-line access at ${spot1}, official partner booking & instant mobile confirmation.`,
        `Book ${cityName} skip-the-line tickets & passes (${year}). Official partner booking with instant mobile confirmation and QR smartphone entry today.`,
      ],
      el: [
        `Κλείστε εισιτήρια ${grCity} (${year}) χωρίς αναμονή για ${twoSpots}. Επίσημη κράτηση συνεργάτη & άμεση επιβεβαίωση QR στο κινητό σας σήμερα.`,
        `Εισιτήρια χωρίς αναμονή ${grCity} (${year}) για ${spot1} & μουσεία: επίσημη κράτηση συνεργάτη με άμεση επιβεβαίωση QR στο κινητό σας.`,
      ],
      es: [
        `Reserva entradas en ${cityName} (${year}) sin colas para ${twoSpots}. Reserva con socio oficial y confirmación móvil instantánea con código QR.`,
        `Entradas sin colas en ${cityName} (${year}) para ${spot1} y pases: reserva con socio oficial y confirmación móvil instantánea con código QR.`,
      ],
      de: [
        `${cityName} Tickets (${year}) ohne Anstehen für ${twoSpots}: offizielle Partnerbuchung & sofortige mobile Bestätigung direkt als QR-Ticket.`,
        `${cityName} Tickets ohne Anstehen (${year}) für ${spot1} & City-Pässe: offizielle Partnerbuchung mit sofortiger mobiler QR-Bestätigung.`,
      ],
      fr: [
        `Réservez vos billets à ${cityName} (${year}) coupe-file pour ${twoSpots}. Partenaire officiel agréé et confirmation mobile immédiate par QR.`,
        `Billets coupe-file à ${cityName} (${year}) pour ${spot1} et pass : réservation partenaire officiel avec confirmation mobile immédiate par QR.`,
      ],
      it: [
        `Prenota biglietti ${itCity} (${year}) salta la fila per ${twoSpots}. Prenotazione partner ufficiale e conferma mobile immediata con QR code.`,
        `Biglietti salta la fila ${itCity} (${year}) per ${spot1} e pass città: prenotazione partner ufficiale e conferma mobile immediata su smartphone.`,
      ],
    };

    const candidates = candidatesByLocale[locale] ?? [
      formatTemplate(ui.seo.cityDescriptionTemplate, {
        city: cityName,
        year,
        tagline: activeCity.tagline,
        topSpots: twoSpots,
      }),
    ];

    return pickBestLengthCandidate(
      candidates,
      MIN_DESCRIPTION_LENGTH,
      MAX_DESCRIPTION_LENGTH,
      152
    );
  }

  return pickBestLengthCandidate(
    [formatTemplate(ui.seo.homeDescription, { year })],
    MIN_DESCRIPTION_LENGTH,
    MAX_DESCRIPTION_LENGTH,
    152
  );
}

function getValidOfferPrices(attractions: AttractionItem[]): number[] {
  const prices: number[] = [];
  for (const attraction of attractions) {
    for (const offer of attraction.offers || []) {
      if (
        typeof offer.priceEur === 'number' &&
        Number.isFinite(offer.priceEur) &&
        offer.priceEur > 0
      ) {
        prices.push(offer.priceEur);
      }
    }
  }
  return prices;
}

function formatPriceRangeText(prices: number[], symbol: string): string | null {
  if (prices.length === 0) return null;
  const min = Math.round(Math.min(...prices));
  const max = Math.round(Math.max(...prices));
  return min === max ? `${min} ${symbol}` : `${min}–${max} ${symbol}`;
}

export function buildAttractionFaqItems(params: {
  locale: LocaleCode;
  city: CityData;
  attraction: AttractionItem;
}): FaqItem[] {
  const { locale, city, attraction } = params;
  const year = String(getCurrentSeoYear());
  const name = stripTrailingAttractionModifiers(attraction.title);
  const cityName = city.name;
  const grCity = formatGreekInCity(cityName);
  const itCity = formatItalianInCity(cityName);
  const isFlexible = attraction.entryMode === 'flexible';
  const hasFreeCancel = (attraction.offers || []).some((o) => o.freeCancellation);
  const hasOpeningHours = Boolean(
    attraction.openingHours?.openUntil || attraction.openingHours?.lastEntry
  );
  const lastEntry =
    attraction.openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;
  const openUntil =
    attraction.openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;
  const symbol = getCurrencySymbol(getPartnerCurrency(city.region));
  const priceRange = formatPriceRangeText(
    getValidOfferPrices([attraction]),
    symbol
  );
  const enrichedBestTime =
    ATTRACTION_SEO_ENRICHMENT[attraction.id]?.[locale]?.bestTime ??
    ATTRACTION_SEO_ENRICHMENT[attraction.id]?.en?.bestTime;
  const durationText = attraction.duration?.trim() || '';

  if (locale === 'el') {
    const items: FaqItem[] = [
      {
        question: `Πώς αποφεύγω την αναμονή στην ουρά στο ${name} (${year});`,
        answer: isFlexible
          ? `Κάνοντας κράτηση online για το ${name} (${attraction.entryType}), παρακάμπτετε τα εκδοτήρια και εισέρχεστε απευθείας έως τις ${lastEntry} (ανοιχτά έως ${openUntil}) με το QR εισιτήριό σας. Όλοι οι επισκέπτες περνούν από τον τυπικό έλεγχο ασφαλείας.`
          : `Επιλέγοντας προκαθορισμένη ώρα εισόδου (${attraction.entryType}) online για το ${name}, προσπερνάτε τις ουρές των εκδοτηρίων και κατευθύνεστε στην πύλη προτεραιότητας με το QR εισιτήριο στο κινητό. Εφαρμόζεται τυπικός έλεγχος ασφαλείας.`,
      },
    ];
    if (priceRange) {
      items.push({
        question: `Πόσο κοστίζουν τα εισιτήρια για το ${name} το ${year};`,
        answer: `Οι ενδεικτικές επίσημες τιμές συνεργατών για το ${name} ${grCity} το ${year} κυμαίνονται περίπου σε ${priceRange} ανά ενήλικα, ανάλογα με την ημερομηνία και την επιλογή εισόδου (απλή είσοδος, ηχητική ή ζωντανή ξενάγηση). Οι τελικές ζωντανές τιμές επιβεβαιώνονται στο ταμείο του συνεργάτη.`,
      });
    }
    items.push({
      question: `Ποια είναι η καλύτερη ώρα επίσκεψης για το ${name} (${year});`,
      answer:
        enrichedBestTime ||
        (isFlexible
          ? `Για λιγότερο κόσμο στο ${name} ${grCity}, προτιμήστε τις πρώτες πρωινές ώρες αμέσως μετά το άνοιγμα ή αργά το απόγευμα τις καθημερινές.`
          : `Επιλέξτε το πρώτο πρωινό slot ή απογευματινή είσοδο μετά τις 15:30 τις καθημερινές για το ${name} ${grCity}, ώστε να αποφύγετε τις ουρές αιχμής.`),
    });
    if (hasOpeningHours) {
      items.push({
        question: `Ποιο είναι το ωράριο λειτουργίας και η τελευταία είσοδος στο ${name};`,
        answer: `Βάσει των διαθέσιμων στοιχείων εισόδου, το ${name} παραμένει ανοιχτό έως τις ${openUntil} με τελευταία είσοδο στις ${lastEntry}. Ελέγξτε τις ζωντανές ώρες για την ημερομηνία σας πριν την κράτηση.`,
      });
    }
    if (durationText) {
      items.push({
        question: `Πόση διάρκεια χρειάζεται για την επίσκεψη στο ${name};`,
        answer: `Η προτεινόμενη διάρκεια επίσκεψης για το ${name} ${grCity} είναι περίπου ${durationText}. Φτάστε 15–20 λεπτά νωρίτερα για τον έλεγχο ασφαλείας.`,
      });
    }
    items.push(
      {
        question: `Υπάρχει δωρεάν είσοδος ή μειωμένα εισιτήρια για το ${name};`,
        answer: `Οι online τιμές αφορούν τυπικά εισιτήρια ενηλίκων. Όπου το ${name} προσφέρει δωρεάν ή μειωμένη είσοδο (παιδιά, φοιτητές, νέοι ΕΕ <25, ΑμεΑ ή ηλικιωμένοι), απαιτείται έγκυρη ταυτότητα ή πιστοποιητικό στην είσοδο.`,
      },
      {
        question: `Γίνονται δεκτά τα εισιτήρια από κινητό στο ${name};`,
        answer: `Ναι. Όλα τα ψηφιακά εισιτήρια (QR/PDF) για το ${name} ${grCity} το ${year} γίνονται δεκτά απευθείας από την οθόνη του κινητού σας — δεν χρειάζεται εκτύπωση.`,
      },
      {
        question: `Ποια είναι η πολιτική ακύρωσης για τα εισιτήρια ${name} (${year});`,
        answer: hasFreeCancel
          ? `Οι περισσότερες επιλογές για το ${name} περιλαμβάνουν δωρεάν ακύρωση έως και 24 ώρες πριν την ημερομηνία επίσκεψης. Οι ακριβείς όροι ακύρωσης και αλλαγής εμφαίνονται καθαρά στο ταμείο του επίσημου συνεργάτη πριν την πληρωμή.`
          : `Οι όροι ακύρωσης και επαναπρογραμματισμού καθορίζονται από τον επίσημο πάροχο του ${name} και προβάλλονται αναλυτικά πριν την ολοκλήρωση πληρωμής.`,
      }
    );
    return items;
  }

  if (locale === 'es') {
    const items: FaqItem[] = [
      {
        question: `¿Cómo evito las colas en ${name} (${year})?`,
        answer: isFlexible
          ? `Reservando tu entrada móvil (${attraction.entryType}) online evitas las taquillas y accedes directamente hasta las ${lastEntry} en ${cityName}. Todos los visitantes pasan el control de seguridad habitual.`
          : `Al reservar una franja horaria (${attraction.entryType}) para ${name}, evitas la cola de taquilla y accedes por la entrada prioritaria mostrando tu código QR móvil.`,
      },
    ];
    if (priceRange) {
      items.push({
        question: `¿Cuánto cuestan las entradas para ${name} en ${year}?`,
        answer: `Las tarifas orientativas de socios oficiales para ${name} en ${cityName} (${year}) rondan los ${priceRange} por adulto, según la fecha y la modalidad (entrada estándar, audioguía o tour guiado). El precio final en vivo se confirma antes de pagar.`,
      });
    }
    items.push({
      question: `¿Cuál es la mejor hora para visitar ${name} en ${year}?`,
      answer:
        enrichedBestTime ||
        (isFlexible
          ? `Para evitar multitudes en ${name} (${cityName}), visita a primera hora de apertura o a última de la tarde entre semana.`
          : `Reserva el primer turno de la mañana o después de las 15:30 entre semana en ${name} para evitar las horas pico de grupos en ${cityName}.`),
    });
    if (hasOpeningHours) {
      items.push({
        question: `¿Cuál es el horario y la última entrada en ${name}?`,
        answer: `Según los datos de acceso disponibles, ${name} abre hasta las ${openUntil} con última entrada a las ${lastEntry}. Confirma los horarios exactos de tu fecha al reservar.`,
      });
    }
    if (durationText) {
      items.push({
        question: `¿Cuánto dura la visita a ${name}?`,
        answer: `La duración recomendada para recorrer ${name} en ${cityName} es de aproximadamente ${durationText}. Llega 15–20 minutos antes para el control de seguridad.`,
      });
    }
    items.push(
      {
        question: `¿Hay entrada gratuita o descuentos en ${name}?`,
        answer: `Las tarifas online cubren entradas estándar de adulto. Donde ${name} ofrece entrada gratuita o reducida (niños, estudiantes, jóvenes UE <25 o personas con discapacidad), es obligatorio presentar identificación válida en la entrada.`,
      },
      {
        question: `¿Se aceptan entradas en el móvil para ${name}?`,
        answer: `Sí, las entradas digitales QR/PDF en tu smartphone son válidas para ${name} en ${year} sin necesidad de imprimir.`,
      },
      {
        question: `¿Cuál es la política de cancelación de ${name} (${year})?`,
        answer: hasFreeCancel
          ? `La mayoría de opciones para ${name} ofrecen cancelación gratuita hasta 24 horas antes. Las condiciones exactas se muestran antes de pagar en el sitio oficial del socio.`
          : `Las normas de cancelación se indican claramente antes del pago en el checkout del proveedor autorizado.`,
      }
    );
    return items;
  }

  if (locale === 'de') {
    const items: FaqItem[] = [
      {
        question: `Wie vermeide ich Warteschlangen bei ${name} (${year})?`,
        answer: isFlexible
          ? `Mit einem Online-Ticket (${attraction.entryType}) umgehen Sie die Tageskasse und treten in ${cityName} bis ${lastEntry} direkt ein. Eine reguläre Sicherheitskontrolle findet statt.`
          : `Mit einem vorab gebuchten Zeitfenster-Ticket (${attraction.entryType}) für ${name} überspringen Sie die Kassenschlange und nutzen den bevorzugten Mobile-QR-Einlass.`,
      },
    ];
    if (priceRange) {
      items.push({
        question: `Was kosten Tickets für ${name} im Jahr ${year}?`,
        answer: `Die Richtpreise offizieller Partner für ${name} in ${cityName} (${year}) liegen bei ca. ${priceRange} pro Erwachsenem, abhängig von Datum und Ticketart (Standard, Audioguide oder Führung). Live-Preise werden beim Partner bestätigt.`,
      });
    }
    items.push({
      question: `Was ist die beste Besuchszeit für ${name} (${year})?`,
      answer:
        enrichedBestTime ||
        (isFlexible
          ? `Besuchen Sie ${name} in ${cityName} werktags direkt nach Öffnung oder am späten Nachmittag für weniger Andrang.`
          : `Wählen Sie für ${name} in ${cityName} den ersten Morgen-Slot oder nach 15:30 Uhr unter der Woche, um Stoßzeiten zu umgehen.`),
    });
    if (hasOpeningHours) {
      items.push({
        question: `Wie sind die Öffnungszeiten und der letzte Einlass bei ${name}?`,
        answer: `Laut verfügbaren Zugangsdaten ist ${name} bis ${openUntil} Uhr geöffnet (letzter Einlass: ${lastEntry} Uhr). Prüfen Sie die Live-Zeiten für Ihr Wunschdatum im Buchungsschritt.`,
      });
    }
    if (durationText) {
      items.push({
        question: `Wie viel Zeit sollte ich für ${name} einplanen?`,
        answer: `Die empfohlene Besuchsdauer für ${name} in ${cityName} beträgt etwa ${durationText}. Bitte erscheinen Sie 15–20 Minuten vorab zur Sicherheitskontrolle.`,
      });
    }
    items.push(
      {
        question: `Gibt es freien Eintritt oder Ermäßigungen für ${name}?`,
        answer: `Die Online-Tarife gelten für reguläre Erwachsenentickets. Sofern ${name} freien oder ermäßigten Eintritt anbietet (Kinder, Studierende, EU-Jugendliche unter 25, Schwerbehinderte), ist ein gültiger Nachweis am Einlass erforderlich.`,
      },
      {
        question: `Werden mobile Tickets bei ${name} akzeptiert?`,
        answer: `Ja, digitale QR-Tickets auf dem Smartphone werden ${year} direkt am Eingang von ${name} akzeptiert — kein Ausdrucken nötig.`,
      },
      {
        question: `Wie lautet die Stornierungsrichtlinie für ${name} (${year})?`,
        answer: hasFreeCancel
          ? `Viele Optionen für ${name} bieten kostenlose Stornierung bis 24 Stunden vor dem Besuch. Die genauen Bedingungen sehen Sie vor dem Kauf beim offiziellen Partner.`
          : `Die jeweiligen Stornierungs- und Umbuchungsbedingungen werden Ihnen vor dem Bezahlvorgang beim autorisierten Ticketpartner transparent angezeigt.`,
      }
    );
    return items;
  }

  if (locale === 'fr') {
    const items: FaqItem[] = [
      {
        question: `Comment éviter la file d’attente à ${name} (${year}) ?`,
        answer: isFlexible
          ? `En réservant votre billet mobile (${attraction.entryType}) en ligne, vous évitez les guichets et accédez directement jusqu’à ${lastEntry} à ${cityName} (hors contrôle de sécurité standard).`
          : `Avec un créneau horodaté (${attraction.entryType}) pour ${name}, vous passez la file des caisses et présentez directement votre billet QR sur smartphone.`,
      },
    ];
    if (priceRange) {
      items.push({
        question: `Quel est le prix des billets pour ${name} en ${year} ?`,
        answer: `Les tarifs indicatifs des partenaires officiels pour ${name} à ${cityName} (${year}) se situent autour de ${priceRange} par adulte selon la date et la formule (coupe-file, audioguide ou visite guidée). Le tarif en direct est confirmé au paiement.`,
      });
    }
    items.push({
      question: `Quel est le meilleur moment pour visiter ${name} en ${year} ?`,
      answer:
        enrichedBestTime ||
        (isFlexible
          ? `Pour éviter la foule à ${name} (${cityName}), privilégiez l’ouverture ou la fin d’après-midi en semaine.`
          : `Choisissez le premier créneau du matin ou après 15h30 en semaine pour visiter ${name} à ${cityName} plus tranquillement.`),
    });
    if (hasOpeningHours) {
      items.push({
        question: `Quels sont les horaires et la dernière entrée à ${name} ?`,
        answer: `Selon les données d’accès disponibles, ${name} ouvre jusqu’à ${openUntil} avec une dernière entrée à ${lastEntry}. Vérifiez les créneaux en direct pour votre date lors de la réservation.`,
      });
    }
    if (durationText) {
      items.push({
        question: `Combien de temps prévoir pour visiter ${name} ?`,
        answer: `La durée conseillée pour ${name} à ${cityName} est d’environ ${durationText}. Arrivez 15 à 20 minutes en avance pour le contrôle de sécurité.`,
      });
    }
    items.push(
      {
        question: `Existe-t-il des tarifs réduits ou la gratuité à ${name} ?`,
        answer: `Les tarifs en ligne couvrent les billets adultes standard. Lorsque ${name} propose des réductions ou la gratuité (enfants, étudiants, jeunes UE <25 ans, visiteurs en situation de handicap), un justificatif valide est exigé à l’entrée.`,
      },
      {
        question: `Les billets sur mobile sont-ils acceptés à ${name} ?`,
        answer: `Oui, les billets numériques QR sur smartphone sont acceptés en ${year} à l’entrée de ${name} sans impression papier.`,
      },
      {
        question: `Quelle est la politique d’annulation pour ${name} (${year}) ?`,
        answer: hasFreeCancel
          ? `La plupart des formules pour ${name} incluent l’annulation gratuite jusqu’à 24 h avant la visite. Les conditions exactes sont affichées avant le paiement partenaire.`
          : `Les modalités d’annulation sont détaillées clairement avant le paiement sur la page du partenaire agréé.`,
      }
    );
    return items;
  }

  if (locale === 'it') {
    const items: FaqItem[] = [
      {
        question: `Come saltare la fila per ${name} (${year})?`,
        answer: isFlexible
          ? `Prenotando online (${attraction.entryType}) eviti le biglietterie a ${cityName} e accedi fino alle ${lastEntry} con biglietto QR mobile. I controlli di sicurezza restano obbligatori.`
          : `Con un ingresso orario prenotato (${attraction.entryType}) per ${name}, salti la coda alle casse e accedi direttamente con il tuo biglietto QR su smartphone.`,
      },
    ];
    if (priceRange) {
      items.push({
        question: `Quanto costano i biglietti per ${name} nel ${year}?`,
        answer: `Le tariffe indicative dei partner ufficiali per ${name} ${itCity} (${year}) variano indicativamente intorno a ${priceRange} per adulto in base a data e opzione (ingresso rapido, audioguida o tour guidato). Il prezzo finale live viene confermato al checkout.`,
      });
    }
    items.push({
      question: `Qual è l’orario migliore per visitare ${name} nel ${year}?`,
      answer:
        enrichedBestTime ||
        (isFlexible
          ? `Per evitare la folla a ${name} ${itCity}, scegli l’apertura mattutina o il tardo pomeriggio nei giorni feriali.`
          : `Prenota il primo turno del mattino o dopo le 15:30 nei feriali per visitare ${name} ${itCity} con meno attesa.`),
    });
    if (hasOpeningHours) {
      items.push({
        question: `Quali sono gli orari di apertura e l’ultimo ingresso a ${name}?`,
        answer: `In base ai dati disponibili, ${name} resta aperto fino alle ${openUntil} con ultimo ingresso alle ${lastEntry}. Verifica sempre le fasce orarie live per la data scelta.`,
      });
    }
    if (durationText) {
      items.push({
        question: `Quanto dura la visita a ${name}?`,
        answer: `La durata consigliata per visitare ${name} ${itCity} è di circa ${durationText}. Arriva 15–20 minuti prima per i controlli di sicurezza.`,
      });
    }
    items.push(
      {
        question: `Sono previsti ingressi gratuiti o riduzioni per ${name}?`,
        answer: `I prezzi online riguardano biglietti interi per adulti. Dove ${name} offre gratuità o riduzioni (bambini, studenti, giovani UE <25 o disabili), è necessario presentare un documento valido all’ingresso.`,
      },
      {
        question: `I biglietti su smartphone sono accettati a ${name}?`,
        answer: `Sì, i biglietti digitali QR/PDF sono accettati nel ${year} all’ingresso di ${name} senza stampare nulla.`,
      },
      {
        question: `Qual è la politica di cancellazione per ${name} (${year})?`,
        answer: hasFreeCancel
          ? `La maggior parte delle opzioni per ${name} include cancellazione gratuita fino a 24 ore prima. I termini esatti sono mostrati prima del pagamento sul sito del partner.`
          : `Le condizioni di cancellazione e modifica vengono mostrate chiaramente prima del pagamento nella pagina ufficiale del partner.`,
      }
    );
    return items;
  }

  // Default English
  const items: FaqItem[] = [
    {
      question: `How do I skip the line at ${name} (${year})?`,
      answer: isFlexible
        ? `Booking ${name} online (${attraction.entryType}) lets you bypass the on-site ticket counters in ${cityName} and scan your mobile voucher until ${lastEntry} (open until ${openUntil}). Standard venue security checks apply to all visitors.`
        : `Reserve a confirmed timed-entry slot (${attraction.entryType}) for ${name} online to bypass the main ticket-booth queues in ${cityName} and head directly to the priority entrance with your mobile QR pass. Standard security screening still applies.`,
    },
  ];
  if (priceRange) {
    items.push({
      question: `How much are ${name} tickets in ${year}?`,
      answer: `Indicative ${year} official partner prices for ${name} in ${cityName} range around ${priceRange} per adult depending on visit date and option (standard entry, audio guide, or guided tour). Final live rates are confirmed at partner checkout.`,
    });
  }
  items.push({
    question: `What is the best time to visit ${name} in ${year}?`,
    answer:
      enrichedBestTime ||
      (isFlexible
        ? `Visit ${name} in ${cityName} right after opening or in the late afternoon on weekdays to avoid peak tour-group crowds.`
        : `Book the first morning entry slot or go after 15:30 on weekdays for shorter security lines at ${name} in ${cityName}.`),
  });
  if (hasOpeningHours) {
    items.push({
      question: `What are the opening hours and last entry for ${name}?`,
      answer: `Based on available entry details, ${name} operates until ${openUntil} with last entry at ${lastEntry}. Confirm live entry slots for your specific date before completing checkout.`,
    });
  }
  if (durationText) {
    items.push({
      question: `How long should I spend at ${name}?`,
      answer: `Most visitors spend around ${durationText} exploring ${name} in ${cityName}. Plan to arrive 15–20 minutes early for security screening.`,
    });
  }
  items.push(
    {
      question: `Are free entry or reduced concessions available for ${name}?`,
      answer: `Online partner links cover Standard Adult Tickets. Where ${name} offers free admission or reduced rates (children, students, EU youth under 25, seniors, or visitors with disabilities), valid photo ID or proof of eligibility is required at the gate.`,
    },
    {
      question: `Are mobile tickets accepted at ${name}?`,
      answer: `Yes. Digital QR and PDF tickets are accepted directly on your smartphone screen for ${name} in ${cityName} in ${year} — no printing required.`,
    },
    {
      question: `What is the cancellation policy for ${name} tickets (${year})?`,
      answer: hasFreeCancel
        ? `Most partner ticket options for ${name} include free cancellation up to 24 hours before your visit date. Exact cancellation and rescheduling rules are displayed clearly before you pay at official partner checkout.`
        : `Cancellation and rescheduling rules depend on the selected ${name} ticket tier and are displayed transparently on the official partner checkout page prior to payment.`,
    }
  );
  return items;
}

export function buildCityFaqItems(params: {
  locale: LocaleCode;
  city: CityData;
}): FaqItem[] {
  const { locale, city } = params;
  const year = String(getCurrentSeoYear());
  const top1 = stripTrailingAttractionModifiers(
    city.attractions[0]?.title || city.landmark
  );
  const top2 = city.attractions[1]
    ? stripTrailingAttractionModifiers(city.attractions[1].title)
    : '';
  const topMention = top2 ? `${top1} and ${top2}` : top1;
  const grCity = formatGreekInCity(city.name);
  const itCity = formatItalianInCity(city.name);
  const symbol = getCurrencySymbol(getPartnerCurrency(city.region));
  const cityPriceRange = formatPriceRangeText(
    getValidOfferPrices(city.attractions),
    symbol
  );

  if (locale === 'el') {
    return [
      {
        question: `Πώς αποφεύγω τις ουρές στα κορυφαία αξιοθέατα ${grCity} (${year});`,
        answer: `Κλείνοντας εισιτήρια με προκαθορισμένη ώρα ή προτεραιότητα online για μνημεία όπως ${top1}, παρακάμπτετε τα εκδοτήρια και εισέρχεστε με άμεσο κωδικό QR στο κινητό.`,
      },
      {
        question: `Πόσο κοστίζουν τα εισιτήρια αξιοθεάτων ${grCity} το ${year};`,
        answer: cityPriceRange
          ? `Οι ενδεικτικές επίσημες τιμές συνεργατών για τα ${city.attractions.length} αξιοθέατα, μουσεία, tours και κάρτες πόλης ${grCity} το ${year} κυμαίνονται περίπου σε ${cityPriceRange}, με επιβεβαίωση ζωντανής τιμής στο ταμείο του συνεργάτη.`
          : `Οι ενδεικτικές τιμές εκκίνησης βασίζονται σε επίσημες τιμές συνεργατών. Μπορείτε να δείτε μεμονωμένα εισιτήρια, ξεναγήσεις και κάρτες πολλαπλών αξιοθέατων απευθείας στις σελίδες των επίσημων συνεργατών.`,
      },
      {
        question: `Ποια είναι η καλύτερη ώρα για επίσκεψη στα αξιοθέατα ${grCity} (${year});`,
        answer: `Επιλέξτε τις πρώτες πρωινές ώρες (άνοιγμα) ή μετά τις 15:30 τις καθημερινές για μνημεία όπως ${top1}, ώστε να αποφύγετε τα μεσημεριανά πλήθη και τα μεγάλα γκρουπ.`,
      },
      {
        question: `Υπάρχει δωρεάν είσοδος ή εκπτώσεις στα μουσεία ${grCity};`,
        answer: `Οι online τιμές καλύπτουν τυπικά εισιτήρια ενηλίκων. Όπου προσφέρεται δωρεάν ή μειωμένη είσοδος (παιδιά, φοιτητές, νέοι ΕΕ <25, ΑμεΑ), απαιτείται έγκυρο αποδεικτικό στην είσοδο κάθε χώρου.`,
      },
      {
        question: `Γίνονται δεκτά τα ψηφιακά εισιτήρια QR ${grCity};`,
        answer: `Ναι, το ${year} τα περισσότερα μουσεία και αξιοθέατα ${grCity} δέχονται απευθείας το ψηφιακό QR εισιτήριο στην οθόνη του κινητού σας χωρίς εκτύπωση.`,
      },
      {
        question: `Ποια είναι η πολιτική ακύρωσης για κρατήσεις ${grCity} (${year});`,
        answer: `Πολλά εισιτήρια ${grCity} προσφέρουν δωρεάν ακύρωση έως 24 ώρες πριν. Οι ακριβείς όροι εμφανίζονται καθαρά πριν την πληρωμή στη σελίδα του εξουσιοδοτημένου συνεργάτη.`,
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        question: `¿Cómo evito las colas en las atracciones de ${city.name} (${year})?`,
        answer: `Al reservar entradas con hora programada o acceso prioritario online para monumentos como ${top1}, evitas las taquillas y entras directamente con tu código QR en el móvil.`,
      },
      {
        question: `¿Cuánto cuestan las entradas en ${city.name} en ${year}?`,
        answer: cityPriceRange
          ? `Las tarifas orientativas de socios oficiales en ${city.attractions.length} monumentos, museos, tours y pases en ${city.name} (${year}) van de aproximadamente ${cityPriceRange}, confirmadas en vivo en el sitio de cada socio.`
          : `Las tarifas orientativas reflejan precios oficiales de socios en ${city.attractions.length} monumentos, museos, tours y pases combinados en ${city.name}, confirmados directamente en el sitio de cada socio.`,
      },
      {
        question: `¿Cuál es la mejor hora para visitar monumentos en ${city.name} (${year})?`,
        answer: `Reserva los primeros turnos de apertura o después de las 15:30 entre semana en sitios clave como ${top1} para evitar aglomeraciones y colas de fin de semana.`,
      },
      {
        question: `¿Hay entradas gratuitas o reducidas en ${city.name}?`,
        answer: `Las reservas online cubren tarifas estándar de adulto. Cuando un museo o monumento en ${city.name} ofrece entrada gratuita o descuento (niños, estudiantes, jóvenes UE <25 o discapacidad), se exige documento válido al acceder.`,
      },
      {
        question: `¿Se aceptan entradas QR en el móvil en ${city.name}?`,
        answer: `Sí. En ${year}, la mayoría de museos y monumentos en ${city.name} aceptan entradas digitales QR o PDF directamente en la pantalla de tu smartphone sin imprimir.`,
      },
      {
        question: `¿Puedo cancelar o modificar mis entradas en ${city.name} (${year})?`,
        answer: `Muchas opciones de socios en ${city.name} incluyen cancelación gratuita hasta 24 horas antes de la visita. Las condiciones exactas se muestran antes de pagar.`,
      },
    ];
  }

  if (locale === 'de') {
    return [
      {
        question: `Wie buche ich Tickets ohne Anstehen in ${city.name} (${year})?`,
        answer: `Wählen Sie oben eine Sehenswürdigkeit wie ${top1}, legen Sie Besuchsdatum und Zeitfenster fest und buchen Sie direkt beim Partner mit sofortigem QR-Ticket.`,
      },
      {
        question: `Was kosten Sehenswürdigkeiten-Tickets in ${city.name} (${year})?`,
        answer: cityPriceRange
          ? `Die Richtpreise offizieller Partner für ${city.attractions.length} kuratierte Museen, Touren und City-Pässe in ${city.name} (${year}) bewegen sich im Bereich von ca. ${cityPriceRange} und werden live beim Partner bestätigt.`
          : `Die Richtpreise basieren auf offiziellen Partnertarifen für ${city.attractions.length} kuratierte Museen, Touren und City-Pässe in ${city.name}, direkt beim jeweiligen Partner bestätigt.`,
      },
      {
        question: `Was ist die beste Besuchszeit für Attraktionen in ${city.name} (${year})?`,
        answer: `Werktags direkt zur Öffnung oder ab 15:30 Uhr sind die Wartezeiten bei Top-Spots wie ${top1} meist am kürzesten.`,
      },
      {
        question: `Gibt es freien Eintritt oder Ermäßigungen in ${city.name}?`,
        answer: `Die Online-Links gelten für reguläre Erwachsenentickets. Bei ermäßigtem oder freiem Eintritt (Kinder, Studierende, EU-Jugendliche unter 25, Schwerbehinderte) ist ein gültiger Nachweis am Eingang vorzulegen.`,
      },
      {
        question: `Werden mobile QR-Tickets in ${city.name} akzeptiert?`,
        answer: `Ja. Auch ${year} akzeptieren fast alle Attraktionen in ${city.name} digitale QR- oder PDF-Tickets direkt auf Ihrem Smartphone ohne Ausdruck.`,
      },
      {
        question: `Kann ich Tickets in ${city.name} stornieren oder umbuchen (${year})?`,
        answer: `Viele Partnerangebote in ${city.name} beinhalten kostenlose Stornierung bis 24 Stunden vorab. Die genauen Bedingungen sehen Sie vor der Zahlung.`,
      },
    ];
  }

  if (locale === 'fr') {
    return [
      {
        question: `Comment réserver des billets coupe-file à ${city.name} (${year}) ?`,
        answer: `Sélectionnez un monument ci-dessus comme ${top1}, choisissez votre date et créneau horaire, puis réservez directement auprès d’un partenaire agréé avec billet QR immédiat.`,
      },
      {
        question: `Quel est le prix des billets d’attractions à ${city.name} en ${year} ?`,
        answer: cityPriceRange
          ? `Les tarifs indicatifs des partenaires officiels pour ${city.attractions.length} monuments, musées, visites et pass à ${city.name} (${year}) s’échelonnent autour de ${cityPriceRange}, confirmés en direct chez le partenaire.`
          : `Les tarifs indicatifs reposent sur les tarifs partenaires officiels pour ${city.attractions.length} monuments, musées, visites et pass à ${city.name}, confirmés directement chez le partenaire.`,
      },
      {
        question: `Quel est le meilleur moment pour visiter ${city.name} (${year}) ?`,
        answer: `Privilégiez l’ouverture matinale ou la fin d’après-midi après 15h30 en semaine pour les sites majeurs comme ${top1} afin d’éviter l’affluence.`,
      },
      {
        question: `Y a-t-il des entrées gratuites ou tarifs réduits à ${city.name} ?`,
        answer: `Les tarifs en ligne concernent les billets adultes standard. Lorsque la gratuité ou un tarif réduit s’applique (enfants, étudiants, jeunes UE <25 ans, handicap), un justificatif valide est requis sur place.`,
      },
      {
        question: `Les billets QR sur mobile sont-ils acceptés à ${city.name} ?`,
        answer: `Oui. En ${year}, la quasi-totalité des sites à ${city.name} acceptent les billets numériques QR ou PDF directement sur smartphone, sans impression papier.`,
      },
      {
        question: `Puis-je annuler ou modifier mes billets à ${city.name} (${year}) ?`,
        answer: `De nombreuses offres à ${city.name} incluent l’annulation gratuite jusqu’à 24 h avant la visite. Les conditions exactes s’affichent avant le paiement.`,
      },
    ];
  }

  if (locale === 'it') {
    return [
      {
        question: `Come prenotare biglietti salta la fila a ${city.name} (${year})?`,
        answer: `Seleziona un’attrazione sopra come ${top1}, scegli data e fascia oraria e prenota direttamente con i partner ufficiali ricevendo subito il biglietto QR.`,
      },
      {
        question: `Quanto costano i biglietti per le attrazioni ${itCity} nel ${year}?`,
        answer: cityPriceRange
          ? `I prezzi indicativi dei partner ufficiali per ${city.attractions.length} monumenti, musei, tour e pass ${itCity} (${year}) partono e spaziano intorno a ${cityPriceRange}, confermati live sul sito del partner.`
          : `I prezzi indicativi riflettono le tariffe ufficiali dei partner su ${city.attractions.length} monumenti, musei, tour e pass cittadini ${itCity}, confermati direttamente sul sito del partner.`,
      },
      {
        question: `Qual è l’orario migliore per visitare le attrazioni ${itCity} (${year})?`,
        answer: `Scegli la prima apertura del mattino o dopo le 15:30 nei giorni feriali per attrazioni iconiche come ${top1} così da ridurre le code.`,
      },
      {
        question: `Ci sono ingressi gratuiti o biglietti ridotti ${itCity}?`,
        answer: `Le tariffe online si riferiscono a biglietti interi adulti. Dove sono previsti ingressi gratuiti o ridotti (bambini, studenti, giovani UE <25 o disabili), serve un documento valido in ingresso.`,
      },
      {
        question: `I biglietti QR su smartphone sono accettati ${itCity}?`,
        answer: `Sì. Nel ${year} quasi tutte le attrazioni ${itCity} accettano biglietti digitali QR o PDF direttamente sullo schermo del telefono senza stampa cartacea.`,
      },
      {
        question: `Posso cancellare o modificare i biglietti ${itCity} (${year})?`,
        answer: `Molte opzioni partner ${itCity} offrono cancellazione gratuita fino a 24 ore prima della visita. I termini esatti sono mostrati prima del pagamento.`,
      },
    ];
  }

  return [
    {
      question: `How do I book skip-the-line tickets in ${city.name} (${year})?`,
      answer: `Select any landmark above — such as ${topMention} — pick your visit date and entry time, and book directly with authorized partners to bypass the main ticket-buying lines with instant QR confirmation.`,
    },
    {
      question: `How much do ${city.name} attraction tickets cost in ${year}?`,
      answer: cityPriceRange
        ? `Indicative ${year} official partner prices across ${city.attractions.length} curated landmarks, museums, tours, and city passes in ${city.name} range around ${cityPriceRange}, confirmed live on each partner checkout page.`
        : `Indicative starting prices reflect official partner rates across ${city.attractions.length} curated landmarks, museums, tours, and multi-attraction city passes in ${city.name}, confirmed directly on each official partner site.`,
    },
    {
      question: `What is the best time to visit top attractions in ${city.name} (${year})?`,
      answer: `Book early-morning opening slots or weekday visits after 15:30 for busy landmarks like ${top1} to beat peak midday crowds.`,
    },
    {
      question: `Are free entry or reduced concessions offered in ${city.name}?`,
      answer: `Online rates cover verified Standard Adult Tickets. Where museums or monuments in ${city.name} offer free admission or reduced concessions (children, students, EU youth under 25, or visitors with disabilities), valid ID is required at the entrance.`,
    },
    {
      question: `Are mobile QR tickets accepted across ${city.name} attractions?`,
      answer: `Yes. In ${year}, almost all attractions in ${city.name} accept digital QR or PDF tickets shown directly on your smartphone screen, with no paper printing required.`,
    },
    {
      question: `Can I cancel or reschedule my ${city.name} tickets (${year})?`,
      answer: `Many partner options in ${city.name} include free 24-hour cancellation before your visit date. Exact cancellation terms are shown clearly on the partner checkout page before you pay.`,
    },
  ];
}
