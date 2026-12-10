import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, IdCard } from 'lucide-react';

interface ServicesScreenProps {
  onSelectRegister: () => void;
  onBack: () => void;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({
  onSelectRegister,
  onBack,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase() ?? '';
      if (tag === 'BUTTON' || tag === 'A') return;
      e.preventDefault();
      onSelectRegister();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSelectRegister]);

  return (
    <section className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-2">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Top High-Contrast Navy Banner */}
        <div className="bg-[#0B1F52] px-5 sm:px-8 py-4 border-b border-amber-400/30 text-center">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#FF9933]">
            Electoral Services Gateway
          </p>
          <h1 className="font-display text-xl sm:text-3xl font-bold text-white tracking-tight">
            Citizen Electoral Services
          </h1>
        </div>

        {/* Single General Service Card: Generate Voter Card */}
        <div className="p-6 sm:p-8">
          <article className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 sm:p-7">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#E0680B] via-[#0B1F52] to-[#138808] text-white flex items-center justify-center shrink-0 shadow-sm">
                <IdCard className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#138808]">
                  Citizen Enrollment · 5-Step Pipeline
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52]">
                  Generate Voter Card
                </h2>
              </div>
            </div>

            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              Complete the 5-step citizen registration pipeline to verify your identity, capture or
              upload your portrait photo, issue a bilingual e-Electors Photo Identity Card, and
              proceed directly to electronic voting once your card is generated.
            </p>

            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#138808] mt-0.5 shrink-0" />
                <span>Mobile, UIDAI Aadhaar &amp; 18+ Eligibility Check</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#138808] mt-0.5 shrink-0" />
                <span>10-Second Live Biometric Fingerprint Verification</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#138808] mt-0.5 shrink-0" />
                <span>Instant Printable &amp; Downloadable Bilingual EPIC Voter ID Card</span>
              </li>
            </ul>

            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono-tabular text-[10px] font-semibold">Enter</kbd> to start · <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono-tabular text-[10px] font-semibold">←</kbd> back
              </span>

              <div className="w-full sm:w-auto flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Go back to previous page"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={onSelectRegister}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52]"
                >
                  <span>Generate Voter Card</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
