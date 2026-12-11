import React from 'react';

interface HeaderProps {
  selectedCityId: string | null;
  onNavigateHome: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCityId,
  onNavigateHome,
  onScrollToSection,
}) => {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="font-display inline-flex min-h-[44px] cursor-pointer items-center text-left text-lg font-extrabold tracking-tight text-[#0F2B6B] whitespace-nowrap shrink-0 sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
        >
          BuySmartTickets<span className="text-[#FF5A1F]">.com</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600"
        >
          <button
            type="button"
            onClick={() => onScrollToSection('cities-section')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            36 Cities
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('europe-filter')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Europe
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('how-it-works')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('legal-footer')}
            className="min-h-[44px] cursor-pointer hover:text-[#0F2B6B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Legal &amp; Privacy
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              if (selectedCityId) {
                onNavigateHome();
              } else {
                onScrollToSection('cities-section');
              }
            }}
            className="min-h-[44px] cursor-pointer rounded-lg bg-[#FF5A1F] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#E04812] transition-colors whitespace-nowrap shrink-0 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B6B]"
          >
            {selectedCityId ? 'All 36 Cities' : 'Explore Cities'}
          </button>
        </div>
      </div>
    </header>
  );
};
