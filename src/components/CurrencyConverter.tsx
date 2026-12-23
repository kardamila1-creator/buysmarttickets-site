import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { LocaleCode } from '../i18n/types';
import type { PartnerCurrency } from '../utils/currency';

type DisplayCurrency = 'EUR' | 'USD' | 'GBP' | 'CHF' | 'AUD' | 'CAD' | 'JPY';

interface CurrencyOption {
  code: DisplayCurrency;
  symbol: string;
  label: string;
  fallbackFromEur: number;
  decimals: number;
}

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'EUR', symbol: '€', label: 'EUR €', fallbackFromEur: 1.0, decimals: 2 },
  { code: 'USD', symbol: '$', label: 'USD $', fallbackFromEur: 1.08, decimals: 2 },
  { code: 'GBP', symbol: '£', label: 'GBP £', fallbackFromEur: 0.85, decimals: 2 },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF', fallbackFromEur: 0.94, decimals: 2 },
  { code: 'AUD', symbol: 'A$', label: 'AUD', fallbackFromEur: 1.66, decimals: 2 },
  { code: 'CAD', symbol: 'C$', label: 'CAD', fallbackFromEur: 1.51, decimals: 2 },
  { code: 'JPY', symbol: '¥', label: 'JPY', fallbackFromEur: 163, decimals: 0 },
];

const FALLBACK_RATES: Record<DisplayCurrency, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
  CHF: 0.94,
  AUD: 1.66,
  CAD: 1.51,
  JPY: 163,
};

const CONVERTER_COPY: Record<
  LocaleCode,
  { estimateIn: string; approx: string; liveEcb: string; ariaLabel: string }
> = {
  en: {
    estimateIn: 'Estimate in:',
    approx: 'Approx.',
    liveEcb: 'Live ECB reference rate',
    ariaLabel: 'Convert indicative starting price currency',
  },
  el: {
    estimateIn: 'Εκτίμηση σε:',
    approx: 'Περίπου',
    liveEcb: 'Ζωντανή ισοτιμία ΕΚΤ',
    ariaLabel: 'Μετατροπή ενδεικτικής τιμής σε άλλο νόμισμα',
  },
  es: {
    estimateIn: 'Estimar en:',
    approx: 'Aprox.',
    liveEcb: 'Tipo de cambio BCE en vivo',
    ariaLabel: 'Convertir moneda del precio orientativo',
  },
  de: {
    estimateIn: 'Schätzung in:',
    approx: 'Ca.',
    liveEcb: 'Live-EZB-Referenzkurs',
    ariaLabel: 'Richtpreis in andere Währung umrechnen',
  },
  fr: {
    estimateIn: 'Estimer en :',
    approx: 'Env.',
    liveEcb: 'Taux BCE en direct',
    ariaLabel: 'Convertir la devise du tarif indicatif',
  },
  it: {
    estimateIn: 'Stima in:',
    approx: 'Circa',
    liveEcb: 'Tasso di riferimento BCE live',
    ariaLabel: 'Converti valuta del prezzo indicativo',
  },
};

const ECB_CACHE_KEY = 'bst_ecb_rates_v1';
const ECB_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

interface CachedEcbRates {
  rates: Record<DisplayCurrency, number>;
  fetchedAt: number;
}

let memoryRates: Record<DisplayCurrency, number> | null = null;
let inflightFetch: Promise<Record<DisplayCurrency, number>> | null = null;

function readCachedRates(): Record<DisplayCurrency, number> | null {
  if (memoryRates) return memoryRates;
  try {
    const raw = window.localStorage.getItem(ECB_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEcbRates;
    if (
      parsed &&
      typeof parsed.fetchedAt === 'number' &&
      Date.now() - parsed.fetchedAt < ECB_CACHE_TTL_MS &&
      parsed.rates &&
      typeof parsed.rates.USD === 'number'
    ) {
      memoryRates = parsed.rates;
      return parsed.rates;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function loadLiveEcbRates(): Promise<Record<DisplayCurrency, number>> {
  const cached = readCachedRates();
  if (cached) return Promise.resolve(cached);
  if (inflightFetch) return inflightFetch;

  inflightFetch = fetch(
    'https://api.frankfurter.app/latest?from=EUR&to=USD,GBP,CHF,AUD,CAD,JPY'
  )
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { rates?: Partial<Record<DisplayCurrency, number>> } | null) => {
      if (!data?.rates) return FALLBACK_RATES;
      const merged: Record<DisplayCurrency, number> = {
        EUR: 1,
        USD: Number(data.rates.USD) || FALLBACK_RATES.USD,
        GBP: Number(data.rates.GBP) || FALLBACK_RATES.GBP,
        CHF: Number(data.rates.CHF) || FALLBACK_RATES.CHF,
        AUD: Number(data.rates.AUD) || FALLBACK_RATES.AUD,
        CAD: Number(data.rates.CAD) || FALLBACK_RATES.CAD,
        JPY: Number(data.rates.JPY) || FALLBACK_RATES.JPY,
      };
      memoryRates = merged;
      try {
        window.localStorage.setItem(
          ECB_CACHE_KEY,
          JSON.stringify({ rates: merged, fetchedAt: Date.now() })
        );
      } catch {
        // Ignore storage errors
      }
      return merged;
    })
    .catch(() => FALLBACK_RATES)
    .finally(() => {
      inflightFetch = null;
    });

  return inflightFetch;
}

export interface CurrencyConverterProps {
  amount: number;
  baseCurrency: PartnerCurrency;
  locale: LocaleCode;
  intlLocale: string;
  idSuffix: string;
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  amount,
  baseCurrency,
  locale,
  intlLocale,
  idSuffix,
}) => {
  const [targetCurrency, setTargetCurrency] = useState<DisplayCurrency>(() =>
    baseCurrency === 'EUR' ? 'USD' : 'EUR'
  );
  const [rates, setRates] = useState<Record<DisplayCurrency, number>>(
    () => readCachedRates() ?? FALLBACK_RATES
  );
  const [isLive, setIsLive] = useState<boolean>(() => Boolean(readCachedRates()));

  useEffect(() => {
    setTargetCurrency(baseCurrency === 'EUR' ? 'USD' : 'EUR');
  }, [baseCurrency]);

  useEffect(() => {
    let active = true;
    void loadLiveEcbRates().then((nextRates) => {
      if (!active) return;
      setRates(nextRates);
      setIsLive(nextRates !== FALLBACK_RATES);
    });
    return () => {
      active = false;
    };
  }, []);

  const copy = CONVERTER_COPY[locale] ?? CONVERTER_COPY.en;
  const targetMeta =
    CURRENCY_OPTIONS.find((opt) => opt.code === targetCurrency) ??
    CURRENCY_OPTIONS[0];
  const fromRate = rates[baseCurrency] || 1;
  const toRate = rates[targetCurrency] || 1;
  const converted = amount * (toRate / fromRate);
  const formatted =
    targetMeta.decimals === 0
      ? Math.round(converted).toLocaleString(intlLocale)
      : converted.toFixed(targetMeta.decimals);
  const convertedText =
    targetMeta.code === 'CHF'
      ? `${copy.approx} CHF ${formatted}`
      : `${copy.approx} ${targetMeta.symbol}${formatted} ${targetMeta.code}`;

  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs">
      <div className="flex items-center gap-2">
        <label
          htmlFor={`ecb-currency-${idSuffix}`}
          className="inline-flex items-center gap-1 font-semibold text-slate-600"
        >
          <RefreshCw
            className="h-3 w-3 text-[#0066FF] shrink-0"
            aria-hidden="true"
          />
          <span>{copy.estimateIn}</span>
        </label>
        <select
          id={`ecb-currency-${idSuffix}`}
          value={targetCurrency}
          onChange={(e) =>
            setTargetCurrency(e.target.value as DisplayCurrency)
          }
          aria-label={copy.ariaLabel}
          className="min-h-[34px] cursor-pointer rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold text-[#0F2B6B] focus:border-[#0066FF] focus:outline-none"
        >
          {CURRENCY_OPTIONS.map((curr) => (
            <option key={curr.code} value={curr.code}>
              {curr.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col items-end">
        <span className="font-mono text-xs font-extrabold text-[#0F2B6B] tabular-nums">
          {convertedText}
        </span>
        {isLive && (
          <span className="text-[10px] font-medium text-slate-500">
            {copy.liveEcb}
          </span>
        )}
      </div>
    </div>
  );
};
