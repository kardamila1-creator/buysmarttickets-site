import { DEFAULT_FLEXIBLE_HOURS } from '../data/cityHelpers';
import type { AttractionItem, CityData } from '../types';
import type { LocaleBundle, LocaleCode, LocaleUi } from './types';

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.split(`{${key}}`).join(String(value));
  }
  return out;
}

function ensureSentenceEnd(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function isMultiDayPassValidity(rawDuration: string): boolean {
  const lower = rawDuration.toLowerCase();
  return (
    lower.includes('valid') ||
    lower.includes('24 hours') ||
    lower.includes('48 hours') ||
    lower.includes('72 hours')
  );
}

const GREEK_CITY_IN_MAP: Record<string, string> = {
  Αθήνα: 'στην Αθήνα',
  Κωνσταντινούπολη: 'στην Κωνσταντινούπολη',
  Λονδίνο: 'στο Λονδίνο',
  Παρίσι: 'στο Παρίσι',
  Ρώμη: 'στη Ρώμη',
  Βαρκελώνη: 'στη Βαρκελώνη',
  Άμστερνταμ: 'στο Άμστερνταμ',
  Βενετία: 'στη Βενετία',
  Φλωρεντία: 'στη Φλωρεντία',
  Μαδρίτη: 'στη Μαδρίτη',
  Βιέννη: 'στη Βιέννη',
  Πράγα: 'στην Πράγα',
  Λισαβόνα: 'στη Λισαβόνα',
  Βερολίνο: 'στο Βερολίνο',
  Μόναχο: 'στο Μόναχο',
  Μιλάνο: 'στο Μιλάνο',
  Εδιμβούργο: 'στο Εδιμβούργο',
  Δουβλίνο: 'στο Δουβλίνο',
  Βουδαπέστη: 'στη Βουδαπέστη',
  Κρακοβία: 'στην Κρακοβία',
  Σαντορίνη: 'στη Σαντορίνη',
  Ντουμπρόβνικ: 'στο Ντουμπρόβνικ',
  Κοπεγχάγη: 'στην Κοπεγχάγη',
  Σεβίλλη: 'στη Σεβίλλη',
  'Νέα Υόρκη': 'στη Νέα Υόρκη',
  Τόκιο: 'στο Τόκιο',
  Ντουμπάι: 'στο Ντουμπάι',
  Σιγκαπούρη: 'στη Σιγκαπούρη',
  Μπανγκόκ: 'στην Μπανγκόκ',
  Κάιρο: 'στο Κάιρο',
  Σίδνεϊ: 'στο Σίδνεϊ',
  'Ρίο ντε Τζανέιρο': 'στο Ρίο ντε Τζανέιρο',
  Μαρακές: 'στο Μαρακές',
  Κιότο: 'στο Κιότο',
  'Λος Άντζελες': 'στο Λος Άντζελες',
  Τορόντο: 'στο Τορόντο',
};

function cleanSubtitlePreservingAbbreviations(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/(?:κ\.ά\.|π\.Χ\.|μ\.Χ\.|αι\.|etc\.|U\.S\.)$/i.test(trimmed)) {
    return trimmed;
  }
  return trimmed.replace(/[.!?]+$/, '');
}

function buildLocalizedDescription(
  ui: LocaleUi,
  cityName: string,
  lang: LocaleCode,
  attraction: AttractionItem,
  idx: number,
  translatedSubtitle: string,
  translatedBaseDescription: string
): string {
  const tmpl = ui.descriptionTemplates;
  const baseDesc = ensureSentenceEnd(translatedBaseDescription);
  let subClean = cleanSubtitlePreservingAbbreviations(translatedSubtitle);
  const hash =
    idx +
    attraction.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

  const cityDisplay =
    lang === 'el' ? GREEK_CITY_IN_MAP[cityName] || `σε ${cityName}` : cityName;

  if (lang === 'el' && /^Περιλαμβάνει\s+/i.test(subClean)) {
    subClean = subClean.replace(/^Περιλαμβάνει\s+/i, '');
  }

  let highlightIdx = hash % tmpl.highlightsInclude.length;
  if (
    lang === 'el' &&
    subClean &&
    (subClean.toLocaleLowerCase('el').includes(cityName.toLocaleLowerCase('el')) ||
      /^(?:Εκδρομή|Ημερήσια|Ταΐστε|Δείτε|Περπατήστε)\b/i.test(subClean)) &&
    (highlightIdx === 0 || highlightIdx === 3)
  ) {
    highlightIdx = 1;
  }

  const rawHighlight = subClean
    ? formatTemplate(tmpl.highlightsInclude[highlightIdx], {
        subtitle: subClean,
        city: cityDisplay,
      })
    : formatTemplate(tmpl.idealForGuests, { city: cityDisplay });
  const highlightSentence = rawHighlight.replace(/(?<!\.)\.\.(?!\.)/g, '.');

  const rangePhrase =
    tmpl.rangePhrases[attraction.duration] ||
    ui.cityDetail.durations[attraction.duration] ||
    attraction.duration;
  const openUntil =
    attraction.openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;
  const lastEntry =
    attraction.openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;

  let logisticsSentence: string;
  if (attraction.entryMode === 'flexible') {
    if (isMultiDayPassValidity(attraction.duration)) {
      const arr = tmpl.passValidity;
      logisticsSentence = formatTemplate(arr[hash % arr.length], {
        range: rangePhrase,
        city: cityDisplay,
        lastEntry,
        openUntil,
      });
    } else {
      const arr = tmpl.flexibleOpen;
      logisticsSentence = formatTemplate(arr[hash % arr.length], {
        range: rangePhrase,
        lastEntry,
        openUntil,
      });
    }
  } else if (attraction.category === 'Events & Tours') {
    const arr = tmpl.eventsAndTours;
    logisticsSentence = formatTemplate(arr[hash % arr.length], {
      range: rangePhrase,
    });
  } else {
    const arr = tmpl.timedEntry;
    logisticsSentence = formatTemplate(arr[hash % arr.length], {
      range: rangePhrase,
    });
  }

  return `${baseDesc} ${highlightSentence} ${logisticsSentence}`;
}

export function localizeCityData(
  city: CityData,
  lang: LocaleCode,
  bundle: LocaleBundle | null
): CityData {
  if (lang === 'en' || !bundle || bundle.code !== lang) {
    return city;
  }

  const cityTrans = bundle.cities[city.id];
  const localizedCityName = cityTrans?.name || city.name;

  const localizedAttractions = city.attractions.map((attraction, idx) => {
    const attrTrans = bundle.attractions[attraction.id];
    const translatedDuration =
      bundle.ui.cityDetail.durations[attraction.duration] ||
      attraction.duration;
    const translatedBadge =
      bundle.ui.cityDetail.durationBadgeMap[attraction.duration] ||
      translatedDuration;
    const translatedEntryType =
      bundle.ui.cityDetail.entryTypes[attraction.entryType] ||
      attraction.entryType;

    const title = attrTrans?.title || attraction.title;
    const subtitle = attrTrans?.subtitle || attraction.subtitle;
    const baseDescription = attrTrans?.description || attraction.description;

    const description = attrTrans
      ? buildLocalizedDescription(
          bundle.ui,
          localizedCityName,
          lang,
          attraction,
          idx,
          subtitle,
          baseDescription
        )
      : attraction.description;

    return {
      ...attraction,
      title,
      subtitle,
      description,
      duration: translatedDuration,
      rawDuration: attraction.duration,
      durationBadge: translatedBadge,
      suggestedDuration: `${bundle.ui.cityDetail.suggestedDurationPrefix} ${translatedDuration}`,
      entryType: translatedEntryType,
    };
  });

  return {
    ...city,
    name: localizedCityName,
    country: cityTrans?.country || city.country,
    landmark: cityTrans?.landmark || city.landmark,
    tagline: cityTrans?.tagline || city.tagline,
    cityPageIntro: cityTrans?.cityPageIntro || city.cityPageIntro,
    attractions: localizedAttractions,
  };
}
