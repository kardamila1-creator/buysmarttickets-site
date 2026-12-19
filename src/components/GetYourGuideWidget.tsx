import React, { useEffect, useRef } from 'react';
import { CalendarCheck2 } from 'lucide-react';
import { LOCALE_META, type LocaleCode } from '../i18n/types';
import { SafeParenText } from './SafeParenText';

const GYG_SCRIPT_ID = 'gyg-pa-widget-script';
const GYG_SCRIPT_SRC = 'https://widget.getyourguide.com/dist/pa.umd.production.min.js';
const DEFAULT_GYG_PARTNER_ID = 'JZDJSIG';

interface GygWindowApi {
  reload?: () => void;
  init?: () => void;
  scan?: () => void;
}

declare global {
  interface Window {
    gyg?: GygWindowApi;
    GYG?: GygWindowApi;
    gygWidget?: GygWindowApi;
    getyourguide?: GygWindowApi;
  }
}

const WIDGET_COPY: Record<
  LocaleCode,
  {
    heading: string;
    subtitle: string;
  }
> = {
  en: {
    heading: 'Live Ticket Options & Availability',
    subtitle: 'Compare verified live availability and book directly on GetYourGuide.',
  },
  el: {
    heading: 'Ζωντανές Επιλογές Εισιτηρίων & Διαθεσιμότητα',
    subtitle: 'Δείτε ζωντανή διαθεσιμότητα και κλείστε απευθείας μέσω GetYourGuide.',
  },
  es: {
    heading: 'Opciones de Entradas y Disponibilidad en Vivo',
    subtitle: 'Consulta disponibilidad verificada en tiempo real y reserva en GetYourGuide.',
  },
  de: {
    heading: 'Live-Ticketoptionen & Verfügbarkeit',
    subtitle: 'Geprüfte Live-Verfügbarkeit ansehen und direkt bei GetYourGuide buchen.',
  },
  fr: {
    heading: 'Options de Billets & Disponibilité en Direct',
    subtitle: 'Consultez les disponibilités en direct et réservez directement sur GetYourGuide.',
  },
  it: {
    heading: 'Opzioni Biglietti e Disponibilità dal Vivo',
    subtitle: 'Controlla la disponibilità in tempo reale e prenota direttamente su GetYourGuide.',
  },
};

function triggerGygWidgetRescan(): void {
  if (typeof window === 'undefined') return;
  const candidates: Array<GygWindowApi | undefined> = [
    window.gyg,
    window.GYG,
    window.gygWidget,
    window.getyourguide,
  ];
  for (const api of candidates) {
    if (!api) continue;
    try {
      if (typeof api.reload === 'function') {
        api.reload();
        return;
      }
      if (typeof api.scan === 'function') {
        api.scan();
        return;
      }
      if (typeof api.init === 'function') {
        api.init();
        return;
      }
    } catch {
      // Ignore third-party widget runtime errors gracefully.
    }
  }
}

function ensureGygScriptLoaded(partnerId: string): void {
  if (typeof document === 'undefined') return;

  const existing = document.querySelector<HTMLScriptElement>(
    `script#${GYG_SCRIPT_ID}, script[src*="widget.getyourguide.com/dist/pa.umd.production.min.js"]`
  );
  if (existing) {
    triggerGygWidgetRescan();
    return;
  }

  const script = document.createElement('script');
  script.id = GYG_SCRIPT_ID;
  script.src = GYG_SCRIPT_SRC;
  script.async = true;
  script.defer = true;
  script.setAttribute('data-gyg-partner-id', partnerId);
  script.addEventListener('load', () => {
    script.dataset.loaded = 'true';
    triggerGygWidgetRescan();
  });
  document.head.appendChild(script);
}

export interface GetYourGuideWidgetProps {
  attractionId: string;
  canonicalEnglishTitle?: string;
  canonicalEnglishCity?: string;
  locale?: LocaleCode | (string & {});
  currency?: string;
  partnerId?: string;
  className?: string;
}

function buildCanonicalContext(
  canonicalEnglishTitle?: string,
  canonicalEnglishCity?: string
): string {
  const title = canonicalEnglishTitle?.trim() || '';
  const city = canonicalEnglishCity?.trim() || '';
  if (title && city) {
    return title.toLowerCase().includes(city.toLowerCase())
      ? title
      : `${title}, ${city}`;
  }
  return title || city;
}

/**
 * Official GetYourGuide Automatic Activity Widget (singleton async/defer loader).
 * Uses `key` on the widget container so SPA navigation between attractions,
 * locales, or currencies cleanly remounts the `[data-gyg-widget="auto"]` node
 * and triggers a fresh scan with canonical English context for accurate matching.
 */
export const GetYourGuideWidget: React.FC<GetYourGuideWidgetProps> = ({
  attractionId,
  canonicalEnglishTitle,
  canonicalEnglishCity,
  locale = 'en',
  currency = 'EUR',
  partnerId = DEFAULT_GYG_PARTNER_ID,
  className = '',
}) => {
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const safePartnerId = partnerId.trim() || DEFAULT_GYG_PARTNER_ID;
  const normalizedLocale = locale?.trim() || 'en';
  const gygLocaleCode =
    LOCALE_META[normalizedLocale as LocaleCode]?.intlLocale ||
    (/^[a-z]{2}(?:-[a-zA-Z]{2,4})?$/.test(normalizedLocale)
      ? normalizedLocale
      : 'en-US');
  const safeCurrency = /^[A-Z]{3}$/.test(currency.trim().toUpperCase())
    ? currency.trim().toUpperCase()
    : 'EUR';
  const copy = WIDGET_COPY[normalizedLocale as LocaleCode] ?? WIDGET_COPY.en;
  const canonicalContext = buildCanonicalContext(
    canonicalEnglishTitle,
    canonicalEnglishCity
  );
  const widgetKey = `${attractionId}-${gygLocaleCode}-${safeCurrency}`;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    ensureGygScriptLoaded(safePartnerId);

    // Allow the newly mounted widget div to settle in the DOM before rescanning.
    const timerId = window.setTimeout(() => {
      if (widgetRef.current) {
        triggerGygWidgetRescan();
      }
    }, 60);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [widgetKey, safePartnerId]);

  return (
    <section
      aria-labelledby="gyg-live-options-heading"
      className={`mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 ${className}`}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <div className="mb-5 flex flex-col gap-1 border-b border-slate-100 pb-4">
          <h2
            id="gyg-live-options-heading"
            className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
          >
            <CalendarCheck2
              className="h-5 w-5 shrink-0 text-[#FF5A1F]"
              aria-hidden="true"
            />
            <span>
              <SafeParenText text={copy.heading} />
            </span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
            <SafeParenText text={copy.subtitle} />
          </p>
        </div>

        <div className="min-h-[1px] w-full overflow-x-clip">
          {canonicalContext && (
            <span className="sr-only" aria-hidden="true">
              {canonicalContext}
            </span>
          )}
          <div
            key={widgetKey}
            ref={widgetRef}
            data-gyg-widget="auto"
            data-gyg-partner-id={safePartnerId}
            data-gyg-locale-code={gygLocaleCode}
            data-gyg-currency={safeCurrency}
          />
        </div>
      </div>
    </section>
  );
};

export default GetYourGuideWidget;
