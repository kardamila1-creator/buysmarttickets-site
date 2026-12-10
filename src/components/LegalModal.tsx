import React from 'react';
import { X } from 'lucide-react';

export type LegalTab = 'disclaimer' | 'privacy' | 'cookies' | 'terms';

interface LegalModalProps {
  activeTab: LegalTab | null;
  onSelectTab: (tab: LegalTab) => void;
  onClose: () => void;
}

const TABS: Array<{ id: LegalTab; label: string }> = [
  { id: 'disclaimer', label: 'Legal & Affiliate Disclaimer' },
  { id: 'privacy', label: 'Privacy Policy (GDPR)' },
  { id: 'cookies', label: 'Cookie Policy' },
  { id: 'terms', label: 'Terms of Use' },
];

export const LegalModal: React.FC<LegalModalProps> = ({
  activeTab,
  onSelectTab,
  onClose,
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
            className="font-display text-base font-extrabold text-[#0F2B6B] sm:text-lg"
          >
            BuySmartTickets.com — Legal &amp; Compliance Policies
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal policies"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Policy Tabs */}
        <div className="flex flex-col gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5 sm:flex-row sm:flex-wrap sm:px-6">
          {TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`min-h-[44px] cursor-pointer rounded-lg px-3.5 py-2 text-left text-xs font-bold transition-colors sm:text-center whitespace-nowrap ${
                  active
                    ? 'bg-[#0F2B6B] text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#0B132B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Legal Content */}
        <div className="overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-700 space-y-4">
          {activeTab === 'disclaimer' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                Affiliate-Only Role &amp; Third-Party Organizer Responsibility
              </h3>
              <p>
                BuySmartTickets.com operates <strong>exclusively as an independent affiliate curation and referral guide</strong>. Through our own research, we select the best-value skip-the-line museum tickets, attraction passes, tours, and event options and connect travelers directly to authorized third-party ticketing checkouts at the lowest available price.
              </p>
              <p>
                <strong>Selection &amp; Ranking Transparency (EU Omnibus Directive):</strong> For each experience, BuySmartTickets.com presents the single lowest verified customer ticket price available among our vetted authorized ticketing partners. When multiple partners match on the exact same lowest customer price, selection considers partner checkout reliability, cancellation flexibility, and affiliate partnership terms—at zero extra cost to you.
              </p>
              <p>
                <strong>No Direct Ticket Sales or Event Organization:</strong> BuySmartTickets.com does not sell tickets directly, organize or stage any events, manage attractions, operate tours, or process credit card or PayPal payments. Every booking is concluded exclusively between you and the authorized third-party ticket provider whose legal identity is presented upon checkout handoff.
              </p>
              <p>
                <strong>Exclusive Provider Liability:</strong> Full legal, operational, and organizational responsibility for organizing each event, tour, or attraction entry—including venue access, safety, schedules, ticket validity, customer service, cancellations, and refunds—rests <strong>solely with the ticket provider and event organizer</strong>, not with BuySmartTickets.com.
              </p>
              <p>
                <strong>Affiliate Commission Disclosure:</strong> BuySmartTickets.com earns an affiliate referral fee when you complete a purchase through our outgoing links. This adds zero surcharge or extra cost to your ticket.
              </p>
              <p className="text-xs text-slate-500">
                All trademarks, monument names, and attraction titles belong to their respective owners and venues.
              </p>
            </>
          )}

          {activeTab === 'privacy' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                Privacy Policy & EU GDPR Compliance
              </h3>
              <p>
                We respect your privacy and collect only minimal technical information needed for the website to function properly. BuySmartTickets.com does not collect, store, or process your credit card numbers, passport details, or billing addresses.
              </p>
              <p>
                <strong>1. Data Collected:</strong> When you search for a city or choose a date and number of travelers, those preferences stay locally in your browser session to display matching ticket availability.
              </p>
              <p>
                <strong>2. Third-Party Checkout:</strong> Once you click through to our verified ticketing partner’s payment page, your booking details and personal information are governed by that partner’s Privacy Policy and PCI-DSS payment security standards.
              </p>
              <p>
                <strong>3. Your GDPR Rights:</strong> Under EU General Data Protection Regulation (GDPR), you have the right to request access, correction, restriction, or deletion of any personal data. For privacy inquiries, contact{' '}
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
                Cookie Policy &amp; Required Attribution Notice
              </h3>
              <p>
                <strong>Essential Session &amp; Affiliate Referral Cookies (Required):</strong> Strictly necessary to lock your selected destination, travel date, and ticket count, and to pass an anonymous referral attribution token (valid 28–45 days) to our authorized ticketing partners so we can keep our comparison service 100% free with zero booking fees.
              </p>
              <p>
                <strong>Performance &amp; Experience Analytics Cookies:</strong> Help us understand city demand, device usability (iOS, Android, Desktop), and preferred payment wallets without storing personal identity or card details.
              </p>
              <p>
                You can choose between <strong>Accept &amp; Continue</strong> or{' '}
                <strong>Essential Only</strong> at any time via Cookie Settings in the footer. Essential cookies preserve your selected date, currency estimate, and partner attribution.
              </p>
            </>
          )}

          {activeTab === 'terms' && (
            <>
              <h3 className="font-display text-base font-bold text-[#0B132B]">
                Terms of Use, Pricing & Cancellations
              </h3>
              <p>
                <strong>1. Price &amp; Availability Accuracy:</strong> Displayed ticket prices reflect the lowest verified starting rates at the time of our latest research. Final availability, timed entry slots, and exact currency conversions are confirmed live on the partner’s checkout page prior to payment.
              </p>
              <p>
                <strong>2. Cancellations & Refunds:</strong> Cancellation windows (such as 24-hour free cancellation) and rescheduling rules are set by each attraction operator and displayed clearly before you pay on the partner checkout page.
              </p>
              <p>
                <strong>3. Event Organization &amp; Limitation of Liability:</strong> BuySmartTickets.com acts strictly as an affiliate referral service. All responsibility for organizing, operating, staffing, and delivering any event, museum entry, or tour—as well as venue closures, weather cancellations, or schedule changes—belongs solely to the ticket provider and local event organizer.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3.5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Effective: December 2026 · buysmarttickets.com</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full cursor-pointer rounded-lg bg-[#FF5A1F] px-5 py-2.5 font-bold text-white hover:bg-[#E04812] sm:w-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
