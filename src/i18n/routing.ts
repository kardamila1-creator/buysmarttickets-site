import {
  NON_DEFAULT_LOCALES,
  SUPPORTED_LOCALES,
  type LocaleCode,
} from './types';

export const CANONICAL_ORIGIN = 'https://buysmarttickets.com';

export const LEGACY_ATTRACTION_REDIRECTS: Record<
  string,
  { cityId: string; attractionId: string }
> = {
  'london/london-madame-tussauds': {
    cityId: 'london',
    attractionId: 'london-madame-tussauds-london',
  },
  'barcelona/barcelona-barcelona-aquarium-vell': {
    cityId: 'barcelona',
    attractionId: 'barcelona-barcelona-aquarium',
  },
  'dubai/dubai-museum-of-future': {
    cityId: 'dubai',
    attractionId: 'dubai-museum-of-the-future',
  },
  'dubai/dubai-dubai-frame-skip': {
    cityId: 'dubai',
    attractionId: 'dubai-dubai-frame',
  },
  'dubai/dubai-palm-view-observatory': {
    cityId: 'dubai',
    attractionId: 'dubai-view-at-the-palm',
  },
  'dubai/dubai-dubai-aquarium-underwater': {
    cityId: 'dubai',
    attractionId: 'dubai-dubai-aquarium',
  },
};

export function isSupportedLocale(value: string): value is LocaleCode {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function isNonDefaultLocale(
  value: string
): value is Exclude<LocaleCode, 'en'> {
  return (NON_DEFAULT_LOCALES as readonly string[]).includes(value);
}

export function buildLocalizedPath(
  lang: LocaleCode,
  cityId?: string | null,
  attractionId?: string | null
): string {
  const basePath =
    cityId && attractionId
      ? `/city/${encodeURIComponent(cityId)}/${encodeURIComponent(attractionId)}`
      : cityId
        ? `/city/${encodeURIComponent(cityId)}`
        : '/';

  if (lang === 'en') return basePath;
  return basePath === '/' ? `/${lang}` : `/${lang}${basePath}`;
}

export function buildCanonicalUrl(
  lang: LocaleCode,
  cityId?: string | null,
  attractionId?: string | null
): string {
  return `${CANONICAL_ORIGIN}${buildLocalizedPath(lang, cityId, attractionId)}`;
}

export interface ParsedRoute {
  lang: LocaleCode;
  citySlug: string | null;
  attractionSlug: string | null;
  shouldReplaceUrl: boolean;
  canonicalTargetPath: string;
}

const NON_DEFAULT_LOCALE_PATTERN =
  NON_DEFAULT_LOCALES.length > 0
    ? new RegExp(`^\\/(${NON_DEFAULT_LOCALES.join('|')})(?:\\/(.*))?$`, 'i')
    : null;

export function parseLocalizedRoute(
  pathname: string,
  hash: string
): ParsedRoute {
  // Handle legacy #city/... hashes (with optional /:lang prefix)
  let lang: LocaleCode = 'en';
  const rawPath = pathname || '/';
  let restPath = rawPath.replace(/\/{2,}/g, '/');
  let shouldReplaceUrl = restPath !== rawPath;

  if (restPath === '/index.html') {
    restPath = '/';
    shouldReplaceUrl = true;
  } else if (restPath.endsWith('/index.html')) {
    restPath = restPath.slice(0, -'/index.html'.length) || '/';
    shouldReplaceUrl = true;
  }

  const enPrefixMatch = restPath.match(/^\/en(?:\/(.*))?$/i);
  if (enPrefixMatch) {
    lang = 'en';
    restPath = enPrefixMatch[1] ? `/${enPrefixMatch[1]}` : '/';
    shouldReplaceUrl = true;
  } else if (NON_DEFAULT_LOCALE_PATTERN) {
    const langMatch = restPath.match(NON_DEFAULT_LOCALE_PATTERN);
    if (langMatch) {
      const matchedLang = langMatch[1].toLowerCase();
      if (isNonDefaultLocale(matchedLang)) {
        lang = matchedLang;
        restPath = langMatch[2] ? `/${langMatch[2]}` : '/';
        if (
          rawPath !== `/${lang}` &&
          (restPath === '/' || langMatch[1] !== matchedLang)
        ) {
          shouldReplaceUrl = true;
        }
      }
    }
  }

  if (hash.startsWith('#city/')) {
    const raw = hash.replace('#city/', '');
    const [rawCity, rawAttr] = raw.split('/');
    const redirected = rawAttr
      ? LEGACY_ATTRACTION_REDIRECTS[`${rawCity}/${rawAttr}`]
      : undefined;
    const citySlug = redirected ? redirected.cityId : rawCity || null;
    const attractionSlug = redirected ? redirected.attractionId : rawAttr || null;
    return {
      lang,
      citySlug,
      attractionSlug,
      shouldReplaceUrl: true,
      canonicalTargetPath: buildLocalizedPath(lang, citySlug, attractionSlug),
    };
  }

  const cityMatch = restPath.match(/^\/city\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (cityMatch) {
    const rawCity = decodeURIComponent(cityMatch[1]);
    const rawAttr = cityMatch[2] ? decodeURIComponent(cityMatch[2]) : undefined;
    const redirected = rawAttr
      ? LEGACY_ATTRACTION_REDIRECTS[`${rawCity}/${rawAttr}`]
      : undefined;
    const citySlug = redirected ? redirected.cityId : rawCity;
    const attractionSlug = redirected ? redirected.attractionId : rawAttr || null;
    if (redirected || restPath.endsWith('/')) {
      shouldReplaceUrl = true;
    }
    return {
      lang,
      citySlug,
      attractionSlug,
      shouldReplaceUrl,
      canonicalTargetPath: buildLocalizedPath(lang, citySlug, attractionSlug),
    };
  }

  return {
    lang,
    citySlug: null,
    attractionSlug: null,
    shouldReplaceUrl,
    canonicalTargetPath: buildLocalizedPath(lang),
  };
}
