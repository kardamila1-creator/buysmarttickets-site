import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Ticket,
  X,
} from 'lucide-react';
import type {
  AttractionCategory,
  AttractionItem,
  CityData,
  EvaluatedOffer,
  PaymentMethodId,
  TicketOptionTier,
} from '../types';
import { recordFunnelEvent } from '../utils/analytics';
import {
  CURRENCY_OPTIONS,
  type DisplayCurrency,
  formatApproxConverted,
  formatPartnerAmount,
  getPartnerCurrency,
  toEurForAnalytics,
} from '../utils/currency';
import { evaluateOffers, getAttractionOptions } from '../utils/routing';
import { LandmarkVisual } from './LandmarkArtwork';
import type { LegalTab } from './LegalModal';
import {
  formatReadableDate,
  formatShortDate,
  MonthCalendarGrid,
  parseLocalDateKey,
  toLocalDateKey,
} from './VisitCalendar';

interface CityDetailViewProps {
  city: CityData;
  selectedDate: string;
  focusAttractionId?: string | null;
  onBack: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

const CATEGORIES: Array<'All' | AttractionCategory> = [
  'All',
  'Skip-the-Line',
  'Museums',
  'Events & Tours',
  'City Passes',
];

function formatSupportedPayments(methods: PaymentMethodId[]): string {
  const labels: Record<PaymentMethodId, string> = {
    card: 'Card',
    apple_pay: 'Apple Pay',
    google_pay: 'Google Pay',
    paypal: 'PayPal',
  };
  return methods.map((m) => labels[m]).join(' · ');
}

function toMinutesOfDay(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function isMultiDayValidity(duration: string): boolean {
  const lower = duration.toLowerCase();
  return (
    lower.includes('day') &&
    !lower.includes('full day') &&
    !lower.includes('half day')
  ) || lower.includes('48 hours') || lower.includes('72 hours') || lower.includes('year');
}

export interface SlotAvailabilityItem {
  slot: string;
  available: boolean;
}

function isFlexibleUnavailableOnDate(
  attraction: AttractionItem,
  dateKey: string,
  now: Date
): { available: boolean; reason?: string } {
  const dateObj = parseLocalDateKey(dateKey);
  const weekday = dateObj.getDay();
  if (attraction.closedWeekdays?.includes(weekday)) {
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    return { available: false, reason: `Venue closed on ${dayName}s` };
  }
  if (attraction.unavailableDates?.includes(dateKey)) {
    return { available: false, reason: 'Sold out for this date' };
  }
  const lastEntry = attraction.openingHours?.lastEntry ?? '17:00';
  const todayKey = toLocalDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (
    dateKey === todayKey &&
    !isMultiDayValidity(attraction.duration) &&
    nowMinutes >= toMinutesOfDay(lastEntry)
  ) {
    return {
      available: false,
      reason: `Last entry for today (${lastEntry}) has passed`,
    };
  }
  return { available: true };
}

function findNextAvailableFlexibleDate(
  attraction: AttractionItem,
  fromDateKey: string,
  now: Date
): string {
  const base = parseLocalDateKey(fromDateKey);
  for (let offset = 1; offset <= 14; offset++) {
    const candidate = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + offset
    );
    const key = toLocalDateKey(candidate);
    if (isFlexibleUnavailableOnDate(attraction, key, now).available) {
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
  now: Date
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
    const openUntil = attraction.openingHours?.openUntil ?? '18:00';
    const lastEntry = attraction.openingHours?.lastEntry ?? '17:00';
    const flexCheck = isFlexibleUnavailableOnDate(attraction, dateKey, now);
    const isSellingFast = baseAvailability === 'Selling Fast' || !flexCheck.available;
    return {
      statusText: flexCheck.available
        ? `Flexible Entry • Open until ${openUntil} (Last entry: ${lastEntry})`
        : 'No availability for this date',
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

  // On today's date, if a high-demand attraction has 2+ future slots remaining and none
  // of the remaining slots were caught by the base hash, mark the soonest slot sold out.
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

  return {
    statusText: allPassedToday
      ? `No slots remaining today (${formatShortDate(dateKey)})`
      : noOpenSlots
        ? `Sold out on ${formatShortDate(dateKey)}`
        : isSellingFast
          ? `Selling Fast on ${formatShortDate(dateKey)} · ${availableSlots.length} open${soldOutCount > 0 ? ` · ${soldOutCount} sold out` : ''}`
          : `Available on ${formatShortDate(dateKey)} · ${availableSlots.length} times open`,
    isSellingFast: isSellingFast || noOpenSlots,
    slots,
    availableSlots,
    allPassedToday,
    flexibleAvailable: true,
  };
}

export const CityDetailView: React.FC<CityDetailViewProps> = ({
  city,
  selectedDate,
  focusAttractionId,
  onBack,
  onOpenLegal,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | AttractionCategory>(
    'All'
  );
  const [attractionSearch, setAttractionSearch] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [cardDates, setCardDates] = useState<Record<string, string>>({});
  const [cardGuests, setCardGuests] = useState<Record<string, number>>({});
  const [openCardCalendarId, setOpenCardCalendarId] = useState<string | null>(null);
  const [openedPartners, setOpenedPartners] = useState<Record<string, string>>({});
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
    setOpenCardCalendarId(null);
  }, [city.id]);

  useEffect(() => {
    if (!focusAttractionId) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById(`attraction-${focusAttractionId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [city.id, focusAttractionId]);

  useEffect(() => {
    if (!openCardCalendarId) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest(`[data-card-calendar="${openCardCalendarId}"]`)) {
        return;
      }
      setOpenCardCalendarId(null);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [openCardCalendarId]);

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
      const haystack = `${a.title} ${a.subtitle} ${a.description} ${a.category}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(q);
    });
  }, [city.attractions, categoryFilter, attractionSearch]);

  const handleAffiliateClick = (
    attraction: AttractionItem,
    offerEval: EvaluatedOffer,
    optionTier: TicketOptionTier,
    guestCount: number
  ) => {
    setOpenedPartners((prev) => ({
      ...prev,
      [attraction.id]: offerEval.partner.name,
    }));

    const partnerOrderAmount = offerEval.offer.priceEur * guestCount;
    const estOrder = toEurForAnalytics(partnerOrderAmount, partnerCurrency);
    const estCommission = Number(
      ((estOrder * offerEval.partner.commissionPct) / 100).toFixed(2)
    );
    const preferredMethod = offerEval.partner.paymentMethods[0] || 'card';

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
      cookieDays: offerEval.partner.cookieDays,
      subId: `${city.id}_${attraction.id}_${optionTier.id}`,
    });
  };

  return (
    <main className="min-h-screen bg-[#FAFAF9]">
      {/* Sticky City Top Navigation & Instant Landmark Search Bar */}
      <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>All 36 Cities</span>
            </button>
            <span className="text-xs font-bold text-slate-500 sm:hidden">
              {filteredAttractions.length}/{city.attractions.length} in {city.name}
            </span>
          </div>

          <div className="flex flex-1 items-center gap-2 sm:max-w-md lg:max-w-lg">
            <div className="relative flex flex-1 items-center rounded-xl border border-slate-300 bg-white focus-within:border-[#0066FF] focus-within:ring-2 focus-within:ring-[#0066FF]/20">
              <Search
                className="pointer-events-none ml-3 h-4 w-4 text-[#0066FF] shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={attractionSearch}
                onChange={(e) => setAttractionSearch(e.target.value)}
                placeholder={`Search landmark in ${city.name}...`}
                aria-label={`Search landmark or attraction in ${city.name}`}
                className="min-h-[44px] w-full bg-transparent px-2.5 py-2 text-sm font-medium text-[#0B132B] placeholder:text-slate-400 focus:outline-none"
              />
              {attractionSearch && (
                <button
                  type="button"
                  onClick={() => setAttractionSearch('')}
                  aria-label="Clear landmark search"
                  className="mr-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <span className="hidden text-xs font-bold text-slate-500 whitespace-nowrap sm:inline">
              {filteredAttractions.length} of {city.attractions.length}
            </span>
          </div>
        </div>
      </div>

      {/* Bright Sunlit City Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F2B6B] via-[#0055E6] to-[#0088FF] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-300">
                <span>{city.country}</span>
                <span aria-hidden="true">·</span>
                <span>{city.landmark}</span>
                <span aria-hidden="true">·</span>
                <span>{city.attractions.length} Experiences Available</span>
              </div>

              <h1
                className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {city.name} Skip-the-Line Museum Tickets &amp; Attraction Passes
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/95 sm:text-lg">
                {city.tagline} We feature only {city.name}’s most important attractions and events—selected through our own research so you never get overwhelmed—and connect you directly with the single best-value ticket option.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/95">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>Choose Standard, Audio Guide, or Guided Tour</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>Lowest available price guaranteed</span>
                </div>
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>Instant mobile QR tickets</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="group h-60 overflow-hidden rounded-2xl border border-white/25 shadow-xl sm:h-68 lg:h-full lg:min-h-[260px]">
                <LandmarkVisual city={city} className="h-full w-full" priority />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Bar, Disclosure & Attraction Cards */}
      <section
        aria-labelledby="city-attractions-heading"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs font-semibold text-slate-600">
              Available ticket types in {city.name}:
            </div>
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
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
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      !available
                        ? 'cursor-not-allowed text-slate-400 opacity-60'
                        : active
                          ? 'cursor-pointer bg-[#0F2B6B] text-white shadow-sm'
                          : 'cursor-pointer text-slate-700 hover:text-[#0B132B]'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Curated Essentials, Best-Value Promise & Affiliate Disclosure Banner */}
        <div className="mt-6 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-5 py-4 text-sm text-[#0F2B6B]">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#0066FF] shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="city-attractions-heading"
                className="font-display text-base font-bold text-[#0F2B6B] sm:text-lg"
              >
                Curated {city.name} Essentials · Best &amp; Most Cost-Effective Ticket Selected
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                We include only the most important landmarks, skip-the-line museum tickets, and attraction passes in {city.name} so you aren’t overwhelmed by confusing duplicates—making your choice quick and easy. <strong>Affiliate Disclosure:</strong> We may earn a commission from qualifying bookings made through our outgoing partner links at no extra cost to you.{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('disclaimer')}
                  className="cursor-pointer font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  Read Disclosure
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Semantic Article Cards with Direct External Affiliate Links */}
        <div className="mt-6 space-y-5">
          {filteredAttractions.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-700">
                {attractionSearch.trim()
                  ? `No attractions matching "${attractionSearch.trim()}" in ${city.name}.`
                  : 'No experiences found in this category.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setAttractionSearch('');
                }}
                className="mt-4 min-h-[44px] cursor-pointer rounded-lg bg-[#0F2B6B] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Show All Experiences
              </button>
            </div>
          ) : (
            filteredAttractions.map((attraction) => {
              const optionTiers = getAttractionOptions(attraction);
              const activeOptionId =
                selectedOptions[attraction.id] || optionTiers[0].id;
              const activeOption =
                optionTiers.find((opt) => opt.id === activeOptionId) ||
                optionTiers[0];

              const rawDate = cardDates[attraction.id] || selectedDate;
              const activeDate = rawDate < todayKey ? todayKey : rawDate;
              const cardGuestCount = cardGuests[attraction.id] ?? 1;
              const isCardCalendarOpen = openCardCalendarId === attraction.id;
              const isFlexible = attraction.entryMode === 'flexible';
              const openUntil = attraction.openingHours?.openUntil ?? '18:00';
              const lastEntry = attraction.openingHours?.lastEntry ?? '17:00';

              const baseAvailability =
                attraction.offers[0]?.availability || 'Available';
              const dateAvailability = getDateAvailabilitySummary(
                attraction,
                activeDate,
                baseAvailability,
                now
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
                partnerCurrency
              );
              const winner = evaluated[0];
              if (!winner) return null;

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
                ? findNextAvailableFlexibleDate(attraction, activeDate, now)
                : tomorrowKey;

              return (
                <article
                  key={attraction.id}
                  id={`attraction-${attraction.id}`}
                  className={`rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md sm:p-6 ${
                    isCardCalendarOpen ? 'relative z-30' : ''
                  }`}
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    {/* Left Attraction Details, Separated Ticket Type / Date / Adults Controls & Time Slots */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                        <span className="text-[#0066FF]">{attraction.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#0F2B6B]">Standard Adult Ticket</span>
                        <span aria-hidden="true">·</span>
                        <span>Duration: {attraction.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700">{attraction.entryType}</span>
                      </div>

                      <h3 className="font-display mt-2 text-xl font-bold text-[#0B132B] sm:text-2xl">
                        {attraction.title}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {attraction.subtitle}
                      </p>

                      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                        {attraction.description}
                      </p>

                      {/* Visually Separated Controls: (1) Ticket Type, (2) Date, (3) Adults */}
                      <div className="mt-5 space-y-3">
                        {/* (a) Ticket Type Selection Box */}
                        <div className="rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 sm:p-4">
                          <div className="mb-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0F2B6B]">
                              <span>1. Ticket Type</span>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="font-semibold text-[#0066FF]">
                                Standard Adult Ticket
                              </span>
                            </div>
                            <span className="text-xs text-slate-500">
                              {activeOption.summary}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {optionTiers.map((tier) => {
                              const tierEval = evaluateOffers(
                                attraction.offers,
                                city.id,
                                attraction.id,
                                tier,
                                activeDate,
                                cardGuestCount,
                                'card',
                                activeSlot,
                                partnerCurrency
                              )[0];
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
                                  className={`flex min-h-[52px] cursor-pointer flex-col justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                                    isSelected
                                      ? 'border-[#0066FF] bg-white text-[#0F2B6B] ring-2 ring-[#0066FF]/25 shadow-xs'
                                      : 'border-slate-200 bg-white/75 text-slate-700 hover:border-slate-300 hover:bg-white'
                                  }`}
                                >
                                  <div className="flex w-full items-start justify-between gap-2">
                                    <span className="text-xs font-bold leading-snug">
                                      {tier.label}
                                    </span>
                                  </div>
                                  <div className="mt-2 flex w-full items-baseline justify-between gap-2 border-t border-slate-100 pt-1.5">
                                    <span className="text-[11px] font-semibold text-slate-600">
                                      Standard Adult Ticket
                                    </span>
                                    <span
                                      className={`font-mono text-sm font-semibold tabular-nums shrink-0 sm:text-[15px] ${
                                        isSelected ? 'text-[#0F2B6B]' : 'text-[#0B132B]'
                                      }`}
                                    >
                                      {formatPartnerAmount(tierPrice, partnerCurrency, 0)} / adult
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* (b) Date & Time Selection Box + (c) Adults Selection Box */}
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                          {/* (b) Date & Entry Time Box */}
                          <div
                            data-card-calendar={attraction.id}
                            className={`relative rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 sm:p-4 md:col-span-7 ${
                              isCardCalendarOpen ? 'z-40' : ''
                            }`}
                          >
                            <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#0F2B6B]">
                                {isFlexible ? '2. Date & Opening Hours' : '2. Date & Entry Time'}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                {isFlexible ? 'Flexible entry' : 'Live slots'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenCardCalendarId((prev) =>
                                  prev === attraction.id ? null : attraction.id
                                )
                              }
                              aria-expanded={isCardCalendarOpen}
                              aria-label={`Select visit date for ${attraction.title}`}
                              className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-left transition-colors ${
                                isCardCalendarOpen
                                  ? 'border-[#0066FF] ring-2 ring-[#0066FF]/25'
                                  : 'border-blue-200 hover:border-[#0066FF]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <CalendarIcon
                                  className="h-4 w-4 text-[#0066FF] shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="truncate font-mono text-xs font-bold text-[#0F2B6B]">
                                  {formatReadableDate(activeDate)}
                                </span>
                              </span>
                              <span className="text-xs font-bold text-[#FF5A1F] shrink-0">
                                Change ▾
                              </span>
                            </button>

                            {isCardCalendarOpen && (
                              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs md:absolute md:inset-auto md:left-0 md:top-full md:block md:bg-transparent md:p-0 md:pt-2 md:backdrop-blur-none">
                                <MonthCalendarGrid
                                  selectedDate={activeDate}
                                  onSelectDate={(dateKey) => {
                                    setCardDates((prev) => ({
                                      ...prev,
                                      [attraction.id]: dateKey,
                                    }));
                                  }}
                                  onClose={() => setOpenCardCalendarId(null)}
                                />
                              </div>
                            )}

                            {/* Time Slots (Timed Entry) OR Opening Hours Notice (Flexible / Open Entry) */}
                            <div className="mt-3 border-t border-blue-200/70 pt-3">
                              {isFlexible ? (
                                dateAvailability.flexibleAvailable ? (
                                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/90 px-3 py-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                      <div className="flex items-center gap-2 font-bold text-emerald-900">
                                        <Clock className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                                        <span>
                                          Flexible Entry • Open until {openUntil} (Last entry: {lastEntry})
                                        </span>
                                      </div>
                                      <span className="text-[11px] font-semibold text-emerald-700">
                                        No fixed time slot required
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <div
                                    role="status"
                                    className="rounded-lg border border-rose-200 bg-rose-50/90 px-3 py-2.5 text-xs text-rose-950"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                                      <span>No availability for this date</span>
                                      <span className="text-[11px] font-semibold text-rose-700">
                                        Open until {openUntil} (Last entry: {lastEntry})
                                      </span>
                                    </div>
                                    {dateAvailability.flexibleUnavailableReason && (
                                      <p className="mt-1 text-[11px] font-medium text-rose-800">
                                        {dateAvailability.flexibleUnavailableReason}.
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
                                      className="mt-2 min-h-[44px] w-full cursor-pointer rounded-lg bg-[#0F2B6B] px-3 py-2 text-xs font-bold text-white hover:bg-[#0066FF] transition-colors sm:w-auto"
                                    >
                                      Select Next Available Date ({formatShortDate(nextFlexibleDateKey)})
                                    </button>
                                  </div>
                                )
                              ) : (
                                <>
                                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-1.5 font-semibold text-slate-600">
                                      <Clock className="h-3.5 w-3.5 text-[#0066FF] shrink-0" aria-hidden="true" />
                                      <span>
                                        Entry times on{' '}
                                        <strong className="text-[#0F2B6B]">
                                          {formatReadableDate(activeDate)}
                                        </strong>
                                        :
                                      </span>
                                    </div>
                                    <span
                                      className={`text-[11px] font-bold ${
                                        dateAvailability.allPassedToday ||
                                        dateAvailability.availableSlots.length === 0
                                          ? 'text-rose-700'
                                          : dateAvailability.isSellingFast
                                            ? 'text-amber-700'
                                            : 'text-emerald-700'
                                      }`}
                                    >
                                      {dateAvailability.statusText}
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
                                              aria-label={`${slot} — No availability`}
                                              title="Sold out — No availability for this time slot"
                                              className="flex min-h-[44px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/90 px-3 py-1.5 font-mono text-xs font-semibold text-slate-400 tabular-nums"
                                            >
                                              <span className="line-through">{slot}</span>
                                              <span className="font-sans text-[11px] font-bold text-rose-600/85">
                                                — No availability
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
                                                ? 'border-[#0066FF] bg-[#0066FF] text-white'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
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
                                      <span>
                                        {activeDate === todayKey
                                          ? 'No remaining time slots today — please select another date'
                                          : `No remaining time slots on ${formatShortDate(activeDate)} — please select another date`}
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
                                        className="min-h-[44px] cursor-pointer rounded-lg bg-[#0F2B6B] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#0066FF] transition-colors shrink-0"
                                      >
                                        {activeDate === todayKey
                                          ? `Select Tomorrow (${formatShortDate(tomorrowKey)})`
                                          : 'Select Next Day'}
                                      </button>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>

                          {/* (c) Adults Stepper Box */}
                          <div className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/55 p-3.5 sm:p-4 md:col-span-5">
                            <div>
                              <div className="mb-2 flex items-center justify-between text-xs">
                                <span className="font-bold text-[#0F2B6B]">
                                  3. Adults
                                </span>
                                <span className="text-[11px] font-medium text-slate-500">
                                  Standard Adult Ticket
                                </span>
                              </div>
                              <div className="flex min-h-[46px] items-center justify-between rounded-lg border border-amber-200/90 bg-white px-3 py-1.5">
                                <span className="text-xs font-bold text-[#0B132B]">
                                  Adults
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setCardGuests((prev) => ({
                                        ...prev,
                                        [attraction.id]: Math.max(
                                          1,
                                          (prev[attraction.id] ?? 1) - 1
                                        ),
                                      }))
                                    }
                                    aria-label={`Decrease adults for ${attraction.title}`}
                                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-bold text-[#0F2B6B] hover:bg-slate-100 active:scale-95 transition-transform"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-7 text-center font-mono text-sm font-extrabold text-[#0B132B] tabular-nums">
                                    {cardGuestCount}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setCardGuests((prev) => ({
                                        ...prev,
                                        [attraction.id]: Math.min(
                                          12,
                                          (prev[attraction.id] ?? 1) + 1
                                        ),
                                      }))
                                    }
                                    aria-label={`Increase adults for ${attraction.title}`}
                                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-bold text-[#0F2B6B] hover:bg-slate-100 active:scale-95 transition-transform"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </div>
                            <p className="mt-2.5 text-[11px] leading-snug text-slate-600">
                              All adults receive {attraction.entryType.toLowerCase()} in {partnerCurrency}.
                            </p>
                          </div>
                        </div>
                      </div>

                      {supportsConcessionNotice && (
                        <p className="mt-3.5 flex items-start gap-1.5 text-xs leading-relaxed text-slate-500">
                          <Info className="mt-0.5 h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                          <span>
                            Online rate covers guaranteed Standard Adult Ticket entry. Reduced student or disability concessions (where offered at the venue) require official photo ID, Student Card, or Disability Certificate upon arrival.
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Right Order Summary & Prominent Total Price Checkout Box */}
                    <div className="flex w-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/90 p-5 lg:w-[350px] xl:w-[370px] shrink-0">
                      <div>
                        {/* Helper Unit Price (/ adult) */}
                        <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
                          <span className="text-xs font-semibold text-emerald-700">
                            Lowest Verified Price
                          </span>
                          <div className="flex items-baseline gap-1.5 text-sm font-semibold text-[#0B132B] tabular-nums">
                            <span className="font-mono">
                              {formatPartnerAmount(winner.offer.priceEur, partnerCurrency)}
                            </span>
                            {winner.offer.originalPriceEur && (
                              <span className="font-mono text-xs font-normal text-slate-400 line-through">
                                {formatPartnerAmount(winner.offer.originalPriceEur, partnerCurrency)}
                              </span>
                            )}
                            <span className="text-xs font-semibold text-slate-700">/ adult</span>
                          </div>
                        </div>

                        {/* Distinct Order Summary Box */}
                        <div className="mt-3.5 rounded-xl border-2 border-[#0F2B6B]/20 bg-white p-4 shadow-xs">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2B6B]">
                            Order Summary
                          </div>

                          <dl className="mt-2.5 divide-y divide-slate-100 text-xs">
                            <div className="py-2">
                              <dt className="text-[11px] font-medium text-slate-500">
                                Attraction / Experience
                              </dt>
                              <dd className="mt-0.5 font-display text-sm font-bold leading-snug text-[#0B132B]">
                                {attraction.title}
                              </dd>
                            </div>

                            <div className="py-2">
                              <dt className="text-[11px] font-medium text-slate-500">
                                Ticket Type
                              </dt>
                              <dd className="mt-0.5 font-bold text-[#0F2B6B]">
                                Standard Adult Ticket · {activeOption.label}
                              </dd>
                            </div>

                            <div className="flex items-start justify-between gap-3 py-2">
                              <div>
                                <dt className="text-[11px] font-medium text-slate-500">
                                  {isFlexible ? 'Visit Date & Entry' : 'Date & Time'}
                                </dt>
                                <dd className="mt-0.5 font-mono font-bold text-[#0B132B] tabular-nums">
                                  {isFlexible
                                    ? dateAvailability.flexibleAvailable
                                      ? `${formatShortDate(activeDate)} · Flexible (Last entry ${lastEntry})`
                                      : `${formatShortDate(activeDate)} · No availability for this date`
                                    : activeSlot
                                      ? `${formatShortDate(activeDate)} · ${activeSlot}`
                                      : activeDate === todayKey
                                        ? `${formatShortDate(activeDate)} · No slots left today`
                                        : `${formatShortDate(activeDate)} · No availability`}
                                </dd>
                              </div>
                              <div className="text-right shrink-0">
                                <dt className="text-[11px] font-medium text-slate-500">
                                  Adults
                                </dt>
                                <dd className="mt-0.5 font-mono font-bold text-[#0B132B] tabular-nums">
                                  {cardGuestCount}{' '}
                                  {cardGuestCount === 1 ? 'Adult' : 'Adults'}
                                </dd>
                              </div>
                            </div>
                          </dl>

                          {/* Prominent Total Price Highlight in Official Partner Currency + Currency Converter */}
                          <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50/80 px-3.5 py-3">
                            {/* Clear dark per-adult calculation breakdown directly above Total Price */}
                            <div className="mb-2 flex items-center justify-between gap-2 border-b border-blue-200/80 pb-2 text-sm font-semibold text-[#0B132B] tabular-nums">
                              <span className="font-mono">
                                {cardGuestCount}{' '}
                                {cardGuestCount === 1 ? 'Adult' : 'Adults'} ×{' '}
                                {formatPartnerAmount(winner.offer.priceEur, partnerCurrency)}
                              </span>
                              <span className="text-xs font-bold text-[#0F2B6B]">
                                = {formattedTotalPrice}
                              </span>
                            </div>

                            <div className="flex items-end justify-between gap-2">
                              <div>
                                <div className="text-xs font-extrabold uppercase tracking-wide text-[#0F2B6B]">
                                  Total Price
                                </div>
                                <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[#0066FF]">
                                  {partnerCurrency} · Charged in Partner Currency
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                {originalTotal && (
                                  <div className="font-mono text-xs text-slate-400 line-through tabular-nums">
                                    {originalTotal}
                                  </div>
                                )}
                                <div className="font-mono text-3xl font-extrabold leading-none tracking-tight text-[#0B132B] tabular-nums">
                                  {formattedTotalPrice}
                                </div>
                              </div>
                            </div>

                            {/* Subtle Currency Converter Selector & Indicative Estimate */}
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-blue-200/80 pt-2.5">
                              <label
                                htmlFor={`currency-select-${attraction.id}`}
                                className="text-[11px] font-semibold text-slate-600"
                              >
                                Estimate in:
                              </label>
                              <select
                                id={`currency-select-${attraction.id}`}
                                value={displayCurrency}
                                onChange={(e) =>
                                  setDisplayCurrency(e.target.value as DisplayCurrency)
                                }
                                aria-label={`Convert total price currency for ${attraction.title}`}
                                className="min-h-[36px] cursor-pointer rounded-md border border-blue-200 bg-white px-2 py-1 font-mono text-xs font-bold text-[#0F2B6B] focus:border-[#0066FF] focus:outline-none"
                              >
                                {CURRENCY_OPTIONS.map((curr) => (
                                  <option key={curr.code} value={curr.code}>
                                    {curr.optionLabel}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="mt-1.5 text-right font-mono text-xs font-bold text-[#0F2B6B] tabular-nums">
                              {formatApproxConverted(
                                totalNumeric,
                                partnerCurrency,
                                displayCurrency
                              )}
                            </div>
                          </div>

                          {/* Partner Checkout Currency & Indicative Rate Note */}
                          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                            Payment is processed in our partner&apos;s checkout currency. Converted amounts are indicative and the final price on our partner&apos;s page may vary slightly due to live exchange rates or local taxes.
                          </p>
                        </div>

                        <div className="mt-3 text-[11px] font-medium text-slate-500">
                          Direct Partner Checkout: {formatSupportedPayments(winner.partner.paymentMethods)}
                        </div>
                      </div>

                      <div className="mt-4">
                        {isFlexible && !dateAvailability.flexibleAvailable ? (
                          <div className="space-y-2">
                            <button
                              type="button"
                              disabled
                              aria-disabled="true"
                              className="flex min-h-[50px] w-full cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-200 px-4 py-3 text-center text-sm font-extrabold text-slate-500"
                            >
                              No availability for this date
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCardDates((prev) => ({
                                  ...prev,
                                  [attraction.id]: nextFlexibleDateKey,
                                }))
                              }
                              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#0F2B6B] px-4 py-2.5 text-center text-xs font-bold text-white hover:bg-[#0066FF] transition-colors"
                            >
                              Select {formatShortDate(nextFlexibleDateKey)} to Book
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
                            className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F2B6B] px-4 py-3 text-center text-sm font-extrabold text-white shadow-sm hover:bg-[#0066FF] transition-colors"
                          >
                            <span>
                              {activeDate === todayKey
                                ? `Select Tomorrow (${formatShortDate(tomorrowKey)}) to Book`
                                : 'Select Next Day to Book'}
                            </span>
                          </button>
                        ) : (
                          <a
                            href={winner.affiliateDeepLink}
                            target="_blank"
                            rel="nofollow sponsored noopener"
                            onClick={() =>
                              handleAffiliateClick(
                                attraction,
                                winner,
                                activeOption,
                                cardGuestCount
                              )
                            }
                            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-4 py-3 text-center text-sm font-extrabold text-white shadow-sm hover:bg-[#E04812] transition-colors"
                          >
                            <span>
                              Continue to Payment · {formattedTotalPrice}
                            </span>
                            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </a>
                        )}

                        {/* 3 Trust Badges Below Payment Button */}
                        <ul className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-3 text-[11px] font-semibold text-slate-600">
                          <li className="flex items-center gap-2">
                            <Smartphone className="h-3.5 w-3.5 text-[#0066FF] shrink-0" aria-hidden="true" />
                            <span>Instant Digital Ticket (Email &amp; Smartphone)</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#0F2B6B] shrink-0" aria-hidden="true" />
                            <span>Official Partner Checkout</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                            <span>Free Cancellation up to 24h (where applicable)</span>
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
                          <span>
                            Authorized Merchant Checkout:{' '}
                            <strong>{revealedPartnerName}</strong>. Payment processing, ticket issuance, cancellations &amp; refunds are handled directly by {revealedPartnerName}.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
};
