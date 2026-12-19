'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Award,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Droplets,
  ExternalLink,
  FileText,
  Flame,
  Globe,
  Layers,
  MapPin,
  Navigation,
  QrCode,
  Sparkles,
  Star,
  Wind,
} from 'lucide-react';
import {
  ARTIFACT_PROJECTS,
  OPERATOR_PROFILE,
  RESEARCH_AND_HONORS,
  UI_COPY,
} from '@/data/portfolio';
import { IjenPresetId, Locale, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';
import { useLiveTelemetry } from '@/hooks/useLiveTelemetry';
import MagneticWrapper from '@/components/MagneticButton';
import ProfilePortrait from '@/components/ProfilePortrait';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function smoothBand(p: number, enterStart: number, enterEnd: number, exitStart: number, exitEnd: number): number {
  if (p <= enterStart || p >= exitEnd) return 0;
  if (p < enterEnd) {
    const t = (p - enterStart) / (enterEnd - enterStart);
    return t * t * (3 - 2 * t);
  }
  if (p > exitStart) {
    const t = 1 - (p - exitStart) / (exitEnd - exitStart);
    return t * t * (3 - 2 * t);
  }
  return 1;
}

const IJEN_PRESET_BUTTONS: { id: IjenPresetId; label: string }[] = [
  { id: 'caldera', label: 'CALDERA RIDGE' },
  { id: 'crater', label: 'CRATER DIVE' },
  { id: 'bluefire', label: 'BLUE FIRE' },
  { id: 'dvrp', label: 'DVRP ROUTE' },
];

export default function HudOverlay() {
  const { github, weather } = useLiveTelemetry();
  const [locale, setLocale] = useState<Locale>(spatialState.locale);
  const [mobileC2Tab, setMobileC2Tab] = useState<'identity' | 'honors' | 'github'>('identity');
  const [ijenPreset, setIjenPreset] = useState<IjenPresetId>(spatialState.ijenPreset);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const mobileSwipeX = useRef<number | null>(null);

  const c1Ref = useRef<HTMLDivElement>(null);
  const c1LeftRef = useRef<HTMLDivElement>(null);
  const c1RightRef = useRef<HTMLDivElement>(null);
  const c2Ref = useRef<HTMLDivElement>(null);
  const c2CardARef = useRef<HTMLDivElement>(null);
  const c2CardBRef = useRef<HTMLDivElement>(null);
  const c3Ref = useRef<HTMLDivElement>(null);
  const c3TitleRef = useRef<HTMLDivElement>(null);
  const c4Ref = useRef<HTMLDivElement>(null);
  const c4TitleRef = useRef<HTMLDivElement>(null);
  const c5Ref = useRef<HTMLDivElement>(null);
  const c5TitleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u1 = spatialState.subscribe('ijenPreset', () => setIjenPreset(spatialState.ijenPreset));
    const u2 = spatialState.subscribe('gallery', () => setGalleryIndex(spatialState.galleryIndex));
    const u3 = spatialState.subscribe('locale', () => setLocale(spatialState.locale));
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  // Continuous 60-120 FPS 3D perspective + smoothVelocity kinetic skewY via direct DOM refs (0 React re-renders)
  useEffect(() => {
    let rafId = 0;

    const updateSpatialHud = () => {
      rafId = window.requestAnimationFrame(updateSpatialHud);
      const p = spatialState.scrollProgress;
      const px = spatialState.pointerNdcX;
      const py = spatialState.pointerNdcY;
      const velSkew = Math.max(-5.5, Math.min(5.5, spatialState.smoothVelocity * 2.8));
      const velShiftY = Math.max(-18, Math.min(18, -spatialState.smoothVelocity * 9.5));
      const inspectDim = spatialState.inspectMode ? 0.35 : 1.0;

      if (c1Ref.current) {
        const alpha = smoothBand(p, -0.05, 0.0, 0.11, 0.21) * inspectDim;
        const split = Math.min(1, p / 0.19);
        c1Ref.current.style.opacity = alpha.toFixed(3);
        c1Ref.current.style.visibility = alpha > 0.05 ? 'visible' : 'hidden';

        if (c1LeftRef.current) {
          c1LeftRef.current.style.transform = `perspective(1200px) translate3d(${(-split * 124 - px * 14).toFixed(1)}px, ${(-split * 28 + py * 8 + velShiftY).toFixed(1)}px, ${(split * 95).toFixed(1)}px) rotateY(${(split * 24 + px * 6).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg) skewY(${velSkew.toFixed(2)}deg)`;
        }
        if (c1RightRef.current) {
          c1RightRef.current.style.transform = `perspective(1200px) translate3d(${(split * 124 - px * 10).toFixed(1)}px, ${(split * 32 + py * 8 + velShiftY * 0.6).toFixed(1)}px, ${(split * 65).toFixed(1)}px) rotateY(${(-split * 22 + px * 6).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg)`;
        }
      }

      if (c2Ref.current) {
        const alpha = smoothBand(p, 0.17, 0.25, 0.37, 0.44) * inspectDim;
        const local = (p - 0.305) / 0.12;
        c2Ref.current.style.opacity = alpha.toFixed(3);
        c2Ref.current.style.visibility = alpha > 0.05 ? 'visible' : 'hidden';

        if (c2CardARef.current) {
          c2CardARef.current.style.transform = `perspective(1200px) translate3d(${(-local * 26).toFixed(1)}px, ${(-local * 24 + velShiftY * 0.7).toFixed(1)}px, 0px) rotateY(${(9 + px * 5).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg) skewY(${(velSkew * 0.55).toFixed(2)}deg)`;
        }
        if (c2CardBRef.current) {
          c2CardBRef.current.style.transform = `perspective(1200px) translate3d(${(local * 26).toFixed(1)}px, ${(local * 18 + velShiftY * 0.7).toFixed(1)}px, 0px) rotateY(${(-9 + px * 5).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg) skewY(${(-velSkew * 0.55).toFixed(2)}deg)`;
        }
      }

      if (c3Ref.current) {
        const alpha = smoothBand(p, 0.4, 0.48, 0.63, 0.7);
        const local = (p - 0.55) / 0.14;
        c3Ref.current.style.opacity = alpha.toFixed(3);
        c3Ref.current.style.visibility = alpha > 0.05 ? 'visible' : 'hidden';
        c3Ref.current.style.transform = `perspective(1200px) translate3d(${(-px * 12).toFixed(1)}px, ${(-local * 24).toFixed(1)}px, 0px) rotateX(${(3 - py * 4).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`;
        if (c3TitleRef.current) {
          c3TitleRef.current.style.transform = `translate3d(0px, ${velShiftY.toFixed(1)}px, 0px) skewY(${(velSkew * 0.75).toFixed(2)}deg)`;
        }
      }

      if (c4Ref.current) {
        const alpha = smoothBand(p, 0.66, 0.73, 0.84, 0.9);
        const local = (p - 0.78) / 0.11;
        c4Ref.current.style.opacity = alpha.toFixed(3);
        c4Ref.current.style.visibility = alpha > 0.05 ? 'visible' : 'hidden';
        c4Ref.current.style.transform = `perspective(1200px) translate3d(0px, ${(-local * 20).toFixed(1)}px, 0px) rotateX(${(-py * 3).toFixed(2)}deg)`;
        if (c4TitleRef.current) {
          c4TitleRef.current.style.transform = `translate3d(0px, ${velShiftY.toFixed(1)}px, 0px) skewY(${(velSkew * 0.85).toFixed(2)}deg)`;
        }
      }

      if (c5Ref.current) {
        const alpha = smoothBand(p, 0.86, 0.92, 1.05, 1.15);
        const enterLift = (1 - alpha) * 44;
        c5Ref.current.style.opacity = alpha.toFixed(3);
        c5Ref.current.style.visibility = alpha > 0.05 ? 'visible' : 'hidden';
        c5Ref.current.style.transform = `perspective(1200px) translate3d(0px, ${enterLift.toFixed(1)}px, 0px) rotateX(${((1 - alpha) * 14 - py * 3).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`;
        if (c5TitleRef.current) {
          c5TitleRef.current.style.transform = `translate3d(0px, ${velShiftY.toFixed(1)}px, 0px) skewY(${(velSkew * 0.7).toFixed(2)}deg)`;
        }
      }
    };

    rafId = window.requestAnimationFrame(updateSpatialHud);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const copy = UI_COPY[locale];

  const cycleMobileC2Tab = (delta: number) => {
    const tabs: ('identity' | 'honors' | 'github')[] = ['identity', 'honors', 'github'];
    const idx = tabs.indexOf(mobileC2Tab);
    setMobileC2Tab(tabs[(idx + delta + tabs.length) % tabs.length]);
    soundEngine.playClick(false);
  };

  const handleCopyPortfolioLink = () => {
    soundEngine.playClick(true);
    navigator.clipboard?.writeText(OPERATOR_PROFILE.channels.portfolio).catch(() => {});
    spatialState.showToast(copy.copiedToast);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden select-none">
      {/* =====================================================================
          CHAMBER 01 (0% – 20%): MONOLITH GENESIS (HERO)
          ===================================================================== */}
      <section
        ref={c1Ref}
        className="spatial-layer absolute inset-0 flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-20 pb-16 sm:pb-12"
      >
        <div ref={c1LeftRef} className="spatial-layer max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-2 rounded-full monolith-glass px-3 py-1 font-mono text-[10px] tracking-[0.2em] theme-secondary">
              <Sparkles className="w-3 h-3 theme-primary" />
              {copy.chamber01Tag}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00DFC8]/15 border border-[#00DFC8]/40 px-2.5 py-1 font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#00DFC8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00DFC8]" />
              {OPERATOR_PROFILE.availability[locale]}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-[68px] font-bold tracking-[-0.035em] leading-[0.94] theme-ink">
            ACHMAD
            <br />
            TAUFIQURRACHMAN
            <span className="theme-primary"> // OPEK</span>
          </h1>
        </div>

        <div
          ref={c1RightRef}
          className="spatial-layer flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="monolith-glass rounded-2xl px-4 py-3 max-w-sm">
            <div className="font-mono text-[10px] font-bold tracking-[0.18em] theme-primary">
              {OPERATOR_PROFILE.role[locale].toUpperCase()}
            </div>
            <p className="font-mono text-[10.5px] theme-ink-soft mt-1 leading-relaxed">
              {copy.chamber01Hint}
            </p>
          </div>

          <MagneticWrapper strength={0.32} className="pointer-events-auto self-start sm:self-end">
            <button
              type="button"
              data-cursor="FLY TO"
              onClick={() => {
                soundEngine.playClick(true);
                spatialState.triggerPostPulse(0.85);
                spatialState.scrollToProgress?.(0.31);
              }}
              onMouseEnter={() => soundEngine.playHoverChime(1.08)}
              className="inline-flex items-center gap-2.5 rounded-full monolith-glass-gold px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.2em] theme-ink hover:border-[var(--theme-primary)] transition-colors cursor-pointer"
            >
              <span>{copy.enterDissection}</span>
              <ArrowDown className="w-3.5 h-3.5 theme-primary float-cue" />
            </button>
          </MagneticWrapper>
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 02 (20% – 42%): OPTICAL DISSECTION & OPERATOR TELEMETRY
          ===================================================================== */}
      <section
        ref={c2Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col justify-end md:justify-center items-center px-3.5 sm:px-10 lg:px-14 pt-16 pb-16 sm:pb-10"
      >
        {/* DESKTOP EDITORIAL SPLIT PANELS (>= 768px) */}
        <div className="hidden md:grid w-full max-w-[1460px] grid-cols-12 gap-6 items-center">
          <div
            ref={c2CardARef}
            className="spatial-layer col-span-4 monolith-glass-gold rounded-2xl p-4 lg:p-5 pointer-events-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--theme-glass-border)]">
              <span className="font-mono text-[9.5px] font-bold tracking-[0.2em] theme-primary">
                {copy.operatorHeader}
              </span>
              <span className="font-mono text-[9.5px] theme-secondary tabular-nums">16.07.2009</span>
            </div>

            {/* Natural-Color Profile Portrait + Identity */}
            <div className="mt-3 flex items-center gap-3">
              <ProfilePortrait size="md" />
              <div className="min-w-0">
                <h2 className="font-display text-base lg:text-lg font-bold tracking-tight theme-ink leading-tight">
                  {OPERATOR_PROFILE.fullName}
                </h2>
                <div className="font-mono text-[10.5px] theme-secondary font-semibold mt-0.5">
                  {OPERATOR_PROFILE.moniker} · {OPERATOR_PROFILE.birthDate[locale]}
                </div>
              </div>
            </div>

            <div className="mt-2.5 space-y-2 font-mono text-[10.5px] theme-ink-soft">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 theme-primary shrink-0 mt-0.5" />
                <span>
                  {OPERATOR_PROFILE.location}{' '}
                  <span className="theme-secondary">({OPERATOR_PROFILE.coordinates})</span>
                </span>
              </div>
              <div className="rounded-xl theme-chip p-2.5 space-y-1">
                <div className="text-[9.5px] font-bold tracking-[0.16em] theme-secondary">
                  SMAN 1 GIRI BANYUWANGI
                </div>
                <p className="text-[10.5px] leading-relaxed">
                  Class <strong className="theme-ink">XI-2 Saintek (Arca Nova)</strong> ·{' '}
                  <span className="theme-primary font-semibold">Rank #1 Grade 10</span> (Sem 1 &amp; 2) · Class Secretary 1
                </p>
                <p className="text-[9.5px] theme-ink-dim">
                  Guest Star Coordinator — <strong className="theme-ink">AVELORA GPGNSS XLI &amp; Dies Natalis ke-53</strong> (hospitality, logistics, sponsorship &amp; MoU)
                </p>
              </div>

              {/* Live /api/github Telemetry Strip */}
              <a
                href={OPERATOR_PROFILE.channels.github}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                onClick={() => soundEngine.playClick(true)}
                className="flex items-center justify-between gap-2 rounded-xl theme-chip hover:border-[var(--theme-primary)] px-3 py-2 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <GitHubIcon className="w-3.5 h-3.5 theme-primary shrink-0" />
                  <span className="text-[10px] font-bold theme-ink truncate">
                    @{github?.login || 'OrangUwU'} · {github?.publicRepos ?? '—'} REPOS
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[10px] tabular-nums">
                  <span className="inline-flex items-center gap-1 theme-secondary font-bold">
                    <Star className="w-3 h-3" /> {github?.totalStars ?? '—'}
                  </span>
                  <span className="text-[9px] theme-primary font-bold">
                    {github?.topLanguages.slice(0, 2).join(' · ') || 'TS · GLSL'}
                  </span>
                </div>
              </a>
            </div>
          </div>

          <div className="col-span-4" />

          {/* Right Floating Glassmorphic Honors & Research Panel */}
          <div
            ref={c2CardBRef}
            className="spatial-layer col-span-4 monolith-glass rounded-2xl p-4 lg:p-5 pointer-events-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--theme-glass-border)]">
              <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.2em] theme-secondary">
                <Award className="w-3.5 h-3.5 theme-primary" />
                {copy.honorsHeader}
              </span>
              <Link
                href="/cv"
                data-cursor="OPEN ↗"
                className="font-mono text-[9px] font-bold theme-primary hover:underline"
              >
                /CV →
              </Link>
            </div>

            <div className="mt-2.5 space-y-2 font-mono">
              {RESEARCH_AND_HONORS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl theme-chip hover:border-[var(--theme-primary)] p-2 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold theme-ink leading-snug">
                      {item.title[locale]}
                    </span>
                    <span className="shrink-0 rounded bg-[var(--theme-primary)]/18 border border-[var(--theme-primary)]/40 px-1.5 py-0.5 text-[8px] font-bold theme-primary">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[9px] theme-ink-dim mt-0.5 leading-snug">
                    {item.detail[locale]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MOBILE PORTRAIT (< 768px): Compact Swipeable Bottom Sheet leaving 3D Explosion Clear */}
        <div
          onTouchStart={(e) => {
            mobileSwipeX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (mobileSwipeX.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? mobileSwipeX.current) - mobileSwipeX.current;
            mobileSwipeX.current = null;
            if (Math.abs(dx) > 36) cycleMobileC2Tab(dx < 0 ? 1 : -1);
          }}
          className="md:hidden w-full max-w-md monolith-glass-gold rounded-2xl p-3.5 pointer-events-auto"
        >
          <div className="flex items-center justify-between gap-1 mb-2.5 pb-2 border-b border-[var(--theme-glass-border)]">
            {(['identity', 'honors', 'github'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  soundEngine.playClick(false);
                  setMobileC2Tab(t);
                }}
                className={`flex-1 rounded-full py-1 font-mono text-[9px] font-bold tracking-widest uppercase cursor-pointer transition-colors ${
                  mobileC2Tab === t ? 'text-[#070709]' : 'theme-ink-dim'
                }`}
                style={{
                  backgroundColor: mobileC2Tab === t ? 'var(--theme-primary)' : 'transparent',
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {mobileC2Tab === 'identity' && (
            <div className="flex items-center gap-3 font-mono text-[10px]">
              <ProfilePortrait size="sm" />
              <div className="min-w-0 space-y-0.5">
                <div className="font-display text-sm font-bold theme-ink truncate">
                  {OPERATOR_PROFILE.fullName}
                </div>
                <p className="theme-ink-soft leading-snug">
                  SMAN 1 Giri (XI-2 Saintek Arca Nova, Rank #1 Grade 10) · Guest Star Coord AVELORA GPGNSS XLI &amp; Dies Natalis 53.
                </p>
              </div>
            </div>
          )}

          {mobileC2Tab === 'honors' && (
            <div className="font-mono text-[10px] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold theme-ink truncate">OPSI &amp; SMA Jatim 2026</span>
                <span className="theme-primary font-bold shrink-0">LEAD RESEARCHER</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold theme-ink truncate">IMPACT FIKKIA &amp; IEFC 2026</span>
                <span className="theme-secondary font-bold shrink-0">FIELD + ARCH</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold theme-ink truncate">English Olympiad 2025</span>
                <span className="theme-primary font-bold shrink-0">90 (#6) · 87 FIN</span>
              </div>
            </div>
          )}

          {mobileC2Tab === 'github' && (
            <div className="font-mono text-[10px] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold theme-ink">
                  <GitHubIcon className="w-3.5 h-3.5 theme-primary" />
                  @{github?.login || 'OrangUwU'}
                </span>
                <span className="theme-secondary font-bold">
                  {github?.publicRepos ?? 18} REPOS · {github?.totalStars ?? 32} ★
                </span>
              </div>
              <div className="theme-ink-soft">
                Stack: {(github?.topLanguages || ['TypeScript', 'GLSL', 'JavaScript']).join(' · ')}
              </div>
              <div className="theme-ink-dim text-[9px]">
                Latest: {github?.latestRepo || 'PORTFOLIO-OPEK'} · Swipe tabs ←→
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 03 (42% – 68%): MT. IJEN 3D CALDERA & LIVE WEATHER + 4 PRESETS
          ===================================================================== */}
      <section
        ref={c3Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col justify-between px-4 sm:px-10 lg:px-14 pt-20 pb-20 sm:pb-10"
      >
        <div
          ref={c3TitleRef}
          className="max-w-lg monolith-glass rounded-2xl p-3.5 sm:p-4 will-change-transform"
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-[0.18em]">
            <span className="inline-flex items-center gap-1.5 theme-primary">
              <Compass className="w-3.5 h-3.5" />
              {copy.chamber03Tag}
            </span>
            <span className="theme-secondary tabular-nums">
              {weather ? `${weather.ijen.tempC}°C · ${weather.ijen.condition}` : '2,386M ASL'}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold theme-ink mt-1">
            {copy.chamber03Title}
            <span className="theme-secondary"> · 2,386m ASL</span>
          </h2>
          <p className="hidden sm:block font-mono text-[10.5px] theme-ink-soft mt-1 leading-relaxed">
            {copy.chamber03Hint}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5 font-mono text-[9.5px] sm:text-[10px]">
            <div className="monolith-glass rounded-xl px-3 py-1.5 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 theme-primary" />
              <span>
                LAKE <strong className="theme-secondary">pH 0.28</strong>
              </span>
            </div>
            {weather && (
              <>
                <div className="monolith-glass rounded-xl px-3 py-1.5 flex items-center gap-1.5 tabular-nums">
                  <Wind className="w-3.5 h-3.5 theme-primary" />
                  <span>{weather.ijen.windKmh} km/h</span>
                </div>
                <div className="hidden sm:flex monolith-glass rounded-xl px-3 py-1.5 items-center gap-1.5 tabular-nums">
                  <Droplets className="w-3.5 h-3.5 theme-secondary" />
                  <span>RH {weather.ijen.humidityPct}%</span>
                </div>
              </>
            )}
            <a
              href={OPERATOR_PROFILE.channels.smartWaste}
              target="_blank"
              rel="noreferrer"
              data-cursor="OPEN ↗"
              onClick={() => soundEngine.playClick(true)}
              className="pointer-events-auto monolith-glass-gold rounded-xl px-3 py-1.5 flex items-center gap-1.5 hover:border-[var(--theme-primary)] transition-colors"
            >
              <span className="theme-secondary font-bold">waste.ijencare.my.id</span>
              <ExternalLink className="w-3 h-3 theme-primary" />
            </a>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            {IJEN_PRESET_BUTTONS.map((btn) => {
              const active = ijenPreset === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  data-cursor="FLY TO"
                  onClick={() => {
                    soundEngine.playClick(true);
                    spatialState.setIjenPreset(btn.id);
                  }}
                  className={`rounded-full px-2.5 sm:px-3 py-1.5 inline-flex items-center gap-1 font-mono text-[9px] sm:text-[9.5px] font-bold tracking-wider transition-all cursor-pointer ${
                    active ? 'text-[#070709]' : 'monolith-glass theme-ink-soft hover:theme-primary'
                  }`}
                  style={{
                    backgroundColor: active ? 'var(--theme-primary)' : undefined,
                  }}
                >
                  <Navigation className="w-3 h-3" />
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 04 (68% – 88%): 3D PROJECT ALCOVES
          ===================================================================== */}
      <section
        ref={c4Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col justify-between px-4 sm:px-10 lg:px-14 pt-20 pb-20 sm:pb-10"
      >
        <div ref={c4TitleRef} className="flex flex-wrap items-start justify-between gap-3 will-change-transform">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full monolith-glass px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] theme-secondary">
              <Layers className="w-3.5 h-3.5 theme-primary" />
              04 // {ARTIFACT_PROJECTS[galleryIndex]?.alcoveMoodLabel || 'PROJECT ALCOVES'}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold theme-ink mt-2">
              {copy.chamber04Title}
            </h2>
            <p className="font-mono text-[10.5px] theme-ink-soft mt-1">{copy.chamber04Hint}</p>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 monolith-glass rounded-full p-1">
            <button
              type="button"
              data-cursor="PREV"
              onClick={() => {
                soundEngine.playClick(false);
                spatialState.stepGallery(-1);
              }}
              aria-label="Previous 3D Alcove"
              className="w-8 h-8 rounded-full theme-chip hover:border-[var(--theme-primary)] flex items-center justify-center theme-ink cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-[10px] font-bold tracking-widest px-2 theme-secondary tabular-nums">
              0{galleryIndex + 1} / 0{ARTIFACT_PROJECTS.length}
            </span>
            <button
              type="button"
              data-cursor="NEXT"
              onClick={() => {
                soundEngine.playClick(false);
                spatialState.stepGallery(1);
              }}
              aria-label="Next 3D Alcove"
              className="w-8 h-8 rounded-full theme-chip hover:border-[var(--theme-primary)] flex items-center justify-center theme-ink cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="pointer-events-auto grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 max-w-4xl">
          {ARTIFACT_PROJECTS.map((proj, idx) => {
            const active = idx === galleryIndex;
            return (
              <MagneticWrapper key={proj.id} strength={0.2}>
                <button
                  type="button"
                  data-cursor="OPEN ↗"
                  onMouseEnter={() => {
                    spatialState.setHoveredProject(proj.id);
                    soundEngine.playHoverChime(0.92 + idx * 0.11);
                  }}
                  onMouseLeave={() => {
                    if (spatialState.hoveredProjectId === proj.id) {
                      spatialState.setHoveredProject(null);
                    }
                  }}
                  onClick={() => {
                    soundEngine.playClick(true);
                    spatialState.triggerPostPulse(0.85);
                    spatialState.setGalleryIndex(idx, true);
                    spatialState.setSelectedProject(proj.id);
                  }}
                  className={`group w-full rounded-xl p-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'monolith-glass-gold border-[var(--theme-primary)]'
                      : 'monolith-glass hover:border-[var(--theme-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-[0.16em]">
                    <span style={{ color: proj.accent }}>{proj.code.split(' / ')[0]}</span>
                    <span className="theme-ink-dim group-hover:theme-primary transition-colors">
                      {active ? 'ACTIVE →' : 'OPEN →'}
                    </span>
                  </div>
                  <div className="font-display text-xs sm:text-sm font-bold theme-ink mt-1 truncate">
                    {proj.shortTitle}
                  </div>
                  <div className="font-mono text-[9px] theme-ink-dim truncate mt-0.5">
                    {proj.category}
                  </div>
                </button>
              </MagneticWrapper>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 05 (88% – 100%): SIGNAL BEACON, QR CARD & FUNCTIONAL FOOTER
          ===================================================================== */}
      <section
        ref={c5Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col items-center justify-between px-4 sm:px-10 pt-20 pb-16 sm:pb-6 text-center"
      >
        <div ref={c5TitleRef} className="max-w-2xl will-change-transform">
          <div className="inline-flex items-center gap-2 rounded-full monolith-glass-gold px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.2em] theme-secondary">
            <span className="h-2 w-2 rounded-full bg-[#00DFC8]" />
            {copy.chamber05Tag} · {OPERATOR_PROFILE.availability[locale]}
          </div>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight theme-ink mt-3">
            {copy.chamber05Title}
          </h2>
          <p className="font-mono text-xs theme-ink-soft mt-2 max-w-lg mx-auto leading-relaxed">
            {copy.chamber05Sub}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-3 w-full max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
            <MagneticWrapper strength={0.2}>
              <a
                href={OPERATOR_PROFILE.channels.github}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                onMouseEnter={() => soundEngine.playHoverChime(1.0)}
                onClick={() => soundEngine.playClick(true)}
                className="monolith-glass-gold hover:border-[var(--theme-primary)] rounded-2xl px-4 py-3 flex items-center justify-between gap-2 transition-all group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <GitHubIcon className="w-4 h-4 theme-primary shrink-0" />
                  <div>
                    <div className="font-mono text-[9px] theme-secondary tracking-widest">GITHUB</div>
                    <div className="font-display text-sm font-bold theme-ink">@OrangUwU</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 theme-ink-dim group-hover:theme-primary" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper strength={0.2}>
              <a
                href={OPERATOR_PROFILE.channels.instagram}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                onMouseEnter={() => soundEngine.playHoverChime(1.12)}
                onClick={() => soundEngine.playClick(true)}
                className="monolith-glass-gold hover:border-[var(--theme-primary)] rounded-2xl px-4 py-3 flex items-center justify-between gap-2 transition-all group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <InstagramIcon className="w-4 h-4 theme-secondary shrink-0" />
                  <div>
                    <div className="font-mono text-[9px] theme-secondary tracking-widest">INSTAGRAM</div>
                    <div className="font-display text-sm font-bold theme-ink">@okayopek</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 theme-ink-dim group-hover:theme-primary" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper strength={0.2}>
              <a
                href={OPERATOR_PROFILE.channels.portfolio}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                onMouseEnter={() => soundEngine.playHoverChime(1.24)}
                onClick={() => soundEngine.playClick(true)}
                className="monolith-glass-gold hover:border-[var(--theme-primary)] rounded-2xl px-4 py-3 flex items-center justify-between gap-2 transition-all group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <Globe className="w-4 h-4 theme-ink shrink-0" />
                  <div>
                    <div className="font-mono text-[9px] theme-secondary tracking-widest">PORTFOLIO</div>
                    <div className="font-display text-xs font-bold theme-ink">portfolioopek.vercel.app</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 theme-ink-dim group-hover:theme-primary" />
              </a>
            </MagneticWrapper>
          </div>

          {/* Direct Action Row: QR Namecard + Copy Link + /cv + Back To Top */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              data-cursor="QR CARD"
              onClick={() => {
                soundEngine.playClick(true);
                spatialState.setQrModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full monolith-glass-gold hover:border-[var(--theme-primary)] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] theme-ink cursor-pointer transition-colors"
            >
              <QrCode className="w-3.5 h-3.5 theme-primary" />
              {copy.qrCardBtn}
            </button>

            <button
              type="button"
              data-cursor="COPY"
              onClick={handleCopyPortfolioLink}
              className="inline-flex items-center gap-1.5 rounded-full monolith-glass hover:border-[var(--theme-primary)] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] theme-ink cursor-pointer transition-colors"
            >
              <Copy className="w-3.5 h-3.5 theme-secondary" />
              {copy.copyLinkBtn}
            </button>

            <Link
              href="/cv"
              data-cursor="OPEN ↗"
              className="inline-flex items-center gap-1.5 rounded-full monolith-glass hover:border-[var(--theme-primary)] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] theme-ink transition-colors"
            >
              <FileText className="w-3.5 h-3.5 theme-primary" />
              {copy.openCvBtn}
            </Link>

            <button
              type="button"
              data-cursor="FLY TO"
              onClick={() => {
                soundEngine.playChamberSweep(0);
                spatialState.triggerPostPulse(1.0);
                spatialState.scrollToProgress?.(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-full text-[#070709] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.18em] shadow-[0_0_24px_rgba(255,77,0,0.4)] cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            >
              <ArrowUp className="w-3.5 h-3.5" />
              [{copy.replayOrbit}]
            </button>
          </div>

          {/* Clean Functional Footer Bar */}
          <footer className="w-full mt-1 pt-2.5 border-t border-[var(--theme-glass-border)] flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] theme-ink-dim">
            <span>© {new Date().getFullYear()} ACHMAD TAUFIQUR RACHMAN · BANYUWANGI, ID</span>
            <div className="flex items-center gap-3.5">
              <a href={OPERATOR_PROFILE.channels.github} target="_blank" rel="noreferrer" className="hover:theme-primary">
                @OrangUwU
              </a>
              <a href={OPERATOR_PROFILE.channels.instagram} target="_blank" rel="noreferrer" className="hover:theme-primary">
                @okayopek
              </a>
              <Link href="/cv" className="hover:theme-primary font-bold">
                /cv
              </Link>
              <button
                type="button"
                onClick={() => spatialState.scrollToProgress?.(0)}
                className="theme-primary font-bold cursor-pointer"
              >
                [BACK TO TOP ↑]
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
