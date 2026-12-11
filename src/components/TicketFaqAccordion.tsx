import React from 'react';

export interface FaqItem {
  question: string;
  answer: string;
}

export const TICKET_FAQ_ITEMS: FaqItem[] = [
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

export const TicketFaqAccordion: React.FC = () => {
  return (
    <section
      aria-labelledby="ticket-faq-heading"
      className="mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 lg:px-8 lg:pb-16"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A1F]">
            Ticket &amp; Entry Info
          </p>
          <h2
            id="ticket-faq-heading"
            className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#0B132B] sm:text-3xl"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-5 space-y-3">
          {TICKET_FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-slate-200 bg-[#FAFAF9]/60 transition-colors open:border-[#0066FF]/50 open:bg-white open:shadow-xs"
            >
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-bold text-[#0B132B] transition-colors hover:text-[#0F2B6B] sm:px-5 sm:text-base [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white font-mono text-base font-bold text-[#0F2B6B] transition-colors group-hover:border-[#0066FF]/40 group-hover:bg-blue-50 group-open:border-[#0066FF] group-open:bg-[#0066FF] group-open:text-white"
                >
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">−</span>
                </span>
              </summary>

              <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-sm leading-relaxed text-slate-600 sm:px-5">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
