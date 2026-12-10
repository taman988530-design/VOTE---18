import React, { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Download, Home, Printer, Volume2 } from 'lucide-react';
import type { CastVoteSlipData } from '../types/portal';
import { PartySymbolSvg } from './CivicIcons';

interface VvpatSlipPreviewProps {
  slip: CastVoteSlipData;
  playingMusic?: boolean;
  onReturnHome: () => void;
  onBack?: () => void;
}

function drawVvpatSlipToPng(slip: CastVoteSlipData): string {
  const canvas = document.createElement('canvas');
  const width = 920;
  const height = 700;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, width - 52, height - 52);
  ctx.restore();

  ctx.fillStyle = '#0B1F52';
  ctx.textAlign = 'center';
  ctx.font = '700 28px "Cinzel", Georgia, serif';
  ctx.fillText('VVPAT ELECTRONIC BALLOT AUDIT SLIP', width / 2, 86);

  ctx.fillStyle = '#475569';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Project Vote 18 · Powered by VISWASANTHI IDEA LABS - PANCHATANTRA', width / 2, 118);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 144);
  ctx.lineTo(width - 64, 144);
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(64, 170, width - 128, 128);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 170, width - 128, 128);

  ctx.fillStyle = '#0B1F52';
  ctx.fillRect(88, 196, 76, 76);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(slip.candidate.serial, 126, 245);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0B1F52';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(slip.candidate.name, 192, 226);

  ctx.fillStyle = '#334155';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${slip.candidate.partyName} (${slip.candidate.shortCode}) · Symbol: ${slip.candidate.symbolLabel}`,
    192,
    262
  );

  const rows: Array<[string, string]> = [
    ['Serial Number', slip.candidate.serial],
    ['Candidate Name', slip.candidate.name],
    ['Political Party', `${slip.candidate.partyName} (${slip.candidate.shortCode})`],
    ['Ballot Reference', slip.ballotRef],
    ['Constituency Code', slip.constituency],
    ['Recorded Timestamp', slip.timestamp],
  ];

  let y = 348;
  rows.forEach(([label, value]) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 72, y);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 19px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(value, width - 72, y);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(72, y + 14);
    ctx.lineTo(width - 72, y + 14);
    ctx.stroke();

    y += 46;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'For security reasons: this is for only educational purposes.',
    width / 2,
    height - 50
  );

  return canvas.toDataURL('image/png');
}

export const VvpatSlipPreview: React.FC<VvpatSlipPreviewProps> = ({
  slip,
  playingMusic = false,
  onReturnHome,
  onBack,
}) => {
  const [copied, setCopied] = useState(false);

  const handleDownloadSlip = () => {
    const dataUrl = drawVvpatSlipToPng(slip);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${slip.ballotRef}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  const handleCopyRefId = async () => {
    let success = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(slip.ballotRef);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      const textarea = document.createElement('textarea');
      textarea.value = slip.ballotRef;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-3">
      <div className="text-center space-y-0.5">
        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-[#138808]">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <h1 className="font-display text-lg sm:text-xl font-bold text-[#0B1F52]">
          Vote Cast Successfully
        </h1>
        <p className="text-xs text-slate-600">
          Your ballot is recorded. Small VVPAT slip issued below:
        </p>
        {playingMusic && (
          <p
            data-testid="vote-music-indicator"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-[#0B1F52] text-[11px] font-semibold"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#138808] animate-pulse" />
            <span>Playing 3s official vote chime...</span>
          </p>
        )}
      </div>

      {/* Compact Small Thermal-Style VVPAT Audit Slip */}
      <div className="flex justify-center">
        <div
          id="printable-vote-slip"
          data-testid="vvpat-audit-slip"
          className="w-full max-w-[310px] rounded-lg border-2 border-dashed border-slate-500 bg-white px-3.5 py-3 text-slate-900 shadow-sm"
        >
          <div className="h-1 w-full grid grid-cols-3 rounded-full overflow-hidden mb-2" aria-hidden="true">
            <div className="bg-[#FF9933]" />
            <div className="bg-slate-200" />
            <div className="bg-[#138808]" />
          </div>

          <div className="text-center pb-2 border-b border-dashed border-slate-300">
            <p className="font-display text-xs font-bold tracking-wider text-[#0B1F52]">
              VVPAT AUDIT SLIP
            </p>
            <p className="text-[10px] text-slate-500">Project Vote 18 · Verified Receipt</p>
          </div>

          {/* Compact Selected Candidate Block */}
          <div className="my-2 p-2 rounded-md bg-slate-50 border border-slate-200 flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#0B1F52] text-white font-mono-tabular font-bold text-xs flex items-center justify-center shrink-0">
              {slip.candidate.serial}
            </div>
            <div className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center shrink-0">
              <PartySymbolSvg
                symbolId={slip.candidate.symbolId}
                color={slip.candidate.accentColor}
                className="w-5 h-5"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#0B1F52] leading-tight truncate">
                {slip.candidate.name}
              </p>
              <p className="text-[10px] font-medium text-slate-600 truncate">
                {slip.candidate.partyName} ({slip.candidate.shortCode})
              </p>
            </div>
          </div>

          {/* Compact Audit Metadata */}
          <dl className="space-y-1 text-[11px]">
            <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100">
              <dt className="text-slate-500">Serial</dt>
              <dd className="font-mono-tabular font-bold text-slate-900">
                {slip.candidate.serial}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100">
              <dt className="text-slate-500">Party</dt>
              <dd className="font-semibold text-slate-900 text-right truncate">
                {slip.candidate.shortCode} · {slip.candidate.symbolLabel}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100">
              <dt className="text-slate-500">Ballot Ref</dt>
              <dd className="font-mono-tabular font-bold text-[#0B1F52] text-right">
                {slip.ballotRef}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2 py-0.5">
              <dt className="text-slate-500">Time</dt>
              <dd className="font-mono-tabular text-[10px] font-medium text-slate-700 text-right">
                {slip.timestamp}
              </dd>
            </div>
          </dl>

          <p className="mt-2 pt-1.5 border-t border-dashed border-slate-300 text-center text-[9px] font-bold tracking-wider text-emerald-800 uppercase">
            BALLOT STATUS: VERIFIED
          </p>
        </div>
      </div>

      {/* Compact Action Buttons Below the Small Slip */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleDownloadSlip}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#138808] text-white text-xs font-semibold hover:bg-[#0F6E06] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Slip</span>
        </button>

        <button
          type="button"
          onClick={handlePrintSlip}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Slip</span>
        </button>

        <button
          type="button"
          onClick={handleCopyRefId}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#138808]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied Ref ID' : 'Copy Ref ID'}</span>
        </button>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back to ballot"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[#0B1F52] text-xs font-semibold hover:bg-orange-50 hover:border-[#FF9933] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B1F52] text-white text-xs font-semibold hover:bg-[#16347A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Return to Portal Home</span>
        </button>
      </div>
    </div>
  );
};
