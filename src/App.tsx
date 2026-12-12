import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Clock, Mail, MapPin, Search, ShieldCheck, Ticket, X } from 'lucide-react';
import { CityDetailView } from './components/CityDetailView';
import { CookieConsentGate } from './components/CookieConsentGate';
import { Header } from './components/Header';
import { LandmarkVisual } from './components/LandmarkArtwork';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { OwnerDashboard } from './components/OwnerDashboard';
import { SeoHead } from './components/SeoHead';
import { getTodayDateKey } from './components/VisitCalendar';
import { CITIES } from './data/cities';
import type { CityData, RegionFilter } from './types';
import {
  type CookieConsentChoice,
  getStoredCookieConsent,
  loadPublicRoutingConfig,
  persistCookieConsent,
  recordFunnelEvent,
  type StoredConsentState,
} from './utils/analytics';
import {
  formatPartnerAmount,
  getPartnerCurrency,
} from './utils/currency';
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

function findMatchingCities(query: string): CityData[] {
  const q = normalizeQuery(query);
  if (!q) return [];

  return CITIES.filter((city) => {
    const candidates = [
      city.name,
      city.country,
      city.landmark,
      ...city.searchAliases,
      ...city.attractions.map((a) => a.title),
    ];
    return candidates.some((c) => normalizeQuery(c).includes(q));
  });
}

function findExactOrBestCity(query: string): CityData | null {
  const q = normalizeQuery(query);
  if (!q) return null;

  const exact = CITIES.find((city) =>
    [city.name, ...city.searchAliases].some(
      (item) => normalizeQuery(item) === q
    )
  );
  if (exact) return exact;

  const partial = CITIES.find((city) =>
    [
      city.name,
      city.landmark,
      ...city.searchAliases,
      ...city.attractions.map((a) => a.title),
    ].some(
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

const LEGACY_ATTRACTION_REDIRECTS: Record<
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

export function App() {
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [focusAttractionId, setFocusAttractionId] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [showAllCities, setShowAllCities] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notAvailableNotice, setNotAvailableNotice] = useState<string | null>(null);
  const [highlightedCityId, setHighlightedCityId] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedDate] = useState<string>(getTodayDateKey);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);
  const [consentChoice, setConsentChoice] = useState<StoredConsentState>(() =>
    getStoredCookieConsent()
  );
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [ownerViewOpen, setOwnerViewOpen] = useState(false);
  const [routingConfigLoaded, setRoutingConfigLoaded] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const entryLoggedRef = useRef(false);
  const lastCityLoggedRef = useRef<string | null>(null);

  useEffect(() => {
    void loadPublicRoutingConfig().then(() => setRoutingConfigLoaded(true));
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const hash = window.location.hash;
      if (hash === '#owner') {
        setOwnerViewOpen(true);
        setSelectedCityId(null);
        return;
      }
      setOwnerViewOpen(false);

      if (hash.startsWith('#city/')) {
        const raw = hash.replace('#city/', '');
        const [slug, attrSlug] = raw.split('/');
        const redirected = attrSlug
          ? LEGACY_ATTRACTION_REDIRECTS[`${slug}/${attrSlug}`]
          : undefined;
        const resolvedSlug = redirected ? redirected.cityId : slug;
        const resolvedAttrSlug = redirected ? redirected.attractionId : attrSlug;
        const city = CITIES.find((c) => c.id === resolvedSlug);
        const validAttr =
          city &&
          resolvedAttrSlug &&
          city.attractions.some((a) => a.id === resolvedAttrSlug)
            ? resolvedAttrSlug
            : null;
        if (city) {
          const cleanPath = validAttr
            ? `/city/${encodeURIComponent(city.id)}/${encodeURIComponent(validAttr)}`
            : `/city/${encodeURIComponent(city.id)}`;
          window.history.replaceState(null, '', cleanPath);
        }
        setSelectedCityId(city ? city.id : null);
        setFocusAttractionId(validAttr);
        return;
      }

      const pathMatch = window.location.pathname.match(
        /^\/city\/([^/]+)(?:\/([^/]+))?\/?$/
      );
      if (pathMatch) {
        const slug = decodeURIComponent(pathMatch[1]);
        const attrSlug = pathMatch[2] ? decodeURIComponent(pathMatch[2]) : undefined;
        const redirected = attrSlug
          ? LEGACY_ATTRACTION_REDIRECTS[`${slug}/${attrSlug}`]
          : undefined;
        const resolvedSlug = redirected ? redirected.cityId : slug;
        const resolvedAttrSlug = redirected ? redirected.attractionId : attrSlug;
        const city = CITIES.find((c) => c.id === resolvedSlug);
        const validAttr =
          city &&
          resolvedAttrSlug &&
          city.attractions.some((a) => a.id === resolvedAttrSlug)
            ? resolvedAttrSlug
            : null;
        if (redirected && city && validAttr) {
          window.history.replaceState(
            null,
            '',
            `/city/${encodeURIComponent(city.id)}/${encodeURIComponent(validAttr)}`
          );
        }
        setSelectedCityId(city ? city.id : null);
        setFocusAttractionId(validAttr);
        return;
      }

      setSelectedCityId(null);
      setFocusAttractionId(null);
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

  const openCity = (cityId: string, attractionId?: string) => {
    const targetPath = attractionId
      ? `/city/${encodeURIComponent(cityId)}/${encodeURIComponent(attractionId)}`
      : `/city/${encodeURIComponent(cityId)}`;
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
    const targetPath = attractionId
      ? `/city/${encodeURIComponent(selectedCityId)}/${encodeURIComponent(attractionId)}`
      : `/city/${encodeURIComponent(selectedCityId)}`;
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setFocusAttractionId(attractionId);
  };

  const navigateHome = () => {
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.pushState(null, '', '/');
    }
    setSelectedCityId(null);
    setFocusAttractionId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    if (selectedCityId) {
      if (window.location.pathname !== '/' || window.location.hash) {
        window.history.pushState(null, '', '/');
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
    setNotAvailableNotice(null);
    setDropdownOpen(false);
    setSearchQuery(city.name);

    const nextRegion =
      regionFilter !== 'All' && regionFilter !== city.region ? 'All' : regionFilter;
    if (nextRegion !== regionFilter) {
      setRegionFilter('All');
    }

    const targetList =
      nextRegion === 'All'
        ? CITIES
        : CITIES.filter((c) => c.region === nextRegion);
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
      setNotAvailableNotice(null);
      return;
    }

    const match = findExactOrBestCity(trimmed);
    if (match) {
      scrollToCityCard(match);
    } else {
      setDropdownOpen(false);
      setNotAvailableNotice('City not available for the moment');
    }
  };

  const liveSuggestions = useMemo(
    () => findMatchingCities(searchQuery).slice(0, 6),
    [searchQuery]
  );

  const visibleCities = useMemo(() => {
    if (regionFilter === 'All') return CITIES;
    return CITIES.filter((c) => c.region === regionFilter);
  }, [regionFilter]);

  const displayedCities = useMemo(() => {
    if (showAllCities || visibleCities.length <= 12) return visibleCities;
    return visibleCities.slice(0, 12);
  }, [visibleCities, showAllCities]);

  const activeCity = useMemo(
    () => CITIES.find((c) => c.id === selectedCityId) || null,
    [selectedCityId]
  );

  const activeAttraction = useMemo(
    () =>
      activeCity && focusAttractionId
        ? activeCity.attractions.find((a) => a.id === focusAttractionId) || null
        : null,
    [activeCity, focusAttractionId]
  );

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

  const handleAcceptCookies = (choice: CookieConsentChoice) => {
    persistCookieConsent(choice);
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
      const city = CITIES.find((c) => c.id === ref.cityId);
      if (!city) return null;
      const attraction = city.attractions.find(
        (a) => a.id === `${ref.cityId}-${ref.slug}` || a.id.endsWith(ref.slug)
      );
      if (!attraction) return null;
      const partnerCurrency = getPartnerCurrency(city.region);
      const best = getAttractionLowestOffer(city, attraction, partnerCurrency);
      const startingPrice = best?.offer.priceEur ?? 0;
      return {
        city,
        attraction,
        shortName: ref.shortName,
        startingPrice,
        partnerCurrency,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [routingConfigLoaded]);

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
    <div className="min-h-screen bg-[#FAFAF9] text-[#0B132B]">
      <SeoHead activeCity={activeCity} activeAttraction={activeAttraction} />
      <Header
        selectedCityId={selectedCityId}
        onNavigateHome={navigateHome}
        onScrollToSection={scrollToSection}
      />

      {activeCity ? (
        <CityDetailView
          city={activeCity}
          selectedDate={selectedDate}
          focusAttractionId={focusAttractionId}
          onBack={navigateHome}
          onAttractionChange={handleAttractionRouteChange}
          onOpenLegal={setLegalModalTab}
        />
      ) : (
        <main>
          {/* Bright Vibrant Hero Section with Search Bar + Traveler Choice */}
          <section className="relative overflow-hidden bg-[#0055E6] text-white">
            <div className="absolute inset-0">
              <img
                src="/src/assets/images/hero_europe_travel_1796381221040.jpg"
                alt="Sunlit European landmark plaza with travelers"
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

            <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
              <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-200">
                <span>buysmarttickets.com</span>
                <span aria-hidden="true">·</span>
                <span>36 Top World Cities</span>
                <span aria-hidden="true">·</span>
                <span>Includes Every City’s Most Famous Attractions, Museums &amp; Events</span>
                <span aria-hidden="true">·</span>
                <span>Lowest Verified Ticket Prices</span>
              </div>

              <div className="max-w-3xl">
                <h1
                  className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
                  style={{ textWrap: 'balance' }}
                >
                  Skip-the-Line Museum Tickets &amp; Worldwide Attraction Passes at the Lowest Price.
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/95 sm:text-lg">
                  Pick your destination city first. Explore our researched, curated selection of skip-the-line museum tickets, top landmarks, live events, and worldwide attraction passes — with Fast-Track Entry, Audio Guide, or Guided Tour options at the lowest verified price.
                </p>

                {/* Primary Destination & Attraction Search Bar */}
                <div ref={searchContainerRef} className="relative mt-8 max-w-2xl">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
                  >
                    <div className="relative flex flex-1 items-center">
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
                          setNotAvailableNotice(null);
                          setDropdownOpen(true);
                        }}
                        placeholder="Search city or attraction (e.g. Rome, Paris, Colosseum, Acropolis)..."
                        aria-label="Search destination city or attraction"
                        className="min-h-[46px] w-full bg-transparent px-3 py-2.5 text-base font-semibold text-[#0B132B] placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setNotAvailableNotice(null);
                            setDropdownOpen(false);
                          }}
                          aria-label="Clear search"
                          className="mr-1 cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl bg-[#FF5A1F] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap shrink-0"
                    >
                      Find City
                    </button>
                  </form>

                  {notAvailableNotice && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950 shadow-md sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span>{notAvailableNotice}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setNotAvailableNotice(null);
                          setShowAllCities(true);
                          scrollToSection('cities-section');
                        }}
                        className="cursor-pointer text-left text-xs font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                      >
                        Browse all {CITIES.length} available cities ↓
                      </button>
                    </div>
                  )}

                  {dropdownOpen &&
                    searchQuery.trim().length > 0 &&
                    liveSuggestions.length > 0 &&
                    !notAvailableNotice && (
                      <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-[#0B132B] shadow-2xl">
                        <ul role="listbox" className="divide-y divide-slate-100">
                          {liveSuggestions.map((city) => (
                            <li key={city.id}>
                              <button
                                type="button"
                                onClick={() => scrollToCityCard(city)}
                                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <MapPin
                                    className="h-4 w-4 text-[#FF5A1F] shrink-0"
                                    aria-hidden="true"
                                  />
                                  <div>
                                    <div className="text-sm font-bold text-[#0B132B]">
                                      {city.name}{' '}
                                      <span className="font-normal text-slate-500">
                                        · {city.country}
                                      </span>
                                    </div>
                                    <div className="text-xs text-slate-500">
                                      {city.landmark}
                                    </div>
                                  </div>
                                </div>
                                <span className="text-xs font-bold text-[#0066FF] whitespace-nowrap">
                                  Jump to city ↓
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
                    1. Jump directly to a popular city below — 2. Pick available ticket types inside:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'athens', spot: 'Acropolis' },
                      { id: 'istanbul', spot: 'Hagia Sophia' },
                      { id: 'london', spot: 'Big Ben & Tower' },
                      { id: 'paris', spot: 'Eiffel & Louvre' },
                      { id: 'rome', spot: 'Colosseum & Vatican' },
                      { id: 'barcelona', spot: 'Sagrada Família' },
                      { id: 'new-york', spot: 'Empire State & Liberty' },
                      { id: 'tokyo', spot: 'Shibuya & TeamLab' },
                    ].map((item) => {
                      const city = CITIES.find((c) => c.id === item.id);
                      if (!city) return null;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => scrollToCityCard(city)}
                          className="cursor-pointer rounded-xl border border-white/30 bg-white/12 px-3.5 py-2 text-left text-white hover:border-white hover:bg-white hover:text-[#0F2B6B] transition-colors"
                        >
                          <div className="text-xs font-extrabold whitespace-nowrap">
                            {city.name}
                          </div>
                          <div className="text-[11px] opacity-85 whitespace-nowrap">
                            {item.spot}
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
            {/* Affiliate Disclosure Banner */}
            <aside
              aria-label="Affiliate disclosure"
              className="mb-8 flex flex-col gap-2 rounded-xl border border-blue-200 bg-blue-50/75 px-4 py-3 text-xs leading-relaxed text-slate-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>
                <strong className="text-[#0F2B6B]">Affiliate Disclosure:</strong>{' '}
                BuySmartTickets.com may earn a commission from qualifying bookings made through our official partner links, at <strong>no extra cost to you</strong>.
              </p>
              <button
                type="button"
                onClick={() => setLegalModalTab('disclaimer')}
                className="cursor-pointer self-start text-xs font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F] whitespace-nowrap sm:self-center"
              >
                Read full disclosure
              </button>
            </aside>

            <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
                  36 Top Tourist Cities Worldwide · Most Famous Attractions Included
                </p>
                <h2
                  className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Choose Your City for Skip-the-Line Museum Tickets &amp; Attraction Passes
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                  Open any destination below to view our researched must-see landmarks, skip-the-line museum tickets, events, and European attraction passes at the lowest verified price.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter cities by region"
                className="inline-flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 shrink-0"
              >
                {(
                  [
                    { id: 'All', label: `All (${CITIES.length})` },
                    { id: 'Europe', label: `Europe (${europeCount})` },
                    { id: 'Global', label: `Global (${globalCount})` },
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
                      className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#0F2B6B] text-white shadow-sm'
                          : 'text-slate-700 hover:text-[#0B132B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Responsive 36-City Cards Grid: 1 col mobile, 2 cols tablet, 3-4 cols desktop */}
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                      href={`/city/${city.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        openCity(city.id);
                      }}
                      className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066FF]"
                    >
                      <div className="relative h-52 w-full overflow-hidden">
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
                          <div className="text-xs font-semibold text-amber-300">
                            {String(city.rank).padStart(2, '0')} · {city.country}
                          </div>
                          <h3 className="font-display mt-0.5 text-2xl font-extrabold tracking-tight text-white">
                            {city.name}
                          </h3>
                          <p className="mt-0.5 truncate text-xs font-medium text-white/95">
                            {city.landmark}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <p className="text-xs leading-relaxed text-slate-600">
                          {city.tagline}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 font-mono text-xs font-extrabold text-[#0F2B6B] tabular-nums whitespace-nowrap">
                            From {formatPartnerAmount(lowestStartingPrice, partnerCurrency, Number.isInteger(lowestStartingPrice) ? 0 : 2)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5A1F] group-hover:text-[#0F2B6B] whitespace-nowrap">
                            <span>See Tickets &amp; Availability</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform group-hover:translate-x-1"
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
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-[#0F2B6B]/20 bg-white px-6 py-3 text-sm font-bold text-[#0F2B6B] shadow-sm transition-colors hover:border-[#0066FF] hover:bg-blue-50/70"
                >
                  <span>
                    {showAllCities
                      ? 'Show Less'
                      : `Show All Destinations (${visibleCities.length})`}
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
              <span>Official Partner Tickets</span>
              <span aria-hidden="true" className="text-[#FF5A1F]">•</span>
              <span>Instant Mobile Delivery</span>
              <span aria-hidden="true" className="text-[#FF5A1F]">•</span>
              <span>Free Cancellation</span>
            </div>

            <div className="border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
                Iconic Worldwide Landmarks · Priority Mobile Entry
              </p>
              <h2
                id="popular-attractions-heading"
                className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Most Popular Attractions
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                Jump straight to skip-the-line tickets for the world’s most visited monuments and landmarks.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {popularAttractions.map(({ city, attraction, shortName, startingPrice, partnerCurrency }) => (
                <article
                  key={attraction.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <LandmarkVisual city={city} className="h-full w-full" />
                    <div
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
                      <span className="truncate text-amber-300">
                        {city.name}, {city.country}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#0066FF]">
                          {city.name}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 shrink-0">
                          <Clock className="h-3 w-3 text-[#0066FF]" aria-hidden="true" />
                          <span>{attraction.durationBadge}</span>
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-base font-extrabold leading-snug text-[#0B132B]">
                        {shortName}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {attraction.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          From · per adult
                        </span>
                        <span className="font-mono text-base font-extrabold text-[#0F2B6B] tabular-nums">
                          {formatPartnerAmount(startingPrice, partnerCurrency, Number.isInteger(startingPrice) ? 0 : 2)}
                        </span>
                      </div>
                      <a
                        href={`/city/${city.id}/${attraction.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          openCity(city.id, attraction.id);
                        }}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#FF5A1F] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E04812] whitespace-nowrap shrink-0"
                      >
                        Book Tickets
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
            <div className="rounded-2xl bg-gradient-to-r from-[#0F2B6B] via-[#0055E6] to-[#0077FF] p-8 text-white sm:p-12">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Your Choice, Lowest Price
                </p>
                <h2
                  className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  How BuySmartTickets Works for Travelers
                </h2>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-xl border border-white/20 bg-white/10 p-6">
                  <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                    01.
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold">
                    Pick Your Destination City First
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                    Search or select any of our 36 top tourist cities worldwide to view its most famous landmarks, museums, events, and passes.
                  </p>
                </div>

                <div className="rounded-xl border border-white/20 bg-white/10 p-6">
                  <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                    02.
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold">
                    Pick Your Date, Ticket Type &amp; Guests
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                    Choose your visit date, select Skip-the-Line Fast-Track, Audio Guide, or Live Guided Tour (Standard Adult Tickets), and set the number of adults.
                  </p>
                </div>

                <div className="rounded-xl border border-white/20 bg-white/10 p-6">
                  <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                    03.
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold">
                    Book Directly on Partner Sites
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                    Click Continue to Payment to open our top-selected, lowest-price partner checkout directly in a new tab with Card, Apple Pay, Google Pay, or PayPal and instant QR delivery.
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
          consentChoice === null || cookieSettingsOpen
            ? 'pb-44 sm:pb-32 lg:pb-24'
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
                <strong>Affiliate Disclosure:</strong> BuySmartTickets.com may earn a commission from qualifying bookings made through partner links on this site at no extra cost to you.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                <strong>Legal Disclaimer:</strong> BuySmartTickets.com operates exclusively as an independent affiliate curation and referral website. We do not organize events, operate tours, or process payments directly. Full legal and operational responsibility for event organization, attraction entry, ticket fulfillment, and refunds rests solely with the authorized third-party ticket provider handling checkout.
              </p>

              {/* Official Support Contact & Ticket Modification Clarification */}
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
                  <div>
                    <p>
                      Need help or have partnership inquiries? Contact us at{' '}
                      <a
                        href="mailto:support@buysmarttickets.com"
                        className="font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                      >
                        support@buysmarttickets.com
                      </a>{' '}
                      — We respond within 24 hours.
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      For existing ticket modifications or cancellations, please contact the booking provider listed on your confirmation voucher.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 md:items-end">
              <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Lowest-Price First
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#0F2B6B]">
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  Instant Mobile Entry
                </span>
              </div>

              <nav
                aria-label="Legal and compliance policies"
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-[#0F2B6B] md:justify-end"
              >
                <button
                  type="button"
                  onClick={() => setLegalModalTab('disclaimer')}
                  className="cursor-pointer underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  Legal Disclaimer
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('privacy')}
                  className="cursor-pointer underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  Privacy Policy (GDPR)
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('cookies')}
                  className="cursor-pointer underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  Cookie Policy
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('terms')}
                  className="cursor-pointer underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  Terms of Use
                </button>
                <button
                  type="button"
                  onClick={() => setCookieSettingsOpen(true)}
                  className="cursor-pointer underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  Cookie Settings
                </button>
              </nav>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-400">
            © 2026 BuySmartTickets.com · All rights reserved · 36 Destinations Worldwide
          </div>
        </div>
      </footer>

      <CookieConsentGate
        open={consentChoice === null || cookieSettingsOpen}
        onAccept={handleAcceptCookies}
        onOpenLegal={setLegalModalTab}
      />

      <LegalModal
        activeTab={legalModalTab}
        onSelectTab={setLegalModalTab}
        onClose={() => setLegalModalTab(null)}
      />
    </div>
  );
}

export default App;
