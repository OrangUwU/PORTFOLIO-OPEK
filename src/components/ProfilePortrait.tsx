'use client';

import { useState } from 'react';
import { OPERATOR_PROFILE } from '@/data/portfolio';

interface ProfilePortraitProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Natural-color profile portrait rendering `/images/profile.jpg` cleanly
 * with zero grayscale/desaturation filters and a graceful architectural monogram fallback.
 */
export default function ProfilePortrait({ size = 'md', className = '' }: ProfilePortraitProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl text-xs'
      : size === 'lg'
        ? 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl text-2xl'
        : 'w-14 h-14 rounded-xl text-sm';

  if (failed) {
    return (
      <div
        aria-label={OPERATOR_PROFILE.fullName}
        className={`${dims} shrink-0 overflow-hidden border border-[var(--theme-primary)]/50 bg-gradient-to-br from-[#1B1A18] via-[#111115] to-[#24130B] flex flex-col items-center justify-center font-mono font-bold text-[#E8E6E1] shadow-inner ${className}`}
      >
        <span className="leading-none tracking-wider text-[#FF4D00]">ATR</span>
        <span className="text-[8px] tracking-[0.2em] text-[#D4AF37] mt-1">OPEK</span>
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 overflow-hidden border border-[var(--theme-glass-gold-border)] bg-[#141418] relative ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={OPERATOR_PROFILE.profileImage}
        alt={`${OPERATOR_PROFILE.fullName} (${OPERATOR_PROFILE.moniker})`}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center"
      />
    </div>
  );
}
