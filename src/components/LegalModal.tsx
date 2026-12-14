import React from 'react';
import { X } from 'lucide-react';
import { EN_UI } from '../i18n/en';
import type { LocaleUi } from '../i18n/types';
import { SafeParenText } from './SafeParenText';

export type LegalTab = 'disclaimer' | 'privacy' | 'cookies' | 'terms';

interface LegalModalProps {
  activeTab: LegalTab | null;
  onSelectTab: (tab: LegalTab) => void;
  onClose: () => void;
  labels?: LocaleUi['legal'];
}

const TAB_ORDER: LegalTab[] = ['disclaimer', 'privacy', 'cookies', 'terms'];

export const LegalModal: React.FC<LegalModalProps> = ({
  activeTab,
  onSelectTab,
  onClose,
  labels = EN_UI.legal,
}) => {
  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-heading"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Sticky Modal Header with Prominent Top-Right Close Button */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <h2
            id="legal-modal-heading"
            className="font-display min-w-0 flex-1 text-base font-extrabold text-[#0F2B6B] break-words sm:text-lg"
          >
            {labels.modalHeading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeAriaLabel}
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Policy Tabs */}
        <div className="flex flex-col gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5 sm:flex-row sm:flex-wrap sm:px-6">
          {TAB_ORDER.map((tabId) => {
            const active = tabId === activeTab;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => onSelectTab(tabId)}
                className={`min-h-[44px] w-full cursor-pointer rounded-lg px-3.5 py-2 text-left text-xs font-bold transition-colors whitespace-normal wrap-break-word sm:w-auto sm:text-center ${
                  active
                    ? 'bg-[#0F2B6B] text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#0B132B]'
                }`}
              >
                <SafeParenText text={labels.tabs[tabId]} />
              </button>
            );
          })}
        </div>

        {/* Scrollable Legal Content */}
        <div className="overflow-y-auto px-4 py-4 text-sm leading-relaxed text-slate-700 space-y-4 wrap-break-word sm:px-6 sm:py-5">
          {activeTab === 'disclaimer' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                <SafeParenText text={labels.disclaimer.heading} />
              </h3>
              <p>
                <SafeParenText text={labels.disclaimer.p1Lead} />{' '}
                <SafeParenText text={labels.disclaimer.p1Body} />
              </p>
              <p>
                <strong><SafeParenText text={labels.disclaimer.p2Strong} /></strong>{' '}
                <SafeParenText text={labels.disclaimer.p2Body} />
              </p>
              <p>
                <strong><SafeParenText text={labels.disclaimer.p3Strong} /></strong>{' '}
                <SafeParenText text={labels.disclaimer.p3Body} />
              </p>
              <p>
                <strong><SafeParenText text={labels.disclaimer.p4Strong} /></strong>{' '}
                <SafeParenText text={labels.disclaimer.p4Mid} />{' '}
                <SafeParenText text={labels.disclaimer.p4End} />
              </p>
              <p>
                <strong><SafeParenText text={labels.disclaimer.p5Strong} /></strong>{' '}
                <SafeParenText text={labels.disclaimer.p5Body} />
              </p>
              <p className="text-xs text-slate-500">
                <SafeParenText text={labels.disclaimer.trademarkNote} />
              </p>
            </>
          )}

          {activeTab === 'privacy' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                {labels.privacy.heading}
              </h3>
              <p>{labels.privacy.intro}</p>
              <p>
                <strong>{labels.privacy.p1Strong}</strong>{' '}
                {labels.privacy.p1Body}
              </p>
              <p>
                <strong>{labels.privacy.p2Strong}</strong>{' '}
                {labels.privacy.p2Body}
              </p>
              <p>
                <strong>{labels.privacy.p3Strong}</strong>{' '}
                {labels.privacy.p3Body}{' '}
                <span className="font-semibold text-[#0F2B6B]">
                  privacy@buysmarttickets.com
                </span>
                .
              </p>
            </>
          )}

          {activeTab === 'cookies' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                {labels.cookies.heading}
              </h3>
              <p>
                <strong>{labels.cookies.p1Strong}</strong>{' '}
                {labels.cookies.p1Body}
              </p>
              <p>
                <strong>{labels.cookies.p2Strong}</strong>{' '}
                {labels.cookies.p2Body}
              </p>
              <p>
                {labels.cookies.p3Start}{' '}
                <strong>{labels.cookies.p3Accept}</strong>{' '}
                {labels.cookies.p3Or}{' '}
                <strong>{labels.cookies.p3Essential}</strong>{' '}
                {labels.cookies.p3End}
              </p>
            </>
          )}

          {activeTab === 'terms' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                {labels.terms.heading}
              </h3>
              <p>
                <strong>{labels.terms.p1Strong}</strong>{' '}
                {labels.terms.p1Body}
              </p>
              <p>
                <strong>{labels.terms.p2Strong}</strong>{' '}
                {labels.terms.p2Body}
              </p>
              <p>
                <strong>{labels.terms.p3Strong}</strong>{' '}
                {labels.terms.p3Body}
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3.5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>{labels.effectiveDate}</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full cursor-pointer rounded-lg bg-[#FF5A1F] px-5 py-2.5 font-bold text-white hover:bg-[#E04812] sm:w-auto"
          >
            {labels.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
