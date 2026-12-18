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
