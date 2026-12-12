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
  { code: 'CHF', symbol: 'CHF ', optionLabel: 'CHF', rateFromEur: 0.94, decimals: 2 },
  { code: 'AUD', symbol: 'A$', optionLabel: 'AUD', rateFromEur: 1.66, decimals: 2 },
  { code: 'CAD', symbol: 'C$', optionLabel: 'CAD', rateFromEur: 1.51, decimals: 2 },
  { code: 'JPY', symbol: '¥', optionLabel: 'JPY', rateFromEur: 163, decimals: 0 },
];

const CURRENCY_MAP: Record<DisplayCurrency, CurrencyConfig> = Object.fromEntries(
  CURRENCY_OPTIONS.map((c) => [c.code, c])
) as Record<DisplayCurrency, CurrencyConfig>;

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
  const symbol = getPartnerCurrencySymbol(currency);
  return `${symbol}${amount.toFixed(decimals)}`;
}

export function convertCurrencyAmount(
  amount: number,
  from: PartnerCurrency,
  to: DisplayCurrency
): number {
  if (from === to) return amount;
  const fromRate = CURRENCY_MAP[from].rateFromEur;
  const toRate = CURRENCY_MAP[to].rateFromEur;
  const eurBase = amount / fromRate;
  return eurBase * toRate;
}

export function formatApproxConverted(
  amount: number,
  from: PartnerCurrency,
  to: DisplayCurrency,
  approxPrefix = 'Approx.',
  intlLocale = 'en-US'
): string {
  const target = CURRENCY_MAP[to];
  const converted = convertCurrencyAmount(amount, from, to);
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
  currency: PartnerCurrency
): number {
  if (currency === 'EUR') return amount;
  return Number((amount / CURRENCY_MAP.USD.rateFromEur).toFixed(2));
}
