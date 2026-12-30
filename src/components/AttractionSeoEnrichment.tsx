import React from 'react';
import { Clock, ShieldCheck, Smartphone } from 'lucide-react';
import {
  ATTRACTION_SEO_ENRICHMENT,
  ENRICHMENT_LABELS,
} from '../data/trendingSeoContent';
import type { LocaleCode } from '../i18n/types';
import { SafeParenText } from './SafeParenText';

interface AttractionSeoEnrichmentProps {
  attractionId: string;
  locale: LocaleCode;
}

export const AttractionSeoEnrichment: React.FC<AttractionSeoEnrichmentProps> = ({
  attractionId,
  locale,
}) => {
  const entry =
    ATTRACTION_SEO_ENRICHMENT[attractionId]?.[locale] ??
    ATTRACTION_SEO_ENRICHMENT[attractionId]?.en;
  if (!entry) return null;

  const labels = ENRICHMENT_LABELS[locale] ?? ENRICHMENT_LABELS.en;

  return (
    <section
      aria-labelledby="seo-tips-comparison-heading"
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <h2
          id="seo-tips-comparison-heading"
          className="font-display text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
        >
          <SafeParenText text={labels.heading} />
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2B6B]">
              <Clock className="h-4 w-4 shrink-0 text-[#FF5A1F]" aria-hidden="true" />
              <h3>{labels.bestTimeLabel}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <SafeParenText text={entry.bestTime} />
            </p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2B6B]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0066FF]" aria-hidden="true" />
              <h3>{labels.includedLabel}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <SafeParenText text={entry.included} />
            </p>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2B6B]">
              <Smartphone className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <h3>{labels.mobileEntryLabel}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <SafeParenText text={entry.mobileEntry} />
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-[#0F2B6B]">
                <th scope="col" className="px-4 py-3 font-extrabold">
                  {labels.colTier}
                </th>
                <th scope="col" className="px-4 py-3 font-extrabold">
                  {labels.colAccess}
                </th>
                <th scope="col" className="px-4 py-3 font-extrabold">
                  {labels.colBestFor}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {entry.comparisonRows.map((row) => (
                <tr key={row.tier}>
                  <td className="px-4 py-3 font-bold text-[#0B132B]">
                    <SafeParenText text={row.tier} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <SafeParenText text={row.access} />
                  </td>
                  <td className="px-4 py-3 font-medium text-emerald-700">
                    <SafeParenText text={row.bestFor} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
