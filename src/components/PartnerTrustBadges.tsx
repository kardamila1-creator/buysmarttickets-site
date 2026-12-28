import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { SafeParenText } from './SafeParenText';

export const GetYourGuideBadge: React.FC<{ size?: 'sm' | 'md' }> = ({
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#FF5533] font-extrabold tracking-tight text-white shadow-xs whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2.1" />
        <path
          d="M10 10h4.2M10 10V6.2"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="10" cy="10" r="1.4" fill="currentColor" />
      </svg>
      <span>GetYourGuide</span>
    </span>
  );
};

export const TiqetsBadge: React.FC<{ size?: 'sm' | 'md' }> = ({
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#6B21A8] font-extrabold tracking-tight text-white shadow-xs whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 5.5a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 16 5.5v2.4a2.1 2.1 0 0 0 0 4.2v2.4a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 14.5v-2.4a2.1 2.1 0 0 0 0-4.2V5.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <path
          d="M8.5 8.5h3M10 8.5v4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
      <span>Tiqets</span>
    </span>
  );
};

export const KlookBadge: React.FC<{ size?: 'sm' | 'md' }> = ({
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#FF5B00] font-extrabold tracking-tight text-white shadow-xs whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.9" />
        <path
          d="M8.5 6.3v7.4M12.7 6.8 8.8 10l4 3.4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>Klook</span>
    </span>
  );
};

export const PaymentMethodBadges: React.FC<{ ariaLabel?: string }> = ({
  ariaLabel = 'Accepted payment methods',
}) => (
  <ul
    aria-label={ariaLabel}
    className="flex flex-wrap items-center gap-1.5"
  >
    {/* Visa */}
    <li className="inline-flex h-7 items-center justify-center rounded-md border border-slate-200 bg-white px-2 shadow-2xs">
      <svg
        viewBox="0 0 38 14"
        className="h-3 w-auto"
        role="img"
        aria-label="Visa"
      >
        <text
          x="1"
          y="11.5"
          fill="#1A1F71"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="12"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="-0.5"
        >
          VISA
        </text>
      </svg>
    </li>

    {/* Mastercard */}
    <li className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 shadow-2xs">
      <svg
        viewBox="0 0 24 16"
        className="h-3.5 w-auto shrink-0"
        aria-hidden="true"
      >
        <circle cx="8.5" cy="8" r="6" fill="#EB001B" />
        <circle cx="15.5" cy="8" r="6" fill="#F79E1B" fillOpacity="0.9" />
      </svg>
      <span className="text-[10px] font-bold tracking-tight text-slate-800">
        Mastercard
      </span>
    </li>

    {/* Apple Pay */}
    <li className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-900 bg-slate-950 px-2 text-white shadow-2xs">
      <svg
        viewBox="0 0 16 16"
        className="h-3 w-3 shrink-0"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M11.6 8.4c0-1.6 1.3-2.4 1.4-2.5-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6-.5 0-1.3-.6-2.1-.6-1.1 0-2.1.6-2.7 1.6-1.1 2-.3 4.9.8 6.5.5.8 1.2 1.7 2 1.6.8 0 1.1-.5 2.1-.5s1.2.5 2.1.5c.9 0 1.4-.8 2-1.6.6-.9.9-1.8.9-1.8-.1 0-1.6-.6-1.6-2.5ZM9.9 3.5c.4-.5.8-1.3.7-2-.7 0-1.5.5-1.9 1-.4.5-.8 1.2-.7 2 .8.1 1.5-.4 1.9-1Z" />
      </svg>
      <span className="text-[10px] font-bold tracking-tight">Apple Pay</span>
    </li>

    {/* Google Pay */}
    <li className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 shadow-2xs">
      <svg
        viewBox="0 0 16 16"
        className="h-3 w-3 shrink-0"
        aria-hidden="true"
      >
        <path
          fill="#4285F4"
          d="M14.7 8.2c0-.5 0-1-.1-1.4H8v2.7h3.8c-.2.9-.7 1.6-1.4 2.1v1.7h2.3c1.3-1.2 2-3 2-5.1Z"
        />
        <path
          fill="#34A853"
          d="M8 15c1.9 0 3.5-.6 4.7-1.7l-2.3-1.7c-.6.4-1.4.7-2.4.7-1.8 0-3.4-1.2-4-2.9H1.6v1.8C2.8 13.5 5.2 15 8 15Z"
        />
        <path
          fill="#FBBC05"
          d="M4 9.4c-.1-.4-.2-.9-.2-1.4s.1-1 .2-1.4V4.8H1.6C1.1 5.8.9 6.9.9 8s.2 2.2.7 3.2L4 9.4Z"
        />
        <path
          fill="#EA4335"
          d="M8 3.7c1 0 2 .4 2.7 1.1l2-2C11.5 1.7 9.9 1 8 1 5.2 1 2.8 2.5 1.6 4.8L4 6.6C4.6 4.9 6.2 3.7 8 3.7Z"
        />
      </svg>
      <span className="text-[10px] font-bold tracking-tight text-slate-700">
        G Pay
      </span>
    </li>

    {/* PayPal */}
    <li className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 shadow-2xs">
      <svg
        viewBox="0 0 16 16"
        className="h-3 w-3 shrink-0"
        aria-hidden="true"
      >
        <path
          fill="#003087"
          d="M5.4 1.5h4.3c1.9 0 3.1 1 2.8 2.8-.4 2.2-1.9 3.2-4.1 3.2H6.9l-.8 4.8H3.4l2-10.8Z"
        />
        <path
          fill="#0079C1"
          d="M6.7 5.2h3.5c1.5 0 2.5.8 2.2 2.3-.3 1.8-1.5 2.7-3.4 2.7H7.6L7 13.8H4.8l1.9-8.6Z"
        />
      </svg>
      <span className="text-[10px] font-extrabold tracking-tight text-[#003087]">
        PayPal
      </span>
    </li>
  </ul>
);

export const ViatorBadge: React.FC<{ size?: 'sm' | 'md' }> = ({
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#007B83] font-extrabold tracking-tight text-white shadow-xs whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <span>Viator</span>
    </span>
  );
};

export const RaynaBadge: React.FC<{ size?: 'sm' | 'md' }> = ({
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#00A859] font-extrabold tracking-tight text-white shadow-xs whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <span>Rayna Tours</span>
    </span>
  );
};

interface OfficialPartnerHeroPillProps {
  label: string;
  activePartnerId?: string;
  activePartnerName?: string;
  excludeGyg?: boolean;
  excludeViator?: boolean;
  allowedPartners?: string[];
}

function normalizeAllowedPartner(id: string): string {
  const lower = id.trim().toLowerCase();
  if (lower === 'gyg') return 'getyourguide';
  if (lower === 'rayna') return 'raynatours';
  return lower;
}

export const OfficialPartnerHeroPill: React.FC<OfficialPartnerHeroPillProps> = ({
  label,
  activePartnerId,
  activePartnerName,
  excludeGyg = false,
  excludeViator = false,
  allowedPartners,
}) => {
  const allowedSet =
    Array.isArray(allowedPartners) && allowedPartners.length > 0
      ? new Set(allowedPartners.map(normalizeAllowedPartner))
      : null;

  const canShow = (id: string) => {
    const norm = normalizeAllowedPartner(id);
    if (excludeGyg && norm === 'getyourguide') return false;
    if (excludeViator && norm === 'viator') return false;
    if (allowedSet && !allowedSet.has(norm)) return false;
    return true;
  };

  const renderBadge = (id: string) => {
    const norm = normalizeAllowedPartner(id);
    if (norm === 'getyourguide') return <GetYourGuideBadge key={norm} size="sm" />;
    if (norm === 'tiqets') return <TiqetsBadge key={norm} size="sm" />;
    if (norm === 'klook') return <KlookBadge key={norm} size="sm" />;
    if (norm === 'viator') return <ViatorBadge key={norm} size="sm" />;
    if (norm === 'raynatours') return <RaynaBadge key={norm} size="sm" />;
    return (
      <span
        key={norm}
        className="inline-flex items-center rounded-full bg-[#0F2B6B] px-2.5 py-0.5 text-[11px] font-extrabold tracking-tight text-white shadow-xs whitespace-nowrap shrink-0"
      >
        {activePartnerName || id}
      </span>
    );
  };

  const badgeIds = activePartnerId && canShow(activePartnerId)
    ? [normalizeAllowedPartner(activePartnerId)]
    : ['getyourguide', 'viator', 'tiqets', 'klook'].filter(canShow);

  return (
    <div className="mt-3 flex max-w-full flex-wrap items-center gap-2 self-start rounded-full border border-white/35 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0F2B6B] shadow-md backdrop-blur-sm">
      <span className="inline-flex items-center gap-1.5 text-emerald-700">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        <span className="text-[#0B132B]">
          <SafeParenText text={label} />
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        {badgeIds.map(renderBadge)}
      </span>
    </div>
  );
};

interface OrderSummaryTrustCardProps {
  heading: string;
  reassuranceText: string;
  paymentMethodsAriaLabel?: string;
}

export const OrderSummaryTrustCard: React.FC<OrderSummaryTrustCardProps> = ({
  heading,
  reassuranceText,
  paymentMethodsAriaLabel,
}) => (
  <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/55 p-3.5 text-left">
    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B132B]">
      <Lock className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      <span>
        <SafeParenText text={heading} />
      </span>
    </div>

    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <GetYourGuideBadge size="sm" />
      <TiqetsBadge size="sm" />
      <KlookBadge size="sm" />
    </div>

    <p className="mt-2 text-[11px] leading-relaxed text-slate-700 wrap-break-word">
      <SafeParenText text={reassuranceText} />
    </p>

    <div className="mt-2.5 border-t border-emerald-200/70 pt-2.5">
      <PaymentMethodBadges ariaLabel={paymentMethodsAriaLabel} />
    </div>
  </div>
);
