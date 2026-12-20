import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Cookie,
  CreditCard,
  Download,
  ExternalLink,
  Globe2,
  KeyRound,
  Lock,
  LogOut,
  MousePointerClick,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AFFILIATE_PARTNERS_CONFIG } from '../config/affiliatePartners';
import { CORE_PARTNER_IDS, PARTNER_SETTINGS } from '../config/partnerSettings';
import { AFFILIATE_PARTNERS } from '../data/affiliates';
import { CITIES } from '../data/cities';
import { SafeParenText } from './SafeParenText';
import { auth, googleProvider, isVerifiedOwner, OWNER_EMAIL } from '../lib/firebase';
import type { PaymentMethodId } from '../types';
import {
  type ConfirmedConversionRecord,
  type ConversionScope,
  type ConversionStatus,
  createConfirmedConversion,
  DEFAULT_GO_LIVE_CHECKLIST,
  deleteConfirmedConversion,
  fetchOwnerAnalyticsData,
  fetchOwnerSetupState,
  type FunnelEventRecord,
  loadPublicRoutingConfig,
  type OwnerGoLiveChecklistRecord,
  type PartnerAdminStatusRecord,
  type PartnerSignupStatus,
  saveAttractionDirectLink,
  saveOwnerGoLiveChecklist,
  savePartnerAdminConfig,
  updateConversionStatus,
} from '../utils/analytics';

interface OwnerDashboardProps {
  onExit: () => void;
}

type TimeRange = 'today' | '7d' | '30d' | 'all';

function getRangeCutoffMs(range: TimeRange): number {
  const now = new Date();
  if (range === 'today') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }
  if (range === '7d') return Date.now() - 7 * 24 * 60 * 60 * 1000;
  if (range === '30d') return Date.now() - 30 * 24 * 60 * 60 * 1000;
  return 0;
}

function formatDateTime(ms: number): string {
  return new Date(ms).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatPaymentLabel(method?: PaymentMethodId): string {
  switch (method) {
    case 'apple_pay':
      return 'Apple Pay';
    case 'google_pay':
      return 'Google Pay';
    case 'paypal':
      return 'PayPal';
    case 'card':
      return 'Card';
    default:
      return 'Other';
  }
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ onExit }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [events, setEvents] = useState<FunnelEventRecord[]>([]);
  const [conversions, setConversions] = useState<ConfirmedConversionRecord[]>([]);
  const [range, setRange] = useState<TimeRange>('30d');
  const [activeSection, setActiveSection] = useState<
    'overview' | 'partners' | 'destinations' | 'ledger' | 'setup' | 'golive'
  >('overview');

  // Affiliate Setup & Go-Live Checklist State
  const [partnerStatuses, setPartnerStatuses] = useState<
    Record<string, PartnerAdminStatusRecord>
  >({});
  const [goLiveChecklist, setGoLiveChecklist] =
    useState<OwnerGoLiveChecklistRecord>(DEFAULT_GO_LIVE_CHECKLIST);
  const [setupSearch, setSetupSearch] = useState('');
  const [networkFilter, setNetworkFilter] = useState('All');
  const [partnerDrafts, setPartnerDrafts] = useState<
    Record<
      string,
      {
        signupStatus: PartnerSignupStatus;
        trackingId: string;
        customParam: string;
        enabled: boolean;
      }
    >
  >({});
  const [savingPartnerId, setSavingPartnerId] = useState<string | null>(null);
  const [savedPartnerToast, setSavedPartnerToast] = useState<string | null>(null);
  const [savingChecklist, setSavingChecklist] = useState(false);
  const [directLinkCityId, setDirectLinkCityId] = useState<string>(CITIES[0]?.id || 'athens');
  const [attractionLinks, setAttractionLinks] = useState<Record<string, string>>({});
  const [attractionLinkDrafts, setAttractionLinkDrafts] = useState<Record<string, string>>({});
  const [savingAttractionLinkId, setSavingAttractionLinkId] = useState<string | null>(null);
  const [savedLinkToast, setSavedLinkToast] = useState<string | null>(null);

  // Conversion Logging Modal State
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [savingConversion, setSavingConversion] = useState(false);
  const [formPartnerId, setFormPartnerId] = useState('getyourguide');
  const [formCityId, setFormCityId] = useState('athens');
  const [formStatus, setFormStatus] = useState<ConversionStatus>('confirmed');
  const [formScope, setFormScope] = useState<ConversionScope>('exact_attraction');
  const [formOrderEur, setFormOrderEur] = useState('68');
  const [formCommissionEur, setFormCommissionEur] = useState('6.80');
  const [formTitle, setFormTitle] = useState('');
  const [formPaymentMethod, setFormPaymentMethod] =
    useState<PaymentMethodId>('card');
  const [formNetworkRef, setFormNetworkRef] = useState('');
  const [formSourceEventId, setFormSourceEventId] = useState<string | undefined>(
    undefined
  );
  const [formSessionId, setFormSessionId] = useState<string | undefined>(
    undefined
  );
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const ownerVerified = isVerifiedOwner(user);

  const loadAnalytics = async () => {
    if (!isVerifiedOwner(auth.currentUser)) return;
    setLoading(true);
    setDataError(null);
    try {
      const [res, setupState, publicRouting] = await Promise.all([
        fetchOwnerAnalyticsData(),
        fetchOwnerSetupState(),
        loadPublicRoutingConfig(),
      ]);
      setEvents(res.events);
      setConversions(res.conversions);
      setPartnerStatuses(setupState.partnerStatuses);
      setGoLiveChecklist(setupState.checklist);
      const links = publicRouting.attractionLinks || {};
      setAttractionLinks(links);
      setAttractionLinkDrafts(links);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? 'Could not load analytics data. Verify Firestore rules & owner login.'
          : 'Failed to fetch analytics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && ownerVerified) {
      void loadAnalytics();
    }
  }, [authReady, ownerVerified]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isVerifiedOwner(cred.user)) {
        setAuthError(
          `Access restricted. Signed in as ${cred.user.email || 'unknown'}, which is not the authorized owner account.`
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in could not be completed.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setEvents([]);
    setConversions([]);
  };

  const openConfirmModalFromEvent = (evt: FunnelEventRecord) => {
    const partner = evt.partnerId ? AFFILIATE_PARTNERS[evt.partnerId] : undefined;
    const estOrder = evt.estimatedOrderEur || 45;
    const estComm =
      evt.estimatedCommissionEur ||
      Number(((estOrder * (partner?.commissionPct || 10)) / 100).toFixed(2));
    setFormPartnerId(evt.partnerId || 'getyourguide');
    setFormCityId(evt.cityId || 'athens');
    setFormStatus('confirmed');
    setFormScope('exact_attraction');
    setFormOrderEur(String(estOrder));
    setFormCommissionEur(String(estComm));
    setFormTitle(
      evt.attractionId ? evt.attractionId.replace(/-/g, ' ') : ''
    );
    setFormPaymentMethod(evt.paymentMethod || 'card');
    setFormNetworkRef('');
    setFormSourceEventId(evt.id);
    setFormSessionId(evt.sessionId);
    setFormNotes('');
    setLogModalOpen(true);
  };

  const handleSaveConversion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConversion(true);
    try {
      await createConfirmedConversion({
        partnerId: formPartnerId,
        cityId: formCityId,
        status: formStatus,
        matchScope: formScope,
        orderAmountEur: Number(formOrderEur) || 0,
        commissionEarnedEur: Number(formCommissionEur) || 0,
        sourceEventId: formSourceEventId,
        sessionId: formSessionId,
        attractionTitle: formTitle || undefined,
        paymentMethod: formPaymentMethod,
        networkRef: formNetworkRef || undefined,
        notes: formNotes || undefined,
      });
      setLogModalOpen(false);
      setFormSourceEventId(undefined);
      setFormSessionId(undefined);
      await loadAnalytics();
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Failed to record conversion.'
      );
    } finally {
      setSavingConversion(false);
    }
  };

  const cutoffMs = useMemo(() => getRangeCutoffMs(range), [range]);

  const filteredEvents = useMemo(
    () => events.filter((e) => e.createdAtMs >= cutoffMs),
    [events, cutoffMs]
  );

  const filteredConversions = useMemo(
    () => conversions.filter((c) => c.createdAtMs >= cutoffMs),
    [conversions, cutoffMs]
  );

  // Compute Comprehensive Real Funnel & Affiliate Metrics
  const stats = useMemo(() => {
    const sessions = new Map<
      string,
      {
        entered: boolean;
        consented: boolean;
        consentMode: string;
        cityViewed: boolean;
        checkoutOpened: boolean;
        cookieTransferred: boolean;
        deviceType: string;
        isReturning: boolean;
        referrer: string;
      }
    >();

    const cityViews = new Map<string, number>();
    const cityCookies = new Map<string, number>();
    const cityRevenue = new Map<string, number>();
    const categoryCounts = new Map<string, number>();
    const optionTierCounts = new Map<string, number>();
    const deviceCounts = new Map<string, number>();
    const paymentCounts = new Map<string, number>();
    const referrerCounts = new Map<string, number>();
    const consentCounts = { all: 0, essential_affiliate: 0, pending: 0 };
    const dailyMap = new Map<
      string,
      { visits: number; cookies: number; sales: number; commission: number }
    >();

    const partnerStats = new Map<
      string,
      {
        partnerId: string;
        cookiesTransferred: number;
        checkoutOpens: number;
        estPipelineEur: number;
        estCommissionEur: number;
        confirmedSales: number;
        pendingSales: number;
        declinedSales: number;
        confirmedOrderEur: number;
        earnedCommissionEur: number;
        crossCatalogWins: number;
      }
    >();

    const ensurePartner = (pid: string) => {
      if (!partnerStats.has(pid)) {
        partnerStats.set(pid, {
          partnerId: pid,
          cookiesTransferred: 0,
          checkoutOpens: 0,
          estPipelineEur: 0,
          estCommissionEur: 0,
          confirmedSales: 0,
          pendingSales: 0,
          declinedSales: 0,
          confirmedOrderEur: 0,
          earnedCommissionEur: 0,
          crossCatalogWins: 0,
        });
      }
      return partnerStats.get(pid)!;
    };

    const cookieHandoffs: FunnelEventRecord[] = [];
    let totalPipelineOrderEur = 0;
    let totalPipelineCommissionEur = 0;

    for (const evt of filteredEvents) {
      if (!sessions.has(evt.sessionId)) {
        sessions.set(evt.sessionId, {
          entered: false,
          consented: false,
          consentMode: evt.consentMode,
          cityViewed: false,
          checkoutOpened: false,
          cookieTransferred: false,
          deviceType: evt.deviceType,
          isReturning: evt.isReturning,
          referrer: evt.referrerSource || 'direct',
        });
      }
      const s = sessions.get(evt.sessionId)!;
      if (evt.consentMode !== 'pending') {
        s.consented = true;
        s.consentMode = evt.consentMode;
      }

      const dayKey = new Date(evt.createdAtMs).toISOString().slice(0, 10);
      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, { visits: 0, cookies: 0, sales: 0, commission: 0 });
      }
      const dayEntry = dailyMap.get(dayKey)!;

      if (evt.eventType === 'page_enter') {
        s.entered = true;
        dayEntry.visits += 1;
        deviceCounts.set(
          evt.deviceType,
          (deviceCounts.get(evt.deviceType) || 0) + 1
        );
        const ref = evt.referrerSource || 'direct';
        referrerCounts.set(ref, (referrerCounts.get(ref) || 0) + 1);
      } else if (evt.eventType === 'consent_accepted') {
        s.consented = true;
      } else if (evt.eventType === 'city_viewed') {
        s.cityViewed = true;
        if (evt.cityId) {
          cityViews.set(evt.cityId, (cityViews.get(evt.cityId) || 0) + 1);
        }
      } else if (evt.eventType === 'checkout_opened') {
        s.checkoutOpened = true;
        if (evt.category) {
          categoryCounts.set(
            evt.category,
            (categoryCounts.get(evt.category) || 0) + 1
          );
        }
        if (evt.optionTierId) {
          optionTierCounts.set(
            evt.optionTierId,
            (optionTierCounts.get(evt.optionTierId) || 0) + 1
          );
        }
        if (evt.partnerId) {
          ensurePartner(evt.partnerId).checkoutOpens += 1;
        }
      } else if (evt.eventType === 'cookie_transferred') {
        s.cookieTransferred = true;
        cookieHandoffs.push(evt);
        dayEntry.cookies += 1;

        const orderEst = evt.estimatedOrderEur || 0;
        const commEst = evt.estimatedCommissionEur || 0;
        totalPipelineOrderEur += orderEst;
        totalPipelineCommissionEur += commEst;

        if (evt.cityId) {
          cityCookies.set(evt.cityId, (cityCookies.get(evt.cityId) || 0) + 1);
        }
        if (evt.paymentMethod) {
          paymentCounts.set(
            evt.paymentMethod,
            (paymentCounts.get(evt.paymentMethod) || 0) + 1
          );
        }
        if (evt.partnerId) {
          const ps = ensurePartner(evt.partnerId);
          ps.cookiesTransferred += 1;
          ps.estPipelineEur += orderEst;
          ps.estCommissionEur += commEst;
        }
      }
    }

    let totalSessions = 0;
    let consentedSessions = 0;
    let cityViewedSessions = 0;
    let checkoutSessions = 0;
    let cookieSessions = 0;
    let passersBySessions = 0;
    let returningVisitors = 0;

    for (const s of sessions.values()) {
      totalSessions += 1;
      if (s.consented) consentedSessions += 1;
      if (s.cityViewed) cityViewedSessions += 1;
      if (s.checkoutOpened) checkoutSessions += 1;
      if (s.cookieTransferred) cookieSessions += 1;
      if (!s.checkoutOpened && !s.cookieTransferred) {
        passersBySessions += 1;
      }
      if (s.isReturning) returningVisitors += 1;
      if (s.consentMode === 'all') consentCounts.all += 1;
      else if (s.consentMode === 'essential_affiliate')
        consentCounts.essential_affiliate += 1;
      else consentCounts.pending += 1;
    }

    let confirmedCount = 0;
    let pendingPayoutCount = 0;
    let declinedCount = 0;
    let confirmedOrderVolumeEur = 0;
    let earnedCommissionEur = 0;
    let crossCatalogSalesCount = 0;

    for (const conv of filteredConversions) {
      const ps = ensurePartner(conv.partnerId);
      const dayKey = new Date(conv.createdAtMs).toISOString().slice(0, 10);
      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, { visits: 0, cookies: 0, sales: 0, commission: 0 });
      }
      const dayEntry = dailyMap.get(dayKey)!;

      if (conv.status === 'confirmed') {
        confirmedCount += 1;
        confirmedOrderVolumeEur += conv.orderAmountEur;
        earnedCommissionEur += conv.commissionEarnedEur;
        ps.confirmedSales += 1;
        ps.confirmedOrderEur += conv.orderAmountEur;
        ps.earnedCommissionEur += conv.commissionEarnedEur;
        dayEntry.sales += 1;
        dayEntry.commission += conv.commissionEarnedEur;
        cityRevenue.set(
          conv.cityId,
          (cityRevenue.get(conv.cityId) || 0) + conv.commissionEarnedEur
        );
        if (conv.matchScope !== 'exact_attraction') {
          crossCatalogSalesCount += 1;
          ps.crossCatalogWins += 1;
        }
      } else if (conv.status === 'pending_payout') {
        pendingPayoutCount += 1;
        ps.pendingSales += 1;
      } else {
        declinedCount += 1;
        ps.declinedSales += 1;
      }
    }

    const totalCookiesTransferred = cookieHandoffs.length;
    const bounceRatePct =
      totalSessions > 0 ? (passersBySessions / totalSessions) * 100 : 0;
    const cookieTransferRatePct =
      totalSessions > 0 ? (cookieSessions / totalSessions) * 100 : 0;
    const cookieConversionRatePct =
      totalCookiesTransferred > 0
        ? (confirmedCount / totalCookiesTransferred) * 100
        : 0;
    const avgOrderValueEur =
      confirmedCount > 0 ? confirmedOrderVolumeEur / confirmedCount : 0;
    const realizedEpcEur =
      totalCookiesTransferred > 0
        ? earnedCommissionEur / totalCookiesTransferred
        : 0;

    const partnerRows = Array.from(partnerStats.values()).sort(
      (a, b) =>
        b.earnedCommissionEur - a.earnedCommissionEur ||
        b.cookiesTransferred - a.cookiesTransferred
    );

    const cityRows = Array.from(
      new Set([
        ...cityViews.keys(),
        ...cityCookies.keys(),
        ...cityRevenue.keys(),
      ])
    )
      .map((cityId) => ({
        cityId,
        cityName:
          CITIES.find((c) => c.id === cityId)?.name || cityId.toUpperCase(),
        views: cityViews.get(cityId) || 0,
        cookies: cityCookies.get(cityId) || 0,
        commissionEur: cityRevenue.get(cityId) || 0,
      }))
      .sort((a, b) => b.cookies - a.cookies || b.views - a.views);

    const dailyRows = Array.from(dailyMap.entries())
      .map(([date, val]) => ({ date, ...val }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 14);

    return {
      totalSessions,
      consentedSessions,
      cityViewedSessions,
      checkoutSessions,
      cookieSessions,
      passersBySessions,
      returningVisitors,
      bounceRatePct,
      cookieTransferRatePct,
      totalCookiesTransferred,
      totalPipelineOrderEur,
      totalPipelineCommissionEur,
      confirmedCount,
      pendingPayoutCount,
      declinedCount,
      confirmedOrderVolumeEur,
      earnedCommissionEur,
      crossCatalogSalesCount,
      cookieConversionRatePct,
      avgOrderValueEur,
      realizedEpcEur,
      partnerRows,
      cityRows,
      categoryCounts,
      optionTierCounts,
      deviceCounts,
      paymentCounts,
      referrerCounts,
      consentCounts,
      dailyRows,
      cookieHandoffs,
    };
  }, [filteredEvents, filteredConversions]);

  const handleExportCsv = () => {
    const header = [
      'Type',
      'Date',
      'Partner',
      'City',
      'AttractionOrScope',
      'PaymentMethod',
      'OrderEUR',
      'CommissionEUR',
      'Status',
      'SubID',
    ];
    const rows = [
      ...stats.cookieHandoffs.map((h) => [
        'CookieHandoff',
        new Date(h.createdAtMs).toISOString(),
        h.partnerId || '',
        h.cityId || '',
        h.attractionId || '',
        h.paymentMethod || '',
        String(h.estimatedOrderEur || 0),
        String(h.estimatedCommissionEur || 0),
        'cookie_active',
        h.subId || '',
      ]),
      ...filteredConversions.map((c) => [
        'Conversion',
        new Date(c.createdAtMs).toISOString(),
        c.partnerId,
        c.cityId,
        c.matchScope,
        c.paymentMethod || '',
        String(c.orderAmountEur),
        String(c.commissionEarnedEur),
        c.status,
        c.networkRef || '',
      ]),
    ];
    const csv = [header, ...rows]
      .map((cols) =>
        cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `buysmarttickets-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAF9]">
        <div className="text-sm font-semibold text-slate-600">
          Checking Owner Authorization...
        </div>
      </div>
    );
  }

  // Gate 1: Signed-out or Non-Owner Account Lock
  if (!ownerVerified) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAF9] px-4 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
          <button
            type="button"
            onClick={onExit}
            className="mb-6 inline-flex min-h-[44px] max-w-full cursor-pointer items-center gap-2 text-left text-xs font-bold text-slate-600 hover:text-[#0F2B6B] whitespace-normal"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to BuySmartTickets.com</span>
          </button>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F2B6B] text-white">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1 className="font-display mt-4 text-2xl font-extrabold text-[#0B132B]">
            Private Owner Analytics
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Access to traffic funnels, cookie transfer counts, partner commission payouts, and conversion logs is restricted strictly to the verified website owner ({OWNER_EMAIL}).
          </p>

          {(authError || (user && !ownerVerified)) && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 text-red-600 shrink-0" />
              <div>
                {authError ||
                  `Account ${user?.email} does not have owner access. Please sign in with ${OWNER_EMAIL}.`}
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#0F2B6B] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0055E6] transition-colors"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Sign in with Owner Google Account</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out ({user.email})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F5F7FA] text-[#0B132B]">
      {/* Owner Top Bar */}
      <div className="border-b border-slate-200 bg-[#0F2B6B] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-300 wrap-break-word">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Private Owner Analytics · {user?.email}</span>
            </div>
            <h1 className="font-display mt-1 text-xl font-extrabold tracking-tight wrap-break-word sm:text-2xl lg:text-3xl">
              BuySmartTickets Affiliate &amp; Traffic Command
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Time Range Pills */}
            <div className="inline-flex max-w-full flex-wrap rounded-xl bg-white/10 p-1">
              {(
                [
                  { id: 'today', label: 'Today' },
                  { id: '7d', label: '7D' },
                  { id: '30d', label: '30D' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`min-h-[44px] cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    range === r.id
                      ? 'bg-white text-[#0F2B6B]'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setFormSourceEventId(undefined);
                setFormSessionId(undefined);
                setLogModalOpen(true);
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FF5A1F] px-3.5 py-2 text-center text-xs font-bold text-white hover:bg-[#E04812] whitespace-normal"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Log Partner Sale</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={loadAnalytics}
              disabled={loading}
              aria-label="Refresh analytics"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Lock</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-center text-xs font-bold text-[#0F2B6B] hover:bg-slate-100 whitespace-normal"
            >
              <span>Public Site</span>
            </button>
          </div>
        </div>

        {/* Sub-Navigation */}
        <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 pb-3 sm:px-6 lg:px-8">
          {(
            [
              { id: 'overview', label: 'Funnel & KPIs' },
              {
                id: 'partners',
                label: `Affiliate Partners (${stats.partnerRows.length})`,
              },
              {
                id: 'destinations',
                label: `Cities & Demand (${stats.cityRows.length})`,
              },
              {
                id: 'ledger',
                label: `Cookie & Sales Ledger (${stats.cookieHandoffs.length + filteredConversions.length})`,
              },
              {
                id: 'setup',
                label: `Affiliate IDs & Setup (${Object.keys(AFFILIATE_PARTNERS).length})`,
              },
              {
                id: 'golive',
                label: 'Go-Live Checklist',
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`min-h-[44px] cursor-pointer rounded-lg px-3.5 py-2 text-left text-xs font-bold whitespace-normal wrap-break-word transition-colors ${
                activeSection === tab.id
                  ? 'bg-[#FF5A1F] text-white'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              <SafeParenText text={tab.label} />
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
        {dataError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-900">
            {dataError}
          </div>
        )}

        {/* Executive KPI Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Visitors Entered</span>
              <Users className="h-4 w-4 text-[#0066FF]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#0B132B] tabular-nums">
              {stats.totalSessions}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {stats.returningVisitors} returning ·{' '}
              {stats.totalSessions - stats.returningVisitors} new
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Just Passed By</span>
              <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-slate-700 tabular-nums">
              {stats.passersBySessions}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {stats.bounceRatePct.toFixed(1)}% bounced pre-checkout
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Cookies Transferred</span>
              <Cookie className="h-4 w-4 text-[#FF5A1F]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#FF5A1F] tabular-nums">
              {stats.totalCookiesTransferred}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {stats.cookieTransferRatePct.toFixed(1)}% click-to-partner rate
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Confirmed Purchases</span>
              <CheckCircle2
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
              {stats.confirmedCount}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {stats.cookieConversionRatePct.toFixed(1)}% of transferred cookies
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Earned Commission</span>
              <TrendingUp
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#0F2B6B] tabular-nums">
              €{stats.earnedCommissionEur.toFixed(2)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Est. pipeline: €{stats.totalPipelineCommissionEur.toFixed(2)}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>EPC &amp; Cross-Sales</span>
              <MousePointerClick
                className="h-4 w-4 text-[#0066FF]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#0B132B] tabular-nums">
              €{stats.realizedEpcEur.toFixed(2)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {stats.crossCatalogSalesCount} cross-catalog cookie wins
            </div>
          </div>
        </div>

        {/* Section 1: Overview & Funnel Analytics */}
        {activeSection === 'overview' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Step-by-Step Conversion Funnel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="font-display text-lg font-extrabold text-[#0F2B6B]">
                Visitor-to-Commission Funnel
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Tracks every visitor from first page load to partner cookie handoff and confirmed sale.
              </p>

              <div className="mt-5 space-y-4">
                {[
                  {
                    label: '1. Entered Site',
                    count: stats.totalSessions,
                    color: 'bg-[#0F2B6B]',
                  },
                  {
                    label: '2. Accepted Mandatory Cookie Gate',
                    count: stats.consentedSessions,
                    color: 'bg-[#0055E6]',
                  },
                  {
                    label: '3. Explored a City Catalog',
                    count: stats.cityViewedSessions,
                    color: 'bg-[#0077FF]',
                  },
                  {
                    label: '4. Opened Ticket Checkout Review',
                    count: stats.checkoutSessions,
                    color: 'bg-amber-500',
                  },
                  {
                    label: '5. Affiliate Cookie Transferred (Pay Clicked)',
                    count: stats.cookieSessions,
                    color: 'bg-[#FF5A1F]',
                  },
                  {
                    label: '6. Confirmed Sales Credited',
                    count: stats.confirmedCount,
                    color: 'bg-emerald-600',
                  },
                ].map((step) => {
                  const pct =
                    stats.totalSessions > 0
                      ? Math.min(100, (step.count / stats.totalSessions) * 100)
                      : 0;
                  return (
                    <div key={step.label}>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#0B132B]">{step.label}</span>
                        <span className="font-mono text-slate-700 tabular-nums">
                          {step.count} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${step.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Daily Trend Table */}
              <div className="mt-7 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold text-[#0F2B6B]">
                  Recent Daily Performance
                </h3>
                {stats.dailyRows.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    No activity logged in this date range yet.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-semibold">Date</th>
                          <th className="px-3 py-2 font-semibold">Entries</th>
                          <th className="px-3 py-2 font-semibold">Cookies</th>
                          <th className="px-3 py-2 font-semibold">Sales</th>
                          <th className="pl-3 py-2 text-right font-semibold">
                            Commission
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {stats.dailyRows.map((row) => (
                          <tr key={row.date}>
                            <td className="py-2 pr-3 font-sans font-semibold text-slate-700">
                              {row.date}
                            </td>
                            <td className="px-3 py-2">{row.visits}</td>
                            <td className="px-3 py-2 text-[#FF5A1F] font-bold">
                              {row.cookies}
                            </td>
                            <td className="px-3 py-2 text-emerald-700 font-bold">
                              {row.sales}
                            </td>
                            <td className="pl-3 py-2 text-right font-bold text-[#0F2B6B]">
                              €{row.commission.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Devices, Payments, Consent, Referrers, AOV */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-lg font-extrabold text-[#0F2B6B]">
                  Audience, Devices &amp; Cookie Consent
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-500">
                      Accept All Cookies
                    </div>
                    <div className="mt-1 font-mono text-lg font-extrabold text-[#0F2B6B] tabular-nums">
                      {stats.consentCounts.all}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-500">
                      Essential + Affiliate
                    </div>
                    <div className="mt-1 font-mono text-lg font-extrabold text-[#FF5A1F] tabular-nums">
                      {stats.consentCounts.essential_affiliate}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-500">
                      Avg Order Value
                    </div>
                    <div className="mt-1 font-mono text-lg font-extrabold text-emerald-700 tabular-nums">
                      €{stats.avgOrderValueEur.toFixed(2)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className="font-semibold text-slate-500">
                      Confirmed Volume
                    </div>
                    <div className="mt-1 font-mono text-lg font-extrabold text-[#0B132B] tabular-nums">
                      €{stats.confirmedOrderVolumeEur.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Device Breakdown */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2B6B]">
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Device Breakdown</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                    {(['desktop', 'ios', 'android', 'tablet'] as const).map(
                      (dev) => (
                        <div
                          key={dev}
                          className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                        >
                          <span className="capitalize font-semibold text-slate-600">
                            {dev === 'ios' ? 'iPhone / iOS' : dev}
                          </span>
                          <span className="font-mono font-bold text-[#0B132B] tabular-nums">
                            {stats.deviceCounts.get(dev) || 0}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Payment Method Split */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2B6B]">
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Payment Method Selected</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                    {(['card', 'apple_pay', 'google_pay', 'paypal'] as const).map(
                      (pm) => (
                        <div
                          key={pm}
                          className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                        >
                          <span className="font-semibold text-slate-600">
                            {formatPaymentLabel(pm)}
                          </span>
                          <span className="font-mono font-bold text-[#0B132B] tabular-nums">
                            {stats.paymentCounts.get(pm) || 0}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Traffic Sources */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2B6B]">
                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Top Traffic Sources</span>
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {Array.from(stats.referrerCounts.entries())
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 5)
                      .map(([src, cnt]) => (
                        <div
                          key={src}
                          className="flex items-center justify-between"
                        >
                          <span className="truncate font-medium text-slate-600">
                            {src}
                          </span>
                          <span className="font-mono font-bold text-[#0B132B] tabular-nums">
                            {cnt}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 2: By Affiliate Partner */}
        {activeSection === 'partners' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-[#0F2B6B]">
              Affiliate Partner Attribution &amp; Commission Report
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Shows which affiliate partners received cookies, which ones delivered confirmed bookings (including cross-catalog sales), and earned commissions.
            </p>

            {stats.partnerRows.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">
                No partner clicks or conversions recorded yet in this period.
              </p>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-4 font-semibold">Partner</th>
                      <th className="px-3 py-2.5 font-semibold">Network</th>
                      <th className="px-3 py-2.5 font-semibold">Cookie</th>
                      <th className="px-3 py-2.5 font-semibold">Rate</th>
                      <th className="px-3 py-2.5 font-semibold">
                        Cookies Sent
                      </th>
                      <th className="px-3 py-2.5 font-semibold">Sales</th>
                      <th className="px-3 py-2.5 font-semibold">Conv. %</th>
                      <th className="px-3 py-2.5 font-semibold">
                        Cross-Catalog
                      </th>
                      <th className="px-3 py-2.5 font-semibold">
                        Order Vol.
                      </th>
                      <th className="pl-3 py-2.5 text-right font-semibold">
                        Commission
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.partnerRows.map((row) => {
                      const p = AFFILIATE_PARTNERS[row.partnerId];
                      const convRate =
                        row.cookiesTransferred > 0
                          ? (row.confirmedSales / row.cookiesTransferred) * 100
                          : 0;
                      return (
                        <tr key={row.partnerId} className="hover:bg-slate-50">
                          <td className="py-3 pr-4 font-bold text-[#0B132B]">
                            {p?.name || row.partnerId}
                          </td>
                          <td className="px-3 py-3 text-slate-600">
                            {p?.network || '—'}
                          </td>
                          <td className="px-3 py-3 font-mono tabular-nums">
                            {p?.cookieDays || 30}d
                          </td>
                          <td className="px-3 py-3 font-mono tabular-nums">
                            {p?.commissionPct || 0}%
                          </td>
                          <td className="px-3 py-3 font-mono font-bold text-[#FF5A1F] tabular-nums">
                            {row.cookiesTransferred}
                          </td>
                          <td className="px-3 py-3 font-mono font-bold text-emerald-700 tabular-nums">
                            {row.confirmedSales}
                          </td>
                          <td className="px-3 py-3 font-mono tabular-nums">
                            {convRate.toFixed(1)}%
                          </td>
                          <td className="px-3 py-3 font-mono tabular-nums">
                            {row.crossCatalogWins}
                          </td>
                          <td className="px-3 py-3 font-mono tabular-nums">
                            €{row.confirmedOrderEur.toFixed(2)}
                          </td>
                          <td className="pl-3 py-3 text-right font-mono font-extrabold text-[#0F2B6B] tabular-nums">
                            €{row.earnedCommissionEur.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Section 3: Cities, Categories & Upsells */}
        {activeSection === 'destinations' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="font-display text-lg font-extrabold text-[#0F2B6B]">
                Top Cities by Views, Cookies &amp; Revenue
              </h2>
              {stats.cityRows.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No city views logged yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-4 font-semibold">City</th>
                        <th className="px-3 py-2 font-semibold">Views</th>
                        <th className="px-3 py-2 font-semibold">
                          Cookies Transferred
                        </th>
                        <th className="pl-3 py-2 text-right font-semibold">
                          Earned Commission
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.cityRows.map((c) => (
                        <tr key={c.cityId}>
                          <td className="py-2.5 pr-4 font-bold text-[#0B132B]">
                            {c.cityName}
                          </td>
                          <td className="px-3 py-2.5 font-mono tabular-nums">
                            {c.views}
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-[#FF5A1F] tabular-nums">
                            {c.cookies}
                          </td>
                          <td className="pl-3 py-2.5 text-right font-mono font-bold text-emerald-700 tabular-nums">
                            €{c.commissionEur.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-extrabold text-[#0F2B6B]">
                  Ticket Category Demand
                </h3>
                <div className="mt-4 space-y-2.5 text-xs">
                  {(
                    [
                      'Skip-the-Line',
                      'Museums',
                      'Events & Tours',
                      'City Passes',
                    ] as const
                  ).map((cat) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                    >
                      <span className="font-semibold text-slate-700">{cat}</span>
                      <span className="font-mono font-bold text-[#0F2B6B] tabular-nums">
                        {stats.categoryCounts.get(cat) || 0}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-extrabold text-[#0F2B6B]">
                  Entry Tier Selection
                </h3>
                <div className="mt-4 space-y-2 text-xs">
                  {Array.from(stats.optionTierCounts.entries()).length === 0 ? (
                    <p className="text-slate-500">No ticket options opened yet.</p>
                  ) : (
                    Array.from(stats.optionTierCounts.entries())
                      .sort((a, b) => b[1] - a[1])
                      .map(([tier, cnt]) => (
                        <div
                          key={tier}
                          className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                        >
                          <span className="font-semibold text-slate-700">
                            {tier}
                          </span>
                          <span className="font-mono font-bold text-[#0F2B6B] tabular-nums">
                            {cnt}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 4: Cookie Handoffs & Confirmed Conversions Ledger */}
        {activeSection === 'ledger' && (
          <div className="space-y-6">
            {/* Recent Cookie Transfers */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#0F2B6B]">
                    Transferred Cookies Waiting in Attribution Window
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Click &ldquo;Confirm Sale&rdquo; when an affiliate partner network reports a purchase from that cookie (exact ticket or any item in partner catalog).
                  </p>
                </div>
              </div>

              {stats.cookieHandoffs.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No outgoing affiliate cookies logged yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Timestamp</th>
                        <th className="px-3 py-2 font-semibold">Partner</th>
                        <th className="px-3 py-2 font-semibold">City / Ticket</th>
                        <th className="px-3 py-2 font-semibold">Payment</th>
                        <th className="px-3 py-2 font-semibold">Est. Order</th>
                        <th className="px-3 py-2 font-semibold">Est. Comm</th>
                        <th className="px-3 py-2 font-semibold">Cookie Window</th>
                        <th className="pl-3 py-2 text-right font-semibold">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.cookieHandoffs.slice(0, 50).map((evt) => {
                        const partner = evt.partnerId
                          ? AFFILIATE_PARTNERS[evt.partnerId]
                          : undefined;
                        const alreadyConverted = filteredConversions.some(
                          (c) => c.sourceEventId === evt.id
                        );
                        return (
                          <tr key={evt.id} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-3 font-mono text-slate-600 whitespace-nowrap">
                              {formatDateTime(evt.createdAtMs)}
                            </td>
                            <td className="px-3 py-2.5 font-bold text-[#0F2B6B]">
                              {partner?.name || evt.partnerId || '—'}
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="font-semibold text-[#0B132B]">
                                {evt.cityId || '—'}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {evt.attractionId || '—'} ({evt.guests || 1} pax)
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-slate-600">
                              {formatPaymentLabel(evt.paymentMethod)}
                            </td>
                            <td className="px-3 py-2.5 font-mono tabular-nums">
                              €{(evt.estimatedOrderEur || 0).toFixed(2)}
                            </td>
                            <td className="px-3 py-2.5 font-mono font-bold text-emerald-700 tabular-nums">
                              €{(evt.estimatedCommissionEur || 0).toFixed(2)}
                            </td>
                            <td className="px-3 py-2.5 font-mono tabular-nums">
                              {evt.cookieDays || partner?.cookieDays || 30}d
                            </td>
                            <td className="pl-3 py-2.5 text-right">
                              {alreadyConverted ? (
                                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Logged
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => openConfirmModalFromEvent(evt)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F2B6B] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0055E6]"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  <span>Confirm Sale</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Confirmed Affiliate Sales Table */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-extrabold text-[#0F2B6B]">
                Confirmed Sales &amp; Commission Ledger
              </h2>
              {filteredConversions.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No confirmed sales recorded yet. Use &ldquo;Confirm Sale&rdquo; or &ldquo;Log Partner Sale&rdquo; to reconcile payouts from Partnerize, Awin, Impact, CJ, or Direct portals.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Recorded</th>
                        <th className="px-3 py-2 font-semibold">Partner</th>
                        <th className="px-3 py-2 font-semibold">City &amp; Scope</th>
                        <th className="px-3 py-2 font-semibold">Order</th>
                        <th className="px-3 py-2 font-semibold">Commission</th>
                        <th className="px-3 py-2 font-semibold">Status</th>
                        <th className="pl-3 py-2 text-right font-semibold">
                          Delete
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredConversions.map((conv) => (
                        <tr key={conv.id}>
                          <td className="py-2.5 pr-3 font-mono text-slate-600 whitespace-nowrap">
                            {formatDateTime(conv.createdAtMs)}
                          </td>
                          <td className="px-3 py-2.5 font-bold text-[#0F2B6B]">
                            {AFFILIATE_PARTNERS[conv.partnerId]?.name ||
                              conv.partnerId}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-semibold text-[#0B132B]">
                              {conv.cityId} · {conv.attractionTitle || 'Catalog booking'}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Scope: {conv.matchScope.replace(/_/g, ' ')}
                              {conv.networkRef ? ` · Ref: ${conv.networkRef}` : ''}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 font-mono tabular-nums">
                            €{conv.orderAmountEur.toFixed(2)}
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-emerald-700 tabular-nums">
                            €{conv.commissionEarnedEur.toFixed(2)}
                          </td>
                          <td className="px-3 py-2.5">
                            <select
                              value={conv.status}
                              onChange={async (e) => {
                                await updateConversionStatus(
                                  conv.id,
                                  e.target.value as ConversionStatus
                                );
                                await loadAnalytics();
                              }}
                              aria-label="Conversion status"
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-[#0F2B6B]"
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="pending_payout">Pending Payout</option>
                              <option value="declined">Declined</option>
                            </select>
                          </td>
                          <td className="pl-3 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteConfirmedConversion(conv.id);
                                await loadAnalytics();
                              }}
                              aria-label="Delete conversion record"
                              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section 5: Affiliate IDs & Live Tracking Code Setup */}
        {activeSection === 'setup' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Live Affiliate Tracking Configuration</span>
                </div>
                <h2 className="font-display mt-1 text-lg font-extrabold text-[#0F2B6B]">
                  Paste Approved Partner IDs &amp; Open Signup Portals
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">
                  Register on any partner below using their official portal link. Once approved, paste your real Tracking ID and click Save — outgoing links across all 36 cities update immediately with zero code edits.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={setupSearch}
                    onChange={(e) => setSetupSearch(e.target.value)}
                    placeholder="Search partner..."
                    className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-semibold text-[#0B132B]"
                  />
                </div>
                <select
                  value={networkFilter}
                  onChange={(e) => setNetworkFilter(e.target.value)}
                  aria-label="Filter partners by affiliate network"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0F2B6B]"
                >
                  <option value="All">All Networks</option>
                  <option value="Partnerize">Partnerize</option>
                  <option value="Awin">Awin</option>
                  <option value="Impact">Impact</option>
                  <option value="CJ Affiliate">CJ Affiliate</option>
                  <option value="Travelpayouts">Travelpayouts</option>
                  <option value="Commission Factory">Commission Factory</option>
                  <option value="Direct">Direct</option>
                </select>
              </div>
            </div>

            {savedPartnerToast && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{savedPartnerToast}</span>
              </div>
            )}

            {/* Central Quick-Settings for Core 4 Partners */}
            <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
                    Central Partner IDs
                  </div>
                  <h3 className="font-display text-sm font-extrabold text-[#0F2B6B] sm:text-base">
                    GetYourGuide · Tiqets · Klook · Rayna Tours
                  </h3>
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-600">
                  LEONIDAS10 active on Rayna Tours
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CORE_PARTNER_IDS.map((coreId) => {
                  const meta = PARTNER_SETTINGS[coreId];
                  const p = AFFILIATE_PARTNERS[coreId];
                  if (!meta || !p) return null;
                  const saved = partnerStatuses[coreId];
                  const draft = partnerDrafts[coreId] || {
                    signupStatus: saved?.signupStatus || (meta.trackingId ? 'active' : 'not_started'),
                    trackingId: saved?.trackingId || meta.trackingId || '',
                    customParam: saved?.customParam || meta.trackingParam,
                    enabled: saved
                      ? saved.enabled
                      : Boolean(AFFILIATE_PARTNERS_CONFIG[coreId]?.isActive),
                  };
                  const updateCoreDraft = (patch: Partial<typeof draft>) => {
                    setPartnerDrafts((prev) => ({
                      ...prev,
                      [coreId]: { ...draft, ...patch },
                    }));
                  };
                  return (
                    <div
                      key={coreId}
                      className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#0B132B]">
                          {meta.label}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                          {draft.customParam || meta.trackingParam}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={draft.trackingId}
                        maxLength={80}
                        placeholder={meta.trackingId || `Enter ${meta.label} ID`}
                        onChange={(e) =>
                          updateCoreDraft({
                            trackingId: e.target.value,
                            enabled: e.target.value.trim().length > 0 ? true : draft.enabled,
                          })
                        }
                        aria-label={`${meta.label} central partner ID`}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs text-[#0B132B] focus:border-[#0066FF] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingPartnerId === coreId}
                        onClick={async () => {
                          setSavingPartnerId(coreId);
                          setSavedPartnerToast(null);
                          try {
                            const hasId = Boolean(draft.trackingId.trim());
                            const nextMap = await savePartnerAdminConfig(
                              {
                                partnerId: coreId,
                                signupStatus: hasId ? 'active' : draft.signupStatus,
                                trackingId: draft.trackingId,
                                customParam: draft.customParam || meta.trackingParam,
                                enabled: hasId ? true : draft.enabled,
                              },
                              partnerStatuses
                            );
                            setPartnerStatuses(nextMap);
                            setSavedPartnerToast(
                              `Saved ${meta.label} Partner ID across all 36 cities.`
                            );
                          } catch (err) {
                            setDataError(
                              err instanceof Error
                                ? err.message
                                : `Failed to save ${meta.label} ID.`
                            );
                          } finally {
                            setSavingPartnerId(null);
                          }
                        }}
                        className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F2B6B] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0055E6] disabled:opacity-50"
                      >
                        <Save className="h-3 w-3" />
                        <span>
                          {savingPartnerId === coreId ? 'Saving...' : `Save ${meta.label}`}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3 font-semibold">Partner &amp; Network</th>
                    <th className="px-2 py-2.5 font-semibold">Rate / Cookie</th>
                    <th className="px-2 py-2.5 font-semibold">Signup Link</th>
                    <th className="px-2 py-2.5 font-semibold">Onboarding</th>
                    <th className="px-2 py-2.5 font-semibold">Param Name</th>
                    <th className="px-2 py-2.5 font-semibold">Your Tracking ID</th>
                    <th className="px-2 py-2.5 font-semibold">Status</th>
                    <th className="pl-2 py-2.5 text-right font-semibold">Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.values(AFFILIATE_PARTNERS)
                    .filter((p) => {
                      if (
                        networkFilter !== 'All' &&
                        p.network !== networkFilter
                      ) {
                        return false;
                      }
                      const q = setupSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        p.name.toLowerCase().includes(q) ||
                        p.network.toLowerCase().includes(q) ||
                        p.specialty.toLowerCase().includes(q)
                      );
                    })
                    .map((p) => {
                      const saved = partnerStatuses[p.id];
                      const cfg = AFFILIATE_PARTNERS_CONFIG[p.id];
                      const draft = partnerDrafts[p.id] || {
                        signupStatus: saved?.signupStatus || 'not_started',
                        trackingId:
                          saved?.trackingId ||
                          PARTNER_SETTINGS[p.id]?.trackingId ||
                          cfg?.trackingId ||
                          '',
                        customParam:
                          saved?.customParam ||
                          PARTNER_SETTINGS[p.id]?.trackingParam ||
                          cfg?.trackingParam ||
                          'aff_id',
                        enabled: saved
                          ? saved.enabled
                          : Boolean(cfg?.isActive),
                      };

                      const updateDraft = (patch: Partial<typeof draft>) => {
                        setPartnerDrafts((prev) => ({
                          ...prev,
                          [p.id]: { ...draft, ...patch },
                        }));
                      };

                      return (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-3">
                            <div className="font-bold text-[#0B132B]">{p.name}</div>
                            <div className="text-[11px] text-slate-500">
                              {p.network} · {p.tier}
                            </div>
                          </td>
                          <td className="px-2 py-3 font-mono tabular-nums whitespace-nowrap">
                            <span className="font-bold text-emerald-700">
                              {p.commissionPct}%
                            </span>{' '}
                            / {p.cookieDays}d
                          </td>
                          <td className="px-2 py-3 whitespace-nowrap">
                            <a
                              href={p.signupUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[#0066FF] hover:underline"
                            >
                              <span>Portal</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </td>
                          <td className="px-2 py-3">
                            <select
                              value={draft.signupStatus}
                              onChange={(e) =>
                                updateDraft({
                                  signupStatus: e.target
                                    .value as PartnerSignupStatus,
                                })
                              }
                              aria-label={`${p.name} onboarding status`}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-[#0F2B6B]"
                            >
                              <option value="not_started">Not Started</option>
                              <option value="pending_approval">Pending</option>
                              <option value="active">Active</option>
                            </select>
                          </td>
                          <td className="px-2 py-3">
                            <input
                              type="text"
                              value={draft.customParam}
                              maxLength={32}
                              onChange={(e) =>
                                updateDraft({ customParam: e.target.value })
                              }
                              aria-label={`${p.name} tracking query parameter`}
                              className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-[11px] text-[#0B132B]"
                            />
                          </td>
                          <td className="px-2 py-3">
                            <input
                              type="text"
                              value={draft.trackingId}
                              maxLength={80}
                              placeholder={
                                p.id === 'viator'
                                  ? 'P00337266'
                                  : p.id === 'getyourguide'
                                    ? 'JZDJSIG'
                                    : p.id === 'klook'
                                      ? '148136'
                                      : 'Inactive — add approved ID'
                              }
                              onChange={(e) =>
                                updateDraft({ trackingId: e.target.value })
                              }
                              aria-label={`${p.name} tracking ID`}
                              className="w-36 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-[11px] text-[#0B132B]"
                            />
                          </td>
                          <td className="px-2 py-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft({ enabled: !draft.enabled })
                              }
                              className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                                draft.enabled
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border border-slate-200'
                              }`}
                            >
                              {draft.enabled ? 'Live' : 'Paused'}
                            </button>
                          </td>
                          <td className="pl-2 py-3 text-right">
                            <button
                              type="button"
                              disabled={savingPartnerId === p.id}
                              onClick={async () => {
                                setSavingPartnerId(p.id);
                                setSavedPartnerToast(null);
                                try {
                                  const nextMap = await savePartnerAdminConfig(
                                    {
                                      partnerId: p.id,
                                      signupStatus: draft.signupStatus,
                                      trackingId: draft.trackingId,
                                      customParam: draft.customParam,
                                      enabled: draft.enabled,
                                    },
                                    partnerStatuses
                                  );
                                  setPartnerStatuses(nextMap);
                                  setSavedPartnerToast(
                                    `Saved live routing configuration for ${p.name}.`
                                  );
                                } catch (err) {
                                  setDataError(
                                    err instanceof Error
                                      ? err.message
                                      : 'Failed to save partner config.'
                                  );
                                } finally {
                                  setSavingPartnerId(null);
                                }
                              }}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F2B6B] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0055E6] disabled:opacity-50"
                            >
                              <Save className="h-3 w-3" />
                              <span>
                                {savingPartnerId === p.id ? '...' : 'Save'}
                              </span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Direct Attraction Checkout Links (Bypass Partner Search Pages) */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                    Direct-to-Checkout Ticket Links (No Double Selection)
                  </div>
                  <h3 className="font-display mt-1 text-base font-extrabold text-[#0F2B6B]">
                    Paste Direct Partner Ticket / Checkout URLs per Attraction
                  </h3>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">
                    When you paste a partner’s specific ticket or checkout URL below, clicking <strong>Continue to Payment</strong> sends customers straight to that ticket’s booking/checkout with date, time slot, and guests pre-filled—skipping partner search pages completely.
                  </p>
                </div>

                <select
                  value={directLinkCityId}
                  onChange={(e) => setDirectLinkCityId(e.target.value)}
                  aria-label="Select city for direct checkout links"
                  className="min-h-[44px] w-full max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0F2B6B] sm:w-auto"
                >
                  {CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name} ({city.attractions.length} tickets)
                    </option>
                  ))}
                </select>
              </div>

              {savedLinkToast && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="break-words">{savedLinkToast}</span>
                </div>
              )}

              <div className="mt-4 space-y-3">
                {(CITIES.find((c) => c.id === directLinkCityId)?.attractions || []).map(
                  (attr) => {
                    const liveUrl = attractionLinks[attr.id] || '';
                    const draftUrl = attractionLinkDrafts[attr.id] ?? liveUrl;
                    const isConfigured = Boolean(liveUrl.trim());
                    return (
                      <div
                        key={attr.id}
                        className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 lg:flex-row lg:items-center lg:justify-between"
                      >
                        <div className="min-w-0 lg:w-72 shrink-0">
                          <div className="text-xs font-bold text-[#0B132B] wrap-break-word">
                            <SafeParenText text={attr.title} />
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="font-mono text-slate-500 wrap-break-word">{attr.id}</span>
                            <span
                              className={`font-bold ${
                                isConfigured ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {isConfigured ? 'Direct Link Active' : 'Search Fallback'}
                            </span>
                          </div>
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            type="url"
                            value={draftUrl}
                            onChange={(e) =>
                              setAttractionLinkDrafts((prev) => ({
                                ...prev,
                                [attr.id]: e.target.value,
                              }))
                            }
                            placeholder="https://www.getyourguide.com/...-t12345/?partner_id=JZDJSIG or https://www.klook.com/activity/.../?aid=148136"
                            aria-label={`Direct checkout URL for ${attr.title}`}
                            className="min-h-[44px] w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-[#0B132B] placeholder:text-slate-400"
                          />
                          <button
                            type="button"
                            disabled={savingAttractionLinkId === attr.id}
                            onClick={async () => {
                              setSavingAttractionLinkId(attr.id);
                              setSavedLinkToast(null);
                              setDataError(null);
                              try {
                                const updated = await saveAttractionDirectLink(
                                  attr.id,
                                  draftUrl
                                );
                                setAttractionLinks(updated);
                                setSavedLinkToast(
                                  draftUrl.trim()
                                    ? `Saved direct checkout link for ${attr.title}.`
                                    : `Removed custom link for ${attr.title}.`
                                );
                              } catch (err) {
                                setDataError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Failed to save attraction link.'
                                );
                              } finally {
                                setSavingAttractionLinkId(null);
                              }
                            }}
                            className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#FF5A1F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#E04812] disabled:opacity-50 sm:w-auto"
                          >
                            <Save className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {savingAttractionLinkId === attr.id ? '...' : 'Save URL'}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        )}

        {/* Section 6: Go-Live Launch Checklist */}
        {activeSection === 'golive' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Go-Live Readiness Checklist</span>
                </div>
                <h2 className="font-display mt-1 text-lg font-extrabold text-[#0F2B6B]">
                  Everything to Complete When Launching buysmarttickets.com
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Saved directly to your private Firebase account so nothing is forgotten on launch day.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#0F2B6B]">
                {[
                  goLiveChecklist.authorizedDomainAdded,
                  goLiveChecklist.primaryAffiliateIdsSaved,
                  goLiveChecklist.ownerLoginVerifiedIncognito,
                  goLiveChecklist.testClickVerifiedInNetwork,
                  goLiveChecklist.sslAndMobileChecked,
                ].filter(Boolean).length}
                /5 Complete
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {(
                [
                  {
                    key: 'authorizedDomainAdded',
                    title:
                      '1. Add buysmarttickets.com & www.buysmarttickets.com to Firebase Authorized Domains',
                    detail:
                      'Open Firebase Console -> Project practical-defender-dg33w -> Authentication -> Settings -> Authorized domains -> Add Domain. Required so Google Owner Sign-In works on your custom domain.',
                  },
                  {
                    key: 'primaryAffiliateIdsSaved',
                    title:
                      '2. Register on core affiliate programs & save approved Tracking IDs',
                    detail:
                      'Sign up via Affiliate IDs & Setup for GetYourGuide, Tiqets, Viator, Headout, Awin, Impact, CJ, and Travelpayouts, then paste your approved IDs and click Save.',
                  },
                  {
                    key: 'ownerLoginVerifiedIncognito',
                    title:
                      '3. Verify Owner Dashboard lock in Incognito browser',
                    detail:
                      'Confirm other Google accounts are denied access and only kardamila1@gmail.com opens analytics & commission ledgers on buysmarttickets.com/#owner.',
                  },
                  {
                    key: 'testClickVerifiedInNetwork',
                    title:
                      '4. Run 1 live test ticket handoff & confirm tracking cookie',
                    detail:
                      'Click through one attraction using your live affiliate ID, verify the click appears in Cookie & Sales Ledger, and verify the click registers in your affiliate network dashboard.',
                  },
                  {
                    key: 'sslAndMobileChecked',
                    title:
                      '5. Verify HTTPS SSL, Cookie Gate, Legal Disclaimers & iOS/Android checkout',
                    detail:
                      'Confirm HTTPS loads cleanly, Cookie Gate blocks bypasses, and Apple Pay / Google Pay / PayPal / Card flows open smoothly on phone and tablet.',
                  },
                ] as const
              ).map((item) => {
                const checked = goLiveChecklist[item.key];
                return (
                  <label
                    key={item.key}
                    className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                      checked
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={savingChecklist}
                      onChange={async (e) => {
                        const updated = {
                          ...goLiveChecklist,
                          [item.key]: e.target.checked,
                        };
                        setGoLiveChecklist(updated);
                        setSavingChecklist(true);
                        try {
                          await saveOwnerGoLiveChecklist(updated);
                        } catch (err) {
                          setDataError(
                            err instanceof Error
                              ? err.message
                              : 'Failed to save checklist.'
                          );
                        } finally {
                          setSavingChecklist(false);
                        }
                      }}
                      className="mt-1 h-4 w-4 accent-emerald-600 shrink-0"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#0F2B6B]">
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Modal: Record Partner Sale / Affiliate Postback */}
      {logModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-sale-title"
        >
          <form
            onSubmit={handleSaveConversion}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-6"
          >
            <h2
              id="log-sale-title"
              className="font-display text-lg font-extrabold text-[#0F2B6B] break-words"
            >
              Confirm Affiliate Cookie Sale
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <label className="block">
                <span className="font-bold text-slate-700">Affiliate Partner</span>
                <select
                  value={formPartnerId}
                  onChange={(e) => setFormPartnerId(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-semibold text-[#0B132B]"
                >
                  {Object.values(AFFILIATE_PARTNERS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.commissionPct}%)
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">Destination City</span>
                <select
                  value={formCityId}
                  onChange={(e) => setFormCityId(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-semibold text-[#0B132B]"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">Order Total (€)</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formOrderEur}
                  onChange={(e) => setFormOrderEur(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono font-bold text-[#0B132B]"
                />
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">
                  Commission Earned (€)
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formCommissionEur}
                  onChange={(e) => setFormCommissionEur(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono font-bold text-emerald-700"
                />
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">
                  Attribution Scope
                </span>
                <select
                  value={formScope}
                  onChange={(e) =>
                    setFormScope(e.target.value as ConversionScope)
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-semibold text-[#0B132B]"
                >
                  <option value="exact_attraction">Exact Selected Ticket</option>
                  <option value="different_catalog_item">
                    Different Catalog Activity (Cookie Win)
                  </option>
                  <option value="multi_item_cart">
                    Multi-Item Basket (Cart-Wide Cookie)
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">Payout Status</span>
                <select
                  value={formStatus}
                  onChange={(e) =>
                    setFormStatus(e.target.value as ConversionStatus)
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-semibold text-[#0B132B]"
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="pending_payout">Pending Payout</option>
                  <option value="declined">Declined</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="font-bold text-slate-700">
                  Activity Title / Network Ref (Optional)
                </span>
                <input
                  type="text"
                  maxLength={140}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Colosseum Arena + Vatican Pass"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[#0B132B]"
                />
              </label>
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 whitespace-normal sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingConversion}
                className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#FF5A1F] px-5 py-2 text-xs font-bold text-white hover:bg-[#E04812] disabled:opacity-50 whitespace-normal sm:w-auto"
              >
                {savingConversion ? 'Saving...' : 'Save Confirmed Sale'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
