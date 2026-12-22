import React from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  Lightbulb,
  Smartphone,
  Users,
} from 'lucide-react';
import type { LocaleCode } from '../i18n/types';
import { buildPartnerCheckoutUrl } from '../utils/partnerRouting';
import { getPublicRoutingConfig } from '../utils/routing';

export const ACROPOLIS_CITY_ID = 'athens';
export const ACROPOLIS_ATTRACTION_ID = 'athens-acropolis-parthenon';
export const ACROPOLIS_GYG_DIRECT_PATH =
  '/athens-l91/athens-acropolis-skip-the-line-entry-ticket-t331161/';

export function isAcropolisPrototypeTicket(
  cityId: string,
  attractionId: string
): boolean {
  return cityId === ACROPOLIS_CITY_ID && attractionId === ACROPOLIS_ATTRACTION_ID;
}

interface AcropolisPrototypeCopy {
  liveRatesBadge: string;
  planHeading: string;
  selfGuidedLabel: string;
  selfGuidedDuration: string;
  selfGuidedCopy: string;
  guidedLabel: string;
  guidedDuration: string;
  guidedCopy: string;
  visitorTipLabel: string;
  visitorTipText: string;
  primaryBadge: string;
  primaryCta: string;
  stickyCta: string;
  trustMobile: string;
  trustCancel: string;
}

const ACROPOLIS_COPY: Record<LocaleCode, AcropolisPrototypeCopy> = {
  en: {
    liveRatesBadge: 'Live Official Rates · Instant QR',
    planHeading: 'Plan Your Visit',
    selfGuidedLabel: 'Self-Guided / Audio Guide',
    selfGuidedDuration: '~1.5–2 hrs',
    selfGuidedCopy: 'Skip the ticket-office queue and explore at your own pace.',
    guidedLabel: 'With Live Guide',
    guidedDuration: '~2.5–3 hrs',
    guidedCopy: 'A licensed guide shares the full history and hidden stories.',
    visitorTipLabel: 'Visitor Tip:',
    visitorTipText:
      'Book early morning (08:00–09:30) or late afternoon for shorter lines and softer light.',
    primaryBadge: 'Official Partner',
    primaryCta: 'View Live Rates & Availability →',
    stickyCta: 'View Live Rates →',
    trustMobile: 'Instant mobile QR',
    trustCancel: 'Free cancellation options',
  },
  el: {
    liveRatesBadge: 'Επίσημες Live Τιμές · Άμεσο QR',
    planHeading: 'Οργανώστε την Επίσκεψή σας',
    selfGuidedLabel: 'Απλή Είσοδος / Audio Guide',
    selfGuidedDuration: '~1,5–2 ώρες',
    selfGuidedCopy:
      'Μπαίνετε χωρίς ουρά στα εκδοτήρια και εξερευνείτε με τον δικό σας ρυθμό.',
    guidedLabel: 'Με Ζωντανό Ξεναγό',
    guidedDuration: '~2,5–3 ώρες',
    guidedCopy:
      'Αδειούχος ξεναγός σας εξηγεί όλη την ιστορία και τα μυστικά του μνημείου.',
    visitorTipLabel: 'Χρήσιμο Tip:',
    visitorTipText:
      'Προτιμήστε 08:00–09:30 ή αργά το απόγευμα για λιγότερο κόσμο και καλύτερο φως.',
    primaryBadge: 'Επίσημος Συνεργάτης',
    primaryCta: 'Έλεγχος Live Τιμής & Διαθεσιμότητας →',
    stickyCta: 'Δείτε Live Τιμές →',
    trustMobile: 'Άμεσο mobile QR',
    trustCancel: 'Επιλογές δωρεάν ακύρωσης',
  },
  es: {
    liveRatesBadge: 'Tarifas Oficiales en Vivo · QR Instantáneo',
    planHeading: 'Planifica tu Visita',
    selfGuidedLabel: 'Sin guía / Audioguía',
    selfGuidedDuration: '~1,5–2 h',
    selfGuidedCopy: 'Evita la cola de taquilla y explora a tu propio ritmo.',
    guidedLabel: 'Con guía en vivo',
    guidedDuration: '~2,5–3 h',
    guidedCopy:
      'Un guía autorizado comparte toda la historia y los relatos ocultos.',
    visitorTipLabel: 'Consejo:',
    visitorTipText:
      'Reserva a primera hora (08:00–09:30) o a última hora de la tarde para menos colas y mejor luz.',
    primaryBadge: 'Socio oficial',
    primaryCta: 'Ver precios y disponibilidad en vivo →',
    stickyCta: 'Ver tarifas en vivo →',
    trustMobile: 'QR móvil al instante',
    trustCancel: 'Opciones con cancelación gratuita',
  },
  de: {
    liveRatesBadge: 'Offizielle Live-Preise · Sofort-QR',
    planHeading: 'Besuch planen',
    selfGuidedLabel: 'Ohne Guide / Audioguide',
    selfGuidedDuration: '~1,5–2 Std.',
    selfGuidedCopy:
      'Umgehen Sie die Kassenschlange und erkunden Sie in Ihrem eigenen Tempo.',
    guidedLabel: 'Mit Live-Guide',
    guidedDuration: '~2,5–3 Std.',
    guidedCopy:
      'Ein lizenzierter Guide teilt die ganze Geschichte und verborgene Anekdoten.',
    visitorTipLabel: 'Besuchertipp:',
    visitorTipText:
      'Buchen Sie früh morgens (08:00–09:30) oder am späten Nachmittag für kürzere Schlangen und weicheres Licht.',
    primaryBadge: 'Offizieller Partner',
    primaryCta: 'Live-Preise & Verfügbarkeit ansehen →',
    stickyCta: 'Live-Preise ansehen →',
    trustMobile: 'Sofortiges Mobile-QR',
    trustCancel: 'Kostenlose Stornierungsoptionen',
  },
  fr: {
    liveRatesBadge: 'Tarifs Officiels en Direct · QR Instantané',
    planHeading: 'Préparez votre visite',
    selfGuidedLabel: 'Sans guide / Audioguide',
    selfGuidedDuration: '~1,5–2 h',
    selfGuidedCopy:
      'Évitez la file d’attente aux guichets et explorez à votre rythme.',
    guidedLabel: 'Avec guide en direct',
    guidedDuration: '~2,5–3 h',
    guidedCopy:
      'Un guide agréé partage toute l’histoire et les anecdotes cachées.',
    visitorTipLabel: 'Conseil :',
    visitorTipText:
      'Réservez tôt le matin (08:00–09:30) ou en fin d’après-midi pour moins d’attente et une lumière plus douce.',
    primaryBadge: 'Partenaire officiel',
    primaryCta: 'Voir les tarifs et disponibilités en direct →',
    stickyCta: 'Voir les tarifs →',
    trustMobile: 'QR mobile instantané',
    trustCancel: 'Options d’annulation gratuite',
  },
  it: {
    liveRatesBadge: 'Tariffe Ufficiali Live · QR Immediato',
    planHeading: 'Pianifica la visita',
    selfGuidedLabel: 'Senza guida / Audioguida',
    selfGuidedDuration: '~1,5–2 ore',
    guidedLabel: 'Con guida dal vivo',
    guidedDuration: '~2,5–3 ore',
    guidedCopy:
      'Una guida abilitata racconta tutta la storia e i segreti del monumento.',
    selfGuidedCopy:
      'Salta la fila in biglietteria ed esplora al tuo ritmo.',
    visitorTipLabel: 'Consiglio:',
    visitorTipText:
      'Prenota al mattino presto (08:00–09:30) o nel tardo pomeriggio per meno fila e luce migliore.',
    primaryBadge: 'Partner ufficiale',
    primaryCta: 'Vedi prezzi e disponibilità live →',
    stickyCta: 'Vedi tariffe live →',
    trustMobile: 'QR mobile immediato',
    trustCancel: 'Opzioni con cancellazione gratuita',
  },
};

export function getAcropolisLiveRatesBadge(locale: LocaleCode): string {
  return (ACROPOLIS_COPY[locale] ?? ACROPOLIS_COPY.en).liveRatesBadge;
}

export function getAcropolisStickyCtaLabel(locale: LocaleCode): string {
  return (ACROPOLIS_COPY[locale] ?? ACROPOLIS_COPY.en).stickyCta;
}

export const AcropolisLiveRatesBadge: React.FC<{
  locale: LocaleCode;
  variant?: 'compact' | 'light' | 'hero';
}> = ({ locale, variant = 'light' }) => {
  const label = getAcropolisLiveRatesBadge(locale);

  if (variant === 'hero') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/50 bg-emerald-500/20 px-3.5 py-2 text-xs font-extrabold text-white backdrop-blur-xs sm:text-sm">
        <CheckCircle2
          className="h-4 w-4 shrink-0 text-emerald-300"
          aria-hidden="true"
        />
        <span className="wrap-break-word">{label}</span>
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold leading-tight text-emerald-900">
        <CheckCircle2
          className="h-3.5 w-3.5 shrink-0 text-emerald-600"
          aria-hidden="true"
        />
        <span className="wrap-break-word">{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900">
      <CheckCircle2
        className="h-4 w-4 shrink-0 text-emerald-600"
        aria-hidden="true"
      />
      <span className="wrap-break-word">{label}</span>
    </span>
  );
};

export const AcropolisDurationSummary: React.FC<{
  locale: LocaleCode;
  compact?: boolean;
}> = ({ locale, compact = false }) => {
  const copy = ACROPOLIS_COPY[locale] ?? ACROPOLIS_COPY.en;

  if (compact) {
    return (
      <div className="mt-2.5 space-y-1 rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-2 text-[11px] leading-snug text-slate-700">
        <div className="flex items-start gap-1.5">
          <Clock
            className="mt-0.5 h-3 w-3 shrink-0 text-[#0066FF]"
            aria-hidden="true"
          />
          <span className="wrap-break-word">
            <strong className="font-semibold text-[#0F2B6B]">
              {copy.selfGuidedLabel}:
            </strong>{' '}
            {copy.selfGuidedDuration}
          </span>
        </div>
        <div className="flex items-start gap-1.5">
          <Users
            className="mt-0.5 h-3 w-3 shrink-0 text-[#FF5A1F]"
            aria-hidden="true"
          />
          <span className="wrap-break-word">
            <strong className="font-semibold text-[#0F2B6B]">
              {copy.guidedLabel}:
            </strong>{' '}
            {copy.guidedDuration}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]">
        {copy.planHeading}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 sm:p-4">
          <Headphones
            className="mt-0.5 h-5 w-5 shrink-0 text-[#0066FF]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-[#0F2B6B] wrap-break-word">
                {copy.selfGuidedLabel}
              </span>
              <span className="font-mono text-xs font-extrabold text-[#0066FF] whitespace-nowrap">
                {copy.selfGuidedDuration}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {copy.selfGuidedCopy}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 sm:p-4">
          <Users
            className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-[#0F2B6B] wrap-break-word">
                {copy.guidedLabel}
              </span>
              <span className="font-mono text-xs font-extrabold text-[#FF5A1F] whitespace-nowrap">
                {copy.guidedDuration}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {copy.guidedCopy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AcropolisPartnerComparisonProps {
  locale: LocaleCode;
  displayCurrency: string;
  canonicalEnglishTitle: string;
  canonicalCityName: string;
  directProductUrl?: string;
  onPrimaryClick?: (url: string) => void;
}

export const AcropolisPartnerComparison: React.FC<
  AcropolisPartnerComparisonProps
> = ({
  locale,
  displayCurrency,
  canonicalEnglishTitle,
  canonicalCityName,
  directProductUrl,
  onPrimaryClick,
}) => {
  const copy = ACROPOLIS_COPY[locale] ?? ACROPOLIS_COPY.en;
  const routingCfg = getPublicRoutingConfig();

  const gygTrackingId = routingCfg.trackingCodes.getyourguide?.trim();
  const gygTrackingParam = routingCfg.trackingParams.getyourguide?.trim();
  const gygDirectUrl = directProductUrl?.trim() || ACROPOLIS_GYG_DIRECT_PATH;

  const primaryUrl =
    buildPartnerCheckoutUrl({
      partnerId: 'getyourguide',
      directProductUrl: gygDirectUrl,
      canonicalEnglishTitle,
      canonicalEnglishCity: canonicalCityName,
      cityName: canonicalCityName,
      selectedCurrency: displayCurrency,
      language: locale,
      trackingIdOverride:
        gygTrackingId && !/^bst_/i.test(gygTrackingId)
          ? gygTrackingId
          : 'JZDJSIG',
      trackingParamOverride:
        gygTrackingParam && gygTrackingParam !== 'aff_id'
          ? gygTrackingParam
          : undefined,
    }) ||
    `https://www.getyourguide.com${ACROPOLIS_GYG_DIRECT_PATH}?partner_id=JZDJSIG`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 sm:p-4">
          <Headphones
            className="mt-0.5 h-5 w-5 shrink-0 text-[#0066FF]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h3 className="text-sm font-bold text-[#0F2B6B] wrap-break-word">
                {copy.selfGuidedLabel}
              </h3>
              <span className="font-mono text-xs font-extrabold text-[#0066FF] whitespace-nowrap">
                {copy.selfGuidedDuration}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {copy.selfGuidedCopy}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 sm:p-4">
          <Users
            className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h3 className="text-sm font-bold text-[#0F2B6B] wrap-break-word">
                {copy.guidedLabel}
              </h3>
              <span className="font-mono text-xs font-extrabold text-[#FF5A1F] whitespace-nowrap">
                {copy.guidedDuration}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {copy.guidedCopy}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-2.5 text-xs leading-snug text-emerald-950">
        <Lightbulb
          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
          aria-hidden="true"
        />
        <p className="min-w-0">
          <strong className="font-bold">{copy.visitorTipLabel}</strong>{' '}
          {copy.visitorTipText}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-base font-extrabold text-[#0B132B] sm:text-lg">
              GetYourGuide
            </span>
            <span className="rounded-md bg-[#0F2B6B] px-2 py-0.5 text-[11px] font-bold text-white">
              {copy.primaryBadge}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Smartphone
                className="h-3.5 w-3.5 shrink-0 text-[#0066FF]"
                aria-hidden="true"
              />
              <span>{copy.trustMobile}</span>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{copy.trustCancel}</span>
            </span>
          </div>
        </div>

        <a
          href={primaryUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() => onPrimaryClick?.(primaryUrl)}
          className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-5 py-3 text-center text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#E04812] sm:w-auto"
        >
          <span>{copy.primaryCta}</span>
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
