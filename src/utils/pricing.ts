import type { LocaleCode } from '../i18n/types';
import type { AttractionItem } from '../types';
import type { PartnerCurrency } from './currency';

export const STARTING_PRICE_LABELS: Record<
  LocaleCode,
  { fromTemplate: string; disclaimer: string; officialRatesBadge: string }
> = {
  en: {
    fromTemplate: 'From {symbol}{price}',
    disclaimer:
      'Indicative 2026 starting price · Live rates confirmed on partner checkout.',
    officialRatesBadge: 'Official Partner Rates',
  },
  el: {
    fromTemplate: 'Ενδεικτικά από {symbol}{price}',
    disclaimer:
      'Ενδεικτική τιμή εκκίνησης 2026 · Οι τελικές τιμές επιβεβαιώνονται στον συνεργάτη.',
    officialRatesBadge: 'Επίσημες Τιμές Συνεργατών',
  },
  es: {
    fromTemplate: 'Desde {symbol}{price}',
    disclaimer:
      'Precio orientativo 2026 · Tarifas en vivo confirmadas en la web del socio.',
    officialRatesBadge: 'Tarifas Oficiales de Socios',
  },
  de: {
    fromTemplate: 'Ab {symbol}{price}',
    disclaimer:
      'Richtpreis 2026 · Live-Preise werden direkt beim Partner bestätigt.',
    officialRatesBadge: 'Offizielle Partnerpreise',
  },
  fr: {
    fromTemplate: 'À partir de {symbol}{price}',
    disclaimer:
      'Tarif indicatif 2026 · Prix en direct confirmés chez le partenaire.',
    officialRatesBadge: 'Tarifs Partenaires Officiels',
  },
  it: {
    fromTemplate: 'Da {symbol}{price}',
    disclaimer:
      'Prezzo indicativo 2026 · Tariffe live confermate sul sito del partner.',
    officialRatesBadge: 'Tariffe Ufficiali dei Partner',
  },
};

export function getCurrencySymbol(currency: PartnerCurrency): string {
  return currency === 'USD' ? '$' : '€';
}

export function getAttractionMinPrice(attraction: AttractionItem): number | null {
  const finitePrices = (attraction.offers || [])
    .map((o) => o.priceEur)
    .filter((p): p is number => typeof p === 'number' && Number.isFinite(p) && p > 0);
  if (finitePrices.length === 0) return null;
  return Math.min(...finitePrices);
}

export function formatStartingPrice(
  locale: LocaleCode,
  price: number,
  currency: PartnerCurrency = 'EUR'
): string {
  const rounded = Math.round(price);
  const symbol = getCurrencySymbol(currency);
  const copy = STARTING_PRICE_LABELS[locale] ?? STARTING_PRICE_LABELS.en;
  return copy.fromTemplate
    .replace('{symbol}', symbol)
    .replace('{price}', String(rounded));
}

export function getStartingPriceDisclaimer(locale: LocaleCode): string {
  return (STARTING_PRICE_LABELS[locale] ?? STARTING_PRICE_LABELS.en).disclaimer;
}

export function getOfficialPartnerRatesLabel(locale: LocaleCode): string {
  return (STARTING_PRICE_LABELS[locale] ?? STARTING_PRICE_LABELS.en)
    .officialRatesBadge;
}
