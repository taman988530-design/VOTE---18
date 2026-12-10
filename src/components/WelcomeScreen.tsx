import React, { useEffect } from 'react';
import { ArrowRight, Fingerprint, IdCard, Vote } from 'lucide-react';
import { ElectionCommissionSealSvg, NationalCivicCrestSvg } from './CivicIcons';

interface WelcomeScreenProps {
  onEnterPortal: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onEnterPortal,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase() ?? '';
      if (tag === 'BUTTON' || tag === 'A') return;
      e.preventDefault();
      onEnterPortal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnterPortal]);

  return (
    <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-2">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Top Tricolor Civic Banner */}
        <div className="bg-[#0B1F52] px-5 sm:px-8 py-4 border-b border-amber-400/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <NationalCivicCrestSvg className="w-11 h-11 shrink-0" />
            <div className="text-left">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FF9933]">
                Citizen Electoral Portal
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-100">
                Your Vote · Your Right · Cast Your Vote
              </p>
            </div>
          </div>
          <ElectionCommissionSealSvg className="w-11 h-11 shrink-0 hidden sm:block" />
        </div>

        {/* Main Crisp White Content */}
        <div className="px-5 sm:px-10 py-5 sm:py-6 text-center">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#138808]">
            Educational Civic Democracy Simulation
          </p>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B1F52] mt-1.5 tracking-tight text-balance">
            Welcome to Vote 18
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 leading-relaxed mt-2.5">
            Experience citizen registration and electronic ballot verification—from 18+ eligibility
            and Aadhaar screening to live 10-second biometric attestation, bilingual EPIC Voter ID
            issuance, and verifiable VVPAT receipts.
          </p>

          {/* Italicized Democracy Quote */}
          <blockquote className="max-w-xl mx-auto mt-4 py-2.5 border-y border-slate-200">
            <p className="italic text-slate-700 text-xs sm:text-sm leading-relaxed">
              &ldquo;The ballot is stronger than the bullet. Every informed citizen reaching eighteen
              steps into the stewardship of constitutional democracy.&rdquo;
            </p>
          </blockquote>

          {/* Primary Enter Citizen Portal CTA */}
          <div className="mt-4 flex flex-col items-center gap-1.5">
            <button
              id="welcome-enter-btn"
              type="button"
              onClick={onEnterPortal}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#E0680B] via-[#0B1F52] to-[#138808] text-white font-semibold text-sm sm:text-base hover:opacity-95 transition-all shadow-md cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF9933]/60 focus:ring-4 focus:ring-[#FF9933]/60"
            >
              <span>Enter Citizen Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="text-[11px] text-slate-500">
              Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px] font-semibold">Enter</kbd> to continue
            </span>
          </div>

          {/* Bottom Capability Highlights */}
          <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3.5 text-left">
            <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200/80">
              <IdCard className="w-5 h-5 text-[#C95100] mb-1.5" />
              <h2 className="text-xs sm:text-sm font-bold text-[#0B1F52]">Bilingual EPIC Issuance</h2>
              <p className="text-xs text-slate-600 mt-1 leading-snug">
                Verify mobile, Aadhaar, and 18+ age to generate a downloadable &amp; printable bilingual Voter ID card.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <Fingerprint className="w-5 h-5 text-[#0B1F52] mb-1.5" />
              <h2 className="text-xs sm:text-sm font-bold text-[#0B1F52]">10s Biometric Attestation</h2>
              <p className="text-xs text-slate-600 mt-1 leading-snug">
                Live optical fingerprint scanning sequence with real-time progress telemetry and manual verification.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
              <Vote className="w-5 h-5 text-[#138808] mb-1.5" />
              <h2 className="text-xs sm:text-sm font-bold text-[#0B1F52]">Guided Ballot After Card</h2>
              <p className="text-xs text-slate-600 mt-1 leading-snug">
                After generating your Voter ID, opt straight into dynamic OTP verification and VVPAT electronic voting.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
