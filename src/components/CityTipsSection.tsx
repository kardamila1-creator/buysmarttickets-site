import React from 'react';
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Smartphone,
  Ticket,
} from 'lucide-react';
import {
  getCityTipsCopy,
  pickCityTipsBundle,
  type CityTipCardModel,
} from '../data/cityTipsData';
import { buildLocalizedPath } from '../i18n/routing';
import type { LocaleCode } from '../i18n/types';
import type { CityData } from '../types';
import { formatTemplate } from '../i18n';
import { buildAttractionTicketAnchor } from '../utils/seo';
import { SafeParenText } from './SafeParenText';

interface CityTipsSectionProps {
  city: CityData;
  locale: LocaleCode;
  onSelectAttraction: (attractionId: string) => void;
}

function getTipIcon(kind: CityTipCardModel['kind']) {
  switch (kind) {
    case 'bestTime':
      return <Clock className="h-4 w-4 shrink-0 text-[#FF5A1F]" aria-hidden="true" />;
    case 'mobileEntry':
      return <Smartphone className="h-4 w-4 shrink-0 text-[#0066FF]" aria-hidden="true" />;
    case 'security':
      return <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />;
    case 'combo':
    default:
      return <Ticket className="h-4 w-4 shrink-0 text-[#0F2B6B]" aria-hidden="true" />;
  }
}

export const CityTipsSection: React.FC<CityTipsSectionProps> = ({
  city,
  locale,
  onSelectAttraction,
}) => {
  const copy = getCityTipsCopy(locale, city.name);
  const { cards, extraLinks } = pickCityTipsBundle(city, locale);
  const cityHubHref = buildLocalizedPath(locale, city.id);

  const renderTipBody = (template: string, attractionTitle: string) => {
    const withCity = formatTemplate(template, { city: city.name });
    const parts = withCity.split('{attraction}');

    if (parts.length < 2) {
      return <SafeParenText text={withCity} />;
    }

    return (
      <>
        <SafeParenText text={parts[0]} />
        <strong className="font-bold text-[#0F2B6B]">
          <SafeParenText text={attractionTitle} />
        </strong>
        <SafeParenText text={parts.slice(1).join(attractionTitle)} />
      </>
    );
  };

  return (
    <section
      id="city-tips-guide"
      aria-labelledby="city-visitor-tips-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-blue-200/80 bg-blue-50/55 p-5 sm:p-8">
        <h2
          id="city-visitor-tips-heading"
          className="font-display scroll-mt-28 text-xl font-extrabold tracking-tight text-[#0B132B] sm:text-2xl"
        >
          <SafeParenText
            text={formatTemplate(copy.sectionHeading, { city: city.name })}
          />
        </h2>

        <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-slate-700 sm:text-base">
          <SafeParenText
            text={formatTemplate(copy.sectionIntroBeforeLink, {
              count: city.attractions.length,
              city: city.name,
            })}
          />
          <a
            href={cityHubHref}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-bold text-[#0066FF] underline decoration-[#0066FF]/40 underline-offset-2 hover:text-[#0F2B6B]"
          >
            <SafeParenText
              text={formatTemplate(copy.sectionIntroLinkLabel, { city: city.name })}
            />
          </a>
          <SafeParenText text={copy.sectionIntroAfterLink} />
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {cards.map((card) => {
            const href = buildLocalizedPath(locale, city.id, card.target.id);
            return (
              <div
                key={card.kind}
                className="flex flex-col justify-between rounded-xl border border-blue-100 bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    {getTipIcon(card.kind)}
                    <h3 className="font-display text-sm font-extrabold text-[#0B132B] sm:text-base">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {renderTipBody(card.body, card.target.title)}
                  </p>
                </div>

                <div
                  onClick={() => onSelectAttraction(card.target.id)}
                  className="mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs font-bold text-[#0F2B6B] transition-colors hover:border-[#0066FF]/50 hover:bg-blue-100/70"
                >
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onSelectAttraction(card.target.id);
                    }}
                    className="min-w-0 truncate hover:text-[#0066FF]"
                  >
                    <SafeParenText
                      text={buildAttractionTicketAnchor({
                        title: card.target.title,
                        cityName: city.name,
                        locale,
                      })}
                    />
                  </a>
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center gap-1 text-[#0066FF] whitespace-nowrap"
                  >
                    {copy.viewTicketCta}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {(extraLinks.length > 0 || city.attractions.length > 0) && (
          <div className="mt-5 border-t border-blue-200/70 pt-4">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F2B6B]">
              {formatTemplate(copy.moreLinksHeading, { city: city.name })}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {extraLinks.map((item) => (
                <a
                  key={item.id}
                  href={buildLocalizedPath(locale, city.id, item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectAttraction(item.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B132B] transition-colors hover:border-[#0066FF] hover:text-[#0066FF]"
                >
                  <span>
                    <SafeParenText
                      text={buildAttractionTicketAnchor({
                        title: item.title,
                        cityName: city.name,
                        locale,
                      })}
                    />
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-[#0066FF]" aria-hidden="true" />
                </a>
              ))}
              <a
                href={cityHubHref}
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#0066FF]/30 bg-[#0066FF]/5 px-3 py-1.5 text-xs font-bold text-[#0066FF] transition-colors hover:bg-[#0066FF]/10"
              >
                <span>
                  {formatTemplate(copy.allTicketsLinkLabel, {
                    count: city.attractions.length,
                    city: city.name,
                  })}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
