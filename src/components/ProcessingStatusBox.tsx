import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

interface ProcessingStatusBoxProps {
  status: 'processing' | 'done';
  processingTitle: string;
  processingSubtitle: string;
  verifiedSubject: string;
  verifiedDetail?: string;
  onProceed: () => void;
  onBack?: () => void;
}

export const ProcessingStatusBox: React.FC<ProcessingStatusBoxProps> = ({
  status,
  processingTitle,
  processingSubtitle,
  verifiedSubject,
  verifiedDetail,
  onProceed,
  onBack,
}) => {
  if (status === 'processing') {
    return (
      <div
        className="py-8 flex flex-col items-center justify-center text-center space-y-4"
        role="status"
        aria-live="polite"
        data-testid="tricolor-processing"
      >
        <Loader2 className="w-10 h-10 text-[#0B1F52] animate-spin" />

        <div className="space-y-1">
          <p className="text-base sm:text-lg font-bold text-[#0B1F52]">{processingTitle}</p>
          <p className="text-xs sm:text-sm text-slate-600">{processingSubtitle}</p>
        </div>

        {/* Moving Line with Indian Flag Colours while processing */}
        <div className="w-full max-w-md space-y-1.5">
          <div
            aria-label="Verification processing in progress"
            className="w-full h-2.5 rounded-full border border-slate-300 bg-slate-100 overflow-hidden shadow-inner"
          >
            <div className="w-full h-full animate-tricolor-line" />
          </div>
          <p className="text-[11px] font-medium text-slate-500">
            Processing verification... please wait
          </p>
        </div>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Cancel verification and go back"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-xs font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className="py-5 flex flex-col items-center justify-center text-center space-y-4"
      role="status"
      aria-live="polite"
      data-testid="processing-complete"
    >
      <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-[#138808] flex items-center justify-center text-[#138808] shadow-sm">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="max-w-md w-full rounded-xl border border-emerald-200 bg-emerald-50/90 px-5 py-4 space-y-1.5">
        <p className="text-base sm:text-lg text-emerald-950 font-semibold">
          {verifiedSubject}{' '}
          <strong className="font-extrabold tracking-wider text-[#0F5132] uppercase underline decoration-[#138808] decoration-2 underline-offset-2">
            VERIFIED
          </strong>
        </p>
        {verifiedDetail && (
          <p className="font-mono-tabular text-xs sm:text-sm font-bold text-[#0B1F52]">
            {verifiedDetail}
          </p>
        )}
        <p className="text-xs sm:text-sm font-semibold text-slate-700 pt-1">
          Your processing has done. Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono-tabular text-[11px] font-bold">Enter</kbd> to go to another step.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2.5 pt-1">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back to edit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        )}
        <button
          type="button"
          onClick={onProceed}
          className="inline-flex items-center justify-center gap-2 px-7 py-2 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
        >
          <span>Enter</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
