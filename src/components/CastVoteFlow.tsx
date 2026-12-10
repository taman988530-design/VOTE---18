import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { BALLOT_CANDIDATES } from '../data/candidates';
import type { Candidate, CastVoteSlipData, VoterRegistrationData } from '../types/portal';
import {
  evaluateSerialInput,
  formatAadhaarInput,
  generateBallotRef,
  generateDynamicOtp,
  sanitizeMobileInput,
  unformatAadhaar,
  validateAadhaar,
  validateIndianMobile,
} from '../utils/validation';
import { playVoteConfirmationMusic, VOTE_MUSIC_DURATION_MS } from '../utils/voteAudio';
import { BiometricScanner } from './BiometricScanner';
import { PartySymbolSvg } from './CivicIcons';
import { ProcessingStatusBox } from './ProcessingStatusBox';
import { VvpatSlipPreview } from './VvpatSlipPreview';

interface CastVoteFlowProps {
  directToBallot?: boolean;
  voterData?: VoterRegistrationData | null;
  onReturnHome: () => void;
  onExitToPrevious: () => void;
  registerBackHandler: (fn: (() => boolean) | null) => void;
}

const VOTE_STEPS = [
  { id: 1, label: '01 Mobile & OTP' },
  { id: 2, label: '02 Aadhaar Check' },
  { id: 3, label: '03 Biometric Scan' },
  { id: 4, label: '04 Official Ballot' },
];

const VERIFY_WAIT_MS = 8000;

export const CastVoteFlow: React.FC<CastVoteFlowProps> = ({
  directToBallot = false,
  voterData = null,
  onReturnHome,
  onExitToPrevious,
  registerBackHandler,
}) => {
  const [step, setStep] = useState<number>(directToBallot ? 4 : 1);

  // Step 1: Mobile & Dynamic OTP
  const [mobile, setMobile] = useState(voterData?.mobile ?? '');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // Step 2: Aadhaar
  const [aadhaarInput, setAadhaarInput] = useState(
    voterData ? formatAadhaarInput(voterData.aadhaar) : ''
  );
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [step2Phase, setStep2Phase] = useState<'form' | 'processing' | 'done'>('form');

  // Step 4: Ballot
  const [serialInput, setSerialInput] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [ballotError, setBallotError] = useState<string | null>(null);
  const [castSlip, setCastSlip] = useState<CastVoteSlipData | null>(null);
  const [playingVoteMusic, setPlayingVoteMusic] = useState(false);

  const verifyTimerRef = useRef<number | null>(null);
  const musicTimerRef = useRef<number | null>(null);

  const handleStepBack = useCallback((): boolean => {
    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
    }

    if (castSlip) {
      setCastSlip(null);
      return true;
    }
    if (directToBallot && step === 4) {
      return false;
    }
    if (step === 4) {
      setStep(3);
      return true;
    }
    if (step === 3) {
      setStep(2);
      setStep2Phase('form');
      return true;
    }
    if (step === 2 && step2Phase !== 'form') {
      setStep2Phase('form');
      return true;
    }
    if (step === 2) {
      setStep(1);
      return true;
    }
    return false;
  }, [castSlip, directToBallot, step, step2Phase]);

  useEffect(() => {
    registerBackHandler(handleStepBack);
    return () => registerBackHandler(null);
  }, [handleStepBack, registerBackHandler]);

  const handleBackButtonClick = () => {
    if (!handleStepBack()) {
      onExitToPrevious();
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step, castSlip]);

  useEffect(() => {
    return () => {
      if (verifyTimerRef.current !== null) {
        window.clearTimeout(verifyTimerRef.current);
      }
      if (musicTimerRef.current !== null) {
        window.clearTimeout(musicTimerRef.current);
      }
    };
  }, []);

  const handleGetOtp = () => {
    setStep1Error(null);
    const mobileCheck = validateIndianMobile(mobile);
    if (!mobileCheck.valid) {
      setStep1Error(mobileCheck.error ?? 'Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const nextOtp = generateDynamicOtp(generatedOtp);
    setGeneratedOtp(nextOtp);
    setOtpInput('');
  };

  const handleResendOtp = () => {
    setStep1Error(null);
    const nextOtp = generateDynamicOtp(generatedOtp);
    setGeneratedOtp(nextOtp);
    setOtpInput('');
  };

  const handleChangeNumber = () => {
    setGeneratedOtp(null);
    setOtpInput('');
    setStep1Error(null);
  };

  const handleStep1FormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generatedOtp) {
      handleGetOtp();
      return;
    }

    setStep1Error(null);
    const cleanOtp = otpInput.replace(/\D/g, '');
    if (cleanOtp.length !== 4) {
      setStep1Error('Enter the 4-digit OTP shown in the SMS alert banner.');
      return;
    }

    if (cleanOtp !== generatedOtp) {
      setStep1Error('Incorrect OTP. Please verify the 4-digit code in the VM-ECIVOT SMS alert.');
      return;
    }

    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep2Error(null);

    const aadhaarCheck = validateAadhaar(aadhaarInput);
    if (!aadhaarCheck.valid) {
      setStep2Error(aadhaarCheck.error ?? 'Invalid Aadhaar number.');
      return;
    }

    setStep2Phase('processing');
    verifyTimerRef.current = window.setTimeout(() => {
      verifyTimerRef.current = null;
      setStep2Phase('done');
    }, VERIFY_WAIT_MS);
  };

  const handleSelectCandidateRow = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setSerialInput(candidate.serial);
    setBallotError(null);
  };

  const handleSerialInputChange = (raw: string) => {
    const result = evaluateSerialInput(raw);
    setSerialInput(result.sanitized);
    setBallotError(result.error);

    if (result.matchedSerial) {
      const found = BALLOT_CANDIDATES.find((c) => c.serial === result.matchedSerial) ?? null;
      setSelectedCandidate(found);
    } else {
      setSelectedCandidate(null);
    }
  };

  const handleCastVote = useCallback(() => {
    setBallotError(null);
    if (!selectedCandidate) {
      setBallotError('Please select a candidate (01–03) before casting your vote.');
      return;
    }

    const cleanAadhaar = unformatAadhaar(aadhaarInput);
    const ballotRef = generateBallotRef(selectedCandidate.shortCode, mobile, cleanAadhaar);
    const now = new Date();
    const timestamp = now.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    playVoteConfirmationMusic();
    setPlayingVoteMusic(true);
    if (musicTimerRef.current !== null) {
      window.clearTimeout(musicTimerRef.current);
    }
    musicTimerRef.current = window.setTimeout(() => {
      musicTimerRef.current = null;
      setPlayingVoteMusic(false);
    }, VOTE_MUSIC_DURATION_MS);

    setCastSlip({
      candidate: selectedCandidate,
      mobile,
      aadhaar: cleanAadhaar,
      ballotRef,
      constituency: 'XXXXXX',
      timestamp,
    });
  }, [aadhaarInput, mobile, selectedCandidate]);

  // Keyboard Enter support on Step 2 Aadhaar done screen & Step 4 Official Electronic Ballot
  useEffect(() => {
    if (castSlip) return;
    if (step === 2 && step2Phase === 'done') {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== 'Enter') return;
        const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase() ?? '';
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        setStep2Phase('form');
        setStep(3);
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }

    if (step !== 4) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase() ?? '';
      const isRadioRow = target?.getAttribute('role') === 'radio';
      if ((tag === 'BUTTON' && !isRadioRow) || tag === 'A') return;
      e.preventDefault();
      handleCastVote();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [castSlip, handleCastVote, step, step2Phase]);

  return (
    <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-2">
      {/* Compact 4-Step Progress Rail */}
      <nav aria-label="Voting steps" className="mb-3">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
          {VOTE_STEPS.map((item) => {
            const isActive = step === item.id && !castSlip;
            const isCompleted = step > item.id || Boolean(castSlip);
            return (
              <li
                key={item.id}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold text-center whitespace-nowrap truncate ${
                  isActive
                    ? 'bg-[#0B1F52] text-white border-[#FF9933] shadow-sm'
                    : isCompleted
                    ? 'bg-[#138808] text-white border-emerald-400'
                    : 'bg-white/90 text-slate-600 border-slate-300'
                }`}
              >
                {item.label}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Crisp White Content Card */}
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-6">
        {/* Keyboard Shortcuts Hint Strip */}
        <div className="hidden sm:flex items-center justify-end pb-2 mb-3 border-b border-slate-100">
          <span className="text-[11px] font-medium text-slate-500">
            Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px]">Enter</kbd> next · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px]">←</kbd> back · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px]">↓</kbd> scroll
          </span>
        </div>

        {castSlip ? (
          <VvpatSlipPreview
            slip={castSlip}
            playingMusic={playingVoteMusic}
            onReturnHome={onReturnHome}
            onBack={handleBackButtonClick}
          />
        ) : step === 1 ? (
          <div>
            <div className="pb-3 mb-4 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C95100]">
                Step 01 · Dynamic OTP Security
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Mobile &amp; Dynamic OTP Verification
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Verify your 10-digit Indian mobile number using a freshly generated 4-digit OTP.
              </p>
            </div>

            <form onSubmit={handleStep1FormSubmit} className="space-y-4" noValidate>
              {/* Mobile Number Input + Get OTP */}
              <div>
                <label
                  htmlFor="vote-mobile"
                  className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                >
                  10-Digit Indian Mobile Number
                </label>
                <div className="flex flex-col sm:flex-row gap-3 max-w-lg">
                  <div className="flex flex-1 rounded-xl border border-slate-300 overflow-hidden focus-within:border-[#0B1F52] focus-within:ring-2 focus-within:ring-[#0B1F52]/15 bg-white">
                    <span className="inline-flex items-center px-3 bg-slate-100 border-r border-slate-300 text-sm font-mono-tabular font-semibold text-slate-700">
                      +91
                    </span>
                    <input
                      id="vote-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      disabled={Boolean(generatedOtp)}
                      onChange={(e) => setMobile(sanitizeMobileInput(e.target.value))}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2 text-slate-900 text-sm font-mono-tabular focus:outline-none disabled:bg-slate-50 disabled:text-slate-600"
                    />
                  </div>

                  {!generatedOtp ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleBackButtonClick}
                        aria-label="Go back to previous page"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleGetOtp}
                        className="px-5 py-2 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Get OTP
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleChangeNumber}
                      className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Change Number
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic SMS Alert Banner (VM-ECIVOT) */}
              {generatedOtp && (
                <div className="space-y-4">
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="sms-otp-banner"
                    className="p-3.5 sm:p-4 rounded-xl bg-[#0B1F52] text-white border border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <MessageSquare className="w-5 h-5 text-amber-300 mt-0.5 shrink-0" />
                      <div>
                        <p className="font-mono-tabular text-xs font-bold tracking-wider text-amber-300 uppercase">
                          SMS Alert · VM-ECIVOT
                        </p>
                        <p className="text-xs sm:text-sm text-slate-100 mt-0.5">
                          Your one-time verification code for +91 {mobile} is{' '}
                          <strong
                            data-testid="generated-otp-code"
                            className="font-mono-tabular text-base sm:text-lg text-amber-300 tracking-widest ml-1"
                          >
                            {generatedOtp}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleResendOtp}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF9933] text-[#0B1F52] text-xs font-bold hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Resend OTP</span>
                    </button>
                  </div>

                  {/* 4-Digit OTP Input */}
                  <div>
                    <label
                      htmlFor="vote-otp-input"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                    >
                      Enter 4-Digit OTP
                    </label>
                    <input
                      id="vote-otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="••••"
                      className="w-40 px-4 py-2 rounded-xl border border-slate-300 text-slate-900 text-lg font-mono-tabular tracking-[0.4em] text-center focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                    />
                  </div>
                </div>
              )}

              {step1Error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{step1Error}</span>
                </div>
              )}

              {generatedOtp && (
                <div className="pt-1 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleBackButtonClick}
                    aria-label="Go back to previous page"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="px-7 py-2 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Next
                  </button>
                </div>
              )}
            </form>
          </div>
        ) : step === 2 ? (
          <div>
            <div className="pb-3 mb-4 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C95100]">
                Step 02 · UIDAI Electoral Identity Check
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Aadhaar Identity Check
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Enter your 12-digit Aadhaar number to validate your electoral eligibility before biometric scan.
              </p>
            </div>

            {step2Phase !== 'form' ? (
              <ProcessingStatusBox
                status={step2Phase}
                processingTitle="Verifying Aadhaar Identity"
                processingSubtitle={`Validating electoral roll binding for ${aadhaarInput}...`}
                verifiedSubject="Your Aadhaar Identity is"
                verifiedDetail={aadhaarInput}
                onProceed={() => {
                  setStep2Phase('form');
                  setStep(3);
                }}
                onBack={handleBackButtonClick}
              />
            ) : (
              <form onSubmit={handleStep2Submit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="vote-aadhaar"
                    className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                  >
                    12-Digit Aadhaar Number
                  </label>
                  <input
                    id="vote-aadhaar"
                    type="text"
                    inputMode="numeric"
                    maxLength={14}
                    value={aadhaarInput}
                    onChange={(e) => setAadhaarInput(formatAadhaarInput(e.target.value))}
                    placeholder="XXXX XXXX XXXX"
                    className="w-full max-w-md px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-base font-mono-tabular tracking-wider focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                  />
                </div>

                {step2Error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{step2Error}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleBackButtonClick}
                    aria-label="Go back to previous step"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="px-7 py-2 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Enter
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : step === 3 ? (
          <div>
            <div className="pb-2 mb-2 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C95100]">
                Step 03 · Biometric Verification
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Live Biometric Fingerprint Verification
              </h1>
            </div>

            <BiometricScanner
              stepSubtitle="Hold steady for 10 seconds to unlock the Official Electronic Ballot."
              onConfirmProceed={() => setStep(4)}
              onBack={handleBackButtonClick}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C95100]">
                  Step 04 · Official Electronic Ballot
                </p>
                <h1 className="font-display text-lg sm:text-xl font-bold text-[#0B1F52]">
                  Select Your Candidate &amp; Cast Ballot
                </h1>
              </div>

              {/* Inline Serial Number Input */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="ballot-serial-input"
                  className="text-xs font-semibold text-slate-600 whitespace-nowrap"
                >
                  Serial (01–03):
                </label>
                <input
                  id="ballot-serial-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={serialInput}
                  onChange={(e) => handleSerialInputChange(e.target.value)}
                  placeholder="01"
                  className="w-16 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-tabular text-sm font-bold tracking-widest text-center focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                />
              </div>
            </div>

            {/* Live Selected Confirmation Preview Bar */}
            <div
              data-testid="selected-candidate-preview"
              className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                selectedCandidate
                  ? 'bg-orange-50/70 border-[#FF9933]'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              {selectedCandidate ? (
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#0B1F52] text-white font-mono-tabular font-bold text-sm flex items-center justify-center shrink-0">
                    {selectedCandidate.serial}
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <PartySymbolSvg
                      symbolId={selectedCandidate.symbolId}
                      color={selectedCandidate.accentColor}
                      className="w-6 h-6"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#0B1F52] truncate">
                      {selectedCandidate.name} · {selectedCandidate.partyName} ({selectedCandidate.shortCode})
                    </p>
                    <p className="text-[11px] text-slate-600 truncate">
                      Verified Symbol: {selectedCandidate.symbolLabel}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Click any candidate below or type Serial No. (01–03) to preview party symbol.
                </p>
              )}
            </div>

            {ballotError && (
              <div
                role="alert"
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{ballotError}</span>
              </div>
            )}

            {/* 3-Candidate Electronic Ballot List */}
            <div
              className="grid grid-cols-1 gap-2.5 max-w-2xl mx-auto"
              role="radiogroup"
              aria-label="Official ballot candidates"
            >
              {BALLOT_CANDIDATES.map((candidate) => {
                const isSelected = selectedCandidate?.serial === candidate.serial;
                return (
                  <button
                    key={candidate.serial}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectCandidateRow(candidate)}
                    className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F52] ${
                      isSelected
                        ? 'bg-emerald-50 border-[#138808] ring-2 ring-[#138808]/20'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {/* Serial Badge */}
                    <span
                      className={`w-8 h-8 rounded-lg font-mono-tabular font-bold text-xs flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#0B1F52] text-white'
                          : 'bg-slate-100 text-[#0B1F52] border border-slate-200'
                      }`}
                    >
                      {candidate.serial}
                    </span>

                    {/* Custom SVG Party Symbol */}
                    <span className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                      <PartySymbolSvg
                        symbolId={candidate.symbolId}
                        color={candidate.accentColor}
                        className="w-6 h-6"
                      />
                    </span>

                    {/* Candidate & Party Info */}
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs sm:text-sm font-bold text-[#0B1F52] truncate">
                        {candidate.name}
                      </span>
                      <span className="block text-[11px] font-medium text-slate-600 truncate">
                        {candidate.partyName} ({candidate.shortCode}) · {candidate.symbolLabel}
                      </span>
                    </span>

                    {/* Selection Indicator */}
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-[#138808] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Ballot Actions */}
            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={onReturnHome}
                className="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>

              <div className="w-full sm:w-auto flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleBackButtonClick}
                  aria-label="Go back to previous page"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-xs sm:text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleCastVote}
                  className="flex-1 sm:flex-initial px-7 py-2 rounded-xl bg-[#0B1F52] text-white text-xs sm:text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Vote
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
