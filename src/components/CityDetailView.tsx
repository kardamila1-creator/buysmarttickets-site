import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  Lock,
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
import { DEFAULT_FLEXIBLE_HOURS } from '../data/cityHelpers';
import { EN_UI, formatTemplate } from '../i18n';
import { buildLocalizedPath } from '../i18n/routing';
import { LOCALE_META, type LocaleCode, type LocaleUi } from '../i18n/types';
import type {
  AttractionCategory,
  AttractionItem,
  CityData,
  EvaluatedOffer,
  PaymentMethodId,
  TicketOptionTier,
} from '../types';
import { recordFunnelEvent } from '../utils/analytics';
import { trackGa4AffiliateCheckoutClick } from '../utils/ga4';
import {
  CURRENCY_OPTIONS,
  type DisplayCurrency,
  formatApproxConverted,
  formatPartnerAmount,
  getPartnerCurrency,
  toEurForAnalytics,
} from '../utils/currency';
import {
  evaluateOffers,
  getAttractionLowestOffer,
  getAttractionOptions,
} from '../utils/routing';
import { LandmarkVisual } from './LandmarkArtwork';
import type { LegalTab } from './LegalModal';
import ProductFaq from './ProductFaq';
import { SafeParenText } from './SafeParenText';
import { SeoHead } from './SeoHead';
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
  onBack: () => void;
  onAttractionChange?: (attractionId: string | null) => void;
  onOpenLegal: (tab: LegalTab) => void;
}

const CATEGORIES: Array<'All' | AttractionCategory> = [
  'All',
  'Skip-the-Line',
  'Museums',
  'Events & Tours',
  'City Passes',
];

function formatSupportedPayments(
  methods: PaymentMethodId[],
  paymentLabels: LocaleUi['modal']['paymentMethods']
): string {
  return methods.map((m) => paymentLabels[m]).join(' · ');
}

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
  onBack,
  onAttractionChange,
  onOpenLegal,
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
    promoHint?: string;
    secondsLeft: number;
    ready: boolean;
  } | null>(null);
  const redirectLinkRef = useRef<HTMLAnchorElement | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  const partnerCurrency = getPartnerCurrency(city.region);
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>(() =>
    city.region === 'Europe' ? 'USD' : 'EUR'
  );

  useEffect(() => {
    setDisplayCurrency(city.region === 'Europe' ? 'USD' : 'EUR');
  }, [city.region]);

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
    if (!activeModalAttractionId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (redirectPending) {
          setRedirectPending(null);
        } else if (isModalCalendarOpen) {
          setIsModalCalendarOpen(false);
        } else {
          setActiveModalAttractionId(null);
          onAttractionChange?.(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModalAttractionId, isModalCalendarOpen, redirectPending, onAttractionChange]);

  const openAttractionModal = (attractionId: string) => {
    setIsModalCalendarOpen(false);
    setRedirectPending(null);
    setActiveModalAttractionId(attractionId);
    onAttractionChange?.(attractionId);
  };

  const closeAttractionModal = () => {
    setIsModalCalendarOpen(false);
    setRedirectPending(null);
    setActiveModalAttractionId(null);
    onAttractionChange?.(null);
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

  const modalAttraction = useMemo(
    () =>
      activeModalAttractionId
        ? city.attractions.find((a) => a.id === activeModalAttractionId) || null
        : null,
    [activeModalAttractionId, city.attractions]
  );

  const renderBookingModal = () => {
    if (!modalAttraction) return null;

    const attraction = modalAttraction;
    const optionTiers = getAttractionOptions(attraction, ui.modal.options);
    const activeOptionId = selectedOptions[attraction.id] || optionTiers[0].id;
    const activeOption =
      optionTiers.find((opt) => opt.id === activeOptionId) || optionTiers[0];

    const rawDate = cardDates[attraction.id] || selectedDate;
    const activeDate = rawDate < todayKey ? todayKey : rawDate;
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
      attraction.title,
      city.name
    );
    const winner = evaluated.find((item) => item.isSmartPick) ?? evaluated[0];
    if (!winner) return null;

    const resolvedModalBooking = resolveBestBookingOption(
      evaluated.map((item) => ({
        partnerId: item.partner.id,
        price: item.offer.priceEur,
        url: item.affiliateDeepLink,
      })),
      attraction.title,
      city.name
    );

    const totalNumeric = Number(
      (winner.offer.priceEur * cardGuestCount).toFixed(2)
    );
    const formattedTotalPrice = formatPartnerAmount(
      totalNumeric,
      partnerCurrency
    );
    const originalTotal = winner.offer.originalPriceEur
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

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        onClick={closeAttractionModal}
        className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-[#FAFAF9] shadow-2xl sm:rounded-2xl"
        >
          {/* Sticky Modal Header with Suggested Duration Badge & Top-Right X */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:gap-4 sm:px-6">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
                <span className="text-[#0066FF] wrap-break-word">
                  <SafeParenText text={ui.cityDetail.categories[attraction.category]} />
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-emerald-700 wrap-break-word">
                  <SafeParenText text={attraction.entryType} />
                </span>
                <span className="inline-flex max-w-full items-center gap-1 rounded-md border border-blue-200 bg-blue-50/90 px-2.5 py-0.5 text-xs font-bold text-[#0F2B6B]">
                  <Clock className="h-3.5 w-3.5 text-[#0066FF] shrink-0" aria-hidden="true" />
                  <span className="wrap-break-word">
                    <SafeParenText text={attraction.suggestedDuration} />
                  </span>
                </span>
              </div>

              <h2
                id="booking-modal-title"
                className="font-display mt-2 text-lg font-extrabold leading-snug text-[#0B132B] wrap-break-word sm:text-2xl"
              >
                <SafeParenText text={attraction.title} />
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-slate-600 wrap-break-word sm:text-sm">
                <SafeParenText text={attraction.subtitle} />
              </p>
            </div>

            <button
              type="button"
              onClick={closeAttractionModal}
              aria-label={formatTemplate(ui.modal.closeAriaLabel, {
                title: attraction.title,
              })}
              className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#0B132B] transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Modal Body */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
            {/* Full 2–3 Sentence Attraction Description at Top */}
            <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5">
              <p className="text-sm leading-relaxed text-slate-700 wrap-break-word">
                <SafeParenText text={attraction.description} />
              </p>
              {supportsConcessionNotice && (
                <p className="mt-2.5 flex items-start gap-1.5 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-500 wrap-break-word">
                  <Info className="mt-0.5 h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>
                    <SafeParenText text={ui.modal.concessionNotice} />
                  </span>
                </p>
              )}
            </div>

            {/* STEP 1 • SELECT DATE & TIME */}
            <section
              aria-labelledby="step-1-heading"
              className="rounded-xl border border-blue-200/90 bg-blue-50/55 p-4"
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3
                  id="step-1-heading"
                  className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]"
                >
                  <CalendarIcon className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
                  <span>{ui.modal.step1Heading}</span>
                </h3>
                <span className="text-[11px] font-semibold text-slate-600">
                  {isFlexible ? ui.modal.flexibleOpenHourEntry : ui.modal.timedEntrySlots}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsModalCalendarOpen((prev) => !prev)}
                aria-expanded={isModalCalendarOpen}
                aria-label={formatTemplate(ui.modal.selectVisitDateAria, {
                  title: attraction.title,
                })}
                className={`flex min-h-[44px] w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border bg-white px-3.5 py-2 text-left transition-colors ${
                  isModalCalendarOpen
                    ? 'border-[#0066FF] ring-2 ring-[#0066FF]/20'
                    : 'border-blue-200 hover:border-[#0066FF]'
                }`}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <CalendarIcon
                    className="h-4 w-4 text-[#0066FF] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-bold text-[#0F2B6B] break-words">
                    {formatReadableDate(activeDate, intlLocale)}
                  </span>
                </span>
                <span className="text-xs font-bold text-[#FF5A1F] shrink-0">
                  {isModalCalendarOpen ? ui.modal.hideCalendar : ui.modal.changeDate}
                </span>
              </button>

              {isModalCalendarOpen && (
                <div className="mt-3 flex justify-center sm:justify-start">
                  <MonthCalendarGrid
                    selectedDate={activeDate}
                    onSelectDate={(dateKey) => {
                      setCardDates((prev) => ({
                        ...prev,
                        [attraction.id]: dateKey,
                      }));
                    }}
                    onClose={() => setIsModalCalendarOpen(false)}
                    intlLocale={intlLocale}
                    labels={ui.calendar}
                  />
                </div>
              )}

              {/* Time Slots (Timed Entry) OR Flexible Opening Hours Notice */}
                <div className="mt-3 border-t border-blue-200/70 pt-3">
                {isFlexible ? (
                  dateAvailability.flexibleAvailable ? (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/90 px-3 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-bold text-emerald-900">
                          <Clock className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span className="wrap-break-word">
                            <SafeParenText
                              text={formatTemplate(ui.modal.flexibleEntryStatus, {
                                openUntil,
                                lastEntry,
                              })}
                            />
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-700 wrap-break-word">
                          <SafeParenText text={ui.modal.noFixedSlotRequired} />
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      role="status"
                      className="rounded-lg border border-rose-200 bg-rose-50/90 px-3 py-2.5 text-xs text-rose-950"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                        <span className="wrap-break-word">
                          <SafeParenText text={ui.modal.noAvailabilityDate} />
                        </span>
                        <span className="text-[11px] font-semibold text-rose-700 wrap-break-word">
                          <SafeParenText
                            text={formatTemplate(ui.modal.openUntilLabel, {
                              openUntil,
                              lastEntry,
                            })}
                          />
                        </span>
                      </div>
                      {dateAvailability.flexibleUnavailableReason && (
                        <p className="mt-1 text-[11px] font-medium text-rose-800 wrap-break-word">
                          <SafeParenText text={`${dateAvailability.flexibleUnavailableReason}.`} />
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setCardDates((prev) => ({
                            ...prev,
                            [attraction.id]: nextFlexibleDateKey,
                          }))
                        }
                        className="mt-2 min-h-[44px] w-full cursor-pointer rounded-lg bg-[#0F2B6B] px-3 py-2 text-xs font-bold text-white hover:bg-[#0066FF] transition-colors whitespace-normal wrap-break-word sm:w-auto"
                      >
                        <SafeParenText
                          text={formatTemplate(ui.modal.selectNextAvailableDate, {
                            date: formatShortDate(nextFlexibleDateKey, intlLocale),
                          })}
                        />
                      </button>
                    </div>
                  )
                ) : (
                  <>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-600">
                        <Clock className="h-3.5 w-3.5 text-[#0066FF] shrink-0" aria-hidden="true" />
                        <span>
                          {ui.modal.availableTimesOn}{' '}
                          <strong className="text-[#0F2B6B]">
                            {formatReadableDate(activeDate, intlLocale)}
                          </strong>
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold wrap-break-word ${
                          dateAvailability.allPassedToday ||
                          dateAvailability.availableSlots.length === 0
                            ? 'text-rose-700'
                            : dateAvailability.isSellingFast
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        <SafeParenText text={dateAvailability.statusText} />
                      </span>
                    </div>

                    {dateAvailability.slots.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {dateAvailability.slots.map(({ slot, available }) => {
                          if (!available) {
                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled
                                aria-disabled="true"
                                aria-label={`${slot} ${ui.modal.noAvailabilitySlot}`}
                                title={ui.modal.soldOutSlotTitle}
                                className="flex min-h-[44px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/90 px-3 py-1.5 font-mono text-xs font-semibold text-slate-400 tabular-nums"
                              >
                                <span className="line-through">{slot}</span>
                                <span className="font-sans text-[11px] font-bold text-rose-600/85">
                                  {ui.modal.noAvailabilitySlot}
                                </span>
                              </button>
                            );
                          }

                          const selected = activeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() =>
                                setSelectedSlots((prev) => ({
                                  ...prev,
                                  [attraction.id]: slot,
                                }))
                              }
                              className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors tabular-nums ${
                                selected
                                  ? 'border-[#0066FF] bg-[#0066FF] text-white shadow-xs'
                                  : 'border-blue-200/80 bg-white text-slate-700 hover:border-[#0066FF]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {dateAvailability.availableSlots.length === 0 && (
                      <div
                        role="status"
                        className={`flex flex-col gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-3 text-xs font-semibold text-amber-950 sm:flex-row sm:items-center sm:justify-between ${
                          dateAvailability.slots.length > 0 ? 'mt-2.5' : ''
                        }`}
                      >
                        <span className="wrap-break-word">
                          <SafeParenText
                            text={
                              activeDate === todayKey
                                ? ui.modal.noRemainingSlotsTodayMsg
                                : formatTemplate(ui.modal.noRemainingSlotsDateMsg, {
                                    date: formatShortDate(activeDate, intlLocale),
                                  })
                            }
                          />
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCardDates((prev) => ({
                              ...prev,
                              [attraction.id]:
                                activeDate === todayKey
                                  ? tomorrowKey
                                  : toLocalDateKey(
                                      new Date(
                                        parseLocalDateKey(activeDate).getFullYear(),
                                        parseLocalDateKey(activeDate).getMonth(),
                                        parseLocalDateKey(activeDate).getDate() + 1
                                      )
                                    ),
                            }))
                          }
                          className="min-h-[44px] cursor-pointer rounded-lg bg-[#0F2B6B] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#0066FF] transition-colors whitespace-normal wrap-break-word shrink-0"
                        >
                          <SafeParenText
                            text={
                              activeDate === todayKey
                                ? formatTemplate(ui.modal.selectTomorrowBtn, {
                                    date: formatShortDate(tomorrowKey, intlLocale),
                                  })
                                : ui.modal.selectNextDayBtn
                            }
                          />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>

            {/* STEP 2 • CHOOSE TICKET & ADULTS */}
            <section
              aria-labelledby="step-2-heading"
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <h3
                  id="step-2-heading"
                  className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]"
                >
                  <Ticket className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
                  <span>{ui.modal.step2Heading}</span>
                </h3>
                <span className="text-xs font-semibold text-slate-600 wrap-break-word">
                  <SafeParenText text={activeOption.summary} />
                </span>
              </div>

              {/* 3 Ticket Option Cards */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {optionTiers.map((tier) => {
                  const tierOffers = evaluateOffers(
                    attraction.offers,
                    city.id,
                    attraction.id,
                    tier,
                    activeDate,
                    cardGuestCount,
                    'card',
                    activeSlot,
                    partnerCurrency,
                    locale,
                    attraction.title,
                    city.name
                  );
                  const tierEval =
                    tierOffers.find((item) => item.isSmartPick) ?? tierOffers[0];
                  const tierPrice = tierEval?.offer.priceEur ?? 0;
                  const isSelected = activeOption.id === tier.id;

                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() =>
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [attraction.id]: tier.id,
                        }))
                      }
                      className={`flex min-h-[56px] min-w-0 cursor-pointer flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#0066FF] bg-blue-50/40 text-[#0F2B6B] ring-2 ring-[#0066FF]/20'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-bold leading-snug text-[#0B132B] wrap-break-word">
                        <SafeParenText text={tier.label} />
                      </span>
                      <div className="mt-2 flex w-full flex-wrap items-baseline justify-between gap-1.5 border-t border-slate-200/70 pt-1.5">
                        <span className="text-[11px] font-semibold text-slate-600 wrap-break-word">
                          <SafeParenText text={ui.cityDetail.standardAdultTicket} />
                        </span>
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums shrink-0 sm:text-[15px] ${
                            isSelected ? 'text-[#0F2B6B]' : 'text-[#0B132B]'
                          }`}
                        >
                          <span className="inline-block whitespace-nowrap">
                            {formatPartnerAmount(tierPrice, partnerCurrency, 0)}
                          </span>{' '}
                          <SafeParenText text={ui.modal.perAdultShort} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* STANDALONE CONTAINER: NUMBER OF ADULTS */}
            <section
              aria-labelledby="adults-counter-heading"
              className="rounded-xl border border-slate-300/90 bg-[#EDF2F8] p-4 shadow-xs sm:p-5"
            >
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3
                    id="adults-counter-heading"
                    className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[#0F2B6B] wrap-break-word"
                  >
                    <Users className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
                    <span>
                      <SafeParenText text={ui.modal.numberOfAdultsHeading} />
                    </span>
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-600 wrap-break-word">
                    <SafeParenText
                      text={formatTemplate(ui.modal.adultsSubtitle, {
                        entryType: attraction.entryType,
                        currency: partnerCurrency,
                      })}
                    />
                  </p>
                </div>

                <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-300/80 bg-white px-2.5 py-2 shadow-xs sm:w-auto sm:justify-end sm:gap-3">
                  <button
                    type="button"
                    disabled={cardGuestCount <= 1}
                    onClick={() =>
                      setCardGuests((prev) => ({
                        ...prev,
                        [attraction.id]: Math.max(
                          1,
                          (prev[attraction.id] ?? 1) - 1
                        ),
                      }))
                    }
                    aria-label={formatTemplate(ui.modal.decreaseAdultsAria, {
                      title: attraction.title,
                    })}
                    className={`flex h-12 w-12 min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-lg border text-[#0F2B6B] transition-colors ${
                      cardGuestCount <= 1
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                        : 'cursor-pointer border-slate-300 bg-slate-50 hover:border-[#0066FF] hover:bg-blue-50 active:scale-95'
                    }`}
                  >
                    <Minus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                  </button>

                  <div className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5 px-1 sm:flex-initial sm:min-w-[88px] sm:px-2">
                    <span className="font-mono text-2xl font-extrabold leading-none text-[#0B132B] tabular-nums">
                      {cardGuestCount}
                    </span>
                    <span className="text-sm font-bold text-[#0F2B6B] break-words">
                      {adultWord}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={cardGuestCount >= 12}
                    onClick={() =>
                      setCardGuests((prev) => ({
                        ...prev,
                        [attraction.id]: Math.min(
                          12,
                          (prev[attraction.id] ?? 1) + 1
                        ),
                      }))
                    }
                    aria-label={formatTemplate(ui.modal.increaseAdultsAria, {
                      title: attraction.title,
                    })}
                    className={`flex h-12 w-12 min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      cardGuestCount >= 12
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                        : 'cursor-pointer border-[#0F2B6B] bg-[#0F2B6B] text-white hover:bg-[#0066FF] hover:border-[#0066FF] active:scale-95'
                    }`}
                  >
                    <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </section>

            {/* ORDER SUMMARY & FINAL TOTAL PRICE BOX */}
            <section
              aria-labelledby="order-summary-heading"
              className="rounded-xl border-2 border-[#0F2B6B]/20 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
                <h3
                  id="order-summary-heading"
                  className="text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]"
                >
                  {ui.modal.orderSummaryHeading}
                </h3>
                <div className="flex items-baseline gap-1.5 text-sm font-semibold text-[#0B132B] tabular-nums">
                  <span className="text-xs font-semibold text-emerald-700">
                    {ui.modal.lowestVerifiedPrice}
                  </span>
                  <span className="font-mono">
                    {formatPartnerAmount(winner.offer.priceEur, partnerCurrency)}
                  </span>
                  {winner.offer.originalPriceEur && (
                    <span className="font-mono text-xs font-normal text-slate-400 line-through">
                      {formatPartnerAmount(
                        winner.offer.originalPriceEur,
                        partnerCurrency
                      )}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-slate-700">
                    {ui.modal.perAdultShort}
                  </span>
                </div>
              </div>

              <dl className="mt-2.5 divide-y divide-slate-100 text-xs">
                <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="font-medium text-slate-500">
                    <SafeParenText text={ui.modal.ticketTypeLabel} />
                  </dt>
                  <dd className="font-bold text-[#0F2B6B] wrap-break-word">
                    <SafeParenText text={`${ui.cityDetail.standardAdultTicket} · ${activeOption.label}`} />
                  </dd>
                </div>

                <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="font-medium text-slate-500">
                    <SafeParenText
                      text={isFlexible ? ui.modal.visitDateAndEntryLabel : ui.modal.dateAndTimeLabel}
                    />
                  </dt>
                  <dd className="font-mono font-bold text-[#0B132B] tabular-nums wrap-break-word">
                    <SafeParenText
                      text={
                        isFlexible
                          ? dateAvailability.flexibleAvailable
                            ? `${formatShortDate(activeDate, intlLocale)} · ${formatTemplate(ui.modal.flexibleShort, { lastEntry })}`
                            : `${formatShortDate(activeDate, intlLocale)} · ${ui.modal.noAvailabilityDate}`
                          : activeSlot
                            ? `${formatShortDate(activeDate, intlLocale)} · ${activeSlot}`
                            : activeDate === todayKey
                              ? `${formatShortDate(activeDate, intlLocale)} · ${ui.modal.noSlotsLeftTodayShort}`
                              : `${formatShortDate(activeDate, intlLocale)} · ${ui.modal.noAvailabilityShort}`
                      }
                    />
                  </dd>
                </div>

                <div className="flex items-center justify-between py-2">
                  <dt className="font-medium text-slate-500">
                    {ui.modal.adultsLabel}
                  </dt>
                  <dd className="font-mono font-bold text-[#0B132B] tabular-nums">
                    {cardGuestCount} {adultWord}
                  </dd>
                </div>
              </dl>

              {/* Prominent Total Price Highlight */}
              <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-blue-200/80 pb-2 text-sm font-semibold text-[#0B132B] tabular-nums">
                  <span className="font-mono">
                    {cardGuestCount} {adultWord} ×{' '}
                    {formatPartnerAmount(winner.offer.priceEur, partnerCurrency)}
                  </span>
                  <span className="text-xs font-bold text-[#0F2B6B]">
                    = {formattedTotalPrice}
                  </span>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-[#0F2B6B]">
                      <SafeParenText text={ui.modal.totalPriceLabel} />
                    </div>
                    <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[#0066FF] wrap-break-word">
                      <SafeParenText
                        text={formatTemplate(ui.modal.chargedInPartnerCurrency, {
                          currency: partnerCurrency,
                        })}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {originalTotal && (
                      <div className="font-mono text-xs text-slate-400 line-through tabular-nums">
                        {originalTotal}
                      </div>
                    )}
                    <div className="font-mono text-2xl font-extrabold leading-none tracking-tight text-[#0B132B] tabular-nums sm:text-3xl">
                      {formattedTotalPrice}
                    </div>
                  </div>
                </div>

                {/* Currency Converter Selector & Indicative Estimate */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-blue-200/80 pt-2.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <label
                      htmlFor={`modal-currency-select-${attraction.id}`}
                      className="text-[11px] font-semibold text-slate-600"
                    >
                      {ui.modal.estimateInLabel}
                    </label>
                    <select
                      id={`modal-currency-select-${attraction.id}`}
                      value={displayCurrency}
                      onChange={(e) =>
                        setDisplayCurrency(e.target.value as DisplayCurrency)
                      }
                      aria-label={formatTemplate(ui.modal.convertCurrencyAria, {
                        title: attraction.title,
                      })}
                      className="min-h-[44px] max-w-full cursor-pointer rounded-md border border-blue-200 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#0F2B6B] focus:border-[#0066FF] focus:outline-none"
                    >
                      {CURRENCY_OPTIONS.map((curr) => (
                        <option key={curr.code} value={curr.code}>
                          {curr.optionLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="font-mono text-xs font-bold text-[#0F2B6B] tabular-nums">
                    {formatApproxConverted(
                      totalNumeric,
                      partnerCurrency,
                      displayCurrency,
                      ui.modal.approxPrefix,
                      intlLocale
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                {ui.modal.currencyDisclaimer}
              </p>

              <div className="mt-3 text-[11px] font-medium text-slate-500">
                {ui.modal.directPartnerCheckout}{' '}
                {formatSupportedPayments(
                  winner.partner.paymentMethods,
                  ui.modal.paymentMethods
                )}
              </div>

              <div className="mt-4">
                {isFlexible && !dateAvailability.flexibleAvailable ? (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="flex min-h-[50px] w-full cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-200 px-4 py-3 text-center text-sm font-extrabold text-slate-500 whitespace-normal wrap-break-word"
                    >
                      <span>
                        <SafeParenText text={ui.modal.noAvailabilityDate} />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCardDates((prev) => ({
                          ...prev,
                          [attraction.id]: nextFlexibleDateKey,
                        }))
                      }
                      className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#0F2B6B] px-4 py-2.5 text-center text-xs font-bold text-white hover:bg-[#0066FF] transition-colors whitespace-normal wrap-break-word"
                    >
                      <span>
                        <SafeParenText
                          text={formatTemplate(ui.modal.selectDateToBook, {
                            date: formatShortDate(nextFlexibleDateKey, intlLocale),
                          })}
                        />
                      </span>
                    </button>
                  </div>
                ) : !isFlexible && dateAvailability.availableSlots.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextKey =
                        activeDate === todayKey
                          ? tomorrowKey
                          : toLocalDateKey(
                              new Date(
                                parseLocalDateKey(activeDate).getFullYear(),
                                parseLocalDateKey(activeDate).getMonth(),
                                parseLocalDateKey(activeDate).getDate() + 1
                              )
                            );
                      setCardDates((prev) => ({
                        ...prev,
                        [attraction.id]: nextKey,
                      }));
                    }}
                    className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F2B6B] px-4 py-3 text-center text-sm font-extrabold text-white shadow-sm hover:bg-[#0066FF] transition-colors whitespace-normal wrap-break-word"
                  >
                    <span>
                      <SafeParenText
                        text={
                          activeDate === todayKey
                            ? formatTemplate(ui.modal.selectTomorrowToBook, {
                                date: formatShortDate(tomorrowKey, intlLocale),
                              })
                            : ui.modal.selectNextDayToBook
                        }
                      />
                    </span>
                  </button>
                ) : (
                  <>
                    {resolvedModalBooking?.partner.promoHint && (
                      <div
                        role="note"
                        className="mb-2.5 flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/90 px-3 py-2 text-center text-xs font-semibold text-amber-950"
                      >
                        <Ticket className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                        <span>{resolvedModalBooking.partner.promoHint}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!resolvedModalBooking) return;

                        handleAffiliateClick(
                          attraction,
                          winner,
                          activeOption,
                          cardGuestCount,
                          activeDate
                        );
                        setRedirectPending({
                          partnerName: resolvedModalBooking.partner.name,
                          url: resolvedModalBooking.url,
                          price: formattedTotalPrice,
                          promoHint: resolvedModalBooking.partner.promoHint,
                          secondsLeft: 2,
                          ready: false,
                        });
                      }}
                      className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-4 py-3 text-center text-sm font-extrabold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-normal wrap-break-word"
                    >
                      <span>
                        <SafeParenText
                          text={formatTemplate(ui.modal.continueToPayment, {
                            price: formattedTotalPrice,
                          })}
                        />
                      </span>
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </>
                )}

                {/* 3 Trust Badges Below Payment Button */}
                <ul className="mt-3 grid grid-cols-1 gap-1.5 border-t border-slate-200/80 pt-3 text-[11px] font-semibold text-slate-600 sm:grid-cols-3">
                  <li className="flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-[#0066FF] shrink-0" aria-hidden="true" />
                    <span className="wrap-break-word">
                      <SafeParenText text={ui.modal.trustInstantTicket} />
                    </span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0F2B6B] shrink-0" aria-hidden="true" />
                    <span className="wrap-break-word">
                      <SafeParenText text={ui.modal.trustOfficialCheckout} />
                    </span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span className="wrap-break-word">
                      <SafeParenText text={ui.modal.trustFreeCancellation} />
                    </span>
                  </li>
                </ul>
              </div>

              {revealedPartnerName && (
                <div
                  role="status"
                  className="mt-3 flex items-start gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] leading-snug text-emerald-950"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="wrap-break-word">
                    <SafeParenText
                      text={formatTemplate(ui.modal.authorizedMerchantNotice, {
                        partner: revealedPartnerName,
                      })}
                    />
                  </span>
                </div>
              )}
            </section>
          </div>

          {redirectPending && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="partner-redirect-title"
              aria-describedby="partner-redirect-desc"
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
            >
              <div className="w-full max-w-md rounded-2xl border border-blue-200 bg-white p-4 text-center shadow-2xl sm:p-6">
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

                {redirectPending.promoHint && (
                  <div
                    role="note"
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-semibold text-amber-950"
                  >
                    <Ticket className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                    <span>{redirectPending.promoHint}</span>
                  </div>
                )}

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
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAF9]">
      <SeoHead
        activeCity={city}
        activeAttraction={modalAttraction}
        locale={locale}
        ui={ui}
      />
      {/* Sticky City Top Navigation & Instant Landmark Search Bar */}
      <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href={buildLocalizedPath(locale)}
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="inline-flex min-h-[44px] max-w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50 transition-colors whitespace-normal sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{ui.cityDetail.allCitiesBtn}</span>
            </a>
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
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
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
              <div className="group h-52 overflow-hidden rounded-2xl border border-white/25 shadow-xl sm:h-68 lg:h-full lg:min-h-[260px]">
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

        {/* Curated Essentials & Affiliate Disclosure Banner */}
        <div className="mt-6 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-4 text-sm text-[#0F2B6B] sm:px-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#0066FF] shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2
                id="city-attractions-heading"
                className="font-display text-base font-bold text-[#0F2B6B] break-words sm:text-lg"
              >
                {formatTemplate(ui.cityDetail.curatedHeading, { city: city.name })}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 break-words sm:text-sm">
                {ui.cityDetail.curatedBodyPrefix}{' '}
                <strong>{ui.cityDetail.affiliateDisclosureStrong}</strong>{' '}
                {ui.cityDetail.curatedBodyDisclosure}{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('disclaimer')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center text-left font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {ui.cityDetail.readDisclosureBtn}
                </button>
              </p>
            </div>
          </div>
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
              const resolvedCardOption = resolveBestBookingOption(
                attraction.offers,
                attraction.title,
                city.name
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
                  className="group flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#0066FF]/60 hover:shadow-md sm:p-5"
                >
                  <div className="flex min-w-0 flex-1 flex-col">
                    {/* Compact Category & Clock Duration Badge Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-semibold">
                        <span className="text-[#0066FF] wrap-break-word">
                          <SafeParenText text={ui.cityDetail.categories[attraction.category]} />
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-emerald-700 wrap-break-word">
                          <SafeParenText
                            text={
                              isFlexible
                                ? ui.cityDetail.flexibleEntryLabel
                                : ui.cityDetail.timedEntryLabel
                            }
                          />
                        </span>
                      </div>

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
                      <h3 className="font-display text-base font-bold leading-snug text-[#0B132B] wrap-break-word group-hover:text-[#0F2B6B] sm:text-lg">
                        <SafeParenText text={attraction.title} />
                      </h3>
                    </a>

                    <p className="mt-1 text-xs font-semibold text-[#0F2B6B]/75 wrap-break-word">
                      <SafeParenText text={attraction.subtitle} />
                    </p>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 wrap-break-word">
                      <SafeParenText text={attraction.description} />
                    </p>
                  </div>

                  {/* Card Footer: Per-Adult Price & Action CTA */}
                  {resolvedCardOption?.partner.promoHint && (
                    <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/85 px-2.5 py-1.5 text-[11px] font-semibold text-amber-950">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>{resolvedCardOption.partner.promoHint}</span>
                    </div>
                  )}
                  <div className="mt-4 flex flex-col items-stretch gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-600 wrap-break-word">
                        <SafeParenText text={ui.cityDetail.standardAdultTicket} />
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-baseline gap-1 font-mono text-lg font-extrabold text-[#0B132B] tabular-nums">
                        <span className="inline-block whitespace-nowrap">
                          {formatPartnerAmount(adultPrice, partnerCurrency, Number.isInteger(adultPrice) ? 0 : 2)}
                        </span>
                        <span className="font-sans text-xs font-semibold text-slate-700">
                          <SafeParenText text={ui.cityDetail.perAdultUnit} />
                        </span>
                      </div>
                    </div>

                    <a
                      href={attractionHref}
                      onClick={(e) => {
                        e.preventDefault();
                        openAttractionModal(attraction.id);
                      }}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F2B6B] px-4 py-2.5 text-center text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#0066FF] whitespace-normal wrap-break-word sm:w-auto"
                    >
                      <span>
                        <SafeParenText text={ui.cityDetail.selectTicketsBtn} />
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ProductFaq heading={ui.faq.heading} items={ui.faq.items} />

      {renderBookingModal()}
    </main>
  );
};
