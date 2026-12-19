import type { RegionFilter } from '../types';

export type PartnerCurrency = 'EUR' | 'USD';

export type DisplayCurrency =
  | 'USD'
  | 'GBP'
  | 'EUR'
  | 'CHF'
  | 'AUD'
  | 'CAD'
  | 'JPY';

export interface CurrencyConfig {
  code: DisplayCurrency;
  symbol: string;
  optionLabel: string;
  rateFromEur: number;
  decimals: number;
}

export const CURRENCY_OPTIONS: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', optionLabel: 'USD $', rateFromEur: 1.08, decimals: 2 },
  { code: 'GBP', symbol: '£', optionLabel: 'GBP £', rateFromEur: 0.85, decimals: 2 },
  { code: 'EUR', symbol: '€', optionLabel: 'EUR €', rateFromEur: 1.0, decimals: 2 },
  { code: 'CHF', symbol: 'CHF ', optionLabel: 'CHF', rateFromEur: 0.95, decimals: 2 },
  { code: 'AUD', symbol: 'A$', optionLabel: 'AUD', rateFromEur: 1.65, decimals: 2 },
  { code: 'CAD', symbol: 'C$', optionLabel: 'CAD', rateFromEur: 1.48, decimals: 2 },
  { code: 'JPY', symbol: '¥', optionLabel: 'JPY', rateFromEur: 162, decimals: 0 },
];

const CURRENCY_MAP: Record<DisplayCurrency, CurrencyConfig> = Object.fromEntries(
  CURRENCY_OPTIONS.map((c) => [c.code, c])
) as Record<DisplayCurrency, CurrencyConfig>;

export type ExchangeRates = Record<DisplayCurrency, number>;

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = Object.fromEntries(
  CURRENCY_OPTIONS.map((c) => [c.code, c.rateFromEur])
) as ExchangeRates;

const FRANKFURTER_API_URL =
  'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF,AUD,CAD,JPY';
const EXCHANGE_RATES_CACHE_KEY = 'bst_ecb_rates_v1';
const EXCHANGE_RATES_TTL_MS = 24 * 60 * 60 * 1000;
const TARGET_CURRENCIES: Exclude<DisplayCurrency, 'EUR'>[] = [
  'USD',
  'GBP',
  'CHF',
  'AUD',
  'CAD',
  'JPY',
];

interface CachedExchangeRatesPayload {
  timestamp: number;
  rates: Partial<Record<DisplayCurrency, unknown>>;
}

function isValidRate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function readFreshCachedRates(): ExchangeRates | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(EXCHANGE_RATES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedExchangeRatesPayload>;
    if (
      typeof parsed?.timestamp !== 'number' ||
      !Number.isFinite(parsed.timestamp) ||
      !parsed.rates ||
      typeof parsed.rates !== 'object'
    ) {
      return null;
    }
    const ageMs = Date.now() - parsed.timestamp;
    if (ageMs < 0 || ageMs >= EXCHANGE_RATES_TTL_MS) {
      return null;
    }
    const normalized: ExchangeRates = { ...DEFAULT_EXCHANGE_RATES, EUR: 1.0 };
    for (const code of TARGET_CURRENCIES) {
      const value = parsed.rates[code];
      if (!isValidRate(value)) {
        return null;
      }
      normalized[code] = value;
    }
    return normalized;
  } catch {
    return null;
  }
}

function writeCachedRates(rates: ExchangeRates): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachedExchangeRatesPayload = {
      timestamp: Date.now(),
      rates,
    };
    window.localStorage.setItem(EXCHANGE_RATES_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy mode errors gracefully.
  }
}

export function getCachedOrDefaultExchangeRates(): ExchangeRates {
  return readFreshCachedRates() ?? { ...DEFAULT_EXCHANGE_RATES };
}

let inFlightRatesPromise: Promise<ExchangeRates> | null = null;

export function fetchDailyExchangeRates(): Promise<ExchangeRates> {
  const cached = readFreshCachedRates();
  if (cached) {
    return Promise.resolve(cached);
  }
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return Promise.resolve({ ...DEFAULT_EXCHANGE_RATES });
  }
  if (inFlightRatesPromise) {
    return inFlightRatesPromise;
  }

  inFlightRatesPromise = (async () => {
    try {
      const response = await fetch(FRANKFURTER_API_URL);
      if (!response.ok) {
        return { ...DEFAULT_EXCHANGE_RATES };
      }
      const data = (await response.json()) as {
        rates?: Partial<Record<DisplayCurrency, unknown>>;
      };
      if (!data?.rates || typeof data.rates !== 'object') {
        return { ...DEFAULT_EXCHANGE_RATES };
      }
      const nextRates: ExchangeRates = { ...DEFAULT_EXCHANGE_RATES, EUR: 1.0 };
      let allTargetsValid = true;
      for (const code of TARGET_CURRENCIES) {
        const rate = data.rates[code];
        if (isValidRate(rate)) {
          nextRates[code] = rate;
        } else {
          allTargetsValid = false;
        }
      }
      if (allTargetsValid) {
        writeCachedRates(nextRates);
      }
      return nextRates;
    } catch {
      return { ...DEFAULT_EXCHANGE_RATES };
    } finally {
      inFlightRatesPromise = null;
    }
  })();

  return inFlightRatesPromise;
}

export function getPartnerCurrency(
  region: Exclude<RegionFilter, 'All'>
): PartnerCurrency {
  return region === 'Global' ? 'USD' : 'EUR';
}

export function getPartnerCurrencySymbol(currency: PartnerCurrency): string {
  return currency === 'USD' ? '$' : '€';
}

export function formatPartnerAmount(
  amount: number,
  currency: PartnerCurrency,
  decimals = 2
): string {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const symbol = getPartnerCurrencySymbol(currency);
  return `${symbol}${safeAmount.toFixed(decimals)}`;
}

export function convertCurrencyAmount(
  amount: number,
  from: PartnerCurrency,
  to: DisplayCurrency,
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): number {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  if (from === to) return safeAmount;
  const fromConfig = CURRENCY_MAP[from] ?? CURRENCY_MAP.EUR;
  const toConfig = CURRENCY_MAP[to] ?? CURRENCY_MAP.EUR;
  const fromRate = isValidRate(rates?.[from]) ? rates[from] : fromConfig.rateFromEur;
  const toRate = isValidRate(rates?.[to]) ? rates[to] : toConfig.rateFromEur;
  const eurBase = safeAmount / fromRate;
  const converted = eurBase * toRate;
  return Number.isFinite(converted) ? converted : safeAmount;
}

export function formatApproxConverted(
  amount: number,
  from: PartnerCurrency,
  to: DisplayCurrency,
  approxPrefix = 'Approx.',
  intlLocale = 'en-US',
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): string {
  const target = CURRENCY_MAP[to] ?? CURRENCY_MAP.EUR;
  const converted = convertCurrencyAmount(amount, from, target.code, rates);
  const formatted =
    target.decimals === 0
      ? Math.round(converted).toLocaleString(intlLocale)
      : converted.toFixed(target.decimals);

  if (target.code === 'CHF') {
    return `${approxPrefix} CHF ${formatted}`;
  }
  return `${approxPrefix} ${target.symbol}${formatted} ${target.code}`;
}

export function toEurForAnalytics(
  amount: number,
  currency: PartnerCurrency,
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): number {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  if (currency === 'EUR') return safeAmount;
  const usdRate = isValidRate(rates?.USD) ? rates.USD : CURRENCY_MAP.USD.rateFromEur;
  const eur = safeAmount / usdRate;
  return Number.isFinite(eur) ? Number(eur.toFixed(2)) : 0;
}

export const DISPLAY_CURRENCY_STORAGE_KEY = 'bst_display_currency_v1';
const VALID_DISPLAY_CURRENCIES = new Set<DisplayCurrency>(
  CURRENCY_OPTIONS.map((c) => c.code)
);

export function readSavedDisplayCurrency(
  fallback: DisplayCurrency = 'EUR'
): DisplayCurrency {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.localStorage.getItem(DISPLAY_CURRENCY_STORAGE_KEY);
    if (saved && VALID_DISPLAY_CURRENCIES.has(saved as DisplayCurrency)) {
      return saved as DisplayCurrency;
    }
  } catch {
    // Ignore storage errors gracefully.
  }
  return fallback;
}

export function writeSavedDisplayCurrency(currency: DisplayCurrency): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DISPLAY_CURRENCY_STORAGE_KEY, currency);
  } catch {
    // Ignore storage errors gracefully.
  }
}

/**
 * Converts a partner-currency amount (EUR or USD) into the visitor's selected
 * display currency using live cached Frankfurter ECB rates (with static fallback)
 * and formats it cleanly without NaN or undefined.
 */
export function formatDisplayPrice(
  amount: number,
  from: PartnerCurrency,
  to: DisplayCurrency,
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES,
  intlLocale = 'en-US',
  decimalsOverride?: number
): string {
  const target = CURRENCY_MAP[to] ?? CURRENCY_MAP.EUR;
  const converted = convertCurrencyAmount(amount, from, target.code, rates);
  const decimals =
    decimalsOverride !== undefined
      ? target.decimals === 0
        ? 0
        : decimalsOverride
      : target.decimals;
  const formatted =
    decimals === 0
      ? Math.round(converted).toLocaleString(intlLocale)
      : converted.toFixed(decimals);
  return `${target.symbol}${formatted}`;
}
