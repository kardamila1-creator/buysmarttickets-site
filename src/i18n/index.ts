import { EN_UI } from './en';
import EL_BUNDLE from './locales/el/index';
import type { LocaleBundle, LocaleCode } from './types';

const BUNDLE_CACHE = new Map<LocaleCode, LocaleBundle>();
const IN_FLIGHT = new Map<LocaleCode, Promise<LocaleBundle>>();

const EN_BUNDLE: LocaleBundle = {
  code: 'en',
  ui: EN_UI,
  cities: {},
  attractions: {},
};

BUNDLE_CACHE.set('en', EN_BUNDLE);
BUNDLE_CACHE.set('el', EL_BUNDLE);

export function getCachedLocaleBundle(lang: LocaleCode): LocaleBundle | null {
  return BUNDLE_CACHE.get(lang) || null;
}

export async function loadLocaleBundle(
  lang: LocaleCode
): Promise<LocaleBundle> {
  const cached = BUNDLE_CACHE.get(lang);
  if (cached) return cached;

  const pending = IN_FLIGHT.get(lang);
  if (pending) return pending;

  const promise = (async (): Promise<LocaleBundle> => {
    let mod: { default: LocaleBundle };
    switch (lang) {
      case 'el':
        return EL_BUNDLE;
      case 'es':
        mod = await import('./locales/es/index');
        break;
      case 'de':
        mod = await import('./locales/de/index');
        break;
      case 'fr':
        mod = await import('./locales/fr/index');
        break;
      case 'it':
        mod = await import('./locales/it/index');
        break;
      default:
        return EN_BUNDLE;
    }
    const bundle = mod.default;
    BUNDLE_CACHE.set(lang, bundle);
    return bundle;
  })();

  IN_FLIGHT.set(lang, promise);
  try {
    return await promise;
  } finally {
    IN_FLIGHT.delete(lang);
  }
}

export { EN_UI };
export * from './types';
export * from './routing';
export * from './localizeCity';
