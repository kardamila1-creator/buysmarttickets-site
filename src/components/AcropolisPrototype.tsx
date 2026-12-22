import React from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  ShieldCheck,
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
  durationsHeading: string;
  selfGuidedLabel: string;
  selfGuidedDuration: string;
  guidedLabel: string;
  guidedDuration: string;
  officialBookingHeading: string;
  primaryBadge: string;
  primaryNote: string;
  primaryCta: string;
  transparencyNote: string;
  pickOnceHint: string;
  trustMobile: string;
  trustOfficial: string;
  trustCancel: string;
}

const ACROPOLIS_COPY: Record<LocaleCode, AcropolisPrototypeCopy> = {
  en: {
    liveRatesBadge: 'Live Official Rates · Instant QR',
    durationsHeading: 'Estimated visit times',
    selfGuidedLabel: 'Self-guided (Skip-the-Line / Audio Guide)',
    selfGuidedDuration: '~1.5–2 hrs',
    guidedLabel: 'With Live Guide',
    guidedDuration: '~2.5–3 hrs',
    officialBookingHeading: 'Official live tickets & guided tours',
    primaryBadge: 'Official Partner',
    primaryNote:
      'Direct timed-entry ticket & guided Acropolis options with real-time prices',
    primaryCta: 'View Live Rates & Availability →',
    transparencyNote:
      'Real-time official prices appear in the live widget below and are confirmed directly on GetYourGuide.',
    pickOnceHint:
      'Choose your date and guests directly on GetYourGuide checkout.',
    trustMobile: 'Instant mobile QR ticket',
    trustOfficial: 'Official partner checkout',
    trustCancel: 'Free cancellation options',
  },
  el: {
    liveRatesBadge: 'Επίσημες Live Τιμές · Άμεσο QR',
    durationsHeading: 'Ενδεικτική διάρκεια επίσκεψης',
    selfGuidedLabel: 'Χωρίς ξεναγό (Skip-the-Line / Audio Guide)',
    selfGuidedDuration: '~1,5–2 ώρες',
    guidedLabel: 'Με ζωντανό ξεναγό',
    guidedDuration: '~2,5–3 ώρες',
    officialBookingHeading: 'Επίσημα live εισιτήρια & ξεναγήσεις',
    primaryBadge: 'Επίσημος Συνεργάτης',
    primaryNote:
      'Άμεσο εισιτήριο χρονομετρημένης εισόδου & ξεναγήσεις στην Ακρόπολη με τιμές σε πραγματικό χρόνο',
    primaryCta: 'Δείτε Live Τιμές & Διαθεσιμότητα →',
    transparencyNote:
      'Οι επίσημες live τιμές εμφανίζονται σε πραγματικό χρόνο στο widget παρακάτω και επιβεβαιώνονται απευθείας στο GetYourGuide.',
    pickOnceHint:
      'Επιλέξτε ημερομηνία και άτομα απευθείας στη σελίδα του GetYourGuide.',
    trustMobile: 'Άμεσο εισιτήριο QR στο κινητό',
    trustOfficial: 'Επίσημη πληρωμή συνεργάτη',
    trustCancel: 'Επιλογές δωρεάν ακύρωσης',
  },
  es: {
    liveRatesBadge: 'Tarifas Oficiales en Vivo · QR Instantáneo',
    durationsHeading: 'Duración estimada de la visita',
    selfGuidedLabel: 'Sin guía (Sin colas / Audioguía)',
    selfGuidedDuration: '~1,5–2 h',
    guidedLabel: 'Con guía en vivo',
    guidedDuration: '~2,5–3 h',
    officialBookingHeading: 'Entradas oficiales y visitas guiadas en vivo',
    primaryBadge: 'Socio oficial',
    primaryNote:
      'Entrada con hora reservada y opciones guiadas a la Acrópolis con precios en tiempo real',
    primaryCta: 'Ver precios y disponibilidad en vivo →',
    transparencyNote:
      'Los precios oficiales en vivo aparecen en el widget inferior y se confirman directamente en GetYourGuide.',
    pickOnceHint:
      'Elige tu fecha y número de personas directamente en GetYourGuide.',
    trustMobile: 'Entrada QR móvil al instante',
    trustOfficial: 'Pago oficial del socio',
    trustCancel: 'Opciones con cancelación gratuita',
  },
  de: {
    liveRatesBadge: 'Offizielle Live-Preise · Sofort-QR',
    durationsHeading: 'Geschätzte Besuchsdauer',
    selfGuidedLabel: 'Ohne Guide (Ohne Anstehen / Audioguide)',
    selfGuidedDuration: '~1,5–2 Std.',
    guidedLabel: 'Mit Live-Guide',
    guidedDuration: '~2,5–3 Std.',
    officialBookingHeading: 'Offizielle Live-Tickets & Führungen',
    primaryBadge: 'Offizieller Partner',
    primaryNote:
      'Direktes Zeitfenster-Ticket & geführte Akropolis-Touren mit Echtzeitpreisen',
    primaryCta: 'Live-Preise & Verfügbarkeit ansehen →',
    transparencyNote:
      'Offizielle Echtzeitpreise erscheinen im Live-Widget unten und werden direkt bei GetYourGuide bestätigt.',
    pickOnceHint:
      'Wählen Sie Datum und Personenzahl direkt bei GetYourGuide.',
    trustMobile: 'Sofortiges Mobile-QR-Ticket',
    trustOfficial: 'Offizieller Partner-Checkout',
    trustCancel: 'Kostenlose Stornierungsoptionen',
  },
  fr: {
    liveRatesBadge: 'Tarifs Officiels en Direct · QR Instantané',
    durationsHeading: 'Durée estimée de la visite',
    selfGuidedLabel: 'Sans guide (Coupe-file / Audioguide)',
    selfGuidedDuration: '~1,5–2 h',
    guidedLabel: 'Avec guide en direct',
    guidedDuration: '~2,5–3 h',
    officialBookingHeading: 'Billets officiels et visites guidées en direct',
    primaryBadge: 'Partenaire officiel',
    primaryNote:
      'Billet horodaté direct et visites guidées de l’Acropole avec tarifs en temps réel',
    primaryCta: 'Voir les tarifs et disponibilités en direct →',
    transparencyNote:
      'Les tarifs officiels en direct s’affichent dans le widget ci-dessous et sont confirmés sur GetYourGuide.',
    pickOnceHint:
      'Choisissez votre date et vos participants directement sur GetYourGuide.',
    trustMobile: 'Billet QR mobile instantané',
    trustOfficial: 'Paiement officiel partenaire',
    trustCancel: 'Options d’annulation gratuite',
  },
  it: {
    liveRatesBadge: 'Tariffe Ufficiali Live · QR Immediato',
    durationsHeading: 'Durata stimata della visita',
    selfGuidedLabel: 'Senza guida (Salta la fila / Audioguida)',
    selfGuidedDuration: '~1,5–2 ore',
    guidedLabel: 'Con guida dal vivo',
    guidedDuration: '~2,5–3 ore',
    officialBookingHeading: 'Biglietti ufficiali e visite guidate live',
    primaryBadge: 'Partner ufficiale',
    primaryNote:
      'Biglietto diretto a orario prestabilito e tour guidati dell’Acropoli con prezzi in tempo reale',
    primaryCta: 'Vedi prezzi e disponibilità live →',
    transparencyNote:
      'I prezzi ufficiali live compaiono nel widget qui sotto e vengono confermati direttamente su GetYourGuide.',
    pickOnceHint:
      'Seleziona data e partecipanti direttamente sul checkout di GetYourGuide.',
    trustMobile: 'Biglietto QR mobile immediato',
    trustOfficial: 'Checkout ufficiale del partner',
    trustCancel: 'Opzioni con cancellazione gratuita',
  },
};

export function getAcropolisLiveRatesBadge(locale: LocaleCode): string {
  return (ACROPOLIS_COPY[locale] ?? ACROPOLIS_COPY.en).liveRatesBadge;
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
    <div className="rounded-2xl border border-blue-200/80 bg-blue-50/60 p-4 sm:p-5">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]">
        {copy.durationsHeading}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-white p-3.5">
          <Clock
            className="mt-0.5 h-5 w-5 shrink-0 text-[#0066FF]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#0F2B6B] wrap-break-word">
              {copy.selfGuidedLabel}
            </div>
            <div className="mt-1 font-mono text-base font-extrabold text-[#0B132B]">
              {copy.selfGuidedDuration}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-white p-3.5">
          <Users
            className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#0F2B6B] wrap-break-word">
              {copy.guidedLabel}
            </div>
            <div className="mt-1 font-mono text-base font-extrabold text-[#0B132B]">
              {copy.guidedDuration}
            </div>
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
    <div className="space-y-5">
      <AcropolisDurationSummary locale={locale} />

      <div className="rounded-2xl border-2 border-[#0F2B6B]/20 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#0B132B]">
              {copy.officialBookingHeading}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              {copy.pickOnceHint}
            </p>
          </div>
          <AcropolisLiveRatesBadge locale={locale} variant="light" />
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border-2 border-[#FF5A1F]/40 bg-orange-50/40 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg font-extrabold text-[#0B132B]">
                GetYourGuide
              </span>
              <span className="rounded-md bg-[#0F2B6B] px-2 py-0.5 text-[11px] font-bold text-white">
                {copy.primaryBadge}
              </span>
            </div>
            <p className="mt-1.5 max-w-xl text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
              {copy.primaryNote}
            </p>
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

        <p className="mt-4 flex items-start gap-1.5 border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-600">
          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066FF]"
            aria-hidden="true"
          />
          <span>{copy.transparencyNote}</span>
        </p>

        <ul className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-600 sm:grid-cols-3">
          <li className="flex items-center gap-1.5">
            <Smartphone
              className="h-3.5 w-3.5 shrink-0 text-[#0066FF]"
              aria-hidden="true"
            />
            <span>{copy.trustMobile}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-[#0F2B6B]"
              aria-hidden="true"
            />
            <span>{copy.trustOfficial}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>{copy.trustCancel}</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
