import React from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { LocaleCode } from '../i18n/types';
import {
  buildAttractionCitySearchQuery,
  buildPartnerSearchButtonUrl,
} from '../config/partnerSearchTemplates';
import { SafeParenText } from './SafeParenText';

const SEARCH_BUTTON_COPY: Record<
  LocaleCode,
  {
    heading: string;
    subtitle: string;
    button: string;
    disclosure: string;
  }
> = {
  en: {
    heading: 'Search on GetYourGuide',
    subtitle:
      'Opens GetYourGuide search results in a new tab so you can check current options directly on their site.',
    button: 'Search {attraction} on GetYourGuide',
    disclosure:
      'Affiliate link: we may earn a commission if you book, at no extra cost to you. Availability and prices are confirmed only on GetYourGuide.',
  },
  el: {
    heading: 'Αναζήτηση στο GetYourGuide',
    subtitle:
      'Ανοίγει τα αποτελέσματα αναζήτησης του GetYourGuide σε νέα καρτέλα για να δείτε τις τρέχουσες επιλογές απευθείας στη σελίδα τους.',
    button: 'Αναζήτηση {attraction} στο GetYourGuide',
    disclosure:
      'Σύνδεσμος συνεργάτη: ενδέχεται να λάβουμε προμήθεια αν κάνετε κράτηση, χωρίς επιπλέον κόστος για εσάς. Διαθεσιμότητα και τιμές επιβεβαιώνονται μόνο στο GetYourGuide.',
  },
  es: {
    heading: 'Buscar en GetYourGuide',
    subtitle:
      'Abre los resultados de búsqueda de GetYourGuide en una nueva pestaña para revisar las opciones actuales directamente en su sitio.',
    button: 'Buscar {attraction} en GetYourGuide',
    disclosure:
      'Enlace de afiliado: podemos recibir una comisión si reservas, sin coste adicional. La disponibilidad y los precios se confirman solo en GetYourGuide.',
  },
  de: {
    heading: 'Auf GetYourGuide suchen',
    subtitle:
      'Öffnet die Suchergebnisse von GetYourGuide in einem neuen Tab, damit du aktuelle Optionen direkt dort prüfen kannst.',
    button: '{attraction} auf GetYourGuide suchen',
    disclosure:
      'Affiliate-Link: Bei einer Buchung erhalten wir ggf. eine Provision ohne Mehrkosten für dich. Verfügbarkeit und Preise werden nur bei GetYourGuide bestätigt.',
  },
  fr: {
    heading: 'Rechercher sur GetYourGuide',
    subtitle:
      'Ouvre les résultats de recherche GetYourGuide dans un nouvel onglet pour consulter les options actuelles directement sur leur site.',
    button: 'Rechercher {attraction} sur GetYourGuide',
    disclosure:
      'Lien affilié : nous pouvons percevoir une commission en cas de réservation, sans frais supplémentaires. Disponibilité et tarifs confirmés uniquement sur GetYourGuide.',
  },
  it: {
    heading: 'Cerca su GetYourGuide',
    subtitle:
      'Apre i risultati di ricerca di GetYourGuide in una nuova scheda per controllare le opzioni attuali direttamente sul loro sito.',
    button: 'Cerca {attraction} su GetYourGuide',
    disclosure:
      'Link di affiliazione: potremmo ricevere una commissione se prenoti, senza costi aggiuntivi. Disponibilità e prezzi sono confermati solo su GetYourGuide.',
  },
};

export interface GetYourGuideWidgetProps {
  attractionId: string;
  canonicalEnglishTitle?: string;
  canonicalEnglishCity?: string;
  locale?: LocaleCode | (string & {});
  currency?: string;
  partnerId?: string;
  numberOfItems?: number;
  hidden?: boolean;
  hiddenPartners?: readonly string[];
  className?: string;
}

/**
 * Clean helper preserved for compatibility across imports.
 */
export function buildCleanLandmarkQuery(
  canonicalEnglishTitle?: string,
  canonicalEnglishCity?: string
): string {
  return buildAttractionCitySearchQuery(
    canonicalEnglishTitle || '',
    canonicalEnglishCity || ''
  );
}

/**
 * Replaces the live GetYourGuide `activities` embed with a direct affiliate
 * search button.
 *
 * Why: GetYourGuide's keyword search embed (`data-gyg-q`) cannot be strictly
 * limited to one exact attraction + city and may display unrelated fallback
 * activities, while loading an external script on every page.
 */
export const GetYourGuideWidget: React.FC<GetYourGuideWidgetProps> = ({
  canonicalEnglishTitle = '',
  canonicalEnglishCity = '',
  locale = 'en',
  hidden = false,
  hiddenPartners,
  className = '',
}) => {
  if (hidden) {
    return null;
  }

  const searchUrl = buildPartnerSearchButtonUrl(
    'getyourguide',
    canonicalEnglishTitle,
    canonicalEnglishCity,
    hiddenPartners
  );

  if (!searchUrl) {
    return null;
  }

  const normalizedLocale = (locale?.trim() || 'en') as LocaleCode;
  const copy = SEARCH_BUTTON_COPY[normalizedLocale] ?? SEARCH_BUTTON_COPY.en;
  const displayAttraction =
    canonicalEnglishTitle.trim() || canonicalEnglishCity.trim();
  const buttonLabel = copy.button.replace('{attraction}', displayAttraction);

  return (
    <section
      aria-label={copy.heading}
      className={`mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 ${className}`}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#0B132B] sm:text-xl">
              <Search
                className="h-5 w-5 shrink-0 text-[#FF5A1F]"
                aria-hidden="true"
              />
              <span>
                <SafeParenText text={copy.heading} />
              </span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <SafeParenText text={copy.subtitle} />
            </p>
          </div>
          <a
            href={searchUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-5 py-3 text-center text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#E04812] sm:w-auto"
          >
            <span>{buttonLabel}</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
          {copy.disclosure}
        </p>
      </div>
    </section>
  );
};

export default GetYourGuideWidget;
