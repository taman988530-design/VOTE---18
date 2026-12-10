import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Fingerprint, ShieldCheck } from 'lucide-react';

interface BiometricScannerProps {
  onConfirmProceed: () => void;
  onBack?: () => void;
  stepSubtitle?: string;
}

const TOTAL_DURATION_MS = 10000;
const TICK_INTERVAL_MS = 100;

export const BiometricScanner: React.FC<BiometricScannerProps> = ({
  onConfirmProceed,
  onBack,
  stepSubtitle = 'Optical 10-second live fingerprint authentication',
}) => {
  const [scanStarted, setScanStarted] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const handleStartScan = useCallback(() => {
    setElapsedMs(0);
    setScanStarted(true);
  }, []);

  useEffect(() => {
    if (!scanStarted) return;
    setElapsedMs(0);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.min(TOTAL_DURATION_MS, Date.now() - startedAt);
      setElapsedMs(next);
      if (next >= TOTAL_DURATION_MS) {
        window.clearInterval(timer);
      }
    }, TICK_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [scanStarted]);

  const isVerified = scanStarted && elapsedMs >= TOTAL_DURATION_MS;
  const percent = scanStarted
    ? Math.min(100, Math.round((elapsedMs / TOTAL_DURATION_MS) * 100))
    : 0;
  const secondsDisplay = scanStarted
    ? String(Math.min(10, Math.floor(elapsedMs / 1000))).padStart(2, '0')
    : '00';

  // Keyboard Enter: starts biometrics verification before scan, or proceeds once verified
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase() ?? '';
      if (tag === 'BUTTON' || tag === 'A') return;

      if (!scanStarted) {
        e.preventDefault();
        handleStartScan();
      } else if (isVerified) {
        e.preventDefault();
        onConfirmProceed();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartScan, isVerified, onConfirmProceed, scanStarted]);

  if (!scanStarted) {
    return (
      <div
        className="flex flex-col items-center text-center py-4 space-y-5"
        data-testid="biometric-precheck"
      >
        <div className="w-20 h-20 rounded-2xl bg-[#0B1B34] border-2 border-[#0B1F52] flex items-center justify-center shadow-md">
          <Fingerprint className="w-11 h-11 text-amber-300" strokeWidth={1.7} />
        </div>

        <div className="max-w-md space-y-1.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F52]">
            Enter into Biometrics Verification
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Before placing your finger on the optical sensor, confirm below to begin the
            10-second live fingerprint verification sequence.
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back to previous step"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleStartScan}
              className="inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52]"
            >
              <span>Enter into Biometrics Verification</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <span className="text-[11px] text-slate-500">
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px] font-semibold">Enter</kbd> to start fingerprint scan
          </span>
        </div>
      </div>
    );
  }

  const getStatusMessage = () => {
    if (isVerified) {
      return 'Your fingerprint has been successfully verified';
    }
    if (elapsedMs < 3500) {
      return 'Capturing live dermal ridge geometry...';
    }
    if (elapsedMs < 7000) {
      return 'Matching biometric minutiae against electoral registry...';
    }
    return 'Finalizing cryptographic liveness attestation...';
  };

  return (
    <div className="flex flex-col items-center text-center py-1">
      <p className="text-xs sm:text-sm text-slate-600 mb-4">{stepSubtitle}</p>

      {/* Scanner Frame with two rotating dark flag-color-changing squares outside */}
      <div
        className="relative flex items-center justify-center w-52 h-52 my-1 select-none"
        data-testid="biometric-scanner"
        data-verified={isVerified ? 'true' : 'false'}
      >
        {/* Outer rotating square 1 (14s CW, dark changing flag colors) */}
        <div
          aria-hidden="true"
          className={`absolute w-46 h-46 rounded-3xl border-[3px] pointer-events-none transition-opacity duration-500 ${
            isVerified
              ? 'border-[#15803D] opacity-40'
              : 'animate-bio-square-cw opacity-95'
          }`}
        />

        {/* Outer rotating square 2 (18s CCW, dark changing flag colors) */}
        <div
          aria-hidden="true"
          className={`absolute w-42 h-42 rounded-3xl border-[3px] pointer-events-none transition-opacity duration-500 ${
            isVerified
              ? 'border-[#0B1F52] opacity-40'
              : 'animate-bio-square-ccw opacity-95'
          }`}
        />

        {/* Centered Dark Optical Scanner Box */}
        <div
          className={`relative z-10 w-36 h-36 rounded-2xl border shadow-lg flex items-center justify-center overflow-hidden transition-colors duration-500 ${
            isVerified
              ? 'bg-[#082419] border-emerald-400/50'
              : 'bg-[#0B1B34] border-amber-300/40'
          }`}
        >
          {/* Inner slowly rotating dashed circle (10s) */}
          {!isVerified && (
            <div
              aria-hidden="true"
              className="absolute w-28 h-28 rounded-full border border-dashed border-sky-200/45 animate-bio-circle-cw pointer-events-none"
            />
          )}

          {/* Static subtle ring when verified */}
          {isVerified && (
            <div
              aria-hidden="true"
              className="absolute w-28 h-28 rounded-full border border-emerald-400/40 pointer-events-none"
            />
          )}

          {/* Fingerprint icon cycling across soft civic colors while scanning */}
          <div className="relative z-10 flex items-center justify-center">
            <Fingerprint
              className={`w-16 h-16 transition-colors duration-500 ${
                isVerified ? 'text-emerald-300' : 'animate-bio-fingerprint'
              }`}
              strokeWidth={1.6}
            />
          </div>

          {/* Optical scan line moving smoothly up & down (2.6s) */}
          {!isVerified && (
            <div
              aria-hidden="true"
              className="absolute inset-x-3 h-0.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent shadow-[0_0_10px_rgba(251,191,36,0.85)] animate-bio-scan-line pointer-events-none"
            />
          )}
        </div>
      </div>

      {/* Live 10-second Timer, Moving Indian Tricolor Line & Status */}
      <div className="w-full max-w-md mt-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span className="font-mono-tabular">
            {secondsDisplay}s / 10s · {percent}%
          </span>
          <span className={isVerified ? 'text-[#0F5132] font-bold' : 'text-slate-500'}>
            {isVerified ? 'Biometric VERIFIED' : 'Scanning Sensor Active'}
          </span>
        </div>

        {/* Moving Line with Indian Flag Colours while processing; solid emerald when done */}
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-300 shadow-inner">
          {isVerified ? (
            <div className="h-full w-full bg-[#138808] transition-colors duration-300" />
          ) : (
            <div
              className="h-full animate-tricolor-line transition-all duration-100 ease-linear"
              style={{ width: `${Math.max(12, percent)}%` }}
            />
          )}
        </div>

        {/* Status Message with Bold VERIFIED & Enter prompt */}
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-center gap-2 ${
            isVerified
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
              : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'
          }`}
          role="status"
          aria-live="polite"
        >
          {isVerified ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#138808] shrink-0" />
              <span>
                Your fingerprint is{' '}
                <strong className="font-extrabold tracking-wider text-[#0F5132] uppercase underline decoration-[#138808] decoration-2 underline-offset-2">
                  VERIFIED
                </strong>
                . Your processing has done — press Enter to go to another step.
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 text-[#0B1F52] shrink-0" />
              <span>{getStatusMessage()}</span>
            </>
          )}
        </div>
      </div>

      {/* Explicit Back + Enter Buttons — Enter enabled only when 10s verification completes */}
      <div className="mt-4 w-full max-w-md flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-[11px] text-slate-500">
          {isVerified ? 'Press Enter key or click Enter' : 'Please wait 10 seconds...'}
        </span>
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back to previous step"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={onConfirmProceed}
            disabled={!isVerified}
            className={`min-w-[130px] px-6 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52] ${
              isVerified
                ? 'bg-[#0B1F52] text-white hover:bg-[#16347A] cursor-pointer shadow-sm'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Enter
          </button>
        </div>
      </div>
    </div>
  );
};
