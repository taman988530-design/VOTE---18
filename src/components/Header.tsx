import React from 'react';
import type { PortalRoute } from '../types/portal';
import { NationalCivicCrestSvg } from './CivicIcons';

interface HeaderProps {
  currentRoute: PortalRoute;
  onNavigate: (route: PortalRoute) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
}) => {
  const getRightAction = (): { label: string; target: PortalRoute } => {
    if (currentRoute === 'welcome') {
      return { label: 'Enter Portal', target: 'services' };
    }
    return { label: 'Services Home', target: 'services' };
  };

  const rightAction = getRightAction();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm shrink-0">
      {/* 4px Tricolor Flag Accent Bar */}
      <div className="h-1 w-full grid grid-cols-3" aria-hidden="true">
        <div className="bg-[#FF9933]" />
        <div className="bg-white" />
        <div className="bg-[#138808]" />
      </div>

      {/* Highlighted VISWASANTHI IDEA LABS - PANCHATANTRA Attribution Bar */}
      <div className="bg-[#0B1F52] px-3 py-1 text-center border-b border-amber-400/30">
        <p className="text-[11px] sm:text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase truncate">
          Powered by{' '}
          <span className="inline-block px-2 py-0.5 ml-1 rounded bg-gradient-to-r from-[#FF9933] via-[#FDE68A] to-[#FF9933] text-[#0B1F52] font-extrabold tracking-[0.14em] shadow-sm">
            VISWASANTHI IDEA LABS - PANCHATANTRA
          </span>
        </p>
      </div>

      {/* 3-Zone Navigation Bar */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Civic Crest + Title */}
        <button
          type="button"
          onClick={() => onNavigate('welcome')}
          className="flex items-center gap-2 text-left shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52] rounded-md cursor-pointer"
        >
          <NationalCivicCrestSvg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
          <span className="font-display text-sm sm:text-base font-bold tracking-wide text-[#0B1F52] whitespace-nowrap shrink-0">
            Project Vote 18
          </span>
        </button>

        {/* Zone 2: General Navigation Tabs */}
        <nav aria-label="Portal sections" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className={`py-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRoute === 'services'
                ? 'border-[#FF9933] text-[#0B1F52] font-semibold'
                : 'border-transparent text-slate-600 hover:text-[#0B1F52]'
            }`}
          >
            Services Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className={`py-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRoute === 'register'
                ? 'border-[#138808] text-[#0B1F52] font-semibold'
                : 'border-transparent text-slate-600 hover:text-[#0B1F52]'
            }`}
          >
            Generate Voter Card
          </button>
        </nav>

        {/* Zone 3: Primary Action Button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(rightAction.target)}
            className="px-3.5 py-1.5 rounded-lg bg-[#0B1F52] text-white text-xs sm:text-sm font-semibold hover:bg-[#16347A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52]"
          >
            {rightAction.label}
          </button>
        </div>
      </div>
    </header>
  );
};
