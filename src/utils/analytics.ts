import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isVerifiedOwner,
  OperationType,
} from '../lib/firebase';
import type { AttractionCategory, PaymentMethodId } from '../types';
import {
  getPublicRoutingConfig,
  type PublicRoutingConfig,
  setPublicRoutingConfig,
} from './routing';

export type CookieConsentChoice = 'all' | 'essential_affiliate';
export type StoredConsentState = CookieConsentChoice | null;
export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  affiliate: boolean;
}
export type DeviceCategory = 'desktop' | 'android' | 'ios' | 'tablet';
export type FunnelEventType =
  | 'page_enter'
  | 'consent_accepted'
  | 'city_viewed'
  | 'checkout_opened'
  | 'cookie_transferred';

export interface FunnelEventRecord {
  id: string;
  sessionId: string;
  eventType: FunnelEventType;
  consentMode: 'pending' | CookieConsentChoice;
  deviceType: DeviceCategory;
  isReturning: boolean;
  cityId?: string;
  region?: 'Europe' | 'Global';
  attractionId?: string;
  category?: AttractionCategory;
  optionTierId?: string;
  partnerId?: string;
  paymentMethod?: PaymentMethodId;
  guests?: number;
  estimatedOrderEur?: number;
  estimatedCommissionEur?: number;
  cookieDays?: number;
  referrerSource?: string;
  subId?: string;
  createdAtMs: number;
}

export type ConversionStatus = 'confirmed' | 'pending_payout' | 'declined';
export type ConversionScope =
  | 'exact_attraction'
  | 'different_catalog_item'
  | 'multi_item_cart';

export interface ConfirmedConversionRecord {
  id: string;
  partnerId: string;
  cityId: string;
  status: ConversionStatus;
  matchScope: ConversionScope;
  orderAmountEur: number;
  commissionEarnedEur: number;
  sourceEventId?: string;
  sessionId?: string;
  attractionTitle?: string;
  paymentMethod?: PaymentMethodId;
  networkRef?: string;
  notes?: string;
  recordedByUid: string;
  createdAtMs: number;
  updatedAtMs: number;
}

const CONSENT_COOKIE_KEY = 'bst_cookie_consent';
const CONSENT_STORAGE_KEY = 'bst_cookie_consent_v1';
const CONSENT_PREFS_STORAGE_KEY = 'bst_cookie_prefs_v1';
const VISITOR_FLAG_KEY = 'bst_returning_visitor_v1';
const SESSION_ID_KEY = 'bst_session_id_v1';

function sanitizeId(raw: string, maxLen: number): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen);
  return cleaned || 'unknown';
}

function generateSecureId(prefix: string, maxLen = 64): string {
  const rawUuid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${rawUuid}`.slice(0, maxLen);
}

export function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSecureId('sess', 48);
    window.sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return generateSecureId('sess', 48);
  }
}

export function detectDeviceCategory(): DeviceCategory {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return 'tablet';
  if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return 'tablet';
  if (/iPhone|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (
    typeof window !== 'undefined' &&
    navigator.maxTouchPoints > 1 &&
    /Macintosh/i.test(ua)
  ) {
    return 'tablet';
  }
  return 'desktop';
}

export function getReferrerSource(): string {
  try {
    if (!document.referrer) return 'direct';
    const url = new URL(document.referrer);
    const host = url.hostname.replace(/^www\./, '');
    if (/^[a-zA-Z0-9._:/-]{1,80}$/.test(host)) {
      return host;
    }
    return 'referral';
  } catch {
    return 'direct';
  }
}

export function getStoredCookieConsent(): StoredConsentState {
  try {
    const cookieMatch = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${CONSENT_COOKIE_KEY}=`));
    const cookieVal = cookieMatch?.split('=')[1];
    if (cookieVal === 'all' || cookieVal === 'essential_affiliate') {
      return cookieVal;
    }
    const lsVal = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (lsVal === 'all' || lsVal === 'essential_affiliate') {
      return lsVal;
    }
  } catch {
    // Ignore storage access errors in private browsing
  }
  return null;
}

export function getStoredCookiePreferences(): CookiePreferences {
  try {
    const raw = window.localStorage.getItem(CONSENT_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
      if (
        typeof parsed.analytics === 'boolean' &&
        typeof parsed.affiliate === 'boolean'
      ) {
        return {
          essential: true,
          analytics: parsed.analytics,
          affiliate: parsed.affiliate,
        };
      }
    }
  } catch {
    // Fallback to legacy stored choice
  }
  const stored = getStoredCookieConsent();
  return {
    essential: true,
    analytics: stored === 'all',
    affiliate: stored === 'all',
  };
}

export function persistCookiePreferences(
  prefs: CookiePreferences
): CookieConsentChoice {
  const maxAgeSeconds = 60 * 60 * 24 * 180; // 180 days
  const choice: CookieConsentChoice = prefs.analytics
    ? 'all'
    : 'essential_affiliate';
  try {
    document.cookie = `${CONSENT_COOKIE_KEY}=${choice}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
    if (prefs.affiliate) {
      document.cookie = `bst_aff_tracking=active; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
    } else {
      document.cookie = 'bst_aff_tracking=; path=/; max-age=0; SameSite=Lax';
    }
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    window.localStorage.setItem(
      CONSENT_PREFS_STORAGE_KEY,
      JSON.stringify({
        essential: true,
        analytics: Boolean(prefs.analytics),
        affiliate: Boolean(prefs.affiliate),
      })
    );
  } catch {
    // Fallback gracefully
  }
  return choice;
}

export function persistCookieConsent(choice: CookieConsentChoice): void {
  const isAll = choice === 'all';
  persistCookiePreferences({
    essential: true,
    analytics: isAll,
    affiliate: isAll,
  });
}

export function checkAndMarkReturningVisitor(): boolean {
  try {
    const seen = window.localStorage.getItem(VISITOR_FLAG_KEY) === '1';
    window.localStorage.setItem(VISITOR_FLAG_KEY, '1');
    return seen;
  } catch {
    return false;
  }
}

export interface RecordFunnelPayload {
  eventType: FunnelEventType;
  consentMode?: 'pending' | CookieConsentChoice;
  cityId?: string;
  region?: 'Europe' | 'Global';
  attractionId?: string;
  category?: AttractionCategory;
  optionTierId?: string;
  partnerId?: string;
  paymentMethod?: PaymentMethodId;
  guests?: number;
  estimatedOrderEur?: number;
  estimatedCommissionEur?: number;
  cookieDays?: number;
  subId?: string;
}

export async function recordFunnelEvent(
  payload: RecordFunnelPayload
): Promise<string | null> {
  const eventId = generateSecureId('evt', 64);
  const sessionId = getOrCreateSessionId();
  const consentMode =
    payload.consentMode || getStoredCookieConsent() || 'pending';
  const deviceType = detectDeviceCategory();
  const isReturning = checkAndMarkReturningVisitor();
  const referrerSource = getReferrerSource();

  const docData: Record<string, unknown> = {
    sessionId,
    eventType: payload.eventType,
    consentMode,
    deviceType,
    isReturning,
    referrerSource,
    createdAt: serverTimestamp(),
  };

  if (payload.cityId) docData.cityId = sanitizeId(payload.cityId, 64);
  if (payload.region === 'Europe' || payload.region === 'Global') {
    docData.region = payload.region;
  }
  if (payload.attractionId) {
    docData.attractionId = sanitizeId(payload.attractionId, 96);
  }
  if (payload.category) docData.category = payload.category;
  if (payload.optionTierId) {
    docData.optionTierId = sanitizeId(payload.optionTierId, 64);
  }
  if (payload.partnerId) docData.partnerId = sanitizeId(payload.partnerId, 64);
  if (payload.paymentMethod) docData.paymentMethod = payload.paymentMethod;
  if (
    typeof payload.guests === 'number' &&
    Number.isInteger(payload.guests) &&
    payload.guests >= 1 &&
    payload.guests <= 25
  ) {
    docData.guests = payload.guests;
  }
  if (
    typeof payload.estimatedOrderEur === 'number' &&
    Number.isFinite(payload.estimatedOrderEur) &&
    payload.estimatedOrderEur >= 0 &&
    payload.estimatedOrderEur <= 50000
  ) {
    docData.estimatedOrderEur = Number(payload.estimatedOrderEur.toFixed(2));
  }
  if (
    typeof payload.estimatedCommissionEur === 'number' &&
    Number.isFinite(payload.estimatedCommissionEur) &&
    payload.estimatedCommissionEur >= 0 &&
    payload.estimatedCommissionEur <= 10000
  ) {
    docData.estimatedCommissionEur = Number(
      payload.estimatedCommissionEur.toFixed(2)
    );
  }
  if (
    typeof payload.cookieDays === 'number' &&
    Number.isInteger(payload.cookieDays) &&
    payload.cookieDays >= 1 &&
    payload.cookieDays <= 365
  ) {
    docData.cookieDays = payload.cookieDays;
  }
  if (payload.subId) docData.subId = sanitizeId(payload.subId, 128);

  const path = 'funnel_events';
  try {
    await setDoc(doc(db, path, eventId), docData);
    return eventId;
  } catch (err) {
    // Log quietly on telemetry failures so visitor navigation is never disrupted
    console.warn('Analytics event skipped:', err);
    return null;
  }
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof (ts as { toMillis?: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function fetchOwnerAnalyticsData(): Promise<{
  events: FunnelEventRecord[];
  conversions: ConfirmedConversionRecord[];
}> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }

  let events: FunnelEventRecord[] = [];
  let conversions: ConfirmedConversionRecord[] = [];

  try {
    const eventsQuery = query(
      collection(db, 'funnel_events'),
      orderBy('createdAt', 'desc'),
      limit(1000)
    );
    const snap = await getDocs(eventsQuery);
    events = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sessionId: String(data.sessionId || ''),
        eventType: data.eventType as FunnelEventType,
        consentMode: data.consentMode as 'pending' | CookieConsentChoice,
        deviceType: data.deviceType as DeviceCategory,
        isReturning: Boolean(data.isReturning),
        cityId: data.cityId ? String(data.cityId) : undefined,
        region: data.region as 'Europe' | 'Global' | undefined,
        attractionId: data.attractionId ? String(data.attractionId) : undefined,
        category: data.category as AttractionCategory | undefined,
        optionTierId: data.optionTierId ? String(data.optionTierId) : undefined,
        partnerId: data.partnerId ? String(data.partnerId) : undefined,
        paymentMethod: data.paymentMethod as PaymentMethodId | undefined,
        guests: typeof data.guests === 'number' ? data.guests : undefined,
        estimatedOrderEur:
          typeof data.estimatedOrderEur === 'number'
            ? data.estimatedOrderEur
            : undefined,
        estimatedCommissionEur:
          typeof data.estimatedCommissionEur === 'number'
            ? data.estimatedCommissionEur
            : undefined,
        cookieDays:
          typeof data.cookieDays === 'number' ? data.cookieDays : undefined,
        referrerSource: data.referrerSource
          ? String(data.referrerSource)
          : undefined,
        subId: data.subId ? String(data.subId) : undefined,
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'funnel_events');
  }

  try {
    const convQuery = query(
      collection(db, 'confirmed_conversions'),
      orderBy('createdAt', 'desc'),
      limit(500)
    );
    const snap = await getDocs(convQuery);
    conversions = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        partnerId: String(data.partnerId || ''),
        cityId: String(data.cityId || ''),
        status: data.status as ConversionStatus,
        matchScope: data.matchScope as ConversionScope,
        orderAmountEur: Number(data.orderAmountEur || 0),
        commissionEarnedEur: Number(data.commissionEarnedEur || 0),
        sourceEventId: data.sourceEventId
          ? String(data.sourceEventId)
          : undefined,
        sessionId: data.sessionId ? String(data.sessionId) : undefined,
        attractionTitle: data.attractionTitle
          ? String(data.attractionTitle)
          : undefined,
        paymentMethod: data.paymentMethod as PaymentMethodId | undefined,
        networkRef: data.networkRef ? String(data.networkRef) : undefined,
        notes: data.notes ? String(data.notes) : undefined,
        recordedByUid: String(data.recordedByUid || ''),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'confirmed_conversions');
  }

  return { events, conversions };
}

export interface CreateConversionInput {
  partnerId: string;
  cityId: string;
  status: ConversionStatus;
  matchScope: ConversionScope;
  orderAmountEur: number;
  commissionEarnedEur: number;
  sourceEventId?: string;
  sessionId?: string;
  attractionTitle?: string;
  paymentMethod?: PaymentMethodId;
  networkRef?: string;
  notes?: string;
}

export async function createConfirmedConversion(
  input: CreateConversionInput
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isVerifiedOwner(user)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }

  const conversionId = generateSecureId('conv', 64);
  const payload: Record<string, unknown> = {
    partnerId: sanitizeId(input.partnerId, 64),
    cityId: sanitizeId(input.cityId, 64),
    status: input.status,
    matchScope: input.matchScope,
    orderAmountEur: Math.min(
      100000,
      Math.max(0, Number(input.orderAmountEur.toFixed(2)))
    ),
    commissionEarnedEur: Math.min(
      25000,
      Math.max(0, Number(input.commissionEarnedEur.toFixed(2)))
    ),
    recordedByUid: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.sourceEventId) {
    payload.sourceEventId = sanitizeId(input.sourceEventId, 128);
  }
  if (input.sessionId && input.sessionId.length >= 8) {
    payload.sessionId = sanitizeId(input.sessionId, 64);
  }
  if (input.attractionTitle?.trim()) {
    payload.attractionTitle = input.attractionTitle.trim().slice(0, 140);
  }
  if (input.paymentMethod) {
    payload.paymentMethod = input.paymentMethod;
  }
  if (input.networkRef?.trim()) {
    const cleanRef = input.networkRef.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
    if (cleanRef) payload.networkRef = cleanRef.slice(0, 80);
  }
  if (input.notes?.trim()) {
    payload.notes = input.notes.trim().slice(0, 300);
  }

  try {
    await setDoc(doc(db, 'confirmed_conversions', conversionId), payload);
    return conversionId;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `confirmed_conversions/${conversionId}`
    );
  }
}

export async function updateConversionStatus(
  conversionId: string,
  status: ConversionStatus
): Promise<void> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }
  const path = `confirmed_conversions/${conversionId}`;
  try {
    await updateDoc(doc(db, 'confirmed_conversions', conversionId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteConfirmedConversion(
  conversionId: string
): Promise<void> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }
  const path = `confirmed_conversions/${conversionId}`;
  try {
    await deleteDoc(doc(db, 'confirmed_conversions', conversionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export type PartnerSignupStatus = 'not_started' | 'pending_approval' | 'active';

export interface PartnerAdminStatusRecord {
  partnerId: string;
  signupStatus: PartnerSignupStatus;
  trackingId: string;
  customParam: string;
  enabled: boolean;
  notes?: string;
  updatedAtMs: number;
}

export interface OwnerGoLiveChecklistRecord {
  authorizedDomainAdded: boolean;
  primaryAffiliateIdsSaved: boolean;
  ownerLoginVerifiedIncognito: boolean;
  testClickVerifiedInNetwork: boolean;
  sslAndMobileChecked: boolean;
  updatedAtMs?: number;
}

export const DEFAULT_GO_LIVE_CHECKLIST: OwnerGoLiveChecklistRecord = {
  authorizedDomainAdded: false,
  primaryAffiliateIdsSaved: false,
  ownerLoginVerifiedIncognito: false,
  testClickVerifiedInNetwork: false,
  sslAndMobileChecked: false,
};

export async function loadPublicRoutingConfig(): Promise<PublicRoutingConfig> {
  try {
    const snap = await getDoc(doc(db, 'public_config', 'routing'));
    if (!snap.exists()) {
      return {
        trackingCodes: {},
        trackingParams: {},
        disabledPartnerIds: [],
        attractionLinks: {},
      };
    }
    const data = snap.data();
    const rawLinks =
      data.attractionLinks && typeof data.attractionLinks === 'object'
        ? (data.attractionLinks as Record<string, unknown>)
        : {};
    const attractionLinks: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawLinks)) {
      if (typeof v === 'string' && v.trim()) {
        attractionLinks[k] = v.trim();
      }
    }

    const cfg: PublicRoutingConfig = {
      trackingCodes:
        data.trackingCodes && typeof data.trackingCodes === 'object'
          ? (data.trackingCodes as Record<string, string>)
          : {},
      trackingParams:
        data.trackingParams && typeof data.trackingParams === 'object'
          ? (data.trackingParams as Record<string, string>)
          : {},
      disabledPartnerIds: Array.isArray(data.disabledPartnerIds)
        ? data.disabledPartnerIds.map(String)
        : [],
      attractionLinks,
    };
    setPublicRoutingConfig(cfg);
    return cfg;
  } catch (err) {
    console.warn('Public routing config fallback active:', err);
    return {
      trackingCodes: {},
      trackingParams: {},
      disabledPartnerIds: [],
      attractionLinks: {},
    };
  }
}

export async function fetchOwnerSetupState(): Promise<{
  partnerStatuses: Record<string, PartnerAdminStatusRecord>;
  checklist: OwnerGoLiveChecklistRecord;
}> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }

  const partnerStatuses: Record<string, PartnerAdminStatusRecord> = {};
  try {
    const snap = await getDocs(
      query(collection(db, 'partner_notes'), limit(60))
    );
    for (const d of snap.docs) {
      const data = d.data();
      partnerStatuses[d.id] = {
        partnerId: String(data.partnerId || d.id),
        signupStatus:
          (data.signupStatus as PartnerSignupStatus) || 'not_started',
        trackingId: String(data.trackingId || ''),
        customParam: String(data.customParam || 'aff_id'),
        enabled: data.enabled !== false,
        notes: data.notes ? String(data.notes) : undefined,
        updatedAtMs: toMillis(data.updatedAt),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'partner_notes');
  }

  let checklist: OwnerGoLiveChecklistRecord = { ...DEFAULT_GO_LIVE_CHECKLIST };
  try {
    const goLiveSnap = await getDoc(doc(db, 'owner_settings', 'go_live'));
    if (goLiveSnap.exists()) {
      const d = goLiveSnap.data();
      checklist = {
        authorizedDomainAdded: Boolean(d.authorizedDomainAdded),
        primaryAffiliateIdsSaved: Boolean(d.primaryAffiliateIdsSaved),
        ownerLoginVerifiedIncognito: Boolean(d.ownerLoginVerifiedIncognito),
        testClickVerifiedInNetwork: Boolean(d.testClickVerifiedInNetwork),
        sslAndMobileChecked: Boolean(d.sslAndMobileChecked),
        updatedAtMs: toMillis(d.updatedAt),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'owner_settings/go_live');
  }

  return { partnerStatuses, checklist };
}

export async function savePartnerAdminConfig(
  input: {
    partnerId: string;
    signupStatus: PartnerSignupStatus;
    trackingId: string;
    customParam: string;
    enabled: boolean;
    notes?: string;
  },
  allStatuses: Record<string, PartnerAdminStatusRecord>
): Promise<Record<string, PartnerAdminStatusRecord>> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }

  const partnerId = sanitizeId(input.partnerId, 64);
  const cleanTrackingId = input.trackingId
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 80);
  const cleanParam =
    input.customParam.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32) ||
    'aff_id';

  const notePayload: Record<string, unknown> = {
    partnerId,
    signupStatus: input.signupStatus,
    trackingId: cleanTrackingId,
    customParam: cleanParam,
    enabled: Boolean(input.enabled),
    updatedAt: serverTimestamp(),
  };
  if (input.notes?.trim()) {
    notePayload.notes = input.notes.trim().slice(0, 300);
  }

  try {
    await setDoc(doc(db, 'partner_notes', partnerId), notePayload);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `partner_notes/${partnerId}`
    );
  }

  const updatedMap: Record<string, PartnerAdminStatusRecord> = {
    ...allStatuses,
    [partnerId]: {
      partnerId,
      signupStatus: input.signupStatus,
      trackingId: cleanTrackingId,
      customParam: cleanParam,
      enabled: Boolean(input.enabled),
      notes: input.notes?.trim() || undefined,
      updatedAtMs: Date.now(),
    },
  };

  // Sync consolidated public routing doc (zero PII, zero owner notes)
  const trackingCodes: Record<string, string> = {};
  const trackingParams: Record<string, string> = {};
  const disabledPartnerIds: string[] = [];

  for (const item of Object.values(updatedMap)) {
    if (item.trackingId) {
      trackingCodes[item.partnerId] = item.trackingId;
    }
    if (item.customParam && item.customParam !== 'aff_id') {
      trackingParams[item.partnerId] = item.customParam;
    }
    if (!item.enabled) {
      disabledPartnerIds.push(item.partnerId);
    }
  }

  const currentRouting = getPublicRoutingConfig();
  const existingLinks = currentRouting.attractionLinks || {};

  try {
    await setDoc(doc(db, 'public_config', 'routing'), {
      trackingCodes,
      trackingParams,
      disabledPartnerIds: disabledPartnerIds.slice(0, 60),
      attractionLinks: existingLinks,
      updatedAt: serverTimestamp(),
    });
    setPublicRoutingConfig({
      trackingCodes,
      trackingParams,
      disabledPartnerIds,
      attractionLinks: existingLinks,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'public_config/routing');
  }

  return updatedMap;
}

export async function saveAttractionDirectLink(
  attractionId: string,
  directUrl: string
): Promise<Record<string, string>> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }

  const cleanId = sanitizeId(attractionId, 96);
  const trimmed = directUrl.trim();
  if (trimmed) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new Error('Please enter a valid https:// URL from your partner.');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('Only http:// or https:// checkout links are allowed.');
    }
  }

  const current = await loadPublicRoutingConfig();
  const nextLinks: Record<string, string> = { ...(current.attractionLinks || {}) };
  if (trimmed) {
    nextLinks[cleanId] = trimmed.slice(0, 600);
  } else {
    delete nextLinks[cleanId];
  }

  try {
    await setDoc(doc(db, 'public_config', 'routing'), {
      trackingCodes: current.trackingCodes,
      trackingParams: current.trackingParams,
      disabledPartnerIds: current.disabledPartnerIds,
      attractionLinks: nextLinks,
      updatedAt: serverTimestamp(),
    });
    setPublicRoutingConfig({
      ...current,
      attractionLinks: nextLinks,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'public_config/routing');
  }

  return nextLinks;
}

export async function saveOwnerGoLiveChecklist(
  checklist: OwnerGoLiveChecklistRecord
): Promise<void> {
  if (!isVerifiedOwner(auth.currentUser)) {
    throw new Error('Unauthorized: Owner authentication required.');
  }

  try {
    await setDoc(doc(db, 'owner_settings', 'go_live'), {
      authorizedDomainAdded: Boolean(checklist.authorizedDomainAdded),
      primaryAffiliateIdsSaved: Boolean(checklist.primaryAffiliateIdsSaved),
      ownerLoginVerifiedIncognito: Boolean(
        checklist.ownerLoginVerifiedIncognito
      ),
      testClickVerifiedInNetwork: Boolean(checklist.testClickVerifiedInNetwork),
      sslAndMobileChecked: Boolean(checklist.sslAndMobileChecked),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      'owner_settings/go_live'
    );
  }
}
