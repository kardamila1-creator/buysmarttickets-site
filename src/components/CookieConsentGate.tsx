import React from 'react';
import { CheckCircle2, Cookie, Lock, ShieldCheck } from 'lucide-react';
import type { CookieConsentChoice } from '../utils/analytics';
import type { LegalTab } from './LegalModal';

interface CookieConsentGateProps {
  open: boolean;
  onAccept: (choice: CookieConsentChoice) => void;
  onOpenLegal: (tab: LegalTab) => void;
}

export const CookieConsentGate: React.FC<CookieConsentGateProps> = ({
  open,
  onAccept,
  onOpenLegal,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-gate-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Brand Band */}
        <div className="bg-gradient-to-r from-[#0F2B6B] via-[#0055E6] to-[#0077FF] px-6 py-5 text-white">
          <div className="flex items-center gap-2.5">
            <Cookie className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              BuySmartTickets.com · Cookie &amp; Price-Lock Access
            </span>
          </div>
          <h2
            id="cookie-gate-title"
            className="font-display mt-2 text-xl font-extrabold tracking-tight sm:text-2xl"
          >
            Cookies Are Required to Access Lowest Ticket Prices
          </h2>
        </div>

        <div className="space-y-4 px-6 py-5 text-sm leading-relaxed text-slate-700">
          <p>
            To use BuySmartTickets.com completely free with zero booking fees, our service requires{' '}
            <strong>Essential Session &amp; Partner Referral Attribution Cookies</strong>. They preserve your travel date and guest count while passing an anonymous referral token to our authorized ticket partners (28–45 day attribution) so lowest verified prices stay unlocked.
          </p>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 text-[#0066FF] shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="font-bold text-[#0F2B6B]">
                  Essential &amp; Affiliate Routing (Required)
                </div>
                <p className="mt-0.5 text-slate-600">
                  Locks selected city, date, guest count, and partner referral tracking needed for checkout handoff.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="font-bold text-[#0F2B6B]">
                  Performance &amp; Experience Analytics
                </div>
                <p className="mt-0.5 text-slate-600">
                  Helps us monitor city demand, queue wait times, and mobile payment speed without personal data.
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Access cannot continue without essential + partner attribution cookies active. View our{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('cookies')}
              className="cursor-pointer font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
            >
              Cookie Policy
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="cursor-pointer font-bold text-[#0F2B6B] underline underline-offset-4 hover:text-[#FF5A1F]"
            >
              GDPR Privacy Policy
            </button>
            .
          </p>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onAccept('all')}
              className="flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#E04812] transition-colors"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Accept All Cookies &amp; Continue</span>
            </button>

            <button
              type="button"
              onClick={() => onAccept('essential_affiliate')}
              className="flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0F2B6B] bg-white px-4 py-3 text-xs font-bold text-[#0F2B6B] hover:bg-slate-50 transition-colors sm:text-sm"
            >
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Essential &amp; Affiliate Only</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
