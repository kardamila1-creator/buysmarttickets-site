import React from 'react';
import { SafeParenText } from './SafeParenText';

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqData: FaqItem[] = [
  {
    question: 'Are these standard adult tickets? Are reduced concessions offered?',
    answer:
      'All online prices cover verified Standard Adult Tickets with instant confirmation. Where a museum or monument offers reduced student or disability concessions, valid photo ID or an official concession card is required at the venue entrance.',
  },
  {
    question: 'Will I receive my tickets immediately on my smartphone?',
    answer:
      'Yes. Immediately after completing your booking on the official partner checkout, your digital QR ticket is sent to your email and phone so you can scan directly at the entrance without printing.',
  },
  {
    question: 'Why does BuySmartTickets show one curated rate per experience?',
    answer:
      'We vet authorized ticketing partners in advance to display verified official partner rates with instant mobile entry, saving you from sifting through duplicate third-party listings.',
  },
  {
    question: 'How do I choose between Skip-the-Line, Audio Guide, or Guided Tour?',
    answer:
      'Open any attraction, pick your visit date and entry time in Step 1, and choose between Fast-Track Entry, Digital Audio Guide, or Live Guided Tour in Step 2 before checkout.',
  },
  {
    question: 'Who handles payment, cancellations, and refunds?',
    answer:
      'BuySmartTickets.com is an independent comparison and referral guide. Secure payment, ticket delivery, and any cancellations or refunds are handled directly by the official booking partner clearly shown before checkout.',
  },
];

interface ProductFaqProps {
  heading?: string;
  items?: FaqItem[];
}

export default function ProductFaq({
  heading = 'Frequently Asked Questions',
  items = faqData,
}: ProductFaqProps) {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8 lg:pb-16"
    >
      <h2
        id="faq-heading"
        className="font-display mb-6 text-xl font-extrabold tracking-tight text-[#0B132B] wrap-break-word sm:text-2xl lg:text-3xl"
      >
        <SafeParenText text={heading} />
      </h2>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
        {items.map((faq) => (
          <details
            key={faq.question}
            className="group p-4 sm:p-6 [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex min-h-[44px] cursor-pointer list-none select-none items-center justify-between gap-4 text-left text-sm font-bold text-[#0B132B] transition-colors hover:text-[#0F2B6B] sm:text-base lg:text-lg">
              <span className="min-w-0 flex-1 wrap-break-word">
                <SafeParenText text={faq.question} />
              </span>
              <span
                aria-hidden="true"
                className="ml-2 shrink-0 font-mono text-xl font-semibold text-[#0F2B6B] transition-colors group-hover:text-[#0066FF]"
              >
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>

            <p className="mt-3 pr-2 text-sm leading-relaxed text-slate-600 wrap-break-word sm:pr-6 sm:text-base">
              <SafeParenText text={faq.answer} />
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
