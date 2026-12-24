import type { CityData } from '../types';
import type { LocaleBundle, LocaleCode } from './types';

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

const LOCALIZED_OPTION_TIERS: Partial<
  Record<
    LocaleCode,
    Record<string, { label: string; summary: string }>
  >
> = {
  el: {
    'benaki-standard-entry': {
      label: 'Εισιτήριο Γενικής Εισόδου (Μόνιμη Συλλογή)',
      summary:
        'Είσοδος σε 5.000 χρόνια ελληνικού πολιτισμού στην οδό Κουμπάρη 1, Κολωνάκι. Κλειστό κάθε Τρίτη.',
    },
    'benaki-entry-audio': {
      label: 'Εισιτήριο Εισόδου + Πολύγλωσσος Ηχητικός Οδηγός',
      summary:
        'Εξερευνήστε τη μόνιμη συλλογή με τον δικό σας ρυθμό με ηχητική ξενάγηση. Κλειστό κάθε Τρίτη.',
    },
  },
  es: {
    'benaki-standard-entry': {
      label: 'Entrada General (Colección Permanente)',
      summary:
        'Acceso a 5.000 años de cultura griega en Koumpari 1, Kolonaki. Cerrado los martes.',
    },
    'benaki-entry-audio': {
      label: 'Entrada + Audioguía Multilingüe',
      summary:
        'Explora la colección permanente a tu ritmo con comentarios de audio. Cerrado los martes.',
    },
  },
  de: {
    'benaki-standard-entry': {
      label: 'Standard-Eintrittsticket (Dauerausstellung)',
      summary:
        'Zugang zu 5.000 Jahren griechischer Kultur in der Koumpari 1, Kolonaki. Dienstags geschlossen.',
    },
    'benaki-entry-audio': {
      label: 'Eintrittsticket + Mehrsprachiger Audioguide',
      summary:
        'Entdecken Sie die Dauerausstellung in eigenem Tempo mit Audiokommentar. Dienstags geschlossen.',
    },
  },
  fr: {
    'benaki-standard-entry': {
      label: 'Billet d’Entrée Générale (Collection Permanente)',
      summary:
        'Accès à 5 000 ans de culture grecque au 1 rue Koumpari, Kolonaki. Fermé le mardi.',
    },
    'benaki-entry-audio': {
      label: 'Billet d’Entrée + Audioguide Multilingue',
      summary:
        'Parcourez la collection permanente à votre rythme avec un commentaire audio. Fermé le mardi.',
    },
  },
  it: {
    'benaki-standard-entry': {
      label: 'Biglietto d’Ingresso Generale (Collezione Permanente)',
      summary:
        'Accesso a 5.000 anni di cultura greca in via Koumpari 1, Kolonaki. Chiuso il martedì.',
    },
    'benaki-entry-audio': {
      label: 'Biglietto d’Ingresso + Audioguida Multilingue',
      summary:
        'Esplora la collezione permanente al tuo ritmo con commento audio. Chiuso il martedì.',
    },
  },
};

const CLOSED_NOTICE_LABELS: Partial<
  Record<LocaleCode, Record<string, string>>
> = {
  el: {
    'Closed on Mondays': 'Κλειστό κάθε Δευτέρα',
    'Closed on Tuesdays': 'Κλειστό κάθε Τρίτη',
    'Closed to visitors on Sundays': 'Κλειστό για επισκέψεις κάθε Κυριακή',
    'Open Friday–Sunday': 'Ανοιχτό Παρασκευή–Κυριακή',
  },
  fr: {
    'Closed on Mondays': 'Fermé le lundi',
    'Closed on Tuesdays': 'Fermé le mardi',
    'Closed to visitors on Sundays': 'Fermé aux visiteurs le dimanche',
    'Open Friday–Sunday': 'Ouvert vendredi–dimanche',
  },
  de: {
    'Closed on Mondays': 'Montags geschlossen',
    'Closed on Tuesdays': 'Dienstags geschlossen',
    'Closed to visitors on Sundays': 'Sonntags für Besucher geschlossen',
    'Open Friday–Sunday': 'Geöffnet Freitag–Sonntag',
  },
  es: {
    'Closed on Mondays': 'Cerrado los lunes',
    'Closed on Tuesdays': 'Cerrado los martes',
    'Closed to visitors on Sundays': 'Cerrado a visitantes los domingos',
    'Open Friday–Sunday': 'Abierto viernes–domingo',
  },
  it: {
    'Closed on Mondays': 'Chiuso il lunedì',
    'Closed on Tuesdays': 'Chiuso il martedì',
    'Closed to visitors on Sundays': 'Chiuso ai visitatori la domenica',
    'Open Friday–Sunday': 'Aperta venerdì–domenica',
  },
};

const LOCALIZED_IMAGE_ALTS: Partial<
  Record<LocaleCode, Record<string, string>>
> = {
  el: {
    'barcelona-sant-pau-modernista':
      'Τα κόκκινα κεραμικά περίπτερα Art Nouveau, οι τρούλοι μωσαϊκού και οι κήποι με φοίνικες του Recinte Modernista de Sant Pau στη Βαρκελώνη',
  },
  fr: {
    'barcelona-sant-pau-modernista':
      'Pavillons Art Nouveau en brique rouge, coupoles en céramique et jardins bordés de palmiers du Recinte Modernista de Sant Pau à Barcelone',
  },
  de: {
    'barcelona-sant-pau-modernista':
      'Rote Backstein-Jugendstilpavillons, bunte Keramikkuppeln und Palmengärten des Recinte Modernista de Sant Pau in Barcelona',
  },
  es: {
    'barcelona-sant-pau-modernista':
      'Pabellones modernistas de ladrillo rojo, cúpulas de cerámica y jardines con palmeras del Recinte Modernista de Sant Pau en Barcelona',
  },
  it: {
    'barcelona-sant-pau-modernista':
      'Padiglioni Art Nouveau in mattoni rossi, cupole in ceramica e giardini di palme del Recinte Modernista de Sant Pau a Barcellona',
  },
};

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
  const tierTranslations = LOCALIZED_OPTION_TIERS[lang];
  const closedNoticeTranslations = CLOSED_NOTICE_LABELS[lang];

  const localizedAttractions = city.attractions.map((attraction) => {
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
    const description = attrTrans?.description
      ? ensureSentenceEnd(attrTrans.description)
      : attraction.description;
    const localizedOptions = attraction.options?.map((opt) => {
      const translated = tierTranslations?.[opt.id];
      return translated
        ? { ...opt, label: translated.label, summary: translated.summary }
        : opt;
    });
    const localizedClosedNotice = attraction.closedNotice
      ? closedNoticeTranslations?.[attraction.closedNotice] || attraction.closedNotice
      : undefined;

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
      ...(localizedClosedNotice ? { closedNotice: localizedClosedNotice } : {}),
      ...(attraction.image
        ? LOCALIZED_IMAGE_ALTS[lang]?.[attraction.id]
          ? { imageAlt: LOCALIZED_IMAGE_ALTS[lang]![attraction.id] }
          : !attraction.imageAlt
            ? { imageAlt: `${title} – ${localizedCityName}` }
            : {}
        : {}),
      ...(localizedOptions ? { options: localizedOptions } : {}),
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
