import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Camera, CheckCircle2, RotateCcw, Upload } from 'lucide-react';
import type { GenderOption, VoterRegistrationData } from '../types/portal';
import {
  formatAadhaarInput,
  formatDobDDMMYYYY,
  generateEpicNumber,
  sanitizeMobileInput,
  unformatAadhaar,
  validateAadhaar,
  validateDob18Plus,
  validateIndianMobile,
  validatePersonName,
} from '../utils/validation';
import { BiometricScanner } from './BiometricScanner';
import { ProcessingStatusBox } from './ProcessingStatusBox';
import { VoterCardPreview } from './VoterCardPreview';

interface GenerateVoterCardFlowProps {
  initialGeneratedCard?: VoterRegistrationData | null;
  onCardGenerated: (card: VoterRegistrationData | null) => void;
  onProceedToCastVote: () => void;
  onReturnHomePage: () => void;
  onExitToPrevious: () => void;
  registerBackHandler: (fn: (() => boolean) | null) => void;
}

const STEPS = [
  { id: 1, label: '01 Contact Info' },
  { id: 2, label: '02 Aadhaar Check' },
  { id: 3, label: '03 18+ Eligibility' },
  { id: 4, label: '04 Biometric Scan' },
  { id: 5, label: '05 Photo & EPIC' },
];

const VERIFY_WAIT_MS = 8000;

type VerifyPhase = 'form' | 'processing' | 'done';

export const GenerateVoterCardFlow: React.FC<GenerateVoterCardFlowProps> = ({
  initialGeneratedCard = null,
  onCardGenerated,
  onProceedToCastVote,
  onReturnHomePage,
  onExitToPrevious,
  registerBackHandler,
}) => {
  const [step, setStep] = useState<number>(initialGeneratedCard ? 5 : 1);

  // Step 1 fields
  const [fullName, setFullName] = useState(initialGeneratedCard?.fullName ?? '');
  const [fatherName, setFatherName] = useState(initialGeneratedCard?.fatherName ?? '');
  const [gender, setGender] = useState<GenderOption>(initialGeneratedCard?.gender ?? 'Male');
  const [mobile, setMobile] = useState(initialGeneratedCard?.mobile ?? '');
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [step1Phase, setStep1Phase] = useState<VerifyPhase>('form');

  // Step 2 fields
  const [aadhaarInput, setAadhaarInput] = useState(
    initialGeneratedCard ? formatAadhaarInput(initialGeneratedCard.aadhaar) : ''
  );
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [step2Phase, setStep2Phase] = useState<VerifyPhase>('form');

  // Step 3 fields
  const [dob, setDob] = useState(initialGeneratedCard?.dob ?? '');
  const [verifiedAge, setVerifiedAge] = useState<number | null>(null);
  const [step3Error, setStep3Error] = useState<string | null>(null);

  // Step 4 Post-Biometric All-Verified Summary
  const [step4VerifiedSummary, setStep4VerifiedSummary] = useState(false);

  // Step 5 Photo fields
  const [photoDataUrl, setPhotoDataUrl] = useState(initialGeneratedCard?.photoDataUrl ?? '');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Final generated Voter Card
  const [generatedCard, setGeneratedCard] = useState<VoterRegistrationData | null>(
    initialGeneratedCard
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const verifyTimerRef = useRef<number | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const handleStepBack = useCallback((): boolean => {
    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
    }

    if (generatedCard) {
      setGeneratedCard(null);
      onCardGenerated(null);
      return true;
    }
    if (step === 5) {
      stopCameraStream();
      setStep4VerifiedSummary(true);
      setStep(4);
      return true;
    }
    if (step === 4 && step4VerifiedSummary) {
      setStep4VerifiedSummary(false);
      return true;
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
      setStep1Phase('form');
      return true;
    }
    if (step === 1 && step1Phase !== 'form') {
      setStep1Phase('form');
      return true;
    }
    return false;
  }, [generatedCard, onCardGenerated, step, step1Phase, step2Phase, step4VerifiedSummary, stopCameraStream]);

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
  }, [step, step1Phase, step2Phase, step4VerifiedSummary, generatedCard]);

  useEffect(() => {
    return () => {
      stopCameraStream();
      if (verifyTimerRef.current !== null) {
        window.clearTimeout(verifyTimerRef.current);
      }
    };
  }, [stopCameraStream]);

  // Step 1 Submit -> 5-second tricolor processing -> waits at 'done' for Enter
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);

    const nameCheck = validatePersonName(fullName, 'Full Name');
    if (!nameCheck.valid) {
      setStep1Error(nameCheck.error ?? 'Invalid Full Name.');
      return;
    }

    const fatherCheck = validatePersonName(fatherName, "Father's Name");
    if (!fatherCheck.valid) {
      setStep1Error(fatherCheck.error ?? "Invalid Father's Name.");
      return;
    }

    const mobileCheck = validateIndianMobile(mobile);
    if (!mobileCheck.valid) {
      setStep1Error(mobileCheck.error ?? 'Invalid mobile number.');
      return;
    }

    setStep1Phase('processing');
    verifyTimerRef.current = window.setTimeout(() => {
      verifyTimerRef.current = null;
      setStep1Phase('done');
    }, VERIFY_WAIT_MS);
  };

  // Step 2 Submit -> 5-second tricolor processing -> waits at 'done' for Enter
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

  // Step 3 Submit -> Validates 18+ eligibility & moves directly to Step 4 Biometric Scan
  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep3Error(null);

    const dobCheck = validateDob18Plus(dob);
    if (!dobCheck.valid || dobCheck.age === null) {
      setStep3Error(dobCheck.error ?? 'Applicant must be 18 years or older.');
      return;
    }

    setVerifiedAge(dobCheck.age);
    setStep4VerifiedSummary(false);
    setStep(4);
  };

  // Step 5 Camera & File Upload handlers
  const handleStartCamera = async () => {
    setPhotoError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPhotoError(
        'Camera capture is unavailable in this browser. Please upload a portrait image using Select Photo.'
      );
      return;
    }
    try {
      stopCameraStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 800 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setPhotoError(
        'Unable to access camera permission. You can select a portrait photo from your device instead.'
      );
      stopCameraStream();
    }
  };

  const handleSnapCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const targetW = 480;
    const targetH = 600;
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vw = video.videoWidth || targetW;
    const vh = video.videoHeight || targetH;
    const scale = Math.max(targetW / vw, targetH / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.drawImage(video, (targetW - dw) / 2, (targetH - dh) / 2, dw, dh);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPhotoDataUrl(dataUrl);
    stopCameraStream();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const resultUrl = reader.result;
      const testImg = new Image();
      testImg.onload = () => {
        stopCameraStream();
        setPhotoDataUrl(resultUrl);
      };
      testImg.onerror = () => {
        setPhotoError(
          'The selected image could not be decoded. Please choose another PNG or JPG photo.'
        );
      };
      testImg.src = resultUrl;
    };
    reader.readAsDataURL(file);
  };

  // Issue EPIC Voter Card from Step 5 Photo stage
  const handleGenerateEpic = useCallback(() => {
    setPhotoError(null);
    if (!photoDataUrl) {
      setPhotoError('Please capture or upload an elector portrait photograph first.');
      return;
    }

    const cleanAadhaar = unformatAadhaar(aadhaarInput);
    const epicNo = generateEpicNumber(fullName, cleanAadhaar);
    const card: VoterRegistrationData = {
      fullName: fullName.trim(),
      fatherName: fatherName.trim(),
      gender,
      mobile,
      aadhaar: cleanAadhaar,
      dob,
      photoDataUrl,
      epicNo,
    };
    setGeneratedCard(card);
    onCardGenerated(card);
  }, [aadhaarInput, dob, fatherName, fullName, gender, mobile, onCardGenerated, photoDataUrl]);

  // Physical Enter key support when Step 1/Step 2 finish processing, Step 4 post-biometric summary, or Step 5 Photo stage
  useEffect(() => {
    if (generatedCard) return;
    const isStep1Done = step === 1 && step1Phase === 'done';
    const isStep2Done = step === 2 && step2Phase === 'done';
    const isStep4Summary = step === 4 && step4VerifiedSummary;
    const isStep5 = step === 5;
    if (!isStep1Done && !isStep2Done && !isStep4Summary && !isStep5) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase() ?? '';
      if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'SELECT') return;

      e.preventDefault();
      if (isStep1Done) {
        setStep1Phase('form');
        setStep(2);
      } else if (isStep2Done) {
        setStep2Phase('form');
        setStep(3);
      } else if (isStep4Summary) {
        setStep4VerifiedSummary(false);
        setStep(5);
      } else if (isStep5) {
        handleGenerateEpic();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [generatedCard, handleGenerateEpic, step, step1Phase, step2Phase, step4VerifiedSummary]);

  return (
    <section className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-2">
      {/* Compact 5-Step Progress Rail */}
      <nav aria-label="Registration steps" className="mb-3">
        <ol className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
          {STEPS.map((item) => {
            const isActive = step === item.id && !generatedCard;
            const isCompleted = step > item.id || Boolean(generatedCard);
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
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-7">
        {/* Keyboard Shortcuts Hint Strip */}
        <div className="hidden sm:flex items-center justify-end pb-2.5 mb-3 border-b border-slate-100">
          <span className="text-[11px] font-medium text-slate-500">
            Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px]">Enter</kbd> next · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px]">←</kbd> back · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-tabular text-[10px]">↓</kbd> scroll
          </span>
        </div>

        {generatedCard ? (
          <VoterCardPreview
            data={generatedCard}
            onProceedToCastVote={onProceedToCastVote}
            onReturnHomePage={onReturnHomePage}
            onBack={handleBackButtonClick}
          />
        ) : step === 1 ? (
          <div>
            <div className="pb-3 mb-4 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#138808]">
                Step 01 · Elector Registration
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Contact Information &amp; Personal Details
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Enter your legal name, father&apos;s name, gender, and 10-digit Indian mobile number.
              </p>
            </div>

            {step1Phase !== 'form' ? (
              <ProcessingStatusBox
                status={step1Phase}
                processingTitle="Verifying Mobile Number"
                processingSubtitle={`Validating +91 ${mobile} against telecom registry...`}
                verifiedSubject="Your Mobile Number is"
                verifiedDetail={`+91 ${mobile}`}
                onProceed={() => {
                  setStep1Phase('form');
                  setStep(2);
                }}
                onBack={handleBackButtonClick}
              />
            ) : (
              <form onSubmit={handleStep1Submit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-full-name"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="reg-full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ananya Deshmukh"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-father-name"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                    >
                      Father&apos;s Name
                    </label>
                    <input
                      id="reg-father-name"
                      type="text"
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="e.g. Rajesh Deshmukh"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-gender"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                    >
                      Gender
                    </label>
                    <select
                      id="reg-gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GenderOption)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleStep1Submit(e as unknown as React.FormEvent);
                        }
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-mobile"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                    >
                      10-Digit Indian Mobile Number
                    </label>
                    <div className="flex rounded-xl border border-slate-300 overflow-hidden focus-within:border-[#0B1F52] focus-within:ring-2 focus-within:ring-[#0B1F52]/15">
                      <span className="inline-flex items-center px-3 bg-slate-100 border-r border-slate-300 text-sm font-mono-tabular font-semibold text-slate-700">
                        +91
                      </span>
                      <input
                        id="reg-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => setMobile(sanitizeMobileInput(e.target.value))}
                        placeholder="9876543210"
                        className="w-full px-3.5 py-2 text-slate-900 text-sm font-mono-tabular focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                </div>

                {step1Error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{step1Error}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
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
                    Enter
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : step === 2 ? (
          <div>
            <div className="pb-3 mb-4 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#138808]">
                Step 02 · UIDAI Verification
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Aadhaar Number Verification
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Enter your 12-digit UIDAI Aadhaar number formatted as XXXX XXXX XXXX.
              </p>
            </div>

            {step2Phase !== 'form' ? (
              <ProcessingStatusBox
                status={step2Phase}
                processingTitle="Verifying Aadhaar Number"
                processingSubtitle={`Checking UIDAI identity token ${aadhaarInput}...`}
                verifiedSubject="Your Aadhaar Number is"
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
                    htmlFor="reg-aadhaar"
                    className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                  >
                    12-Digit Aadhaar Number
                  </label>
                  <input
                    id="reg-aadhaar"
                    type="text"
                    inputMode="numeric"
                    maxLength={14}
                    value={aadhaarInput}
                    onChange={(e) => setAadhaarInput(formatAadhaarInput(e.target.value))}
                    placeholder="XXXX XXXX XXXX"
                    className="w-full max-w-md px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-base font-mono-tabular tracking-wider focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                    required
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
            <div className="pb-3 mb-4 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#138808]">
                Step 03 · Constitutional Age Check
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Date of Birth &amp; 18+ Eligibility
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Applicants must be 18 years of age or older to enroll on the electoral roll.
              </p>
            </div>

            <form onSubmit={handleStep3Submit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="reg-dob"
                  className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                >
                  Date of Birth
                </label>
                <input
                  id="reg-dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleStep3Submit(e as unknown as React.FormEvent);
                    }
                  }}
                  className="w-full max-w-xs px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 text-sm font-mono-tabular focus:outline-none focus:border-[#0B1F52] focus:ring-2 focus:ring-[#0B1F52]/15"
                  required
                />
              </div>

              {step3Error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{step3Error}</span>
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
          </div>
        ) : step === 4 ? (
          <div>
            {!step4VerifiedSummary ? (
              <>
                <div className="pb-2 mb-2 border-b border-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#138808]">
                    Step 04 · Biometric Authentication
                  </p>
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                    Live Biometric Fingerprint Verification
                  </h1>
                </div>

                <BiometricScanner
                  stepSubtitle="Hold steady for 10 seconds while optical dermal ridge verification completes."
                  onConfirmProceed={() => setStep4VerifiedSummary(true)}
                  onBack={handleBackButtonClick}
                />
              </>
            ) : (
              <div data-testid="post-biometric-verified-summary" className="space-y-4">
                <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#138808] mt-0.5 shrink-0" />
                  <div>
                    <h1 className="font-display text-base sm:text-lg font-bold text-emerald-950">
                      Your Mobile No., Aadhaar No., Date of Birth &amp; Biometric are{' '}
                      <strong className="font-extrabold tracking-wider text-[#0F5132] uppercase underline decoration-[#138808] decoration-2 underline-offset-2">
                        VERIFIED
                      </strong>
                    </h1>
                    <p className="text-xs sm:text-sm text-emerald-900 mt-0.5">
                      All identity checks have passed. Press{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-white border border-emerald-300 font-mono-tabular text-[11px] font-bold">
                        Enter
                      </kbd>{' '}
                      to go to the Photo Capture step.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Elector Name
                    </dt>
                    <dd className="text-sm font-bold text-[#0B1F52] mt-0.5">{fullName}</dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Father&apos;s Name / Gender
                    </dt>
                    <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                      {fatherName} · {gender}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Mobile Number
                    </dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-slate-900 mt-0.5 flex items-center gap-2">
                      <span>+91 {mobile}</span>
                      <strong className="text-[11px] font-extrabold text-[#0F5132] bg-emerald-100 px-1.5 py-0.5 rounded">
                        VERIFIED
                      </strong>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Aadhaar Number
                    </dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-slate-900 mt-0.5 flex items-center gap-2">
                      <span>{aadhaarInput}</span>
                      <strong className="text-[11px] font-extrabold text-[#0F5132] bg-emerald-100 px-1.5 py-0.5 rounded">
                        VERIFIED
                      </strong>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Date of Birth (18+ Eligible)
                    </dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-slate-900 mt-0.5 flex items-center gap-2">
                      <span>
                        {formatDobDDMMYYYY(dob)}
                        {verifiedAge !== null ? ` (${verifiedAge} yrs)` : ''}
                      </span>
                      <strong className="text-[11px] font-extrabold text-[#0F5132] bg-emerald-100 px-1.5 py-0.5 rounded">
                        VERIFIED
                      </strong>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Biometric Fingerprint
                    </dt>
                    <dd className="text-sm font-semibold text-slate-900 mt-0.5 flex items-center gap-2">
                      <span>Optical 10s Scan</span>
                      <strong className="text-[11px] font-extrabold text-[#0F5132] bg-emerald-100 px-1.5 py-0.5 rounded">
                        VERIFIED
                      </strong>
                    </dd>
                  </div>
                </dl>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleBackButtonClick}
                    aria-label="Go back to biometric scanner"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep4VerifiedSummary(false);
                      setStep(5);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-7 py-2 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <span>Enter</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="pb-3 mb-4 border-b border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#138808]">
                Step 05 · Elector Portrait &amp; EPIC Issuance
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
                Elector Photograph Capture or Upload
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Capture a live portrait with your camera or upload an image file from your device.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              {/* Left: Controls */}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1F52] text-white text-xs sm:text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capture Photo (Camera)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Select Photo (Upload Image)</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    aria-label="Upload elector portrait photo"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </div>

                {cameraActive && (
                  <div className="p-3 rounded-xl bg-slate-900 text-white space-y-2.5">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full max-h-48 rounded-lg object-cover bg-black"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={stopCameraStream}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-700 text-xs font-semibold hover:bg-slate-600 cursor-pointer"
                      >
                        Cancel Camera
                      </button>
                      <button
                        type="button"
                        onClick={handleSnapCamera}
                        className="px-3.5 py-1.5 rounded-lg bg-[#138808] text-xs font-semibold hover:bg-[#0F6E06] cursor-pointer"
                      >
                        Take Snapshot
                      </button>
                    </div>
                  </div>
                )}

                {photoError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{photoError}</span>
                  </div>
                )}
              </div>

              {/* Right: Live Portrait Preview */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Official EPIC Portrait Preview
                </p>
                <div className="w-32 h-40 rounded-lg border-2 border-slate-300 bg-white overflow-hidden flex items-center justify-center shadow-sm">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Selected elector portrait preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-400 text-center px-3">
                      No portrait selected yet
                    </span>
                  )}
                </div>

                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear Photo</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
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
                type="button"
                onClick={handleGenerateEpic}
                className="px-7 py-2 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Enter
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
