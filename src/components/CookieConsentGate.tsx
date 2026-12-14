import React, { useEffect, useState } from 'react';
import { Cookie, Lock, ShieldCheck, X } from 'lucide-react';
import { EN_UI } from '../i18n/en';
import type { LocaleUi } from '../i18n/types';
import type { CookiePreferences } from '../utils/analytics';
import type { LegalTab } from './LegalModal';
import { SafeParenText } from './SafeParenText';

interface CookieConsentGateProps {
  bannerOpen: boolean;
  settingsOpen: boolean;
  preferences: CookiePreferences;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
  onSavePreferences: (prefs: CookiePreferences) => void;
  onOpenLegal: (tab: LegalTab) => void;
  labels?: LocaleUi['cookies'];
}

export const CookieConsentGate: React.FC<CookieConsentGateProps> = ({
  bannerOpen,
  settingsOpen,
  preferences,
  onOpenSettings,
  onCloseSettings,
  onSavePreferences,
  onOpenLegal,
  labels = EN_UI.cookies,
}) => {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    preferences.analytics
  );

  useEffect(() => {
    if (settingsOpen) {
      setAnalyticsEnabled(preferences.analytics);
    }
  }, [settingsOpen, preferences.analytics]);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseSettings();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsOpen, onCloseSettings]);

  if (!bannerOpen && !settingsOpen) return null;

  return (
    <>
      {bannerOpen && (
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

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center shrink-0">
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-center text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors whitespace-normal sm:w-auto"
              >
                {labels.cookieSettingsBtn}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    affiliate: true,
                    analytics: false,
                  })
                }
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-center text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors whitespace-normal sm:w-auto"
              >
                {labels.essentialOnly}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    affiliate: true,
                    analytics: true,
                  })
                }
                className="min-h-[46px] w-full cursor-pointer rounded-xl bg-[#FF5A1F] px-6 py-2.5 text-center text-sm font-extrabold text-white shadow-md hover:bg-[#E04812] transition-colors whitespace-normal sm:w-auto"
              >
                {labels.acceptContinue}
              </button>
            </div>
          </div>
        </aside>
      )}

      {settingsOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-modal-heading"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseSettings();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:gap-4 sm:px-6">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EE] text-[#FF5A1F]">
                  <Cookie className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2
                    id="cookie-settings-modal-heading"
                    className="font-display text-base font-extrabold text-[#0F2B6B] break-words sm:text-lg"
                  >
                    {labels.modalTitle}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 break-words sm:text-sm">
                    {labels.modalSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onCloseSettings}
                aria-label={labels.closeSettingsAriaLabel}
                className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Cookie Categories */}
            <div className="overflow-y-auto px-5 py-4 space-y-3 sm:px-6">
              {/* 1. Strictly Necessary Cookies (Essential + Locked Affiliate Referral Tracking) */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className="h-4 w-4 text-emerald-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-bold text-[#0B132B] wrap-break-word">
                      <SafeParenText text={labels.essentialTitle} />
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 select-none">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <SafeParenText text={labels.essentialAlwaysActive} />
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 wrap-break-word">
                  <SafeParenText text={labels.essentialDescription} />
                </p>

                {/* Affiliate / Referral Tracking locked inside Strictly Necessary */}
                <div className="mt-3 rounded-lg border border-emerald-200/80 bg-white/80 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F2B6B] wrap-break-word">
                      <SafeParenText text={labels.affiliateTitle} />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 select-none">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <SafeParenText text={labels.essentialAlwaysActive} />
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 wrap-break-word">
                    <SafeParenText text={labels.affiliateDescription} />
                  </p>
                </div>
              </div>

              {/* 2. Optional Statistics / Analytics Cookies (Consent Mode v2) */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#0B132B] wrap-break-word">
                      <SafeParenText text={labels.analyticsTitle} />
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        analyticsEnabled ? 'text-[#0F2B6B]' : 'text-slate-500'
                      }`}
                    >
                      <SafeParenText
                        text={
                          analyticsEnabled
                            ? labels.toggleOnLabel
                            : labels.toggleOffLabel
                        }
                      />
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsEnabled}
                    aria-label={labels.analyticsTitle}
                    onClick={() => setAnalyticsEnabled((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B6B] ${
                      analyticsEnabled ? 'bg-[#0F2B6B]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        analyticsEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 wrap-break-word">
                  <SafeParenText text={labels.analyticsDescription} />
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => onOpenLegal('cookies')}
                  className="cursor-pointer font-semibold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {labels.cookiePolicy}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="cursor-pointer font-semibold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
                >
                  {labels.privacyPolicy}
                </button>
              </div>
            </div>

            {/* Modal Footer: Primary "Accept All" + Secondary "Save Preferences" & "Essential Only" */}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() =>
                    onSavePreferences({
                      essential: true,
                      affiliate: true,
                      analytics: false,
                    })
                  }
                  className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-center text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors whitespace-normal sm:w-auto"
                >
                  {labels.essentialOnly}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSavePreferences({
                      essential: true,
                      affiliate: true,
                      analytics: analyticsEnabled,
                    })
                  }
                  className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-center text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors whitespace-normal sm:w-auto"
                >
                  {labels.savePreferencesBtn}
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    affiliate: true,
                    analytics: true,
                  })
                }
                className="min-h-[46px] w-full cursor-pointer rounded-xl bg-[#FF5A1F] px-6 py-2.5 text-center text-sm font-extrabold text-white shadow-md hover:bg-[#E04812] transition-colors whitespace-normal sm:w-auto"
              >
                {labels.acceptAllBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
