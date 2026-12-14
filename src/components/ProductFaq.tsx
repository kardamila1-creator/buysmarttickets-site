import React from 'react';
import { SafeParenText } from './SafeParenText';

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqData: FaqItem[] = [
  {
    question: 'How will I receive my tickets?',
    answer:
      'Your tickets will be sent directly to your email address immediately after booking. Please check your spam or junk folder if you do not see them in your inbox.',
  },
  {
    question: 'Do I need to print my tickets?',
    answer:
      'No printing is required. Simply show the digital ticket (PDF or QR code) on your smartphone screen at the entrance or meeting point.',
  },
  {
    question: 'What does "Skip-the-Line" access mean?',
    answer:
      'Skip-the-line access allows you to bypass the main ticket-buying queues. Please note that all visitors must still go through standard security screening.',
  },
  {
    question: 'Can I cancel or reschedule my booking?',
    answer:
      'Cancellation rules depend on the specific attraction and ticket option you select. Please review the cancellation terms listed on this page before booking.',
  },
  {
    question: 'Are there free or discounted tickets for children?',
    answer:
      'Many attractions offer free or reduced admission for children, though a zero-cost entry ticket may still be needed. Please select the correct age categories during checkout.',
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
