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
  durationsHeading: string;
  selfGuidedLabel: string;
  selfGuidedDuration: string;
  guidedLabel: string;
  guidedDuration: string;
  comparisonHeading: string;
  primaryBadge: string;
  primaryNote: string;
  indicativeFrom: (price: string) => string;
  primaryCta: string;
  secondaryBadge: string;
  secondaryNote: string;
  secondaryCta: string;
  transparencyNote: string;
  pickOnceHint: string;
  trustMobile: string;
  trustOfficial: string;
  trustCancel: string;
}

const ACROPOLIS_COPY: Record<LocaleCode, AcropolisPrototypeCopy> = {
  en: {
    durationsHeading: 'Estimated visit times',
    selfGuidedLabel: 'Self-guided (Skip-the-Line / Audio Guide)',
    selfGuidedDuration: '~1.5–2 hrs',
    guidedLabel: 'With Live Guide',
    guidedDuration: '~2.5–3 hrs',
    comparisonHeading: 'Compare live availability on official partners',
    primaryBadge: 'Primary Partner',
    primaryNote: 'Direct timed-entry ticket & guided options',
    indicativeFrom: (price) => `Indicative from ${price}`,
    primaryCta: 'Check Live Price & Availability →',
    secondaryBadge: 'Price Comparison',
    secondaryNote: 'Check alternate time slots & mobile bundles',
    secondaryCta: 'Compare Live Price on Tiqets →',
    transparencyNote:
      'Indicative starting price · Exact live rate confirmed on partner site',
    pickOnceHint:
      'Select your date and number of guests once directly on the partner checkout.',
    trustMobile: 'Instant mobile ticket',
    trustOfficial: 'Official partner checkout',
    trustCancel: 'Free cancellation options',
  },
  el: {
    durationsHeading: 'Ενδεικτική διάρκεια επίσκεψης',
    selfGuidedLabel: 'Χωρίς ξεναγό',
    selfGuidedDuration: '~1,5–2 ώρες',
    guidedLabel: 'Με ξεναγό',
    guidedDuration: '~2,5–3 ώρες',
    comparisonHeading: 'Σύγκριση live διαθεσιμότητας σε συνεργάτες',
    primaryBadge: 'Κύριος Συνεργάτης',
    primaryNote: 'Άμεσο εισιτήριο χρονομετρημένης εισόδου & ξεναγήσεις',
    indicativeFrom: (price) => `Ενδεικτική τιμή από ${price}`,
    primaryCta: 'Έλεγχος Live Τιμής & Διαθεσιμότητας →',
    secondaryBadge: 'Σύγκριση Τιμής',
    secondaryNote: 'Δείτε εναλλακτικές ώρες εισόδου & πακέτα',
    secondaryCta: 'Σύγκριση Live Τιμής σε Tiqets →',
    transparencyNote:
      'Ενδεικτική τιμή εκκίνησης · Η ακριβής live τιμή επιβεβαιώνεται στον συνεργάτη',
    pickOnceHint:
      'Επιλέξτε ημερομηνία και άτομα μία φορά απευθείας στη σελίδα του συνεργάτη.',
    trustMobile: 'Άμεσο εισιτήριο στο κινητό',
    trustOfficial: 'Επίσημη πληρωμή συνεργάτη',
    trustCancel: 'Επιλογές δωρεάν ακύρωσης',
  },
  es: {
    durationsHeading: 'Duración estimada de la visita',
    selfGuidedLabel: 'Sin guía (Sin colas / Audioguía)',
    selfGuidedDuration: '~1,5–2 h',
    guidedLabel: 'Con guía en vivo',
    guidedDuration: '~2,5–3 h',
    comparisonHeading: 'Compara disponibilidad en vivo en socios oficiales',
    primaryBadge: 'Socio principal',
    primaryNote: 'Entrada con hora reservada y opciones guiadas',
    indicativeFrom: (price) => `Precio orientativo desde ${price}`,
    primaryCta: 'Ver precio y disponibilidad en vivo →',
    secondaryBadge: 'Comparación',
    secondaryNote: 'Consulta horarios alternativos y paquetes móviles',
    secondaryCta: 'Comparar precio en Tiqets →',
    transparencyNote:
      'Precio inicial orientativo · La tarifa exacta en vivo se confirma en el sitio del socio',
    pickOnceHint:
      'Elige tu fecha y número de personas una sola vez en la página del socio.',
    trustMobile: 'Entrada móvil al instante',
    trustOfficial: 'Pago oficial del socio',
    trustCancel: 'Opciones con cancelación gratuita',
  },
  de: {
    durationsHeading: 'Geschätzte Besuchsdauer',
    selfGuidedLabel: 'Ohne Guide (Ohne Anstehen / Audioguide)',
    selfGuidedDuration: '~1,5–2 Std.',
    guidedLabel: 'Mit Live-Guide',
    guidedDuration: '~2,5–3 Std.',
    comparisonHeading: 'Live-Verfügbarkeit bei offiziellen Partnern vergleichen',
    primaryBadge: 'Hauptpartner',
    primaryNote: 'Direktes Zeitfenster-Ticket & geführte Touren',
    indicativeFrom: (price) => `Richtpreis ab ${price}`,
    primaryCta: 'Live-Preis & Verfügbarkeit prüfen →',
    secondaryBadge: 'Preisvergleich',
    secondaryNote: 'Alternative Zeitfenster & Mobile-Kombiangebote ansehen',
    secondaryCta: 'Live-Preis bei Tiqets vergleichen →',
    transparencyNote:
      'Unverbindlicher Startpreis · Der genaue Live-Preis wird auf der Partnerseite bestätigt',
    pickOnceHint:
      'Wählen Sie Datum und Personenzahl nur einmal direkt auf der Partnerseite.',
    trustMobile: 'Sofortiges Mobile-Ticket',
    trustOfficial: 'Offizieller Partner-Checkout',
    trustCancel: 'Kostenlose Stornierungsoptionen',
  },
  fr: {
    durationsHeading: 'Durée estimée de la visite',
    selfGuidedLabel: 'Sans guide (Coupe-file / Audioguide)',
    selfGuidedDuration: '~1,5–2 h',
    guidedLabel: 'Avec guide en direct',
    guidedDuration: '~2,5–3 h',
    comparisonHeading: 'Comparer les disponibilités en direct chez les partenaires',
    primaryBadge: 'Partenaire principal',
    primaryNote: 'Billet horodaté direct et visites guidées',
    indicativeFrom: (price) => `Tarif indicatif dès ${price}`,
    primaryCta: 'Voir le prix et les disponibilités →',
    secondaryBadge: 'Comparaison',
    secondaryNote: 'Consulter d’autres créneaux et billets combinés',
    secondaryCta: 'Comparer le prix sur Tiqets →',
    transparencyNote:
      'Prix de départ indicatif · Le tarif exact en direct est confirmé sur le site du partenaire',
    pickOnceHint:
      'Choisissez votre date et vos participants une seule fois sur la page du partenaire.',
    trustMobile: 'Billet mobile instantané',
    trustOfficial: 'Paiement officiel partenaire',
    trustCancel: 'Options d’annulation gratuite',
  },
  it: {
    durationsHeading: 'Durata stimata della visita',
    selfGuidedLabel: 'Senza guida (Salta la fila / Audioguida)',
    selfGuidedDuration: '~1,5–2 ore',
    guidedLabel: 'Con guida dal vivo',
    guidedDuration: '~2,5–3 ore',
    comparisonHeading: 'Confronta la disponibilità live sui partner ufficiali',
    primaryBadge: 'Partner principale',
    primaryNote: 'Biglietto diretto a orario prestabilito e tour guidati',
    indicativeFrom: (price) => `Prezzo indicativo da ${price}`,
    primaryCta: 'Verifica prezzo e disponibilità live →',
    secondaryBadge: 'Confronto prezzi',
    secondaryNote: 'Controlla fasce orarie alternative e bundle mobile',
    secondaryCta: 'Confronta il prezzo su Tiqets →',
    transparencyNote:
      'Prezzo iniziale indicativo · La tariffa live esatta è confermata sul sito del partner',
    pickOnceHint:
      'Seleziona data e numero di partecipanti una sola volta direttamente sul sito del partner.',
    trustMobile: 'Biglietto mobile immediato',
    trustOfficial: 'Checkout ufficiale del partner',
    trustCancel: 'Opzioni con cancellazione gratuita',
  },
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
  formattedStartingPrice: string;
  displayCurrency: string;
  canonicalEnglishTitle: string;
  canonicalCityName: string;
  directProductUrl?: string;
  onPrimaryClick?: (url: string) => void;
  onSecondaryClick?: (url: string) => void;
}

export const AcropolisPartnerComparison: React.FC<
  AcropolisPartnerComparisonProps
> = ({
  locale,
  formattedStartingPrice,
  displayCurrency,
  canonicalEnglishTitle,
  canonicalCityName,
  directProductUrl,
  onPrimaryClick,
  onSecondaryClick,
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
          : undefined,
      trackingParamOverride:
        gygTrackingParam && gygTrackingParam !== 'aff_id'
          ? gygTrackingParam
          : undefined,
    }) ||
    `https://www.getyourguide.com${ACROPOLIS_GYG_DIRECT_PATH}?partner_id=JZDJSIG`;

  const tiqetsTrackingId = routingCfg.trackingCodes.tiqets?.trim();
  const tiqetsTrackingParam = routingCfg.trackingParams.tiqets?.trim();
  const secondaryUrl =
    buildPartnerCheckoutUrl({
      partnerId: 'tiqets',
      canonicalEnglishTitle: 'Acropolis of Athens Parthenon',
      canonicalEnglishCity: canonicalCityName,
      cityName: canonicalCityName,
      selectedCurrency: displayCurrency,
      language: locale,
      trackingIdOverride:
        tiqetsTrackingId && !/^bst_/i.test(tiqetsTrackingId)
          ? tiqetsTrackingId
          : undefined,
      trackingParamOverride:
        tiqetsTrackingParam && tiqetsTrackingParam !== 'aff_id'
          ? tiqetsTrackingParam
          : undefined,
    }) ||
    'https://www.tiqets.com/en/search/?q=Acropolis+of+Athens+Parthenon+Athens';

  return (
    <div className="space-y-5">
      <AcropolisDurationSummary locale={locale} />

      <div className="rounded-2xl border-2 border-[#0F2B6B]/20 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-display text-lg font-extrabold text-[#0B132B]">
            {copy.comparisonHeading}
          </h3>
          <span className="text-xs font-medium text-slate-600">
            {copy.pickOnceHint}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Primary Partner: GetYourGuide */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#FF5A1F]/40 bg-orange-50/40 p-4 sm:p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-lg font-extrabold text-[#0B132B]">
                  GetYourGuide
                </span>
                <span className="rounded-md bg-[#0F2B6B] px-2 py-0.5 text-[11px] font-bold text-white">
                  {copy.primaryBadge}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-600">
                {copy.primaryNote}
              </p>
              <div className="mt-4 font-mono text-xl font-black text-[#0F2B6B] tabular-nums sm:text-2xl">
                {copy.indicativeFrom(formattedStartingPrice)}
              </div>
            </div>

            <a
              href={primaryUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => onPrimaryClick?.(primaryUrl)}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-4 py-3 text-center text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#E04812]"
            >
              <span>{copy.primaryCta}</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Secondary Partner: Tiqets */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-lg font-extrabold text-[#0B132B]">
                  Tiqets
                </span>
                <span className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700">
                  {copy.secondaryBadge}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-600">
                {copy.secondaryNote}
              </p>
            </div>

            <a
              href={secondaryUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => onSecondaryClick?.(secondaryUrl)}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0F2B6B] bg-white px-4 py-3 text-center text-sm font-extrabold text-[#0F2B6B] transition-colors hover:bg-[#0F2B6B] hover:text-white"
            >
              <span>{copy.secondaryCta}</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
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
