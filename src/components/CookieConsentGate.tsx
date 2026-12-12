import React from 'react';
import { Cookie } from 'lucide-react';
import { EN_UI } from '../i18n/en';
import type { LocaleUi } from '../i18n/types';
import type { CookieConsentChoice } from '../utils/analytics';
import type { LegalTab } from './LegalModal';

interface CookieConsentGateProps {
  open: boolean;
  onAccept: (choice: CookieConsentChoice) => void;
  onOpenLegal: (tab: LegalTab) => void;
  labels?: LocaleUi['cookies'];
}

export const CookieConsentGate: React.FC<CookieConsentGateProps> = ({
  open,
  onAccept,
  onOpenLegal,
  labels = EN_UI.cookies,
}) => {
  if (!open) return null;

  return (
    <aside
      role="region"
      aria-label={labels.ariaLabel}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-2xl backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        <div className="flex items-start gap-3">
          <Cookie
            className="mt-0.5 h-5 w-5 text-[#FF5A1F] shrink-0"
            aria-hidden="true"
          />
          <div className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            <span>{labels.message}</span>{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('cookies')}
              className="cursor-pointer font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
            >
              {labels.cookiePolicy}
            </button>{' '}
            ·{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="cursor-pointer font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
            >
              {labels.privacyPolicy}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <button
            type="button"
            onClick={() => onAccept('essential_affiliate')}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[#0F2B6B]/30 bg-slate-50 px-4 py-2.5 text-xs font-bold text-[#0F2B6B] hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            {labels.essentialOnly}
          </button>
          <button
            type="button"
            onClick={() => onAccept('all')}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap sm:text-sm"
          >
            {labels.acceptContinue}
          </button>
        </div>
      </div>
    </aside>
  );
};
