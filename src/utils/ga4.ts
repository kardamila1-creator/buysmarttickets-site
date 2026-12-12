export interface Ga4PageViewPayload {
  pagePath: string;
  pageLocation: string;
  pageTitle: string;
  language: string;
  cityId?: string | null;
  attractionId?: string | null;
}

export interface Ga4AffiliateCheckoutClickPayload {
  attractionName: string;
  attractionId: string;
  cityName: string;
  cityId: string;
  language: string;
  visitDate: string;
  ticketCount: number;
  partnerName: string;
  optionLabel: string;
  estimatedOrderEur: number;
  currency: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __bstGa4Initialized?: boolean;
    __bstGa4ConfigId?: string;
  }
}

export const GA_MEASUREMENT_ID =
  (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim() || 'G-DWDF78BFES';

function ensureGtag(): ((...args: unknown[]) => void) | null {
  if (typeof window === 'undefined') return null;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }
  return window.gtag;
}

export function updateGa4Consent(analyticsGranted: boolean): void {
  const gtag = ensureGtag();
  if (!gtag) return;

  gtag('consent', 'update', {
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
  });
}

export function initGa4(analyticsGranted: boolean): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const gtag = ensureGtag();
  if (!gtag) return;

  updateGa4Consent(analyticsGranted);

  if (!window.__bstGa4Initialized) {
    window.__bstGa4Initialized = true;

    const scriptSelector = `script[data-ga4-id="${GA_MEASUREMENT_ID}"]`;
    if (!document.head.querySelector(scriptSelector)) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
        GA_MEASUREMENT_ID
      )}`;
      script.setAttribute('data-ga4-id', GA_MEASUREMENT_ID);
      document.head.appendChild(script);
    }

    if (window.__bstGa4ConfigId !== GA_MEASUREMENT_ID) {
      window.__bstGa4ConfigId = GA_MEASUREMENT_ID;
      gtag('js', new Date());
      gtag('config', GA_MEASUREMENT_ID, {
        send_page_view: false,
      });
    }
  }
}

export function trackGa4PageView(payload: Ga4PageViewPayload): void {
  const gtag = ensureGtag();
  if (!gtag) return;

  gtag('event', 'page_view', {
    send_to: GA_MEASUREMENT_ID,
    page_path: payload.pagePath,
    page_location: payload.pageLocation,
    page_title: payload.pageTitle,
    language: payload.language,
    ...(payload.cityId ? { city_id: payload.cityId } : {}),
    ...(payload.attractionId ? { attraction_id: payload.attractionId } : {}),
  });
}

export function trackGa4AffiliateCheckoutClick(
  payload: Ga4AffiliateCheckoutClickPayload
): void {
  const gtag = ensureGtag();
  if (!gtag) return;

  gtag('event', 'affiliate_checkout_click', {
    send_to: GA_MEASUREMENT_ID,
    attraction_name: payload.attractionName,
    attraction_id: payload.attractionId,
    city: payload.cityName,
    city_id: payload.cityId,
    language: payload.language,
    visit_date: payload.visitDate,
    ticket_count: payload.ticketCount,
    partner_name: payload.partnerName,
    ticket_option: payload.optionLabel,
    value: payload.estimatedOrderEur,
    currency: payload.currency,
  });
}
