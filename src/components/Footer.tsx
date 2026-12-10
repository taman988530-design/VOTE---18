import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/25 bg-[#0B1F52]/95 text-slate-100 shrink-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-left">
        <p className="text-xs font-medium tracking-wide text-slate-200">
          Project Vote 18 · Powered by{' '}
          <span className="font-extrabold text-[#FDE68A] underline decoration-[#FF9933] underline-offset-4">
            VISWASANTHI IDEA LABS - PANCHATANTRA
          </span>
        </p>
        <p className="text-[11px] text-slate-300">
          For security reasons: this is for only educational purposes.
        </p>
      </div>
    </footer>
  );
};
