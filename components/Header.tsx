import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { EN_UI } from '../i18n/en';
import { buildLocalizedPath } from '../i18n/routing';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  type LocaleCode,
  type LocaleUi,
} from '../i18n/types';

interface HeaderProps {
  locale?: LocaleCode;
  labels?: LocaleUi['header'];
  selectedCityId: string | null;
  focusAttractionId?: string | null;
  onChangeLocale: (lang: LocaleCode) => void;
  onNavigateHome: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  locale = 'en',
  labels = EN_UI.header,
  selectedCityId,
  focusAttractionId = null,
  onChangeLocale,
  onNavigateHome,
  onScrollToSection,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const homeHref = buildLocalizedPath(locale);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-5 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href={homeHref}
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="font-display inline-flex min-h-[44px] cursor-pointer items-center text-left text-base font-extrabold tracking-tight text-[#0F2B6B] whitespace-nowrap shrink-0 sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
        >
          BuySmartTickets<span className="text-[#FF5A1F]">.com</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label={labels.navAriaLabel}
          className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600"
        >
          <button
            type="button"
            onClick={() => onScrollToSection('cities-section')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.citiesLink}
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('europe-filter')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.europeLink}
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('how-it-works')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.howItWorksLink}
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('legal-footer')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.legalLink}
          </button>
        </nav>

        {/* Zone 3: Language Switcher Dropdown + 1 Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              aria-label={labels.languageMenuLabel}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50/70 transition-colors whitespace-nowrap sm:px-3"
            >
              <Globe className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
              <span className="font-mono">{LOCALE_META[locale].shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-500 transition-transform ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                aria-label={labels.languageMenuLabel}
                className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
              >
                {SUPPORTED_LOCALES.map((code) => {
                  const meta = LOCALE_META[code];
                  const active = code === locale;
                  const targetHref = buildLocalizedPath(
                    code,
                    selectedCityId,
                    focusAttractionId
                  );
                  return (
                    <a
                      key={code}
                      href={targetHref}
                      hrefLang={code}
                      role="menuitem"
                      aria-current={active ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        setLangMenuOpen(false);
                        if (code !== locale) {
                          onChangeLocale(code);
                        }
                      }}
                      className={`flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-blue-50 text-[#0F2B6B] font-bold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="inline-block w-6 font-mono text-[11px] font-extrabold text-[#0066FF]">
                          {meta.shortLabel}
                        </span>
                        <span>{meta.nativeName}</span>
                      </span>
                      {active && (
                        <Check
                          className="h-4 w-4 text-[#FF5A1F] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (selectedCityId) {
                onNavigateHome();
              } else {
                onScrollToSection('cities-section');
              }
            }}
            className="min-h-[44px] cursor-pointer rounded-lg bg-[#FF5A1F] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap shrink-0 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B6B]"
          >
            {selectedCityId ? labels.allCitiesCta : labels.exploreCitiesCta}
          </button>
        </div>
      </div>
    </header>
  );
};
