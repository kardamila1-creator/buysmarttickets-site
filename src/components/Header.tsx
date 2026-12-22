import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { EN_UI } from '../i18n/en';
import { buildLocalizedPath } from '../i18n/routing';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  type LocaleCode,
  type LocaleUi,
} from '../i18n/types';

import { CURRENCY_OPTIONS, type DisplayCurrency } from '../utils/currency';

interface HeaderProps {
  locale?: LocaleCode;
  labels?: LocaleUi['header'];
  selectedCityId: string | null;
  focusAttractionId?: string | null;
  displayCurrency?: DisplayCurrency;
  currencyAriaLabel?: string;
  onChangeDisplayCurrency?: (currency: DisplayCurrency) => void;
  onChangeLocale: (lang: LocaleCode) => void;
  onNavigateHome: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  locale = 'en',
  labels = EN_UI.header,
  selectedCityId,
  focusAttractionId = null,
  displayCurrency = 'EUR',
  currencyAriaLabel = 'Select currency',
  onChangeDisplayCurrency,
  onChangeLocale,
  onNavigateHome,
  onScrollToSection,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setMobileMenuOpen(false);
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

  const handlePrimaryCta = () => {
    setMobileMenuOpen(false);
    if (selectedCityId) {
      onNavigateHome();
    } else {
      onScrollToSection('cities-section');
    }
  };

  const handleMobileSectionClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onScrollToSection(sectionId);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 min-h-16 w-full border-b border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md"
    >
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-5 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href={homeHref}
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onNavigateHome();
          }}
          className="font-display inline-flex min-h-[44px] min-w-0 items-center text-left text-[15px] font-extrabold tracking-tight text-[#0F2B6B] sm:text-lg md:text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
        >
          <span className="truncate">
            BuySmartTickets<span className="text-[#FF5A1F]">.com</span>
          </span>
        </a>

        {/* Zone 2: 4 concise single-line nav links on desktop */}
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

        {/* Zone 3: Currency Switcher + Language Switcher Dropdown + Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onChangeDisplayCurrency && (
            <label className="hidden sm:inline-flex min-h-[44px] items-center rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-bold text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50/70 transition-colors focus-within:border-[#0066FF]">
              <span className="sr-only">{currencyAriaLabel}</span>
              <select
                value={displayCurrency}
                onChange={(e) =>
                  onChangeDisplayCurrency(e.target.value as DisplayCurrency)
                }
                aria-label={currencyAriaLabel}
                className="cursor-pointer bg-transparent py-2 pr-1 font-mono text-xs font-extrabold text-[#0F2B6B] focus:outline-none"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.code}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setLangMenuOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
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
                className="absolute right-0 top-full z-50 mt-2 w-52 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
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
                      className={`flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-blue-50 text-[#0F2B6B] font-bold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-block w-6 shrink-0 font-mono text-[11px] font-extrabold text-[#0066FF]">
                          {meta.shortLabel}
                        </span>
                        <span className="break-words">{meta.nativeName}</span>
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
            onClick={handlePrimaryCta}
            className="hidden sm:inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#FF5A1F] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-normal text-center sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B6B]"
          >
            {selectedCityId ? labels.allCitiesCta : labels.exploreCitiesCta}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setLangMenuOpen(false);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={labels.navAriaLabel}
            className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50/70 transition-colors lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile/Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={labels.navAriaLabel}
          className="border-t border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleMobileSectionClick('cities-section')}
              className="flex min-h-[44px] w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B] transition-colors whitespace-normal"
            >
              {labels.citiesLink}
            </button>
            <button
              type="button"
              onClick={() => handleMobileSectionClick('europe-filter')}
              className="flex min-h-[44px] w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B] transition-colors whitespace-normal"
            >
              {labels.europeLink}
            </button>
            <button
              type="button"
              onClick={() => handleMobileSectionClick('how-it-works')}
              className="flex min-h-[44px] w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B] transition-colors whitespace-normal"
            >
              {labels.howItWorksLink}
            </button>
            <button
              type="button"
              onClick={() => handleMobileSectionClick('legal-footer')}
              className="flex min-h-[44px] w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0F2B6B] transition-colors whitespace-normal"
            >
              {labels.legalLink}
            </button>
            {onChangeDisplayCurrency && (
              <div className="mt-1 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:hidden">
                <span className="text-xs font-bold text-[#0F2B6B]">
                  {currencyAriaLabel}
                </span>
                <select
                  value={displayCurrency}
                  onChange={(e) => {
                    onChangeDisplayCurrency(e.target.value as DisplayCurrency);
                  }}
                  aria-label={currencyAriaLabel}
                  className="min-h-[36px] cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-extrabold text-[#0F2B6B] focus:border-[#0066FF] focus:outline-none"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.code} ({opt.symbol})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="mt-1 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-center text-sm font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-normal sm:hidden"
            >
              {selectedCityId ? labels.allCitiesCta : labels.exploreCitiesCta}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};

