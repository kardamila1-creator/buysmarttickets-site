import React, { useEffect, useState } from 'react';
import { Cookie, Lock, ShieldCheck, X } from 'lucide-react';
import { EN_UI } from '../i18n/en';
import type { LocaleUi } from '../i18n/types';
import type { CookiePreferences } from '../utils/analytics';
import type { LegalTab } from './LegalModal';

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
  const [affiliateEnabled, setAffiliateEnabled] = useState(
    preferences.affiliate
  );

  useEffect(() => {
    if (settingsOpen) {
      setAnalyticsEnabled(preferences.analytics);
      setAffiliateEnabled(preferences.affiliate);
    }
  }, [settingsOpen, preferences.analytics, preferences.affiliate]);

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

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center shrink-0">
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[44px] cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B] transition-colors whitespace-nowrap"
              >
                {labels.cookieSettingsBtn}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    analytics: false,
                    affiliate: false,
                  })
                }
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#0F2B6B]/30 bg-slate-50 px-4 py-2.5 text-xs font-bold text-[#0F2B6B] hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                {labels.essentialOnly}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    analytics: true,
                    affiliate: true,
                  })
                }
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap sm:text-sm"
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
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EE] text-[#FF5A1F]">
                  <Cookie className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="cookie-settings-modal-heading"
                    className="font-display text-lg font-extrabold text-[#0F2B6B]"
                  >
                    {labels.modalTitle}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {labels.modalSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onCloseSettings}
                aria-label={labels.closeSettingsAriaLabel}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Cookie Categories & Toggles */}
            <div className="overflow-y-auto px-5 py-4 space-y-3 sm:px-6">
              {/* 1. Essential Cookies (Locked ON) */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldCheck
                      className="h-4 w-4 text-emerald-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-bold text-[#0B132B]">
                      {labels.essentialTitle}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      {labels.essentialAlwaysActive}
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked="true"
                    aria-disabled="true"
                    disabled
                    aria-label={`${labels.essentialTitle} — ${labels.essentialAlwaysActive}`}
                    className="relative inline-flex h-7 w-12 shrink-0 cursor-not-allowed items-center rounded-full bg-emerald-600 opacity-90 transition-colors"
                  >
                    <span className="inline-block h-5 w-5 translate-x-6 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {labels.essentialDescription}
                </p>
              </div>

              {/* 2. Analytics / Statistics Cookies */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#0B132B]">
                      {labels.analyticsTitle}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        analyticsEnabled ? 'text-[#0F2B6B]' : 'text-slate-500'
                      }`}
                    >
                      {analyticsEnabled
                        ? labels.toggleOnLabel
                        : labels.toggleOffLabel}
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
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {labels.analyticsDescription}
                </p>
              </div>

              {/* 3. Marketing / Affiliate Cookies */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#0B132B]">
                      {labels.affiliateTitle}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        affiliateEnabled ? 'text-[#0F2B6B]' : 'text-slate-500'
                      }`}
                    >
                      {affiliateEnabled
                        ? labels.toggleOnLabel
                        : labels.toggleOffLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={affiliateEnabled}
                    aria-label={labels.affiliateTitle}
                    onClick={() => setAffiliateEnabled((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B6B] ${
                      affiliateEnabled ? 'bg-[#0F2B6B]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        affiliateEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {labels.affiliateDescription}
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

            {/* Modal Footer with 3 Action Buttons */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    analytics: false,
                    affiliate: false,
                  })
                }
                className="min-h-[44px] cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-[#0B132B] transition-colors whitespace-nowrap"
              >
                {labels.essentialOnly}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    analytics: analyticsEnabled,
                    affiliate: affiliateEnabled,
                  })
                }
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#0F2B6B] bg-white px-4 py-2.5 text-xs font-bold text-[#0F2B6B] hover:bg-[#0F2B6B]/5 transition-colors whitespace-nowrap"
              >
                {labels.savePreferencesBtn}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSavePreferences({
                    essential: true,
                    analytics: true,
                    affiliate: true,
                  })
                }
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap sm:text-sm"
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
