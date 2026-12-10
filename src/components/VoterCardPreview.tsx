import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Home, Printer, Vote } from 'lucide-react';
import type { VoterRegistrationData } from '../types/portal';
import { formatDobDDMMYYYY } from '../utils/validation';
import { VoterCardEmblemLeftSvg, VoterCardEmblemRightSvg } from './CivicIcons';

interface VoterCardPreviewProps {
  data: VoterRegistrationData;
  onProceedToCastVote: () => void;
  onReturnHomePage: () => void;
  onBack?: () => void;
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function drawVoterIdCardToPng(data: VoterRegistrationData): Promise<string> {
  const canvas = document.createElement('canvas');
  const width = 1200;
  const height = 750;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean PVC Off-White Base
  ctx.fillStyle = '#FAFBF9';
  ctx.fillRect(0, 0, width, height);

  // Diagonal Soft Saffron/Peach Wash on Right Half (matching reference card)
  ctx.save();
  const peachGrad = ctx.createLinearGradient(width * 0.35, height * 0.15, width, height * 0.85);
  peachGrad.addColorStop(0, 'rgba(247, 210, 166, 0.42)');
  peachGrad.addColorStop(0.55, 'rgba(249, 224, 192, 0.36)');
  peachGrad.addColorStop(1, 'rgba(216, 236, 212, 0.42)');
  ctx.fillStyle = peachGrad;
  ctx.beginPath();
  ctx.moveTo(width * 0.48, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, height);
  ctx.lineTo(width * 0.25, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Bottom-Left Soft Mint Wash
  ctx.save();
  const leftMint = ctx.createRadialGradient(110, height - 60, 20, 110, height - 60, 260);
  leftMint.addColorStop(0, 'rgba(209, 234, 206, 0.55)');
  leftMint.addColorStop(1, 'rgba(209, 234, 206, 0)');
  ctx.fillStyle = leftMint;
  ctx.fillRect(0, height * 0.5, 420, height * 0.5);
  ctx.restore();

  // Subtle Halftone Dotted Security Matrix in Center-Right
  ctx.save();
  ctx.fillStyle = 'rgba(180, 130, 80, 0.14)';
  for (let gx = 520; gx < 1040; gx += 16) {
    for (let gy = 210; gy < 620; gy += 16) {
      const dist = Math.hypot(gx - 760, gy - 410);
      if (dist < 230) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Crisp Rounded Outer PVC Border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // Top-Left Ashoka Emblem + Satyameva Jayate
  ctx.save();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(92, 66, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(72, 66, 40, 16);
  ctx.fillRect(66, 84, 52, 8);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(92, 106, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 16px "Noto Sans Devanagari", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('सत्यमेव जयते', 92, 136);
  ctx.restore();

  // Centered Bilingual Header with Bold Black Divider Rule
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.font = '700 34px "Noto Sans Devanagari", sans-serif';
  ctx.fillText('भारतीय निर्वाचन आयोग', width / 2, 72);

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(225, 92);
  ctx.lineTo(width - 225, 92);
  ctx.stroke();

  ctx.font = '700 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('ELECTION COMMISSION OF INDIA', width / 2, 136);

  // Top-Right Tilted Tricolor ECI Diamond Emblem
  ctx.save();
  ctx.translate(width - 110, 82);
  ctx.rotate((-42 * Math.PI) / 180);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-34, -30, 68, 60);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 4;
  ctx.strokeRect(-34, -30, 68, 60);
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(-25, -20, 14, 34);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-7, -20, 14, 34);
  ctx.fillStyle = '#138808';
  ctx.fillRect(11, -20, 14, 34);
  ctx.restore();

  // Left Column: Rectangular Portrait Frame
  const photoX = 62;
  const photoY = 186;
  const photoW = 290;
  const photoH = 380;
  ctx.fillStyle = '#EDEFF2';
  ctx.fillRect(photoX, photoY, photoW, photoH);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(photoX, photoY, photoW, photoH);

  const img = await loadImageElement(data.photoDataUrl);
  if (img) {
    const scale = Math.max(photoW / img.width, photoH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const dx = photoX + (photoW - drawW) / 2;
    const dy = photoY + (photoH - drawH) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX + 2, photoY + 2, photoW - 4, photoH - 4);
    ctx.clip();
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(photoX + 2, photoY + 2, photoW - 4, photoH - 4);
    ctx.fillStyle = '#0F254A';
    ctx.beginPath();
    ctx.arc(photoX + photoW / 2, photoY + 132, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(photoX + photoW / 2, photoY + 335, 108, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  // Center Column: Vertically Stacked Bilingual Fields
  const fieldX = 408;
  const fields: Array<{ label: string; value: string }> = [
    { label: 'नाम / Name:', value: data.fullName.toUpperCase() },
    { label: "पिता का नाम / Father's Name:", value: data.fatherName.toUpperCase() },
    { label: 'लिंग / Gender:', value: data.gender.toUpperCase() },
    { label: 'जन्म तिथि / Date of Birth:', value: formatDobDDMMYYYY(data.dob) },
    { label: 'EPIC No.:', value: data.epicNo },
  ];

  let curY = 214;
  ctx.textAlign = 'left';
  fields.forEach((field) => {
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(field.label, fieldX, curY);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 29px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(field.value, fieldX, curY + 38);
    curY += 88;
  });

  // Far-Right Subtle Embossed Hologram + Vertical Light-Grey EPIC No.
  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.fillRect(width - 178, 224, 92, 110);
  ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
  ctx.beginPath();
  ctx.arc(width - 132, 266, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(width - 154, 290, 44, 24);
  ctx.restore();

  ctx.save();
  ctx.translate(width - 54, 278);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(100, 116, 139, 0.55)';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(data.epicNo, 0, 0);
  ctx.restore();

  // Light Off-White Bottom Footer Strip (no dark navy bar, crisp black bilingual text + subtle DEMO pill)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(4, height - 82, width - 8, 78);

  ctx.fillStyle = '#111827';
  ctx.font = '700 24px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'e-Electors Photo Identity Card - ई-मतदाता फोटो पहचानपत्र',
    width / 2 - 40,
    height - 34
  );

  // Subtle Light Grey DEMO Pill bottom-right
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.fillRect(width - 148, height - 60, 108, 38);
  ctx.strokeRect(width - 148, height - 60, 108, 38);
  ctx.fillStyle = '#475569';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DEMO', width - 94, height - 34);

  return canvas.toDataURL('image/png');
}

export const VoterCardPreview: React.FC<VoterCardPreviewProps> = ({
  data,
  onProceedToCastVote,
  onReturnHomePage,
  onBack,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false);

  // Allow Enter key to proceed to Cast Vote from the card screen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase() ?? '';
      if (tag === 'BUTTON' || tag === 'A') return;
      e.preventDefault();
      onProceedToCastVote();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onProceedToCastVote]);

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const pngUrl = await drawVoterIdCardToPng(data);
      if (!pngUrl) return;
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `EPIC-${data.epicNo}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#138808]">
          Registration Complete · Verified Elector
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F52] mt-0.5">
          Your Digital EPIC Voter Identity Card
        </h2>
      </div>

      {/* Printable Bilingual PVC e-EPIC Voter ID Card matching reference layout */}
      <div className="flex justify-center">
        <div
          id="printable-voter-card"
          data-testid="generated-voter-card"
          className="relative w-full max-w-[590px] rounded-2xl border border-slate-300 shadow-lg overflow-hidden text-slate-900 select-none bg-[#FAFBF9]"
        >
          {/* Diagonal Soft Pastel Peach-Saffron & Mint PVC Wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0) 32%, rgba(247,210,166,0.40) 56%, rgba(216,236,212,0.45) 100%)',
            }}
          />

          {/* Bottom-Left Soft Mint Glow */}
          <div
            aria-hidden="true"
            className="absolute -bottom-8 -left-8 w-44 h-44 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(209,234,206,0.55) 0%, rgba(209,234,206,0) 70%)',
            }}
          />

          {/* Subtle Dotted Matrix Security Watermark behind Right Details */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 220"
            className="absolute right-12 top-14 w-56 h-56 pointer-events-none opacity-[0.14]"
          >
            <defs>
              <pattern id="india-dot-matrix" width="7" height="7" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.15" fill="#9A6B3E" />
              </pattern>
            </defs>
            <path
              d="M92 14 L118 28 L124 48 L158 62 L176 74 L164 98 L142 108 L138 142 L116 188 L98 206 L82 178 L66 138 L42 112 L54 88 L72 68 L74 36 Z"
              fill="url(#india-dot-matrix)"
            />
          </svg>

          {/* Inner Card Content */}
          <div className="relative z-10 px-4 pt-3 pb-2 sm:px-5 sm:pt-3.5 sm:pb-2.5">
            {/* Top Header Row */}
            <div className="flex items-start justify-between gap-2">
              <VoterCardEmblemLeftSvg className="w-10 h-12 sm:w-11 sm:h-14 shrink-0" />

              <div className="flex-1 text-center px-2 pt-0.5">
                <p className="font-devanagari text-sm sm:text-base font-bold text-[#111827] leading-tight">
                  भारतीय निर्वाचन आयोग
                </p>
                <div className="h-[2px] bg-[#111827] my-1 mx-auto max-w-[300px]" />
                <p className="text-[11px] sm:text-sm font-bold tracking-wide text-[#111827] uppercase">
                  ELECTION COMMISSION OF INDIA
                </p>
              </div>

              <VoterCardEmblemRightSvg className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
            </div>

            {/* Body: 3 Columns (Photo | Vertically Stacked Bilingual Details | Embossed Seal + Vertical EPIC) */}
            <div className="mt-2.5 grid grid-cols-[118px_1fr] sm:grid-cols-[148px_1fr_46px] gap-4 sm:gap-5 items-stretch">
              {/* Left Column: Portrait Photo Frame */}
              <div className="flex flex-col justify-start">
                <div className="w-[118px] h-[152px] sm:w-[148px] sm:h-[192px] rounded border border-slate-500 bg-[#EDEFF2] overflow-hidden shadow-xs">
                  {data.photoDataUrl && !photoLoadFailed ? (
                    <img
                      src={data.photoDataUrl}
                      alt={`Elector portrait of ${data.fullName}`}
                      referrerPolicy="no-referrer"
                      onError={() => setPhotoLoadFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-end bg-[#EDEFF2] text-[#0F254A] overflow-hidden">
                      <svg
                        viewBox="0 0 120 150"
                        className="w-full h-full"
                        aria-label={`Elector silhouette of ${data.fullName}`}
                      >
                        <rect width="120" height="150" fill="#E2E8F0" />
                        <circle cx="60" cy="52" r="24" fill="#0F254A" />
                        <path d="M16 146 C16 102, 104 102, 104 146 Z" fill="#0F254A" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* Center Column: Vertically Stacked Bilingual Details */}
              <dl className="space-y-1.5 text-left">
                <div>
                  <dt className="font-devanagari text-[10px] sm:text-[11px] font-semibold text-slate-700 leading-tight">
                    नाम / Name:
                  </dt>
                  <dd className="text-xs sm:text-sm font-bold text-[#111827] uppercase tracking-tight leading-snug">
                    {data.fullName}
                  </dd>
                </div>

                <div>
                  <dt className="font-devanagari text-[10px] sm:text-[11px] font-semibold text-slate-700 leading-tight">
                    पिता का नाम / Father&apos;s Name:
                  </dt>
                  <dd className="text-xs sm:text-sm font-bold text-[#111827] uppercase tracking-tight leading-snug">
                    {data.fatherName}
                  </dd>
                </div>

                <div>
                  <dt className="font-devanagari text-[10px] sm:text-[11px] font-semibold text-slate-700 leading-tight">
                    लिंग / Gender:
                  </dt>
                  <dd className="text-xs sm:text-sm font-bold text-[#111827] uppercase leading-snug">
                    {data.gender.toUpperCase()}
                  </dd>
                </div>

                <div>
                  <dt className="font-devanagari text-[10px] sm:text-[11px] font-semibold text-slate-700 leading-tight">
                    जन्म तिथि / Date of Birth:
                  </dt>
                  <dd className="font-mono-tabular text-xs sm:text-sm font-bold text-[#111827] leading-snug">
                    {formatDobDDMMYYYY(data.dob)}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] sm:text-[11px] font-semibold text-slate-700 leading-tight">
                    EPIC No.:
                  </dt>
                  <dd className="font-mono-tabular text-sm sm:text-base font-bold tracking-wider text-[#111827] leading-snug">
                    {data.epicNo}
                  </dd>
                </div>
              </dl>

              {/* Far-Right Column: Vertical Light-Grey EPIC + Faint Embossed Hologram */}
              <div className="hidden sm:flex flex-col items-center justify-start gap-3 pt-1">
                <div className="flex items-start gap-1">
                  <div className="w-8 h-10 rounded bg-slate-200/50 border border-slate-300/60 flex items-center justify-center opacity-50">
                    <VoterCardEmblemLeftSvg className="w-6 h-8 opacity-45" />
                  </div>
                  <div className="h-16 flex items-center justify-center">
                    <span className="font-mono-tabular text-[9px] font-semibold tracking-wider text-slate-400 -rotate-90 whitespace-nowrap">
                      {data.epicNo}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Strip matching reference (clean light translucent strip, bold black bilingual title + subtle DEMO pill) */}
          <div className="relative z-10 bg-white/75 border-t border-slate-200/70 px-4 py-1.5 flex items-center justify-between gap-2">
            <p className="font-devanagari text-[11px] sm:text-xs font-bold text-[#111827] tracking-tight text-center flex-1">
              e-Electors Photo Identity Card - ई-मतदाता फोटो पहचानपत्र
            </p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/80 border border-slate-300 text-slate-600 shrink-0">
              DEMO
            </span>
          </div>
        </div>
      </div>

      {/* Card Utility Actions (Download, Print, Return to Home Page) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#138808] text-white text-xs sm:text-sm font-semibold hover:bg-[#0F6E06] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Preparing PNG...' : 'Download Voter ID'}</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Print Voter ID</span>
        </button>

        <button
          type="button"
          onClick={onReturnHomePage}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Home className="w-4 h-4" />
          <span>Return to Home Page</span>
        </button>
      </div>

      {/* Do You Want to Cast Your Vote Prompt at Bottom */}
      <div
        data-testid="cast-vote-prompt"
        className="rounded-xl border border-orange-200 bg-gradient-to-r from-orange-50 via-white to-emerald-50 px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-9 h-9 rounded-lg bg-[#0B1F52] text-white flex items-center justify-center shrink-0">
            <Vote className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-bold text-[#0B1F52]">
              Do you want to cast your vote?
            </p>
            <p className="text-xs text-slate-600">
              Your identity is verified—proceed directly into the official electronic ballot.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end gap-2.5 shrink-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back to previous step"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#0B1F52] text-sm font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={onProceedToCastVote}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F52] text-white text-sm font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
          >
            <span>Yes, Cast My Vote</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
