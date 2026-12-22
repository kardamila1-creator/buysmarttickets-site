import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Clock, Mail, MapPin, Search, ShieldCheck, Ticket, X } from 'lucide-react';
import {
  AcropolisDurationSummary,
  AcropolisLiveRatesBadge,
  isAcropolisPrototypeTicket,
} from './components/AcropolisPrototype';
import { CityDetailView } from './components/CityDetailView';
import { ClarityTracker } from './components/ClarityTracker';
import { CookieConsentGate } from './components/CookieConsentGate';
import { Header } from './components/Header';
import { LandmarkVisual } from './components/LandmarkArtwork';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { OwnerDashboard } from './components/OwnerDashboard';
import {
  GetYourGuideBadge,
  KlookBadge,
  TiqetsBadge,
} from './components/PartnerTrustBadges';
import {
  hasRaynaDubaiPromo,
  RaynaPromoPill,
} from './components/RaynaPromoPill';
import { SafeParenText } from './components/SafeParenText';
import { SeoHead } from './components/SeoHead';
import { getTomorrowDateKey } from './components/VisitCalendar';
import { CITIES } from './data/cities';
import {
  EN_UI,
  formatTemplate,
  getCachedLocaleBundle,
  loadLocaleBundle,
  localizeCityData,
  type LocaleBundle,
  type LocaleCode,
} from './i18n';
import { buildLocalizedPath, parseLocalizedRoute } from './i18n/routing';
import type { CityData, RegionFilter } from './types';
import {
  type CookiePreferences,
  getStoredCookieConsent,
  getStoredCookiePreferences,
  loadPublicRoutingConfig,
  persistCookiePreferences,
  recordFunnelEvent,
  type StoredConsentState,
} from './utils/analytics';
import { initGa4, trackGa4PageView } from './utils/ga4';
import {
  type DisplayCurrency,
  type ExchangeRates,
  fetchDailyExchangeRates,
  formatDisplayPrice,
  getCachedOrDefaultExchangeRates,
  getPartnerCurrency,
  readSavedDisplayCurrency,
  writeSavedDisplayCurrency,
} from './utils/currency';
import { resolveBestBookingOption } from './config/affiliatePartners';
import {
  getAttractionLowestOffer,
  getCityLowestStartingPrice,
} from './utils/routing';

function normalizeQuery(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const RAW_CITIES_BY_ID: Record<string, CityData> = Object.fromEntries(
  CITIES.map((city) => [city.id, city])
);

function getCitySearchCandidates(city: CityData): string[] {
  const rawCity = RAW_CITIES_BY_ID[city.id];
  const candidates = [
    city.name,
    city.country,
    city.landmark,
    ...city.searchAliases,
    ...city.attractions.map((a) => a.title),
  ];
  if (rawCity && rawCity !== city) {
    candidates.push(
      rawCity.name,
      rawCity.country,
      rawCity.landmark,
      ...rawCity.attractions.map((a) => a.title)
    );
  }
  return candidates;
}

function findMatchingCities(query: string, cities: CityData[]): CityData[] {
  const q = normalizeQuery(query);
  if (!q) return [];

  return cities.filter((city) =>
    getCitySearchCandidates(city).some((c) => normalizeQuery(c).includes(q))
  );
}

function findExactOrBestCity(query: string, cities: CityData[]): CityData | null {
  const q = normalizeQuery(query);
  if (!q) return null;

  const exact = cities.find((city) => {
    const rawCity = RAW_CITIES_BY_ID[city.id];
    const names = [city.name, ...city.searchAliases];
    if (rawCity && rawCity !== city) {
      names.push(rawCity.name);
    }
    return names.some((item) => normalizeQuery(item) === q);
  });
  if (exact) return exact;

  const partial = cities.find((city) =>
    getCitySearchCandidates(city).some(
      (item) =>
        normalizeQuery(item).startsWith(q) || normalizeQuery(item).includes(q)
    )
  );
  return partial || null;
}

const POPULAR_ATTRACTION_REFS = [
  { cityId: 'rome', slug: 'colosseum-arena', shortName: 'Colosseum, Roman Forum & Palatine Hill' },
  { cityId: 'paris', slug: 'eiffel-tower-summit', shortName: 'Eiffel Tower Lift & Summit Access' },
  { cityId: 'athens', slug: 'acropolis-parthenon', shortName: 'Acropolis of Athens & Parthenon' },
  { cityId: 'barcelona', slug: 'sagrada-familia', shortName: 'Sagrada Família Fast-Track Entry' },
  { cityId: 'london', slug: 'london-eye-fast', shortName: 'London Eye Fast-Track Boarding' },
  { cityId: 'istanbul', slug: 'hagia-sophia-skip', shortName: 'Hagia Sophia Skip-the-Line' },
  { cityId: 'new-york', slug: 'empire-state-express', shortName: 'Empire State Building Express' },
  { cityId: 'dubai', slug: 'burj-khalifa-124', shortName: 'Burj Khalifa At the Top' },
] as const;

function resolveRouteStateFromLocation(): {
  lang: LocaleCode;
  cityId: string | null;
  attractionId: string | null;
  isOwner: boolean;
  shouldReplaceUrl: boolean;
} {
  if (window.location.hash === '#owner') {
    return {
      lang: parseLocalizedRoute(window.location.pathname, '').lang,
      cityId: null,
      attractionId: null,
      isOwner: true,
      shouldReplaceUrl: false,
    };
  }
  const parsed = parseLocalizedRoute(
    window.location.pathname,
    window.location.hash
  );
  const city = parsed.citySlug ? RAW_CITIES_BY_ID[parsed.citySlug] : undefined;
  const validAttr =
    city &&
    parsed.attractionSlug &&
    city.attractions.some((a) => a.id === parsed.attractionSlug)
      ? parsed.attractionSlug
      : null;
  return {
    lang: parsed.lang,
    cityId: city ? city.id : null,
    attractionId: validAttr,
    isOwner: false,
    shouldReplaceUrl: parsed.shouldReplaceUrl,
  };
}

export function App() {
  const initialRouteRef = useRef<ReturnType<typeof resolveRouteStateFromLocation> | null>(null);
  if (!initialRouteRef.current) {
    initialRouteRef.current = resolveRouteStateFromLocation();
  }
  const [locale, setLocale] = useState<LocaleCode>(
    () => initialRouteRef.current!.lang
  );
  const [loadedBundle, setLoadedBundle] = useState<LocaleBundle | null>(() =>
    getCachedLocaleBundle(initialRouteRef.current!.lang)
  );
  const [selectedCityId, setSelectedCityId] = useState<string | null>(
    () => initialRouteRef.current!.cityId
  );
  const [focusAttractionId, setFocusAttractionId] = useState<string | null>(
    () => initialRouteRef.current!.attractionId
  );
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [showAllCities, setShowAllCities] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchNotFound, setSearchNotFound] = useState(false);
  const [highlightedCityId, setHighlightedCityId] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedDate] = useState<string>(getTomorrowDateKey);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);
  const [consentChoice, setConsentChoice] = useState<StoredConsentState>(() =>
    getStoredCookieConsent()
  );
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(() =>
    getStoredCookiePreferences()
  );
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [ownerViewOpen, setOwnerViewOpen] = useState(
    () => initialRouteRef.current!.isOwner
  );
  const [routingConfigLoaded, setRoutingConfigLoaded] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>(() =>
    readSavedDisplayCurrency('EUR')
  );
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(() =>
    getCachedOrDefaultExchangeRates()
  );

  const handleDisplayCurrencyChange = (nextCurrency: DisplayCurrency) => {
    setDisplayCurrency(nextCurrency);
    writeSavedDisplayCurrency(nextCurrency);
  };

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const entryLoggedRef = useRef(false);
  const lastCityLoggedRef = useRef<string | null>(null);
  const lastGaPageViewKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    initGa4(cookiePrefs.analytics);
    void loadPublicRoutingConfig().then(() => setRoutingConfigLoaded(true));
    void fetchDailyExchangeRates().then((nextRates) => {
      if (active) {
        setExchangeRates(nextRates);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (locale === 'en') {
      setLoadedBundle(null);
      return;
    }
    const cached = getCachedLocaleBundle(locale);
    if (cached) {
      setLoadedBundle(cached);
      return;
    }
    let cancelled = false;
    void loadLocaleBundle(locale)
      .then((bundle) => {
        if (!cancelled) {
          setLoadedBundle(bundle);
        }
      })
      .catch((err) => {
        console.error('Failed to load locale bundle:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    const syncFromLocation = () => {
      const next = resolveRouteStateFromLocation();
      if (next.isOwner) {
        setOwnerViewOpen(true);
        setSelectedCityId(null);
        setFocusAttractionId(null);
        return;
      }
      setOwnerViewOpen(false);
      setLocale(next.lang);
      if (next.lang === 'en') {
        setLoadedBundle(null);
      } else {
        const cached = getCachedLocaleBundle(next.lang);
        if (cached) {
          setLoadedBundle(cached);
        }
      }

      if (next.shouldReplaceUrl) {
        const cleanPath = buildLocalizedPath(
          next.lang,
          next.cityId,
          next.attractionId
        );
        window.history.replaceState(
          null,
          '',
          `${cleanPath}${window.location.search}`
        );
      }

      setSelectedCityId(next.cityId);
      setFocusAttractionId(next.attractionId);
    };
    syncFromLocation();
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    if (ownerViewOpen) return;
    if (locale !== 'en' && loadedBundle?.code !== locale) return;

    const pagePath = buildLocalizedPath(
      locale,
      selectedCityId,
      focusAttractionId
    );
    const trackingKey = `${pagePath}|${locale}`;
    if (lastGaPageViewKeyRef.current === trackingKey) return;
    lastGaPageViewKeyRef.current = trackingKey;

    trackGa4PageView({
      pagePath,
      pageLocation: `${window.location.origin}${pagePath}`,
      pageTitle: document.title,
      language: locale,
      cityId: selectedCityId,
      attractionId: focusAttractionId,
    });
  }, [locale, loadedBundle, selectedCityId, focusAttractionId, ownerViewOpen]);

  useEffect(() => {
    if (
      entryLoggedRef.current ||
      window.location.hash === '#owner' ||
      consentChoice !== 'all'
    ) {
      return;
    }
    entryLoggedRef.current = true;
    void recordFunnelEvent({
      eventType: 'page_enter',
      consentMode: consentChoice,
    });
  }, [consentChoice]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const ui = useMemo(
    () =>
      locale === 'en'
        ? EN_UI
        : loadedBundle?.code === locale
          ? loadedBundle.ui
          : EN_UI,
    [locale, loadedBundle]
  );

  const localizedCities = useMemo(
    () =>
      locale === 'en'
        ? CITIES
        : CITIES.map((city) => localizeCityData(city, locale, loadedBundle)),
    [locale, loadedBundle]
  );

  const handleChangeLocale = (nextLang: LocaleCode) => {
    const targetPath = buildLocalizedPath(
      nextLang,
      selectedCityId,
      focusAttractionId
    );
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setLocale(nextLang);
    if (nextLang === 'en') {
      setLoadedBundle(null);
    } else {
      const cached = getCachedLocaleBundle(nextLang);
      if (cached) {
        setLoadedBundle(cached);
      }
    }
    setSearchNotFound(false);
  };

  const openCity = (cityId: string, attractionId?: string) => {
    const targetPath = buildLocalizedPath(locale, cityId, attractionId);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setSelectedCityId(cityId);
    setFocusAttractionId(attractionId || null);
    if (!attractionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAttractionRouteChange = (attractionId: string | null) => {
    if (!selectedCityId) return;
    const targetPath = buildLocalizedPath(locale, selectedCityId, attractionId);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setFocusAttractionId(attractionId);
  };

  const navigateHome = () => {
    const homePath = buildLocalizedPath(locale);
    if (window.location.pathname !== homePath || window.location.hash) {
      window.history.pushState(null, '', homePath);
    }
    setSelectedCityId(null);
    setFocusAttractionId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    if (selectedCityId) {
      const homePath = buildLocalizedPath(locale);
      if (window.location.pathname !== homePath || window.location.hash) {
        window.history.pushState(null, '', homePath);
      }
      setSelectedCityId(null);
      setFocusAttractionId(null);
      window.setTimeout(() => {
        const targetId =
          sectionId === 'europe-filter' ? 'cities-section' : sectionId;
        if (sectionId === 'europe-filter') {
          setRegionFilter('Europe');
        }
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }

    if (sectionId === 'europe-filter') {
      setRegionFilter('Europe');
      document
        .getElementById('cities-section')
        ?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToCityCard = (city: CityData) => {
    setSearchNotFound(false);
    setDropdownOpen(false);
    setSearchQuery(city.name);

    const nextRegion =
      regionFilter !== 'All' && regionFilter !== city.region ? 'All' : regionFilter;
    if (nextRegion !== regionFilter) {
      setRegionFilter('All');
    }

    const targetList =
      nextRegion === 'All'
        ? localizedCities
        : localizedCities.filter((c) => c.region === nextRegion);
    const targetIndex = targetList.findIndex((c) => c.id === city.id);
    if (targetIndex >= 12) {
      setShowAllCities(true);
    }

    window.setTimeout(() => {
      const el = document.getElementById(`city-card-${city.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedCityId(city.id);
        window.setTimeout(() => {
          setHighlightedCityId((prev) => (prev === city.id ? null : prev));
        }, 3600);
      }
    }, 100);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchNotFound(false);
      return;
    }

    const match = findExactOrBestCity(trimmed, localizedCities);
    if (match) {
      scrollToCityCard(match);
    } else {
      setDropdownOpen(false);
      setSearchNotFound(true);
    }
  };

  const liveSuggestions = useMemo(
    () => findMatchingCities(searchQuery, localizedCities).slice(0, 6),
    [searchQuery, localizedCities]
  );

  const visibleCities = useMemo(() => {
    if (regionFilter === 'All') return localizedCities;
    return localizedCities.filter((c) => c.region === regionFilter);
  }, [regionFilter, localizedCities]);

  const displayedCities = useMemo(() => {
    if (showAllCities || visibleCities.length <= 12) return visibleCities;
    return visibleCities.slice(0, 12);
  }, [visibleCities, showAllCities]);

  const activeCity = useMemo(
    () => localizedCities.find((c) => c.id === selectedCityId) || null,
    [selectedCityId, localizedCities]
  );

  const activeAttraction = useMemo(
    () =>
      activeCity && focusAttractionId
        ? activeCity.attractions.find((a) => a.id === focusAttractionId) || null
        : null,
    [activeCity, focusAttractionId]
  );

  const rawAttractionsById = useMemo(() => {
    if (!selectedCityId) return undefined;
    const rawCity = RAW_CITIES_BY_ID[selectedCityId];
    if (!rawCity) return undefined;
    const map: Record<string, { title: string; subtitle: string }> = {};
    for (const attraction of rawCity.attractions) {
      map[attraction.id] = {
        title: attraction.title,
        subtitle: attraction.subtitle,
      };
    }
    return map;
  }, [selectedCityId]);

  useEffect(() => {
    if (
      activeCity &&
      !ownerViewOpen &&
      consentChoice === 'all' &&
      lastCityLoggedRef.current !== activeCity.id
    ) {
      lastCityLoggedRef.current = activeCity.id;
      void recordFunnelEvent({
        eventType: 'city_viewed',
        cityId: activeCity.id,
        region: activeCity.region,
      });
    } else if (!activeCity) {
      lastCityLoggedRef.current = null;
    }
  }, [activeCity, ownerViewOpen, consentChoice]);

  const handleSaveCookiePreferences = (prefs: CookiePreferences) => {
    const choice = persistCookiePreferences(prefs);
    setCookiePrefs(prefs);
    setConsentChoice(choice);
    setCookieSettingsOpen(false);
    void recordFunnelEvent({
      eventType: 'consent_accepted',
      consentMode: choice,
    });
  };

  const europeCount = useMemo(
    () => CITIES.filter((c) => c.region === 'Europe').length,
    []
  );
  const globalCount = useMemo(
    () => CITIES.filter((c) => c.region === 'Global').length,
    []
  );
  const popularAttractions = useMemo(() => {
    return POPULAR_ATTRACTION_REFS.map((ref) => {
      const city = localizedCities.find((c) => c.id === ref.cityId);
      if (!city) return null;
      const attraction = city.attractions.find(
        (a) => a.id === `${ref.cityId}-${ref.slug}` || a.id.endsWith(ref.slug)
      );
      if (!attraction) return null;
      const partnerCurrency = getPartnerCurrency(city.region);
      const rawCity = CITIES.find((c) => c.id === ref.cityId);
      const rawAttraction = rawCity?.attractions.find(
        (a) => a.id === attraction.id
      );
      const canonicalCityName = rawCity?.name || city.name;
      const canonicalEnglishTitle = rawAttraction?.title || attraction.title;
      const best = getAttractionLowestOffer(
        city,
        attraction,
        partnerCurrency,
        locale
      );
      const resolvedOption = resolveBestBookingOption(
        attraction.offers,
        canonicalEnglishTitle,
        canonicalCityName
      );
      const startingPrice = best?.offer.priceEur ?? resolvedOption?.price ?? 0;
      const displayName =
        locale === 'en' ? ref.shortName : attraction.title;
      return {
        city,
        attraction,
        shortName: displayName,
        startingPrice,
        partnerCurrency,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [routingConfigLoaded, localizedCities, locale]);

  if (ownerViewOpen) {
    return (
      <OwnerDashboard
        onExit={() => {
          window.location.hash = '';
          setOwnerViewOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAF9] text-[#0B132B]">
      {!activeCity && (
        <SeoHead
          activeCity={null}
          activeAttraction={null}
          locale={locale}
          ui={ui}
          cities={localizedCities}
          localeReady={locale === 'en' || loadedBundle?.code === locale}
        />
      )}
      <Header
        locale={locale}
        labels={ui.header}
        selectedCityId={selectedCityId}
        focusAttractionId={focusAttractionId}
        displayCurrency={displayCurrency}
        currencyAriaLabel={ui.modal.estimateInLabel}
        onChangeDisplayCurrency={handleDisplayCurrencyChange}
        onChangeLocale={handleChangeLocale}
        onNavigateHome={navigateHome}
        onScrollToSection={scrollToSection}
      />

      {activeCity ? (
        <CityDetailView
          city={activeCity}
          locale={locale}
          ui={ui}
          rawAttractionsById={rawAttractionsById}
          selectedDate={selectedDate}
          focusAttractionId={focusAttractionId}
          displayCurrency={displayCurrency}
          exchangeRates={exchangeRates}
          onChangeDisplayCurrency={handleDisplayCurrencyChange}
          onBack={navigateHome}
          onSelectCity={(cityId) => openCity(cityId)}
          onAttractionChange={handleAttractionRouteChange}
        />
      ) : (
        <main>
          {/* Bright Vibrant Hero Section with Search Bar + Traveler Choice */}
          <section className="relative overflow-hidden bg-[#0055E6] text-white">
            <div className="absolute inset-0">
              <img
                src="/src/assets/images/hero_europe_travel_1796381221040.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-cover brightness-[1.08] contrast-[1.06] saturate-[1.25]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(15,43,107,0.84) 0%, rgba(0,102,255,0.64) 55%, rgba(255,90,31,0.6) 100%)',
                }}
              />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
              <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-amber-200">
                <span>buysmarttickets.com</span>
                <span aria-hidden="true">·</span>
                <span>{ui.hero.topWorldCities}</span>
                <span aria-hidden="true">·</span>
                <span>{ui.hero.includesAttractions}</span>
                <span aria-hidden="true">·</span>
                <span>{ui.hero.lowestVerified}</span>
              </div>

              <div className="max-w-3xl">
                <h1
                  className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white wrap-break-word sm:text-4xl md:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
                  style={{ textWrap: 'balance' }}
                >
                  <SafeParenText text={ui.hero.headline} />
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/95 wrap-break-word sm:text-base lg:text-lg">
                  <SafeParenText text={ui.hero.subheadline} />
                </p>

                {/* Primary Destination & Attraction Search Bar */}
                <div ref={searchContainerRef} className="relative mt-7 max-w-2xl sm:mt-8">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
                  >
                    <div className="relative flex min-w-0 flex-1 items-center">
                      <Search
                        className="pointer-events-none ml-3 h-5 w-5 text-[#0066FF] shrink-0"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onFocus={() => setDropdownOpen(true)}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setSearchNotFound(false);
                          setDropdownOpen(true);
                        }}
                        placeholder={ui.hero.searchPlaceholder}
                        aria-label={ui.hero.searchAriaLabel}
                        className="min-h-[46px] w-full min-w-0 bg-transparent px-3 py-2.5 text-sm font-semibold text-[#0B132B] placeholder:font-normal placeholder:text-slate-400 focus:outline-none sm:text-base"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setSearchNotFound(false);
                            setDropdownOpen(false);
                          }}
                          aria-label={ui.hero.clearSearchAriaLabel}
                          className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF5A1F] px-6 py-3 text-center text-sm font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-normal sm:w-auto sm:px-7"
                    >
                      {ui.hero.findCityBtn}
                    </button>
                  </form>

                  {searchNotFound && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950 shadow-md sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span>{ui.hero.cityNotAvailable}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSearchNotFound(false);
                          setShowAllCities(true);
                          scrollToSection('cities-section');
                        }}
                        className="cursor-pointer text-left text-xs font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                      >
                        <SafeParenText
                          text={formatTemplate(ui.hero.browseAllCities, {
                            count: localizedCities.length,
                          })}
                        />
                      </button>
                    </div>
                  )}

                  {dropdownOpen &&
                    searchQuery.trim().length > 0 &&
                    liveSuggestions.length > 0 &&
                    !searchNotFound && (
                      <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-[#0B132B] shadow-2xl">
                        <ul role="listbox" className="divide-y divide-slate-100">
                          {liveSuggestions.map((city) => (
                            <li key={city.id}>
                              <button
                                type="button"
                                onClick={() => scrollToCityCard(city)}
                                className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <MapPin
                                    className="h-4 w-4 text-[#FF5A1F] shrink-0"
                                    aria-hidden="true"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-sm font-bold text-[#0B132B] break-words">
                                      {city.name}{' '}
                                      <span className="font-normal text-slate-500">
                                        · {city.country}
                                      </span>
                                    </div>
                                    <div className="text-xs text-slate-500 break-words">
                                      {city.landmark}
                                    </div>
                                  </div>
                                </div>
                                <span className="shrink-0 text-xs font-bold text-[#0066FF]">
                                  {ui.hero.jumpToCity}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>

                {/* Clear City-First Quick Jump Strip */}
                <div className="mt-7">
                  <div className="mb-2.5 text-xs font-semibold text-amber-200">
                    {ui.hero.quickJumpLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'athens',
                      'istanbul',
                      'london',
                      'paris',
                      'rome',
                      'barcelona',
                      'new-york',
                      'tokyo',
                    ].map((cityId) => {
                      const city = localizedCities.find((c) => c.id === cityId);
                      if (!city) return null;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => scrollToCityCard(city)}
                          className="min-h-[44px] max-w-full cursor-pointer rounded-xl border border-white/30 bg-white/12 px-3.5 py-2 text-left text-white hover:border-white hover:bg-white hover:text-[#0F2B6B] transition-colors"
                        >
                          <div className="text-xs font-extrabold break-words">
                            {city.name}
                          </div>
                          <div className="text-[11px] opacity-85 break-words">
                            {ui.hero.quickSpots[city.id] || city.landmark}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 36 Cities Landmark Grid Section */}
          <section
            id="cities-section"
            className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
          >
            <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
                  {ui.citiesGrid.kicker}
                </p>
                <h2
                  className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B132B] break-words sm:text-3xl lg:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  {ui.citiesGrid.heading}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                  {ui.citiesGrid.subheading}
                </p>
              </div>

              <div
                role="tablist"
                aria-label={ui.citiesGrid.filterAriaLabel}
                className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 sm:w-auto sm:inline-flex shrink-0"
              >
                {(
                  [
                    {
                      id: 'All',
                      label: ui.citiesGrid.regionAll,
                      count: localizedCities.length,
                    },
                    {
                      id: 'Europe',
                      label: ui.citiesGrid.regionEurope,
                      count: europeCount,
                    },
                    {
                      id: 'Global',
                      label: ui.citiesGrid.regionGlobal,
                      count: globalCount,
                    },
                  ] as const
                ).map((tab) => {
                  const active = regionFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setRegionFilter(tab.id)}
                      className={`min-h-[44px] flex-1 cursor-pointer rounded-lg px-3 py-2 text-center text-xs font-bold transition-colors whitespace-normal wrap-break-word sm:flex-initial sm:px-3.5 ${
                        active
                          ? 'bg-[#0F2B6B] text-white shadow-sm'
                          : 'text-slate-700 hover:text-[#0B132B]'
                      }`}
                    >
                      <SafeParenText text={tab.label} />{' '}
                      <span className="inline-block whitespace-nowrap">({tab.count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Responsive 36-City Cards Grid: 1 col mobile, 2 cols tablet, 3-4 cols desktop */}
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6">
              {displayedCities.map((city, idx) => {
                const isHighlighted = highlightedCityId === city.id;
                const partnerCurrency = getPartnerCurrency(city.region);
                const lowestStartingPrice = getCityLowestStartingPrice(
                  city,
                  partnerCurrency
                );

                return (
                  <article
                    key={city.id}
                    id={`city-card-${city.id}`}
                    className={`group overflow-hidden rounded-2xl border bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                      isHighlighted
                        ? 'city-search-highlight border-[#FF5A1F] ring-4 ring-[#FF5A1F]/35 shadow-xl'
                        : 'border-slate-200'
                    }`}
                  >
                    <a
                      href={buildLocalizedPath(locale, city.id)}
                      onClick={(e) => {
                        e.preventDefault();
                        openCity(city.id);
                      }}
                      className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066FF]"
                    >
                      <div className="relative aspect-video w-full overflow-hidden">
                        <LandmarkVisual
                          city={city}
                          className="h-full w-full"
                          priority={idx < 8}
                        />
                        <div
                          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent"
                          aria-hidden="true"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                          <div className="text-xs font-semibold text-amber-300 break-words">
                            {String(city.rank).padStart(2, '0')} · {city.country}
                          </div>
                          <h3 className="font-display mt-0.5 text-xl font-extrabold tracking-tight text-white break-words sm:text-2xl">
                            {city.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-white/95 line-clamp-2 wrap-break-word">
                            <SafeParenText text={city.landmark} />
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4 min-w-0">
                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 wrap-break-word">
                          <SafeParenText text={city.tagline} />
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <span
                            title={
                              displayCurrency !== partnerCurrency
                                ? ui.modal.currencyDisclaimer
                                : undefined
                            }
                            className="inline-flex flex-wrap items-baseline gap-1 rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 font-mono text-xs font-extrabold text-[#0F2B6B] tabular-nums"
                          >
                            <SafeParenText text={ui.citiesGrid.fromPricePrefix} />{' '}
                            <span className="inline-block whitespace-nowrap">
                              {formatDisplayPrice(
                                lowestStartingPrice,
                                partnerCurrency,
                                displayCurrency,
                                exchangeRates,
                                locale,
                                displayCurrency === partnerCurrency &&
                                  Number.isInteger(lowestStartingPrice)
                                  ? 0
                                  : undefined
                              )}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5A1F] group-hover:text-[#0F2B6B] whitespace-normal wrap-break-word">
                            <span>
                              <SafeParenText text={ui.citiesGrid.seeTicketsCta} />
                            </span>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </a>
                  </article>
                );
              })}
            </div>

            {visibleCities.length > 12 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    if (showAllCities) {
                      setShowAllCities(false);
                      document
                        .getElementById('cities-section')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      setShowAllCities(true);
                    }
                  }}
                  aria-expanded={showAllCities}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0F2B6B]/20 bg-white px-6 py-3 text-center text-sm font-bold text-[#0F2B6B] shadow-sm transition-colors hover:border-[#0066FF] hover:bg-blue-50/70 whitespace-normal sm:w-auto"
                >
                  <span>
                    <SafeParenText
                      text={
                        showAllCities
                          ? ui.citiesGrid.showLess
                          : formatTemplate(ui.citiesGrid.showAllDestinations, {
                              count: visibleCities.length,
                            })
                      }
                    />
                  </span>
                  {showAllCities ? (
                    <ChevronUp className="h-4 w-4 text-[#0066FF]" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#0066FF]" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}
          </section>

          {/* Subtle Trust Bar + Most Popular Attractions Section */}
          <section
            id="popular-attractions"
            aria-labelledby="popular-attractions-heading"
            className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-2 pb-14 sm:px-6 lg:px-8 lg:pb-16"
          >
            <div className="mb-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-center text-xs font-semibold text-[#0F2B6B] sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
              <span>{ui.popular.trustPartnerTickets}</span>
              <span aria-hidden="true" className="text-[#FF5A1F]">•</span>
              <span>{ui.popular.trustInstantMobile}</span>
              <span aria-hidden="true" className="text-[#FF5A1F]">•</span>
              <span>{ui.popular.trustFreeCancellation}</span>
            </div>

            <div className="border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
                {ui.popular.kicker}
              </p>
              <h2
                id="popular-attractions-heading"
                className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B132B] break-words sm:text-3xl lg:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {ui.popular.heading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                {ui.popular.subheading}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6">
              {popularAttractions.map(({ city, attraction, shortName, startingPrice, partnerCurrency }) => (
                <article
                  key={attraction.id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    <LandmarkVisual city={city} className="h-full w-full" />
                    <div
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
                      <span className="break-words text-amber-300">
                        {city.name}, {city.country}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 min-w-0">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#0066FF] break-words">
                          {city.name}
                        </span>
                        {!isAcropolisPrototypeTicket(city.id, attraction.id) && (
                          <span className="inline-flex max-w-full items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 shrink-0">
                            <Clock className="h-3 w-3 text-[#0066FF] shrink-0" aria-hidden="true" />
                            <span className="wrap-break-word">
                              <SafeParenText text={attraction.durationBadge} />
                            </span>
                          </span>
                        )}
                      </div>
                      <h3 className="font-display mt-1.5 line-clamp-2 text-base font-extrabold leading-snug text-[#0B132B] wrap-break-word">
                        <SafeParenText text={shortName} />
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 wrap-break-word">
                        <SafeParenText text={attraction.description} />
                      </p>
                      {isAcropolisPrototypeTicket(city.id, attraction.id) && (
                        <AcropolisDurationSummary locale={locale} compact />
                      )}
                      {hasRaynaDubaiPromo(city.id, attraction) && (
                        <RaynaPromoPill
                          locale={locale}
                          compact
                          className="mt-2.5"
                        />
                      )}
                    </div>

                    <div className="mt-4 flex flex-col items-stretch gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        {isAcropolisPrototypeTicket(city.id, attraction.id) ? (
                          <AcropolisLiveRatesBadge locale={locale} variant="compact" />
                        ) : (
                          <>
                            <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              <SafeParenText text={ui.popular.fromPerAdult} />
                            </span>{' '}
                            <span
                              title={
                                displayCurrency !== partnerCurrency
                                  ? ui.modal.currencyDisclaimer
                                  : undefined
                              }
                              className="mt-0.5 inline-block whitespace-nowrap font-mono text-base font-extrabold text-[#0F2B6B] tabular-nums"
                            >
                              {formatDisplayPrice(
                                startingPrice,
                                partnerCurrency,
                                displayCurrency,
                                exchangeRates,
                                locale,
                                displayCurrency === partnerCurrency &&
                                  Number.isInteger(startingPrice)
                                  ? 0
                                  : undefined
                              )}
                            </span>
                          </>
                        )}
                      </div>
                      <a
                        href={buildLocalizedPath(locale, city.id, attraction.id)}
                        onClick={(e) => {
                          e.preventDefault();
                          openCity(city.id, attraction.id);
                        }}
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#FF5A1F] px-3.5 py-2 text-center text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E04812] whitespace-normal wrap-break-word sm:w-auto"
                      >
                        <SafeParenText text={ui.popular.bookTickets} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* How It Works Customer Section */}
          <section
            id="how-it-works"
            className="mx-auto mt-6 max-w-7xl scroll-mt-24 px-4 pt-10 pb-16 sm:mt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20"
          >
            <div className="rounded-2xl bg-gradient-to-r from-[#0F2B6B] via-[#0055E6] to-[#0077FF] p-5 text-white sm:p-8 lg:p-12">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {ui.howItWorks.kicker}
                </p>
                <h2
                  className="font-display mt-2 text-2xl font-extrabold tracking-tight break-words sm:text-3xl lg:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  {ui.howItWorks.heading}
                </h2>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3 sm:mt-8 sm:gap-6">
                <div className="min-w-0 rounded-xl border border-white/20 bg-white/10 p-5 sm:p-6">
                  <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                    01.
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold break-words">
                    {ui.howItWorks.step1Title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90 break-words">
                    {ui.howItWorks.step1Body}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-white/20 bg-white/10 p-5 sm:p-6">
                  <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                    02.
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold break-words">
                    {ui.howItWorks.step2Title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90 break-words">
                    {ui.howItWorks.step2Body}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-white/20 bg-white/10 p-5 sm:p-6">
                  <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                    03.
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold break-words">
                    {ui.howItWorks.step3Title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90 break-words">
                    {ui.howItWorks.step3Body}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Legal Disclaimer, Privacy, Cookies & Terms Footer */}
      <footer
        id="legal-footer"
        className={`border-t border-slate-200 bg-white pt-10 ${
          consentChoice === null && !cookieSettingsOpen
            ? 'pb-44 sm:pb-32 lg:pb-24'
            : activeAttraction
              ? 'pb-24 lg:pb-10'
              : 'pb-10'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl">
              <div className="font-display text-lg font-extrabold text-[#0F2B6B]">
                BuySmartTickets<span className="text-[#FF5A1F]">.com</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                <strong>{ui.footer.affiliateDisclosureStrong}</strong>{' '}
                {ui.footer.condensedDisclaimer}
              </p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-600">
                <Mail className="h-3.5 w-3.5 text-[#0066FF] shrink-0" aria-hidden="true" />
                <a
                  href="mailto:support@buysmarttickets.com"
                  className="font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F] wrap-break-word"
                >
                  support@buysmarttickets.com
                </a>
                <span className="text-slate-500">{ui.footer.respondWithin}</span>
              </p>
            </div>

            <div className="flex flex-col gap-3 md:items-end">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {ui.footer.lowestPriceFirst}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#0F2B6B]">
                  <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {ui.footer.instantMobileEntry}
                </span>
              </div>

              <nav
                aria-label={ui.footer.legalNavAriaLabel}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#0F2B6B] md:justify-end"
              >
                <button
                  type="button"
                  onClick={() => setLegalModalTab('disclaimer')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-left underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {ui.footer.legalDisclaimerLink}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('privacy')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-left underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {ui.footer.privacyPolicyLink}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('cookies')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-left underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {ui.footer.cookiePolicyLink}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('terms')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-left underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {ui.footer.termsOfUseLink}
                </button>
                <button
                  type="button"
                  onClick={() => setCookieSettingsOpen(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-left underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {ui.footer.cookieSettingsLink}
                </button>
              </nav>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F2B6B]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                {ui.footer.officialPartnersHeading}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <GetYourGuideBadge size="md" />
                <TiqetsBadge size="md" />
                <KlookBadge size="md" />
              </div>
            </div>
            <p className="text-xs font-semibold text-slate-600">
              {ui.footer.officialPartnersHighlights}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-400">
            {ui.footer.copyright}
          </div>
        </div>
      </footer>

      <CookieConsentGate
        bannerOpen={consentChoice === null && !cookieSettingsOpen}
        settingsOpen={cookieSettingsOpen}
        preferences={cookiePrefs}
        labels={ui.cookies}
        onOpenSettings={() => setCookieSettingsOpen(true)}
        onCloseSettings={() => setCookieSettingsOpen(false)}
        onSavePreferences={handleSaveCookiePreferences}
        onOpenLegal={setLegalModalTab}
      />

      <ClarityTracker
        enabled={consentChoice === 'all' && cookiePrefs.analytics}
        projectId="zvffocp3jq"
      />

      <LegalModal
        activeTab={legalModalTab}
        labels={ui.legal}
        onSelectTab={setLegalModalTab}
        onClose={() => setLegalModalTab(null)}
      />
    </div>
  );
}

export default App;
