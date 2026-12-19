import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Tag } from 'lucide-react';
import type { LocaleCode } from '../i18n/types';
import type { AttractionItem } from '../types';

export const RAYNA_PROMO_CODE = 'LEONIDAS10';
export const RAYNA_PROMO_DISCOUNT = '10% OFF';

const PILL_LABELS: Record<
  LocaleCode,
  {
    badge: string;
    copyBtn: string;
    copied: string;
    ariaCopy: string;
  }
> = {
  en: {
    badge: '10% OFF · Rayna Tours',
    copyBtn: 'Copy LEONIDAS10',
    copied: 'Copied!',
    ariaCopy: 'Copy promo code LEONIDAS10',
  },
  el: {
    badge: '10% ΕΚΠΤΩΣΗ · Rayna Tours',
    copyBtn: 'Copy LEONIDAS10',
    copied: 'Αντιγράφηκε!',
    ariaCopy: 'Αντιγραφή κωδικού LEONIDAS10',
  },
  es: {
    badge: '10% DTO. · Rayna Tours',
    copyBtn: 'Copy LEONIDAS10',
    copied: '¡Copiado!',
    ariaCopy: 'Copiar código LEONIDAS10',
  },
  de: {
    badge: '10% RABATT · Rayna Tours',
    copyBtn: 'Copy LEONIDAS10',
    copied: 'Kopiert!',
    ariaCopy: 'Rabattcode LEONIDAS10 kopieren',
  },
  fr: {
    badge: '-10% · Rayna Tours',
    copyBtn: 'Copy LEONIDAS10',
    copied: 'Copié !',
    ariaCopy: 'Copier le code LEONIDAS10',
  },
  it: {
    badge: '-10% · Rayna Tours',
    copyBtn: 'Copy LEONIDAS10',
    copied: 'Copiato!',
    ariaCopy: 'Copia il codice LEONIDAS10',
  },
};

export function hasRaynaDubaiPromo(
  cityId: string,
  attraction: Pick<AttractionItem, 'id' | 'offers'>
): boolean {
  if (cityId !== 'dubai') return false;
  if (attraction.id === 'dubai-burj-khalifa-124') return true;
  return attraction.offers.some((offer) => offer.partnerId === 'raynatours');
}

interface RaynaPromoPillProps {
  locale?: LocaleCode;
  compact?: boolean;
  className?: string;
}

/**
 * Permanent Rayna Tours (Dubai) promo code pill with 1-click copy.
 * Kept strictly separated from attraction descriptions for clean scannability.
 */
export const RaynaPromoPill: React.FC<RaynaPromoPillProps> = ({
  locale = 'en',
  compact = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const labels = PILL_LABELS[locale] ?? PILL_LABELS.en;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(RAYNA_PROMO_CODE).catch(() => {
        // Ignore clipboard errors gracefully.
      });
    } else if (typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = RAYNA_PROMO_CODE;
        textarea.setAttribute('readonly', 'true');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        // Ignore fallback copy errors gracefully.
      }
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/90 bg-amber-50/90 ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
      } ${className}`}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-amber-950">
        <Tag className="h-3.5 w-3.5 shrink-0 text-[#FF5A1F]" aria-hidden="true" />
        <span className="truncate">{labels.badge}</span>
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={labels.ariaCopy}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#FF5A1F]/40 bg-white px-2.5 py-1 font-mono text-[11px] font-extrabold tracking-wide text-[#0F2B6B] shadow-2xs transition-colors hover:border-[#FF5A1F] hover:bg-orange-50 active:scale-95"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="font-sans text-emerald-700">{labels.copied}</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3 shrink-0 text-[#FF5A1F]" aria-hidden="true" />
            <span>{labels.copyBtn}</span>
          </>
        )}
      </button>
    </div>
  );
};
