import type { RegionFilter } from '../types';

export type PartnerCurrency = 'EUR' | 'USD';

const USD_TO_EUR_FALLBACK = 1 / 1.08;

export function getPartnerCurrency(
  region: Exclude<RegionFilter, 'All'>
): PartnerCurrency {
  return region === 'Global' ? 'USD' : 'EUR';
}

export function toEurForAnalytics(
  amount: number,
  currency: PartnerCurrency
): number {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  if (currency === 'EUR') return safeAmount;
  const eur = safeAmount * USD_TO_EUR_FALLBACK;
  return Number.isFinite(eur) ? Number(eur.toFixed(2)) : 0;
}
