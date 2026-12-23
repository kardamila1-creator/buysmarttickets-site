import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { resolveBestBookingOption } from '../config/affiliatePartners';
import { CITIES } from '../data/cities';
import { DEFAULT_FLEXIBLE_HOURS } from '../data/cityHelpers';
import {
  AttractionBookingGuide,
  AttractionCardBanner,
  getIndicativeDisclaimer,
  getNextDestinationHeading,
  getStickyLiveRatesCta,
  IndicativePriceDisplay,
} from './AttractionBookingGuide';
import { EN_UI, formatTemplate } from '../i18n';
import { buildLocalizedPath } from '../i18n/routing';
import { LOCALE_META, type LocaleCode, type LocaleUi } from '../i18n/types';
import type {
  AttractionCategory,
  AttractionItem,
  CityData,
  EvaluatedOffer,
  TicketOptionTier,
} from '../types';
import { recordFunnelEvent } from '../utils/analytics';
import { trackGa4AffiliateCheckoutClick } from '../utils/ga4';
import {
  CURRENCY_OPTIONS,
  type DisplayCurrency,
  type ExchangeRates,
  fetchDailyExchangeRates,
  formatApproxConverted,
  formatDisplayPrice,
  formatPartnerAmount,
  getCachedOrDefaultExchangeRates,
  getPartnerCurrency,
  readSavedDisplayCurrency,
  toEurForAnalytics,
  writeSavedDisplayCurrency,
} from '../utils/currency';
import {
  buildGetYourGuideFallbackUrl,
  buildPartnerCheckoutUrl,
  isGenericCityOrHomepageUrl,
} from '../utils/partnerRouting';
import {
  evaluateOffers,
  getAttractionLowestOffer,
  getAttractionOptions,
  getCityLowestStartingPrice,
  getPublicRoutingConfig,
  isSearchFallbackUrl,
} from '../utils/routing';
import {
  buildAttractionFaqItems,
  buildCityFaqItems,
  formatAttractionHeadlineName,
  stripTrailingAttractionModifiers,
} from '../utils/seo';
import { LandmarkVisual } from './LandmarkArtwork';
import {
  OfficialPartnerHeroPill,
  OrderSummaryTrustCard,
} from './PartnerTrustBadges';
import ProductFaq from './ProductFaq';
import { SafeParenText } from './SafeParenText';
import { SeoHead } from './SeoHead';
import { GetYourGuideWidget } from './GetYourGuideWidget';
import {
  hasRaynaDubaiPromo,
  RaynaPromoPill,
} from './RaynaPromoPill';
import {
  formatReadableDate,
  formatShortDate,
  MonthCalendarGrid,
  parseLocalDateKey,
  toLocalDateKey,
} from './VisitCalendar';

interface CityDetailViewProps {
  city: CityData;
  locale?: LocaleCode;
  ui?: LocaleUi;
  rawAttractionsById?: Record<string, { title: string; subtitle: string }>;
  selectedDate: string;
  focusAttractionId?: string | null;
  displayCurrency?: DisplayCurrency;
  exchangeRates?: ExchangeRates;
  onChangeDisplayCurrency?: (currency: DisplayCurrency) => void;
  onBack: () => void;
  onSelectCity?: (cityId: string) => void;
  onAttractionChange?: (attractionId: string | null) => void;
}

const CATEGORIES: Array<'All' | AttractionCategory> = [
  'All',
  'Skip-the-Line',
  'Museums',
  'Events & Tours',
  'City Passes',
];

function toMinutesOfDay(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function isMultiDayValidity(duration: string): boolean {
  const lower = duration.toLowerCase();
  return (
    (lower.includes('day') &&
      !lower.includes('full day') &&
      !lower.includes('half day')) ||
    lower.includes('48 hours') ||
    lower.includes('72 hours') ||
    lower.includes('year')
  );
}

export interface SlotAvailabilityItem {
  slot: string;
  available: boolean;
}

function isFlexibleUnavailableOnDate(
  attraction: AttractionItem,
  dateKey: string,
  now: Date,
  intlLocale: string,
  modalLabels: LocaleUi['modal']
): { available: boolean; reason?: string } {
  const dateObj = parseLocalDateKey(dateKey);
  const weekday = dateObj.getDay();
  if (attraction.closedWeekdays?.includes(weekday)) {
    const dayName = dateObj.toLocaleDateString(intlLocale, { weekday: 'long' });
    return {
      available: false,
      reason: formatTemplate(modalLabels.closedWeekdayReason, { dayName }),
    };
  }
  if (attraction.unavailableDates?.includes(dateKey)) {
    return { available: false, reason: modalLabels.soldOutDateReason };
  }
  const lastEntry =
    attraction.openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;
  const todayKey = toLocalDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const durationKey = attraction.rawDuration || attraction.duration;
  if (
    dateKey === todayKey &&
    !isMultiDayValidity(durationKey) &&
    nowMinutes >= toMinutesOfDay(lastEntry)
  ) {
    return {
      available: false,
      reason: formatTemplate(modalLabels.lastEntryPassedReason, { lastEntry }),
    };
  }
  return { available: true };
}

function findNextAvailableFlexibleDate(
  attraction: AttractionItem,
  fromDateKey: string,
  now: Date,
  intlLocale: string,
  modalLabels: LocaleUi['modal']
): string {
  const base = parseLocalDateKey(fromDateKey);
  for (let offset = 1; offset <= 14; offset++) {
    const candidate = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + offset
    );
    const key = toLocalDateKey(candidate);
    if (
      isFlexibleUnavailableOnDate(attraction, key, now, intlLocale, modalLabels)
        .available
    ) {
      return key;
    }
  }
  const fallback = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + 1
  );
  return toLocalDateKey(fallback);
}

function getDateAvailabilitySummary(
  attraction: AttractionItem,
  dateKey: string,
  baseAvailability: 'Available' | 'Selling Fast',
  now: Date,
  intlLocale: string,
  modalLabels: LocaleUi['modal']
): {
  statusText: string;
  isSellingFast: boolean;
  slots: SlotAvailabilityItem[];
  availableSlots: string[];
  allPassedToday: boolean;
  flexibleAvailable: boolean;
  flexibleUnavailableReason?: string;
} {
  if (attraction.entryMode === 'flexible') {
    const openUntil =
      attraction.openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;
    const lastEntry =
      attraction.openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;
    const flexCheck = isFlexibleUnavailableOnDate(
      attraction,
      dateKey,
      now,
      intlLocale,
      modalLabels
    );
    const isSellingFast = baseAvailability === 'Selling Fast' || !flexCheck.available;
    return {
      statusText: flexCheck.available
        ? formatTemplate(modalLabels.flexibleEntryStatus, { openUntil, lastEntry })
        : modalLabels.noAvailabilityDate,
      isSellingFast,
      slots: [],
      availableSlots: [],
      allPassedToday: false,
      flexibleAvailable: flexCheck.available,
      flexibleUnavailableReason: flexCheck.reason,
    };
  }

  const dateObj = parseLocalDateKey(dateKey);
  const todayKey = toLocalDateKey(now);
  const isToday = dateKey === todayKey;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const dayOfWeek = dateObj.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
  const isHighDemand =
    isWeekend ||
    baseAvailability === 'Selling Fast' ||
    attraction.category === 'Skip-the-Line';

  // Rule 2: Always hide time slots that have already passed for today's date
  const visibleTimeSlots = isToday
    ? attraction.timeSlots.filter((slot) => toMinutesOfDay(slot) > nowMinutes)
    : attraction.timeSlots;

  const idSeed = attraction.id
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const hash = dateObj.getDate() + dateObj.getMonth() * 31 + idSeed;

  const unavailableSet = new Set<string>(attraction.unavailableSlots || []);
  const totalCount = attraction.timeSlots.length;

  if (totalCount >= 4) {
    if (isWeekend) {
      unavailableSet.add(attraction.timeSlots[hash % totalCount]);
      if (attraction.category === 'Skip-the-Line' && totalCount >= 5) {
        unavailableSet.add(attraction.timeSlots[(hash + 2) % totalCount]);
      }
    } else if (
      attraction.category === 'Skip-the-Line' ||
      baseAvailability === 'Selling Fast' ||
      hash % 3 === 0
    ) {
      unavailableSet.add(attraction.timeSlots[hash % totalCount]);
    }
  }

  if (
    isToday &&
    visibleTimeSlots.length >= 2 &&
    (attraction.category === 'Skip-the-Line' || isWeekend) &&
    !visibleTimeSlots.some((slot) => unavailableSet.has(slot))
  ) {
    unavailableSet.add(visibleTimeSlots[0]);
  }

  const slots: SlotAvailabilityItem[] = visibleTimeSlots.map((slot) => ({
    slot,
    available: !unavailableSet.has(slot),
  }));

  const availableSlots = slots
    .filter((item) => item.available)
    .map((item) => item.slot);
  const soldOutCount = slots.length - availableSlots.length;
  const isSellingFast = isHighDemand || soldOutCount > 0;
  const allPassedToday = isToday && slots.length === 0;
  const noOpenSlots = availableSlots.length === 0;
  const shortDate = formatShortDate(dateKey, intlLocale);
  const soldOutSuffix =
    soldOutCount > 0
      ? formatTemplate(modalLabels.soldOutSuffix, { count: soldOutCount })
      : '';

  return {
    statusText: allPassedToday
      ? formatTemplate(modalLabels.noSlotsRemainingTodayBadge, { date: shortDate })
      : noOpenSlots
        ? formatTemplate(modalLabels.soldOutOnBadge, { date: shortDate })
        : isSellingFast
          ? formatTemplate(modalLabels.sellingFastBadge, {
              date: shortDate,
              open: availableSlots.length,
              soldOutSuffix,
            })
          : formatTemplate(modalLabels.availableSlotsBadge, {
              date: shortDate,
              open: availableSlots.length,
            }),
    isSellingFast: isSellingFast || noOpenSlots,
    slots,
    availableSlots,
    allPassedToday,
    flexibleAvailable: true,
  };
}

export const CityDetailView: React.FC<CityDetailViewProps> = ({
  city,
  locale = 'en',
  ui = EN_UI,
  rawAttractionsById,
  selectedDate,
  focusAttractionId,
  displayCurrency: controlledDisplayCurrency,
  exchangeRates: controlledExchangeRates,
  onChangeDisplayCurrency,
  onBack,
  onSelectCity,
  onAttractionChange,
}) => {
  const intlLocale = LOCALE_META[locale].intlLocale;
  const [categoryFilter, setCategoryFilter] = useState<'All' | AttractionCategory>(
    'All'
  );
  const [attractionSearch, setAttractionSearch] = useState('');
  const [activeModalAttractionId, setActiveModalAttractionId] = useState<string | null>(
    () =>
      focusAttractionId &&
      city.attractions.some((a) => a.id === focusAttractionId)
        ? focusAttractionId
        : null
  );
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [cardDates, setCardDates] = useState<Record<string, string>>({});
  const [cardGuests, setCardGuests] = useState<Record<string, number>>({});
  const [isModalCalendarOpen, setIsModalCalendarOpen] = useState(false);
  const [openedPartners, setOpenedPartners] = useState<Record<string, string>>({});
  const [redirectPending, setRedirectPending] = useState<{
    partnerName: string;
    url: string;
    price: string;
    secondsLeft: number;
    ready: boolean;
  } | null>(null);
  const redirectLinkRef = useRef<HTMLAnchorElement | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  const partnerCurrency = getPartnerCurrency(city.region);
  const [localDisplayCurrency, setLocalDisplayCurrency] =
    useState<DisplayCurrency>(() => readSavedDisplayCurrency('EUR'));
  const [localExchangeRates, setLocalExchangeRates] = useState<ExchangeRates>(
    () => getCachedOrDefaultExchangeRates()
  );

  const displayCurrency = controlledDisplayCurrency ?? localDisplayCurrency;
  const exchangeRates = controlledExchangeRates ?? localExchangeRates;

  const handleDisplayCurrencyChange = (nextCurrency: DisplayCurrency) => {
    setLocalDisplayCurrency(nextCurrency);
    writeSavedDisplayCurrency(nextCurrency);
    onChangeDisplayCurrency?.(nextCurrency);
  };

  useEffect(() => {
    if (controlledExchangeRates) return;
    let active = true;
    fetchDailyExchangeRates().then((nextRates) => {
      if (active) {
        setLocalExchangeRates(nextRates);
      }
    });
    return () => {
      active = false;
    };
  }, [controlledExchangeRates]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const todayKey = useMemo(() => toLocalDateKey(now), [now]);
  const tomorrowKey = useMemo(() => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return toLocalDateKey(d);
  }, [now]);

  useEffect(() => {
    setCategoryFilter('All');
    setAttractionSearch('');
    setOpenedPartners({});
    setCardDates({});
    setCardGuests({});
    setIsModalCalendarOpen(false);
  }, [city.id]);

  useEffect(() => {
    if (
      focusAttractionId &&
      city.attractions.some((a) => a.id === focusAttractionId)
    ) {
      setActiveModalAttractionId(focusAttractionId);
      setIsModalCalendarOpen(false);
    } else {
      setActiveModalAttractionId(null);
      setIsModalCalendarOpen(false);
    }
  }, [city.attractions, focusAttractionId]);

  useEffect(() => {
    if (!redirectPending || redirectPending.ready) return;
    const tick = window.setTimeout(() => {
      setRedirectPending((prev) => {
        if (!prev || prev.ready) return prev;
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        return { ...prev, secondsLeft: 0, ready: true };
      });
    }, 1000);
    return () => window.clearTimeout(tick);
  }, [redirectPending]);

  useEffect(() => {
    if (!redirectPending?.ready) return;
    redirectLinkRef.current?.click();
    const closeTimer = window.setTimeout(() => {
      setRedirectPending(null);
    }, 600);
    return () => window.clearTimeout(closeTimer);
  }, [redirectPending?.ready]);

  useEffect(() => {
    if (!redirectPending) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRedirectPending(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [redirectPending]);

  const openAttractionModal = (attractionId: string) => {
    setIsModalCalendarOpen(false);
    setRedirectPending(null);
    setActiveModalAttractionId(attractionId);
    onAttractionChange?.(attractionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAttractionModal = () => {
    setIsModalCalendarOpen(false);
    setRedirectPending(null);
    setActiveModalAttractionId(null);
    onAttractionChange?.(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<'All' | AttractionCategory, number> = {
      All: city.attractions.length,
      'Skip-the-Line': 0,
      Museums: 0,
      'Events & Tours': 0,
      'City Passes': 0,
    };
    for (const item of city.attractions) {
      counts[item.category] += 1;
    }
    return counts;
  }, [city.attractions]);

  const filteredAttractions = useMemo(() => {
    const q = attractionSearch
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    return city.attractions.filter((a) => {
      if (categoryFilter !== 'All' && a.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const rawEn = rawAttractionsById?.[a.id];
      const localizedCat = ui.cityDetail.categories[a.category] || a.category;
      const haystack =
        `${a.title} ${a.subtitle} ${a.description} ${a.category} ${localizedCat} ${rawEn?.title || ''} ${rawEn?.subtitle || ''}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(q);
    });
  }, [city.attractions, categoryFilter, attractionSearch, rawAttractionsById, ui.cityDetail.categories]);

  const handleAffiliateClick = (
    attraction: AttractionItem,
    offerEval: EvaluatedOffer,
    optionTier: TicketOptionTier,
    guestCount: number,
    visitDate: string
  ) => {
    setOpenedPartners((prev) => ({
      ...prev,
      [attraction.id]: offerEval.partner.name,
    }));

    const partnerOrderAmount = offerEval.offer.priceEur * guestCount;
    const estOrder = toEurForAnalytics(partnerOrderAmount, partnerCurrency);
    const commissionPct =
      typeof offerEval.partner.commissionPct === 'number' &&
      Number.isFinite(offerEval.partner.commissionPct)
        ? offerEval.partner.commissionPct
        : 0;
    const cookieDays =
      typeof offerEval.partner.cookieDays === 'number' &&
      Number.isFinite(offerEval.partner.cookieDays)
        ? offerEval.partner.cookieDays
        : 0;
    const estCommission = Number(
      ((estOrder * commissionPct) / 100).toFixed(2)
    );
    const preferredMethod = offerEval.partner.paymentMethods[0] || 'card';

    trackGa4AffiliateCheckoutClick({
      attractionName: attraction.title,
      attractionId: attraction.id,
      cityName: city.name,
      cityId: city.id,
      language: locale,
      visitDate,
      ticketCount: guestCount,
      partnerName: offerEval.partner.name,
      optionLabel: optionTier.label,
      estimatedOrderEur: estOrder,
      currency: partnerCurrency,
    });

    void recordFunnelEvent({
      eventType: 'cookie_transferred',
      cityId: city.id,
      region: city.region,
      attractionId: attraction.id,
      category: attraction.category,
      optionTierId: optionTier.id,
      partnerId: offerEval.partner.id,
      paymentMethod: preferredMethod,
      guests: guestCount,
      estimatedOrderEur: estOrder,
      estimatedCommissionEur: estCommission,
      cookieDays,
      subId: `${city.id}_${attraction.id}_${optionTier.id}`,
    });
  };

  const cityStartingPrice = useMemo(
    () => getCityLowestStartingPrice(city, partnerCurrency),
    [city, partnerCurrency]
  );

  const cityFaqItems = useMemo(
    () =>
      buildCityFaqItems({
        locale,
        city,
        formattedStartingPrice: formatPartnerAmount(
          cityStartingPrice,
          partnerCurrency,
          Number.isInteger(cityStartingPrice) ? 0 : 2
        ),
      }),
    [locale, city, cityStartingPrice, partnerCurrency]
  );

  const otherPopularCities = useMemo(() => {
    return CITIES.filter((c) => c.id !== city.id)
      .slice(0, 4);
  }, [city.id]);

  const modalAttraction = useMemo(
    () =>
      activeModalAttractionId
        ? city.attractions.find((a) => a.id === activeModalAttractionId) ?? null
        : null,
    [city.attractions, activeModalAttractionId]
  );

  const renderAttractionPage = () => {
    if (!modalAttraction) return null;

    const attraction = modalAttraction;
    const optionTiers = getAttractionOptions(attraction, ui.modal.options);
    const activeOptionId = selectedOptions[attraction.id] || optionTiers[0].id;
    const activeOption =
      optionTiers.find((opt) => opt.id === activeOptionId) || optionTiers[0];

    const rawDate = cardDates[attraction.id] || selectedDate;
    const activeDate = rawDate < todayKey ? tomorrowKey : rawDate;
    const cardGuestCount = cardGuests[attraction.id] ?? 1;
    const isFlexible = attraction.entryMode === 'flexible';
    const openUntil =
      attraction.openingHours?.openUntil ?? DEFAULT_FLEXIBLE_HOURS.openUntil;
    const lastEntry =
      attraction.openingHours?.lastEntry ?? DEFAULT_FLEXIBLE_HOURS.lastEntry;

    const baseAvailability = attraction.offers[0]?.availability || 'Available';
    const dateAvailability = getDateAvailabilitySummary(
      attraction,
      activeDate,
      baseAvailability,
      now,
      intlLocale,
      ui.modal
    );
    const storedSlot = selectedSlots[attraction.id];
    const activeSlot = isFlexible
      ? undefined
      : storedSlot && dateAvailability.availableSlots.includes(storedSlot)
        ? storedSlot
        : dateAvailability.availableSlots[0];

    const canonicalCity = CITIES.find((c) => c.id === city.id);
    const canonicalAttraction = canonicalCity?.attractions.find(
      (a) => a.id === attraction.id
    );
    const canonicalCityName = canonicalCity?.name || city.name;
    const canonicalEnglishTitle =
      rawAttractionsById?.[attraction.id]?.title ||
      canonicalAttraction?.title ||
      attraction.title;
    const canonicalOptionTiers = getAttractionOptions(
      { ...attraction, options: undefined },
      EN_UI.modal.options
    );
    const getCanonicalOptionLabel = (tier: TicketOptionTier): string | undefined => {
      const matchedEnglish = canonicalOptionTiers.find((opt) => opt.id === tier.id);
      if (matchedEnglish) return matchedEnglish.label;
      return locale === 'en' ? tier.label : undefined;
    };
    const canonicalOptionLabel = getCanonicalOptionLabel(activeOption);

    const evaluated = evaluateOffers(
      attraction.offers,
      city.id,
      attraction.id,
      activeOption,
      activeDate,
      cardGuestCount,
      'card',
      activeSlot,
      partnerCurrency,
      locale,
      canonicalEnglishTitle,
      canonicalCityName,
      displayCurrency,
      canonicalOptionLabel
    );
    const winner = evaluated.find((item) => item.isSmartPick) ?? evaluated[0];
    if (!winner) return null;

    const resolvedModalBooking = resolveBestBookingOption(
      evaluated.map((item) => ({
        partnerId: item.partner.id,
        price: item.offer.priceEur,
        url: item.affiliateDeepLink,
      })),
      canonicalEnglishTitle,
      canonicalCityName
    );

    const lowestAdultEval = getAttractionLowestOffer(
      city,
      attraction,
      partnerCurrency,
      locale
    );
    const startingPerAdult = lowestAdultEval?.offer.priceEur ?? winner.offer.priceEur;
    const formattedStartingPrice = formatDisplayPrice(
      startingPerAdult,
      partnerCurrency,
      displayCurrency,
      exchangeRates,
      intlLocale,
      displayCurrency === partnerCurrency && Number.isInteger(startingPerAdult)
        ? 0
        : undefined
    );
    const hasDubaiRaynaPromo = hasRaynaDubaiPromo(city.id, attraction);
    const isUnavailableAttraction = attraction.urlStatus === 'unavailable';
    const isExclusiveRaynaDubai =
      city.id === 'dubai' &&
      attraction.offers.length > 0 &&
      attraction.offers.every((offer) => offer.partnerId === 'raynatours');
    const replacedAwayFromGyg = Boolean(
      attraction.preferredPartnerId &&
        attraction.preferredPartnerId !== 'getyourguide' &&
        attraction.offers.some(
          (o) =>
            o.partnerId === 'getyourguide' &&
            (o.urlStatus === 'expired' || o.urlStatus === 'unavailable')
        )
    );
    const showGetYourGuideWidget =
      !isExclusiveRaynaDubai &&
      !isUnavailableAttraction &&
      attraction.widgetStatus !== 'broken' &&
      !replacedAwayFromGyg;

    const totalNumeric = Number(
      (winner.offer.priceEur * cardGuestCount).toFixed(2)
    );
    const formattedTotalPrice = formatPartnerAmount(
      totalNumeric,
      partnerCurrency
    );
    const priceFromLabel =
      ui.modal.priceFromLabel || EN_UI.modal.priceFromLabel || 'From';
    const finalPricePartnerNote =
      ui.modal.finalPricePartnerNote ||
      EN_UI.modal.finalPricePartnerNote ||
      'Final price is confirmed on the official partner checkout based on your selected date & availability.';
    const hasDiscount = Boolean(
      winner.offer.originalPriceEur &&
        winner.offer.originalPriceEur > winner.offer.priceEur
    );
    const originalTotal =
      hasDiscount && winner.offer.originalPriceEur
        ? formatPartnerAmount(
            winner.offer.originalPriceEur * cardGuestCount,
            partnerCurrency
          )
        : null;
    const supportsConcessionNotice =
      attraction.category === 'Skip-the-Line' ||
      attraction.category === 'Museums';
    const revealedPartnerName = openedPartners[attraction.id];
    const nextFlexibleDateKey = isFlexible
      ? findNextAvailableFlexibleDate(
          attraction,
          activeDate,
          now,
          intlLocale,
          ui.modal
        )
      : tomorrowKey;
    const adultWord =
      cardGuestCount === 1 ? ui.modal.adultSingular : ui.modal.adultPlural;

    const headlineText = formatAttractionHeadlineName(
      attraction.title,
      locale,
      ui.seo.ticketsSuffix
    );
    const coreAttractionName = stripTrailingAttractionModifiers(attraction.title);
    const attractionFaqs = buildAttractionFaqItems({
      locale,
      city,
      attraction,
      formattedStartingPrice,
    });
    const relatedAttractions = [
      ...city.attractions.filter(
        (item) => item.id !== attraction.id && item.category === attraction.category
      ),
      ...city.attractions.filter(
        (item) => item.id !== attraction.id && item.category !== attraction.category
      ),
    ].slice(0, 6);

    const homeHref = buildLocalizedPath(locale);
    const cityHref = buildLocalizedPath(locale, city.id);

    return (
      <main className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAF9]">
        <SeoHead
          activeCity={city}
          activeAttraction={attraction}
          locale={locale}
          ui={ui}
        />

        {/* Sticky Attraction Breadcrumb & Back Bar */}
        <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600"
            >
              <a
                href={homeHref}
                onClick={(e) => {
                  e.preventDefault();
                  onBack();
                }}
                className="inline-flex min-h-[36px] items-center rounded-md px-1.5 text-[#0F2B6B] hover:text-[#0066FF] hover:underline"
              >
                <SafeParenText text={ui.seo.breadcrumbHome} />
              </a>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <a
                href={cityHref}
                onClick={(e) => {
                  e.preventDefault();
                  closeAttractionModal();
                }}
                className="inline-flex min-h-[36px] items-center rounded-md px-1.5 text-[#0F2B6B] hover:text-[#0066FF] hover:underline"
              >
                <SafeParenText text={city.name} />
              </a>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span
                aria-current="page"
                className="truncate font-bold text-slate-800"
              >
                <SafeParenText text={coreAttractionName} />
              </span>
            </nav>

            <a
              href={cityHref}
              onClick={(e) => {
                e.preventDefault();
                closeAttractionModal();
              }}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50 transition-colors sm:self-auto"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <SafeParenText
                  text={formatTemplate(ui.cityDetail.backToCityBtn, { city: city.name })}
                />
              </span>
            </a>
          </div>
        </div>

        {/* Dedicated Attraction Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0F2B6B] via-[#0055E6] to-[#0088FF] text-white">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
            <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-8">
              <div className="flex min-w-0 flex-col justify-center lg:col-span-7">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-semibold">
                  <span className="text-amber-300 wrap-break-word">
                    {city.name}, {city.country}
                  </span>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="text-white/95 wrap-break-word">
                    <SafeParenText text={ui.cityDetail.categories[attraction.category]} />
                  </span>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="text-emerald-200 wrap-break-word">
                    <SafeParenText text={attraction.entryType} />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/25 bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
                    <Clock className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                    <SafeParenText text={attraction.suggestedDuration} />
                  </span>
                </div>

                <h1
                  className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white wrap-break-word sm:text-4xl lg:text-[2.75rem]"
                  style={{ textWrap: 'balance' }}
                >
                  <SafeParenText text={headlineText} />
                </h1>

                <OfficialPartnerHeroPill
                  label={ui.modal.officialBookingPartnerLabel}
                />

                <p className="mt-3 text-sm font-bold text-amber-200 wrap-break-word sm:text-base">
                  <SafeParenText text={attraction.subtitle} />
                </p>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/95 wrap-break-word sm:text-base">
                  <SafeParenText text={attraction.description} />
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-xs font-semibold text-white/95 sm:mt-5 sm:text-sm">
                  <IndicativePriceDisplay
                    priceAmount={startingPerAdult}
                    partnerCurrency={partnerCurrency}
                    displayCurrency={displayCurrency}
                    exchangeRates={exchangeRates}
                    locale={locale}
                    intlLocale={intlLocale}
                    variant="hero"
                  />
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <SafeParenText text={ui.modal.trustInstantTicket} />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <SafeParenText text={ui.modal.trustOfficialCheckout} />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                    <SafeParenText text={ui.modal.trustFreeCancellation} />
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/25 shadow-xl bg-slate-900/20">
                  {attraction.image ? (
                    <img
                      src={attraction.image}
                      alt={attraction.title}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <LandmarkVisual city={city} className="h-full w-full" priority />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: Ticket Options & Prices (Interactive Configurator) */}
        <section
          id="ticket-options"
          aria-labelledby="attraction-ticket-options-heading"
          className="mx-auto max-w-7xl scroll-mt-32 px-4 py-6 sm:px-6 lg:px-8 lg:py-9"
        >
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="attraction-ticket-options-heading"
              className="font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl lg:text-3xl"
            >
              <SafeParenText text={ui.cityDetail.ticketOptionsHeading} />
            </h2>
            {supportsConcessionNotice && (
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-500 max-w-2xl">
                <Info className="mt-0.5 h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                <span>
                  <SafeParenText text={ui.modal.concessionNotice} />
                </span>
              </p>
            )}
          </div>

          <AttractionBookingGuide
            cityId={city.id}
            attraction={attraction}
            locale={locale}
            intlLocale={intlLocale}
            displayCurrency={displayCurrency}
            partnerCurrency={partnerCurrency}
            exchangeRates={exchangeRates}
            startingPrice={startingPerAdult}
            canonicalEnglishTitle={canonicalEnglishTitle}
            canonicalCityName={canonicalCityName}
            directProductUrl={
              canonicalAttraction?.directProductUrl ||
              attraction.directProductUrl
            }
            hasDubaiRaynaPromo={hasDubaiRaynaPromo}
            onPrimaryClick={(_url, selectedPartnerId) => {
              const targetEval =
                (selectedPartnerId &&
                  evaluated.find(
                    (item) => item.partner.id === selectedPartnerId
                  )) ||
                evaluated.find((item) => item.partner.id === 'getyourguide') ||
                winner;
              handleAffiliateClick(
                attraction,
                targetEval,
                activeOption,
                1,
                activeDate
              );
            }}
          />
        </section>

        {/* Live GetYourGuide Automatic Activity Widget */}
        {showGetYourGuideWidget && (
          <GetYourGuideWidget
            key={attraction.id}
            attractionId={attraction.id}
            canonicalEnglishTitle={canonicalEnglishTitle}
            canonicalEnglishCity={canonicalCityName}
            locale={locale}
            currency={displayCurrency}
            partnerId={(() => {
              const gygCode = getPublicRoutingConfig().trackingCodes.getyourguide?.trim();
              return gygCode && !/^bst_/i.test(gygCode) ? gygCode : 'JZDJSIG';
            })()}
            hidden={!showGetYourGuideWidget}
          />
        )}

        {/* SECTION 2: Why Book Skip-the-Line Tickets */}
        <section
          aria-labelledby="why-book-attraction-heading"
          className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
            <h2
              id="why-book-attraction-heading"
              className="font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
            >
              <SafeParenText
                text={formatTemplate(ui.cityDetail.whyBookHeading, {
                  attraction: coreAttractionName,
                })}
              />
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ui.cityDetail.whyBookPoints.map((point) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-slate-200/80 bg-[#FAFAF9] p-4"
                >
                  <h3 className="font-display text-sm font-bold text-[#0F2B6B]">
                    <SafeParenText text={point.title} />
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    <SafeParenText text={point.body} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: Visitor Information & Tips */}
        <section
          aria-labelledby="visitor-info-heading"
          className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/55 p-5 sm:p-8">
            <h2
              id="visitor-info-heading"
              className="font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
            >
              <SafeParenText text={ui.cityDetail.visitorInfoHeading} />
            </h2>
            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-blue-100 bg-white p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#0066FF]">
                  {ui.cityDetail.visitorInfoLocationLabel}
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0B132B]">
                  {city.name}, {city.country}
                </dd>
              </div>
              <div className="rounded-xl border border-blue-100 bg-white p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#0066FF]">
                  {ui.cityDetail.visitorInfoEntryLabel}
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0B132B]">
                  <SafeParenText text={attraction.entryType} />
                </dd>
              </div>
              <div className="rounded-xl border border-blue-100 bg-white p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#0066FF]">
                  {ui.cityDetail.visitorInfoDurationLabel}
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0B132B]">
                  <SafeParenText text={attraction.suggestedDuration} />
                </dd>
              </div>
              <div className="rounded-xl border border-blue-100 bg-white p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#0066FF]">
                  {ui.cityDetail.visitorInfoHoursLabel}
                </dt>
                <dd className="mt-1 text-xs font-semibold leading-relaxed text-[#0B132B]">
                  <SafeParenText
                    text={
                      isFlexible
                        ? formatTemplate(ui.modal.flexibleEntryStatus, {
                            openUntil,
                            lastEntry,
                          })
                        : ui.cityDetail.timedHoursNote
                    }
                  />
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-xl border border-blue-200/80 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <strong className="text-[#0F2B6B]">
                {ui.cityDetail.visitorInfoTipLabel}:
              </strong>{' '}
              <SafeParenText text={ui.cityDetail.visitorInfoTipText} />
            </p>
          </div>
        </section>

        {/* SECTION 4: Dynamic Attraction FAQ Accordion (matches FAQPage JSON-LD 1:1) */}
        <ProductFaq heading={ui.faq.heading} items={attractionFaqs} />

        {/* SECTION 5: Internal Links to Related Attractions in the Same City */}
        {relatedAttractions.length > 0 && (
          <section
            aria-labelledby="related-attractions-heading"
            className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 lg:pb-16"
          >
            <h2
              id="related-attractions-heading"
              className="font-display mb-5 text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
            >
              <SafeParenText
                text={formatTemplate(ui.cityDetail.relatedHeading, {
                  city: city.name,
                })}
              />
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedAttractions.map((rel) => {
                const relLowest = getAttractionLowestOffer(
                  city,
                  rel,
                  partnerCurrency,
                  locale
                );
                const relPrice = relLowest?.offer.priceEur ?? 0;
                const relHref = buildLocalizedPath(locale, city.id, rel.id);
                return (
                  <a
                    key={rel.id}
                    href={relHref}
                    onClick={(e) => {
                      e.preventDefault();
                      openAttractionModal(rel.id);
                    }}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#0066FF]/60 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="text-[#0066FF]">
                          <SafeParenText text={ui.cityDetail.categories[rel.category]} />
                        </span>
                        <span className="text-slate-500">
                          <SafeParenText text={rel.durationBadge} />
                        </span>
                      </div>
                      <h3 className="font-display mt-2 line-clamp-2 text-base font-bold text-[#0B132B] group-hover:text-[#0F2B6B]">
                        <SafeParenText text={rel.title} />
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        <SafeParenText text={rel.description} />
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <IndicativePriceDisplay
                        priceAmount={relPrice}
                        partnerCurrency={partnerCurrency}
                        displayCurrency={displayCurrency}
                        exchangeRates={exchangeRates}
                        locale={locale}
                        intlLocale={intlLocale}
                        variant="card"
                      />
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#FF5A1F] group-hover:text-[#0F2B6B]">
                        <span>
                          <SafeParenText text={ui.cityDetail.selectTicketsBtn} />
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {redirectPending && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="partner-redirect-title"
            aria-describedby="partner-redirect-desc"
            onClick={() => setRedirectPending(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-blue-200 bg-white p-4 text-center shadow-2xl sm:p-6"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#0066FF]">
                {redirectPending.ready ? (
                  <Lock className="h-6 w-6 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Loader2 className="h-6 w-6 animate-spin text-[#0066FF]" aria-hidden="true" />
                )}
              </div>

              <h3
                id="partner-redirect-title"
                className="font-display mt-3 text-base font-extrabold text-[#0F2B6B] wrap-break-word sm:text-lg"
              >
                <SafeParenText
                  text={formatTemplate(ui.modal.redirectTitle, {
                    partner: redirectPending.partnerName,
                  })}
                />
              </h3>

              <p
                id="partner-redirect-desc"
                className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700 wrap-break-word"
              >
                <SafeParenText text={ui.modal.redirectResponsibilityMessage} />
              </p>

              <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-[#0066FF]">
                <span className="wrap-break-word">
                  <SafeParenText
                    text={
                      redirectPending.ready
                        ? ui.modal.redirectReadyNote
                        : formatTemplate(ui.modal.redirectCountdownNote, {
                            seconds: redirectPending.secondsLeft,
                          })
                    }
                  />
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full bg-[#FF5A1F] transition-all duration-1000 ${
                    redirectPending.ready
                      ? 'w-full'
                      : redirectPending.secondsLeft === 1
                        ? 'w-2/3'
                        : 'w-1/3'
                  }`}
                />
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <a
                  ref={redirectLinkRef}
                  href={redirectPending.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() => {
                    window.setTimeout(() => setRedirectPending(null), 150);
                  }}
                  className="inline-flex min-h-[46px] w-full flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-center text-sm font-extrabold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-normal sm:w-auto"
                >
                  <span>{ui.modal.redirectContinueBtn}</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setRedirectPending(null)}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors whitespace-normal sm:w-auto"
                >
                  {ui.modal.redirectCancelBtn}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Sticky Mobile & Tablet CTA Bar (<1024px) */}
        {!isUnavailableAttraction && (
          <div
            role="region"
            aria-label={ui.popular.bookTickets}
            className="fixed inset-x-0 bottom-0 z-40 box-border w-full overflow-visible border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-6px_24px_rgba(15,43,107,0.12)] backdrop-blur-md sm:px-6 lg:hidden"
          >
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 overflow-visible">
              <IndicativePriceDisplay
                priceAmount={startingPerAdult}
                partnerCurrency={partnerCurrency}
                displayCurrency={displayCurrency}
                exchangeRates={exchangeRates}
                locale={locale}
                intlLocale={intlLocale}
                variant="card"
              />
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('ticket-options')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-center text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#E04812] whitespace-nowrap sm:px-5"
              >
                <span>{getStickyLiveRatesCta(locale)}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    );
  };

  if (modalAttraction) {
    return renderAttractionPage();
  }

  return (
    <main className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAF9]">
      <SeoHead
        activeCity={city}
        activeAttraction={null}
        locale={locale}
        ui={ui}
      />
      {/* Sticky City Top Navigation & Instant Landmark Search Bar */}
      <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"
            >
              <a
                href={buildLocalizedPath(locale)}
                onClick={(e) => {
                  e.preventDefault();
                  onBack();
                }}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-1.5 text-[#0F2B6B] hover:text-[#0066FF] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <SafeParenText text={ui.seo.breadcrumbHome} />
              </a>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span aria-current="page" className="font-bold text-slate-800">
                <SafeParenText text={city.name} />
              </span>
            </nav>
            <span className="text-xs font-bold text-slate-500 sm:hidden">
              {formatTemplate(ui.cityDetail.experiencesInCityShort, {
                filtered: filteredAttractions.length,
                total: city.attractions.length,
                city: city.name,
              })}
            </span>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md lg:max-w-lg">
            <div className="relative flex min-w-0 flex-1 items-center rounded-xl border border-slate-300 bg-white focus-within:border-[#0066FF] focus-within:ring-2 focus-within:ring-[#0066FF]/20">
              <Search
                className="pointer-events-none ml-3 h-4 w-4 text-[#0066FF] shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={attractionSearch}
                onChange={(e) => setAttractionSearch(e.target.value)}
                placeholder={formatTemplate(ui.cityDetail.searchPlaceholder, {
                  city: city.name,
                })}
                aria-label={formatTemplate(ui.cityDetail.searchAriaLabel, {
                  city: city.name,
                })}
                className="min-h-[44px] w-full min-w-0 bg-transparent px-2.5 py-2 text-sm font-medium text-[#0B132B] placeholder:text-slate-400 focus:outline-none"
              />
              {attractionSearch && (
                <button
                  type="button"
                  onClick={() => setAttractionSearch('')}
                  aria-label={ui.cityDetail.clearSearchAriaLabel}
                  className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <span className="hidden text-xs font-bold text-slate-500 whitespace-nowrap sm:inline">
              {formatTemplate(ui.cityDetail.experiencesOfTotal, {
                filtered: filteredAttractions.length,
                total: city.attractions.length,
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Bright Sunlit City Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F2B6B] via-[#0055E6] to-[#0088FF] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="flex min-w-0 flex-col justify-center lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-amber-300">
                <span>{city.country}</span>
                <span aria-hidden="true">·</span>
                <span className="break-words">{city.landmark}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatTemplate(ui.cityDetail.experiencesAvailable, {
                    count: city.attractions.length,
                  })}
                </span>
              </div>

              <h1
                className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white wrap-break-word sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                <SafeParenText
                  text={formatTemplate(ui.cityDetail.heroHeading, { city: city.name })}
                />
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/95 wrap-break-word sm:text-base lg:text-lg">
                <SafeParenText text={`${city.tagline} ${city.cityPageIntro}`} />
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/95 sm:text-sm">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span><SafeParenText text={ui.cityDetail.bulletOptions} /></span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span><SafeParenText text={ui.cityDetail.bulletLowestPrice} /></span>
                </div>
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span><SafeParenText text={ui.cityDetail.bulletInstantQr} /></span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="group aspect-video w-full overflow-hidden rounded-2xl border border-white/25 shadow-xl">
                <LandmarkVisual city={city} className="h-full w-full" priority />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Bar, Disclosure & Symmetrical Compact Attraction Cards Grid */}
      <section
        aria-labelledby="city-attractions-heading"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs font-semibold text-slate-600 wrap-break-word">
              <SafeParenText
                text={formatTemplate(ui.cityDetail.availableTicketTypesIn, {
                  city: city.name,
                })}
              />
            </div>
            <div className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto">
              {CATEGORIES.map((cat) => {
                const count = categoryCounts[cat];
                const available = count > 0;
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    disabled={!available}
                    onClick={() => available && setCategoryFilter(cat)}
                    className={`min-h-[44px] flex-1 rounded-lg px-3 py-2 text-center text-xs font-semibold transition-colors whitespace-normal wrap-break-word sm:flex-initial ${
                      !available
                        ? 'cursor-not-allowed text-slate-400 opacity-60'
                        : active
                          ? 'cursor-pointer bg-[#0F2B6B] text-white shadow-sm'
                          : 'cursor-pointer text-slate-700 hover:text-[#0B132B]'
                    }`}
                  >
                    <SafeParenText text={ui.cityDetail.categories[cat]} />{' '}
                    <span className="inline-block whitespace-nowrap">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean City Attractions Section Header (Affiliate Disclosure resides in Footer) */}
        <div className="mt-6 border-b border-slate-200 pb-4">
          <h2
            id="city-attractions-heading"
            className="font-display text-lg font-extrabold tracking-tight text-[#0B132B] break-words sm:text-xl"
          >
            {formatTemplate(ui.cityDetail.curatedHeading, { city: city.name })}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 break-words sm:text-sm">
            {ui.cityDetail.curatedBodyPrefix}
          </p>
        </div>

        {/* Responsive Attraction Cards Grid */}
        {filteredAttractions.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
            <p className="text-base font-semibold text-slate-700 break-words">
              {attractionSearch.trim()
                ? formatTemplate(ui.cityDetail.noAttractionsMatch, {
                    query: attractionSearch.trim(),
                    city: city.name,
                  })
                : ui.cityDetail.noExperiencesCategory}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('All');
                setAttractionSearch('');
              }}
              className="mt-4 min-h-[44px] w-full cursor-pointer rounded-lg bg-[#0F2B6B] px-5 py-2.5 text-sm font-semibold text-white whitespace-normal sm:w-auto"
            >
              {ui.cityDetail.showAllExperiencesBtn}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredAttractions.map((attraction) => {
              const lowestEval = getAttractionLowestOffer(
                city,
                attraction,
                partnerCurrency,
                locale
              );
              const canonicalCardCityName =
                CITIES.find((c) => c.id === city.id)?.name || city.name;
              const canonicalCardTitle =
                rawAttractionsById?.[attraction.id]?.title || attraction.title;
              const resolvedCardOption = resolveBestBookingOption(
                attraction.offers,
                canonicalCardTitle,
                canonicalCardCityName
              );
              const adultPrice =
                lowestEval?.offer.priceEur ?? resolvedCardOption?.price ?? 0;
              const isFlexible = attraction.entryMode === 'flexible';
              const attractionHref = buildLocalizedPath(
                locale,
                city.id,
                attraction.id
              );

              return (
                <article
                  key={attraction.id}
                  id={`attraction-${attraction.id}`}
                  className="group flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-[#0066FF]/60 hover:shadow-md"
                >
                  <AttractionCardBanner
                    attraction={attraction}
                    locale={locale}
                    href={attractionHref}
                    onClick={(e) => {
                      e.preventDefault();
                      openAttractionModal(attraction.id);
                    }}
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
                    <div className="flex min-w-0 flex-1 flex-col">
                      {/* Compact Entry & Duration Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-700 wrap-break-word">
                          <SafeParenText
                            text={
                              isFlexible
                                ? ui.cityDetail.flexibleEntryLabel
                                : ui.cityDetail.timedEntryLabel
                            }
                          />
                        </span>
                        <span className="inline-flex max-w-full items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700 shrink-0">
                          <Clock
                            className="h-3.5 w-3.5 text-[#0066FF] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="wrap-break-word">
                            <SafeParenText text={attraction.durationBadge} />
                          </span>
                        </span>
                      </div>

                      {/* Title Link + Description */}
                      <a
                        href={attractionHref}
                        onClick={(e) => {
                          e.preventDefault();
                          openAttractionModal(attraction.id);
                        }}
                        className="mt-3 block cursor-pointer text-left focus:outline-none focus-visible:underline"
                      >
                        <h3 className="font-display line-clamp-2 text-base font-bold leading-snug text-[#0B132B] wrap-break-word group-hover:text-[#0F2B6B] sm:text-lg">
                          <SafeParenText text={attraction.title} />
                        </h3>
                      </a>

                      <p className="mt-1 line-clamp-1 text-xs font-semibold text-[#0F2B6B]/75 wrap-break-word">
                        <SafeParenText text={attraction.subtitle} />
                      </p>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 wrap-break-word">
                        <SafeParenText text={attraction.description} />
                      </p>
                      {hasRaynaDubaiPromo(city.id, attraction) && (
                        <RaynaPromoPill
                          locale={locale}
                          compact
                          className="mt-3"
                        />
                      )}
                    </div>

                    {/* Card Footer: Indicative Price & Action CTA */}
                    <div className="mt-4 flex flex-col items-stretch gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
                      <IndicativePriceDisplay
                        priceAmount={adultPrice}
                        partnerCurrency={partnerCurrency}
                        displayCurrency={displayCurrency}
                        exchangeRates={exchangeRates}
                        locale={locale}
                        intlLocale={intlLocale}
                        variant="card"
                      />

                      <a
                        href={attractionHref}
                        onClick={(e) => {
                          e.preventDefault();
                          openAttractionModal(attraction.id);
                        }}
                        className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F2B6B] px-4 py-2.5 text-center text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#0066FF] whitespace-normal wrap-break-word sm:w-auto"
                      >
                        <span>
                          <SafeParenText text={ui.cityDetail.selectTicketsBtn} />
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Why Book Skip-the-Line Tickets in City */}
      <section
        aria-labelledby="city-why-book-heading"
        className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
          <h2
            id="city-why-book-heading"
            className="font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
          >
            <SafeParenText
              text={formatTemplate(ui.cityDetail.whyBookCityHeading, {
                city: city.name,
              })}
            />
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ui.cityDetail.whyBookPoints.map((point) => (
              <div
                key={point.title}
                className="rounded-xl border border-slate-200/80 bg-[#FAFAF9] p-4"
              >
                <h3 className="font-display text-sm font-bold text-[#0F2B6B]">
                  <SafeParenText text={point.title} />
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  <SafeParenText text={point.body} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* City Visitor Information & Tips */}
      <section
        aria-labelledby="city-visitor-tips-heading"
        className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/55 p-5 sm:p-8">
          <h2
            id="city-visitor-tips-heading"
            className="font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
          >
            <SafeParenText
              text={formatTemplate(ui.cityDetail.cityTipsHeading, {
                city: city.name,
              })}
            />
          </h2>
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-700 sm:text-base">
            <SafeParenText
              text={formatTemplate(ui.cityDetail.cityTipsBody, {
                city: city.name,
                landmark: city.landmark,
                count: city.attractions.length,
              })}
            />
          </p>
        </div>
      </section>

      <ProductFaq heading={ui.faq.heading} items={cityFaqItems} />

      {/* Next Destination? (4 Related Popular Cities Photo Bar) */}
      <section
        aria-labelledby="explore-other-cities-heading"
        className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 lg:pb-16"
      >
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2
            id="explore-other-cities-heading"
            className="font-display text-lg font-extrabold tracking-tight text-[#0B132B] sm:text-xl"
          >
            <SafeParenText text={getNextDestinationHeading(locale)} />
          </h2>
          <a
            href={buildLocalizedPath(locale)}
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="text-xs font-bold text-[#0066FF] hover:text-[#0F2B6B] hover:underline"
          >
            {ui.cityDetail.allCitiesBtn} →
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {otherPopularCities.map((other) => (
            <a
              key={other.id}
              href={buildLocalizedPath(locale, other.id)}
              onClick={(e) => {
                if (onSelectCity) {
                  e.preventDefault();
                  onSelectCity(other.id);
                }
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-[#0066FF]/60 hover:shadow-md"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                <LandmarkVisual city={other} className="h-full w-full" />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 text-white">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-amber-300 truncate">
                      {other.country}
                    </div>
                    <div className="font-display text-base font-extrabold leading-tight truncate">
                      {other.name}
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-white transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
      <span className="sr-only">{getIndicativeDisclaimer(locale)}</span>
    </main>
  );
};
