import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck2 } from 'lucide-react';
import { LOCALE_META, type LocaleCode } from '../i18n/types';
import { SafeParenText } from './SafeParenText';

const GYG_SCRIPT_ID = 'gyg-widget-v2-script';
const GYG_SCRIPT_SRC = 'https://widget.getyourguide.com/v2/widget.js';
const GYG_ACTIVITIES_FRAME_HREF =
  'https://widget.getyourguide.com/default/activities.frame';
const DEFAULT_GYG_PARTNER_ID = 'JZDJSIG';
const DEFAULT_NUMBER_OF_ITEMS = '3';
const MIN_LOADED_HEIGHT_PX = 120;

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
  numberOfItems?: number;
  hidden?: boolean;
  className?: string;
}

const NOISE_PHRASE_PATTERNS: readonly RegExp[] = [
  /\bskip[-\s]?the[-\s]?line\b/gi,
  /\bfast[-\s]?track\b/gi,
  /\bguided\s+tours?\b/gi,
  /\baudio\s+guides?\b/gi,
  /\bself[-\s]?guided\b/gi,
  /\bsmall[-\s]?group\b/gi,
  /\bpriority\s+(?:entry|access|boarding)?\b/gi,
  /\btimed\s+(?:entry|access|mobile)?\b/gi,
  /\bopen\s+entry\b/gi,
  /\bdirect\s+(?:entry|access)\b/gi,
  /\binstant\s+(?:confirmation|mobile|qr)?\b/gi,
  /\bmobile\s+(?:tickets?|entry|pass)\b/gi,
  /\bofficial\b/gi,
  /\bflexible\b/gi,
  /\bcity\s+pass\b/gi,
  /\be[-\s]?tickets?\b/gi,
  /\btickets?\b/gi,
  /\bentry\b/gi,
  /\badmission\b/gi,
  /\bpass\b/gi,
  /\btours?\b/gi,
  /\bplus\b/gi,
];

/**
 * Strips commercial/modifier words (Skip-the-Line, Fast-Track, Tickets, Entry,
 * Pass, Guided Tour, etc.) so `data-gyg-q` stays short and matches the exact
 * landmark + English city name instead of triggering GetYourGuide's fallback widget.
 */
export function buildCleanLandmarkQuery(
  canonicalEnglishTitle?: string,
  canonicalEnglishCity?: string
): string {
  const rawTitle = (canonicalEnglishTitle || '').trim();
  const city = (canonicalEnglishCity || '').trim();

  let cleaned = rawTitle.replace(/\([^)]*\)/g, ' ');
  for (const pattern of NOISE_PHRASE_PATTERNS) {
    cleaned = cleaned.replace(pattern, ' ');
  }

  // Clean stray connectors and punctuation left behind by stripped phrases.
  cleaned = cleaned
    .replace(/\s*(?:\+|&|\band\b|\/|\||:|—|–|-)\s*$/gi, ' ')
    .replace(/^\s*(?:\+|&|\band\b|\/|\||:|—|–|-)\s*/gi, ' ')
    .replace(/\s*(?:\+|&|\/|\|)\s*(?=(?:\+|&|\/|\||$))/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Safety fallback if title consisted purely of stripped modifiers.
  const baseTitle = cleaned || rawTitle;

  if (baseTitle && city) {
    return baseTitle.toLowerCase().includes(city.toLowerCase())
      ? baseTitle
      : `${baseTitle} ${city}`;
  }
  return baseTitle || city;
}

function ensureGygV2ScriptLoaded(partnerId: string): void {
  if (typeof document === 'undefined') return;
  const existing = document.querySelector<HTMLScriptElement>(
    `script#${GYG_SCRIPT_ID}, script[src*="widget.getyourguide.com/v2/widget.js"]`
  );
  if (existing) return;

  const script = document.createElement('script');
  script.id = GYG_SCRIPT_ID;
  script.src = GYG_SCRIPT_SRC;
  script.async = true;
  script.defer = true;
  script.setAttribute('data-gyg-partner-id', partnerId);
  document.head.appendChild(script);
}

function measureWidgetHeight(root: HTMLElement): number {
  const rootRect = root.getBoundingClientRect().height;
  const rootStyle = Number.parseFloat(root.style.height || '');
  let maxHeight = Math.max(
    Number.isFinite(rootRect) ? rootRect : 0,
    Number.isFinite(rootStyle) ? rootStyle : 0
  );

  const iframes = root.querySelectorAll('iframe');
  iframes.forEach((iframe) => {
    const rectH = iframe.getBoundingClientRect().height;
    const styleH = Number.parseFloat(iframe.style.height || '');
    const attrH = Number.parseFloat(iframe.getAttribute('height') || '');
    maxHeight = Math.max(
      maxHeight,
      Number.isFinite(rectH) ? rectH : 0,
      Number.isFinite(styleH) ? styleH : 0,
      Number.isFinite(attrH) ? attrH : 0
    );
  });

  return maxHeight;
}

/**
 * Official GetYourGuide Activities Widget (`widget.js` singleton in `<head>`).
 * Keeps the container visible in layout (`min-h-[1px] w-full overflow-hidden`)
 * with zero empty margins/padding until GetYourGuide expands it (via `GYG`
 * postMessage / iframe height > 120px), then reveals the card chrome and heading.
 */
export const GetYourGuideWidget: React.FC<GetYourGuideWidgetProps> = ({
  attractionId,
  canonicalEnglishTitle,
  canonicalEnglishCity,
  locale = 'en',
  currency = 'EUR',
  partnerId = DEFAULT_GYG_PARTNER_ID,
  numberOfItems = Number(DEFAULT_NUMBER_OF_ITEMS),
  hidden = false,
  className = '',
}) => {
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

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
  const safeItemCount =
    Number.isFinite(numberOfItems) && numberOfItems >= 1
      ? String(Math.min(Math.round(numberOfItems), 12))
      : DEFAULT_NUMBER_OF_ITEMS;
  const copy = WIDGET_COPY[normalizedLocale as LocaleCode] ?? WIDGET_COPY.en;
  const cleanQuery = buildCleanLandmarkQuery(
    canonicalEnglishTitle,
    canonicalEnglishCity
  );

  // Load singleton `widget.js` once in `<head>`.
  useEffect(() => {
    if (hidden || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    ensureGygV2ScriptLoaded(safePartnerId);
  }, [hidden, safePartnerId]);

  // Watch widget height expansion via GYG postMessage, ResizeObserver & MutationObserver.
  useEffect(() => {
    if (hidden || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const node = widgetRef.current;
    if (!node) return;

    const updateLoadedState = () => {
      if (!widgetRef.current) return;
      const height = measureWidgetHeight(widgetRef.current);
      setIsLoaded(height > MIN_LOADED_HEIGHT_PX);
    };

    updateLoadedState();

    const handleMessage = (event: MessageEvent) => {
      try {
        const originHost = new URL(event.origin).hostname;
        if (!/(^|\.)getyourguide\.com$/i.test(originHost)) return;
      } catch {
        return;
      }

      const data = event.data;
      if (
        data &&
        typeof data === 'object' &&
        (data as { channel?: unknown }).channel === 'GYG'
      ) {
        window.setTimeout(updateLoadedState, 80);
      }
    };

    window.addEventListener('message', handleMessage);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateLoadedState)
        : null;
    if (resizeObserver) {
      resizeObserver.observe(node);
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            node.querySelectorAll('iframe').forEach((iframe) => {
              resizeObserver?.observe(iframe);
            });
            updateLoadedState();
          })
        : null;
    if (mutationObserver) {
      mutationObserver.observe(node, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'height', 'src'],
      });
    }

    return () => {
      window.removeEventListener('message', handleMessage);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [hidden, attractionId, cleanQuery, gygLocaleCode, safeCurrency]);

  if (hidden) {
    return null;
  }

  return (
    <section
      aria-labelledby={isLoaded ? 'gyg-live-options-heading' : undefined}
      className={
        isLoaded
          ? `mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 ${className}`
          : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'
      }
    >
      <div
        className={
          isLoaded
            ? 'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-300 sm:p-8'
            : ''
        }
      >
        {isLoaded && (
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

        <div className="min-h-[1px] w-full overflow-hidden">
          <div
            ref={widgetRef}
            data-gyg-href={GYG_ACTIVITIES_FRAME_HREF}
            data-gyg-widget="activities"
            data-gyg-partner-id={safePartnerId}
            data-gyg-q={cleanQuery}
            data-gyg-number-of-items={safeItemCount}
            data-gyg-locale-code={gygLocaleCode}
            data-gyg-currency={safeCurrency}
          />
        </div>
      </div>
    </section>
  );
};

export default GetYourGuideWidget;
