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
    'benaki-small-group-tour': {
      label: 'Ομαδική Ξενάγηση Πόλης & Περιοχής Μπενάκη (Έως 20 Άτομα)',
      summary:
        'Οικονομική ξενάγηση μικρού γκρουπ στο Κολωνάκι & γύρω από το Μουσείο Μπενάκη (Κουμπάρη 1)',
    },
    'benaki-hop-on-hop-off': {
      label: 'Athens Hop-On Hop-Off Pass (Στάση Μουσείο Μπενάκη)',
      summary:
        'Πάσο λεωφορείου 24 ωρών με απευθείας στάση έξω από το Μουσείο Μπενάκη (Κουμπάρη 1)',
    },
  },
  es: {
    'benaki-small-group-tour': {
      label: 'Tour en Grupo Pequeño por la Ciudad y Zona Benaki (Máx. 20 Personas)',
      summary:
        'Visita guiada económica en grupo reducido por Kolonaki y los alrededores del Museo Benaki (Koumpari 1)',
    },
    'benaki-hop-on-hop-off': {
      label: 'Pase Athens Hop-On Hop-Off (Parada Directa Museo Benaki)',
      summary:
        'Pase de autobús 24 h con parada directa frente al Museo Benaki (Koumpari 1) y audioguía',
    },
  },
  de: {
    'benaki-small-group-tour': {
      label: 'Kleingruppen-Stadtrundgang & Benaki-Viertel (Max. 20 Gäste)',
      summary:
        'Geführter Rundgang in kleiner Gruppe durch Kolonaki rund um das Benaki-Museum (Koumpari 1)',
    },
    'benaki-hop-on-hop-off': {
      label: 'Athens Hop-On Hop-Off Pass (Direkte Haltestelle Benaki-Museum)',
      summary:
        '24-Stunden-Buspass mit direktem Halt vor dem Benaki-Museum (Koumpari 1) & Audiokommentar',
    },
  },
  fr: {
    'benaki-small-group-tour': {
      label: 'Visite à Pied en Petit Groupe — Quartier Benaki (Max. 20 Personnes)',
      summary:
        'Visite guidée conviviale en petit groupe à Kolonaki autour du musée Benaki (Koumpari 1)',
    },
    'benaki-hop-on-hop-off': {
      label: 'Pass Athens Hop-On Hop-Off (Arrêt Direct Musée Benaki)',
      summary:
        'Pass bus 24 h avec arrêt juste devant le musée Benaki (Koumpari 1) et audioguide',
    },
  },
  it: {
    'benaki-small-group-tour': {
      label: 'Tour a Piedi in Piccolo Gruppo — Area Benaki (Max 20 Ospiti)',
      summary:
        'Visita guidata economica per piccoli gruppi a Kolonaki vicino al Museo Benaki (Koumpari 1)',
    },
    'benaki-hop-on-hop-off': {
      label: 'Pass Athens Hop-On Hop-Off (Fermata Diretta Museo Benaki)',
      summary:
        'Pass bus 24 ore con fermata davanti al Museo Benaki (Koumpari 1) e audioguida',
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
