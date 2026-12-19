import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck2 } from 'lucide-react';
import { LOCALE_META, type LocaleCode } from '../i18n/types';
import { SafeParenText } from './SafeParenText';

const GYG_SCRIPT_ID = 'gyg-pa-widget-script';
const GYG_SCRIPT_SRC =
  'https://widget.getyourguide.com/dist/pa.umd.production.min.js';
const DEFAULT_GYG_PARTNER_ID = 'JZDJSIG';
const MIN_LOADED_HEIGHT_PX = 50;

const WIDGET_COPY: Record<
  LocaleCode,
  {
    heading: string;
    subtitle: string;
  }
> = {
  en: {
    heading: 'Live Ticket Options & Availability',
    subtitle:
      'Compare verified live availability and book directly on GetYourGuide.',
  },
  el: {
    heading: 'Ζωντανές Επιλογές Εισιτηρίων & Διαθεσιμότητα',
    subtitle:
      'Δείτε ζωντανή διαθεσιμότητα και κλείστε απευθείας μέσω GetYourGuide.',
  },
  es: {
    heading: 'Opciones de Entradas y Disponibilidad en Vivo',
    subtitle:
      'Consulta disponibilidad verificada en tiempo real y reserva en GetYourGuide.',
  },
  de: {
    heading: 'Live-Ticketoptionen & Verfügbarkeit',
    subtitle:
      'Geprüfte Live-Verfügbarkeit ansehen und direkt bei GetYourGuide buchen.',
  },
  fr: {
    heading: 'Options de Billets & Disponibilité en Direct',
    subtitle:
      'Consultez les disponibilités en direct et réservez directement sur GetYourGuide.',
  },
  it: {
    heading: 'Opzioni Biglietti e Disponibilità dal Vivo',
    subtitle:
      'Controlla la disponibilità in tempo reale e prenota direttamente su GetYourGuide.',
  },
};

export interface GetYourGuideWidgetProps {
  attractionId: string;
  canonicalEnglishTitle?: string;
  canonicalEnglishCity?: string;
  locale?: LocaleCode | (string & {});
  currency?: string;
  partnerId?: string;
  className?: string;
}

function buildCanonicalQuery(
  canonicalEnglishTitle?: string,
  canonicalEnglishCity?: string
): string {
  const title = canonicalEnglishTitle?.trim() || '';
  const city = canonicalEnglishCity?.trim() || '';
  if (title && city) {
    return title.toLowerCase().includes(city.toLowerCase())
      ? title
      : `${title} ${city}`;
  }
  return title || city;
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
 * Official GetYourGuide Automatic Activity Widget.
 * Dynamically clears and injects `[data-gyg-widget="auto"]` plus a fresh
 * `<script>` tag on every attraction/locale/currency change so SPA navigation
 * always scans the newly mounted element and loads live tickets.
 * Stays compact (no empty white box) until rendered height >= 50px.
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasContent, setHasContent] = useState(false);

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
  const canonicalQuery = buildCanonicalQuery(
    canonicalEnglishTitle,
    canonicalEnglishCity
  );
  const canonicalContext = buildCanonicalContext(
    canonicalEnglishTitle,
    canonicalEnglishCity
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setHasContent(false);

    // 1. Clear any previous widget markup inside the container.
    container.innerHTML = '';

    // 2. Dynamically create the fresh GetYourGuide auto-widget element in the DOM.
    const widgetDiv = document.createElement('div');
    widgetDiv.setAttribute('data-gyg-widget', 'auto');
    widgetDiv.setAttribute('data-gyg-partner-id', safePartnerId);
    widgetDiv.setAttribute('data-gyg-locale-code', gygLocaleCode);
    widgetDiv.setAttribute('data-gyg-currency', safeCurrency);
    if (canonicalQuery) {
      widgetDiv.setAttribute('data-gyg-q', canonicalQuery);
    }
    container.appendChild(widgetDiv);

    const measureHeight = () => {
      if (cancelled || !containerRef.current) return;
      const height = Math.max(
        containerRef.current.getBoundingClientRect().height,
        containerRef.current.scrollHeight
      );
      if (height >= MIN_LOADED_HEIGHT_PX) {
        setHasContent(true);
      }
    };

    // 3. Remove any previous widget script and inject a fresh one so it scans the new div.
    const existingScripts = document.querySelectorAll(
      'script[src*="widget.getyourguide.com"]'
    );
    existingScripts.forEach((node) => node.remove());

    const script = document.createElement('script');
    script.id = GYG_SCRIPT_ID;
    script.src = GYG_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-gyg-partner-id', safePartnerId);
    script.addEventListener('load', () => {
      window.setTimeout(measureHeight, 250);
    });
    document.body.appendChild(script);

    // Observe container height so the card stays compact while loading or if blocked.
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(measureHeight);
      resizeObserver.observe(container);
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(measureHeight)
        : null;
    if (mutationObserver) {
      mutationObserver.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }

    // Fallback periodic measurement in case an iframe resizes without firing ResizeObserver.
    let checks = 0;
    const intervalId = window.setInterval(() => {
      checks += 1;
      measureHeight();
      if (checks >= 20) {
        window.clearInterval(intervalId);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [attractionId, gygLocaleCode, safeCurrency, canonicalQuery, safePartnerId]);

  return (
    <section
      aria-labelledby={hasContent ? 'gyg-live-options-heading' : undefined}
      className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
        hasContent ? 'py-6' : 'py-0'
      } ${className}`}
    >
      <div
        className={
          hasContent
            ? 'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all sm:p-8'
            : 'p-0'
        }
      >
        {hasContent && (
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
        )}

        {canonicalContext && (
          <span className="sr-only" aria-hidden="true">
            {canonicalContext}
          </span>
        )}

        <div
          ref={containerRef}
          className="min-h-0 w-full overflow-x-clip"
        />
      </div>
    </section>
  );
};

export default GetYourGuideWidget;
