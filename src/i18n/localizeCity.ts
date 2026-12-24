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
      ...(attraction.image && !attraction.imageAlt
        ? { imageAlt: `${title} – ${localizedCityName}` }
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
