import React from 'react';
import type { PartySymbolId } from '../types/portal';

/**
 * National Civic Crest SVG Emblem (Pillar & Dharma Chakra civic crest)
 */
export const NationalCivicCrestSvg: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="30" fill="#0F254A" stroke="#D97706" strokeWidth="2" />
    <circle cx="32" cy="32" r="25" stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1" />
    {/* Crown / Capital */}
    <path
      d="M23 19C23 14.5 27 11 32 11C37 11 41 14.5 41 19V25H23V19Z"
      fill="#FBBF24"
    />
    <path d="M27 15.5H37M25.5 21H38.5" stroke="#0F254A" strokeWidth="1.5" strokeLinecap="round" />
    {/* Abacus Band */}
    <rect x="20" y="25" width="24" height="5" rx="1.5" fill="#FDE68A" />
    {/* Dharma Chakra */}
    <circle cx="32" cy="39" r="8.5" stroke="#FBBF24" strokeWidth="2" />
    <circle cx="32" cy="39" r="2" fill="#FBBF24" />
    <path
      d="M32 30.5V47.5M23.5 39H40.5M26 33L38 45M38 33L26 45"
      stroke="#FBBF24"
      strokeWidth="1.2"
    />
    {/* Pedestal */}
    <path d="M19 50H45" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M23 53.5H41" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Election Commission Seal SVG for Welcome Banner
 */
export const ElectionCommissionSealSvg: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 72 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="36" cy="36" r="33" fill="#102A4C" stroke="#FBBF24" strokeWidth="2" />
    <circle
      cx="36"
      cy="36"
      r="28"
      stroke="#FDE68A"
      strokeWidth="1"
      strokeDasharray="3 3"
    />
    {/* Tricolor curved arcs */}
    <path d="M18 27C23 20 29 17 36 17C43 17 49 20 54 27" stroke="#FF9933" strokeWidth="3" strokeLinecap="round" />
    <path d="M16 36H56" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.9" />
    <path d="M18 45C23 52 29 55 36 55C43 55 49 52 54 45" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
    {/* Ballot box / ink mark emblem */}
    <rect x="27" y="29" width="18" height="14" rx="2" fill="#0B192E" stroke="#FBBF24" strokeWidth="1.5" />
    <path d="M31 36L34.5 39.5L41.5 32.5" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Voter ID Card Top-Left National Emblem with "सत्यमेव जयते"
 */
export const VoterCardEmblemLeftSvg: React.FC<{ className?: string }> = ({
  className = 'w-11 h-14',
}) => (
  <svg
    viewBox="0 0 56 70"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Lion Capital Silhouette */}
    <path
      d="M28 7C23.5 7 20.5 10.5 21 15L22 25H34L35 15C35.5 10.5 32.5 7 28 7Z"
      fill="#1E293B"
    />
    <path
      d="M19 14C15.5 14.5 14 18 15 22L18 25H22V15L19 14Z"
      fill="#334155"
    />
    <path
      d="M37 14C40.5 14.5 42 18 41 22L38 25H34V15L37 14Z"
      fill="#334155"
    />
    {/* Abacus & Wheel */}
    <rect x="14" y="26" width="28" height="6" rx="1.5" fill="#1E293B" />
    <circle cx="28" cy="39" r="5.5" stroke="#1E293B" strokeWidth="1.6" />
    <circle cx="28" cy="39" r="1.2" fill="#1E293B" />
    <path d="M28 33.5V44.5M22.5 39H33.5" stroke="#1E293B" strokeWidth="1" />
    <path d="M16 48H40" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
    <text
      x="28"
      y="61"
      textAnchor="middle"
      fill="#0F172A"
      fontSize="7.8"
      fontWeight="700"
      fontFamily="Noto Sans Devanagari, sans-serif"
    >
      सत्यमेव जयते
    </text>
  </svg>
);

/**
 * Voter ID Card Top-Right Tilted Tricolor Election Commission Emblem
 */
export const VoterCardEmblemRightSvg: React.FC<{ className?: string }> = ({
  className = 'w-11 h-11',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g transform="rotate(-42 32 32)">
      {/* Outer tilted ballot box outline */}
      <rect x="13" y="13" width="38" height="34" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.4" />
      {/* Three vertical tricolor bars inside diamond */}
      <rect x="18" y="18" width="8" height="19" rx="1.5" fill="#FF9933" stroke="#1E293B" strokeWidth="1.2" />
      <rect x="28" y="18" width="8" height="19" rx="1.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.2" />
      <rect x="38" y="18" width="8" height="19" rx="1.5" fill="#138808" stroke="#1E293B" strokeWidth="1.2" />
      {/* Three voter dots along top */}
      <circle cx="22" cy="10" r="2.6" fill="#475569" />
      <circle cx="32" cy="10" r="2.6" fill="#475569" />
      <circle cx="42" cy="10" r="2.6" fill="#475569" />
    </g>
  </svg>
);

/**
 * 10 Distinct Custom SVG Party Symbols for the Official Electronic Ballot
 */
export const PartySymbolSvg: React.FC<{
  symbolId: PartySymbolId;
  className?: string;
  color?: string;
}> = ({ symbolId, className = 'w-9 h-9', color = '#0F254A' }) => {
  switch (symbolId) {
    case 'lotus':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 8C20 15 19 22 24 30C29 22 28 15 24 8Z"
            fill={color}
            fillOpacity="0.18"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 30C15 26 11 19 12 13C17 15 21 21 24 30Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 30C33 26 37 19 36 13C31 15 27 21 24 30Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 31C15 31 9 27 7 22C13 22 18 25 24 31Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M24 31C33 31 39 27 41 22C35 22 30 25 24 31Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 37H36" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="27" r="9" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.2" />
          <path
            d="M24 10V15M12 15L15.5 18.5M36 15L32.5 18.5M7 27H12M36 27H41"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M8 36H40" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14 40H34" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'banyan':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 25C10 25 8 22 9 18C10 14 14 13 16 14C18 10 23 8 27 10C31 8 36 11 36 15C39 16 40 20 38 23C37 25 35 25 33 25H14Z"
            fill={color}
            fillOpacity="0.15"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M24 25V39M20 39H28M16 25V33M32 25V33" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M12 39H36" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'torch':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 7C28 12 30 16 27 20C25 22 23 22 21 20C18 17 20 12 24 7Z"
            fill={color}
            fillOpacity="0.22"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M18 23H30L27 31H21L18 23Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M22 31V41H26V31" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'chakra':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="14" stroke={color} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="3.5" fill={color} />
          <path
            d="M24 10V38M10 24H38M14.1 14.1L33.9 33.9M33.9 14.1L14.1 33.9"
            stroke={color}
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'plough':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M10 18H33L28 33" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 33H37L34 38H22L20 33Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M14 11V18M11 11H17" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 9V38M16 38H32M11 15H37" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11 15L7 26H15L11 15Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M37 15L33 26H41L37 15Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7 26C7 29 15 29 15 26M33 26C33 29 41 29 41 26" stroke={color} strokeWidth="1.8" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 14C19 11 13 11 8 13V36C13 34 19 34 24 37C29 34 35 34 40 36V13C35 11 29 11 24 14Z"
            fill={color}
            fillOpacity="0.14"
            stroke={color}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M24 14V37" stroke={color} strokeWidth="2" />
          <path d="M12 20H19M12 25H19M29 20H36M29 25H36" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 9C27 13 28 17 24 21C20 17 21 13 24 9Z"
            fill={color}
            fillOpacity="0.24"
            stroke={color}
            strokeWidth="2"
          />
          <path
            d="M11 25H37C35 33 29 36 24 36C19 36 13 33 11 25Z"
            fill={color}
            fillOpacity="0.14"
            stroke={color}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M17 39H31" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'kite':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 8L37 21L24 35L11 21L24 8Z"
            fill={color}
            fillOpacity="0.15"
            stroke={color}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M24 8V35M11 21H37" stroke={color} strokeWidth="1.6" />
          <path d="M24 35C24 39 27 41 31 41" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};
