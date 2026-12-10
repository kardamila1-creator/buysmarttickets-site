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
  ShieldCheck,
  SlidersHorizontal,
  Ticket,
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
import { evaluateOffers, getAttractionOptions } from '../utils/routing';
import { LandmarkVisual } from './LandmarkArtwork';
import type { LegalTab } from './LegalModal';
import {
  formatReadableDate,
  formatShortDate,
  MonthCalendarGrid,
  parseLocalDateKey,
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

function getDateAvailabilitySummary(
  attraction: AttractionItem,
  dateKey: string,
  baseAvailability: 'Available' | 'Selling Fast'
): {
  statusText: string;
  isSellingFast: boolean;
  availableSlots: string[];
} {
  const dateObj = parseLocalDateKey(dateKey);
  const dayOfWeek = dateObj.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
  const isSellingFast = baseAvailability === 'Selling Fast' || isWeekend;

  const hash =
    dateObj.getDate() + dateObj.getMonth() * 31 + attraction.id.length;
  const filteredSlots = attraction.timeSlots.filter((_, idx) => {
    if (attraction.timeSlots.length <= 2) return true;
    if (
      isWeekend &&
      attraction.timeSlots.length >= 4 &&
      idx === hash % attraction.timeSlots.length
    ) {
      return false;
    }
    return true;
  });

  const availableSlots =
    filteredSlots.length > 0 ? filteredSlots : attraction.timeSlots;

  return {
    statusText: isSellingFast
      ? `Selling Fast on ${formatShortDate(dateKey)} · ${availableSlots.length} times left`
      : `Available on ${formatShortDate(dateKey)} · ${availableSlots.length} times open`,
    isSellingFast,
    availableSlots,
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
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [cardDates, setCardDates] = useState<Record<string, string>>({});
  const [cardGuests, setCardGuests] = useState<Record<string, number>>({});
  const [openCardCalendarId, setOpenCardCalendarId] = useState<string | null>(null);
  const [openedPartners, setOpenedPartners] = useState<Record<string, string>>({});

  useEffect(() => {
    setCategoryFilter('All');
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
    if (categoryFilter === 'All') return city.attractions;
    return city.attractions.filter((a) => a.category === categoryFilter);
  }, [city.attractions, categoryFilter]);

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

    const estOrder = Number((offerEval.offer.priceEur * guestCount).toFixed(2));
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
      {/* Bright Sunlit City Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F2B6B] via-[#0055E6] to-[#0088FF] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <button
            type="button"
            onClick={onBack}
            className="mb-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-white/95 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to all 36 cities</span>
          </button>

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
                No experiences found in this category.
              </p>
              <button
                type="button"
                onClick={() => setCategoryFilter('All')}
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

              const activeDate = cardDates[attraction.id] || selectedDate;
              const cardGuestCount = cardGuests[attraction.id] ?? 2;
              const isCardCalendarOpen = openCardCalendarId === attraction.id;

              const baseAvailability =
                attraction.offers[0]?.availability || 'Available';
              const dateAvailability = getDateAvailabilitySummary(
                attraction,
                activeDate,
                baseAvailability
              );
              const storedSlot = selectedSlots[attraction.id];
              const activeSlot =
                storedSlot && dateAvailability.availableSlots.includes(storedSlot)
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
                activeSlot
              );
              const winner = evaluated[0];
              if (!winner) return null;

              const totalPrice = (winner.offer.priceEur * cardGuestCount).toFixed(2);
              const originalTotal = winner.offer.originalPriceEur
                ? (winner.offer.originalPriceEur * cardGuestCount).toFixed(2)
                : null;
              const supportsConcessionNotice =
                attraction.category === 'Skip-the-Line' ||
                attraction.category === 'Museums';
              const revealedPartnerName = openedPartners[attraction.id];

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
                                cardGuestCount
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
                                    <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
                                      €{tierPrice.toFixed(0)}/adult
                                    </span>
                                  </div>
                                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                                    Standard Adult Ticket
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* (b) Date & (c) Adults Selection Boxes */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {/* (b) Date Picker Box */}
                          <div
                            data-card-calendar={attraction.id}
                            className={`relative rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 ${
                              isCardCalendarOpen ? 'z-40' : ''
                            }`}
                          >
                            <div className="mb-2 flex items-center justify-between text-xs">
                              <span className="font-bold text-[#0F2B6B]">
                                2. Date
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                Daily availability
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
                              <div className="absolute left-0 top-full z-50 mt-2">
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
                          </div>

                          {/* (c) Adults Stepper Box */}
                          <div className="rounded-xl border border-amber-200 bg-amber-50/55 p-3.5">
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
                                        (prev[attraction.id] ?? 2) - 1
                                      ),
                                    }))
                                  }
                                  aria-label={`Decrease adults for ${attraction.title}`}
                                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-bold text-[#0F2B6B] hover:bg-slate-100 active:scale-95 transition-transform"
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
                                        (prev[attraction.id] ?? 2) + 1
                                      ),
                                    }))
                                  }
                                  aria-label={`Increase adults for ${attraction.title}`}
                                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-bold text-[#0F2B6B] hover:bg-slate-100 active:scale-95 transition-transform"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Time Slots & Selected Date Availability */}
                      <div className="mt-4">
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
                              dateAvailability.isSellingFast
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {dateAvailability.statusText}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {dateAvailability.availableSlots.map((slot) => {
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
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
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
                        {/* Subdued Helper Unit Price (/ adult) */}
                        <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
                          <span className="text-xs font-semibold text-emerald-700">
                            Lowest Verified Price
                          </span>
                          <div className="flex items-baseline gap-1.5 text-xs text-slate-500 tabular-nums">
                            <span className="font-mono font-semibold text-slate-500">
                              €{winner.offer.priceEur.toFixed(2)}
                            </span>
                            {winner.offer.originalPriceEur && (
                              <span className="font-mono text-[11px] text-slate-400 line-through">
                                €{winner.offer.originalPriceEur.toFixed(2)}
                              </span>
                            )}
                            <span className="text-slate-400">/ adult</span>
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
                                  Date &amp; Time
                                </dt>
                                <dd className="mt-0.5 font-mono font-bold text-[#0B132B] tabular-nums">
                                  {formatShortDate(activeDate)} · {activeSlot}
                                </dd>
                              </div>
                              <div className="text-right">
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

                          {/* Prominent Total Price Highlight */}
                          <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50/80 px-3.5 py-3">
                            <div className="flex items-end justify-between gap-3">
                              <div>
                                <div className="text-xs font-extrabold uppercase tracking-wide text-[#0F2B6B]">
                                  Total Price
                                </div>
                                <div className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
                                  {cardGuestCount}{' '}
                                  {cardGuestCount === 1 ? 'Adult' : 'Adults'} × €
                                  {winner.offer.priceEur.toFixed(2)}
                                </div>
                              </div>
                              <div className="text-right">
                                {originalTotal && (
                                  <div className="font-mono text-xs text-slate-400 line-through tabular-nums">
                                    €{originalTotal}
                                  </div>
                                )}
                                <div className="font-mono text-3xl font-extrabold leading-none tracking-tight text-[#0B132B] tabular-nums">
                                  €{totalPrice}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 text-xs text-slate-500">
                          {winner.offer.freeCancellation
                            ? 'Free cancellation up to 24h before'
                            : 'Instant QR ticket on your phone'}
                        </div>

                        <div className="mt-1 text-[11px] font-medium text-slate-500">
                          Direct Partner Checkout: {formatSupportedPayments(winner.partner.paymentMethods)}
                        </div>
                      </div>

                      <div className="mt-4">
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
                          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap"
                        >
                          <span>
                            Continue to Payment · €{totalPrice}
                          </span>
                          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </a>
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
