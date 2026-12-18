'use client';

import { useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Compass,
  ExternalLink,
  Flame,
  Globe,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ARTIFACT_PROJECTS, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';
import MagneticWrapper from '@/components/MagneticButton';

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

export default function HudOverlay() {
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

  // Continuous 60-120 FPS 3D perspective + smoothVelocity kinetic skewY via direct DOM refs (zero React re-renders)
  useEffect(() => {
    let rafId = 0;

    const updateSpatialHud = () => {
      rafId = window.requestAnimationFrame(updateSpatialHud);
      const p = spatialState.scrollProgress;
      const px = spatialState.pointerNdcX;
      const py = spatialState.pointerNdcY;
      // Subtle GPU kinetic skewY coupled directly to smooth Lenis velocity
      const velSkew = Math.max(-5.5, Math.min(5.5, spatialState.smoothVelocity * 2.8));
      const velShiftY = Math.max(-18, Math.min(18, -spatialState.smoothVelocity * 9.5));

      // CHAMBER 01 (0% -> 20%): Hero Monolith Genesis splitting & orbiting in 3D depth
      if (c1Ref.current) {
        const alpha = smoothBand(p, -0.05, 0.0, 0.11, 0.21);
        const split = Math.min(1, p / 0.19);
        c1Ref.current.style.opacity = alpha.toFixed(3);
        c1Ref.current.style.visibility = alpha > 0.06 ? 'visible' : 'hidden';

        if (c1LeftRef.current) {
          c1LeftRef.current.style.transform = `perspective(1200px) translate3d(${(-split * 124 - px * 14).toFixed(1)}px, ${(-split * 28 + py * 8 + velShiftY).toFixed(1)}px, ${(split * 95).toFixed(1)}px) rotateY(${(split * 24 + px * 6).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg) skewY(${velSkew.toFixed(2)}deg)`;
        }
        if (c1RightRef.current) {
          c1RightRef.current.style.transform = `perspective(1200px) translate3d(${(split * 124 - px * 10).toFixed(1)}px, ${(split * 32 + py * 8 + velShiftY * 0.6).toFixed(1)}px, ${(split * 65).toFixed(1)}px) rotateY(${(-split * 22 + px * 6).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg)`;
        }
      }

      // CHAMBER 02 (20% -> 42%): Optical Dissection & Operator Telemetry Glass Panels
      if (c2Ref.current) {
        const alpha = smoothBand(p, 0.17, 0.25, 0.37, 0.44);
        const local = (p - 0.305) / 0.12;
        c2Ref.current.style.opacity = alpha.toFixed(3);
        c2Ref.current.style.visibility = alpha > 0.06 ? 'visible' : 'hidden';

        if (c2CardARef.current) {
          c2CardARef.current.style.transform = `perspective(1200px) translate3d(${(-local * 26).toFixed(1)}px, ${(-local * 24 + velShiftY * 0.7).toFixed(1)}px, 0px) rotateY(${(9 + px * 5).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg) skewY(${(velSkew * 0.55).toFixed(2)}deg)`;
        }
        if (c2CardBRef.current) {
          c2CardBRef.current.style.transform = `perspective(1200px) translate3d(${(local * 26).toFixed(1)}px, ${(local * 18 + velShiftY * 0.7).toFixed(1)}px, 0px) rotateY(${(-9 + px * 5).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg) skewY(${(-velSkew * 0.55).toFixed(2)}deg)`;
        }
      }

      // CHAMBER 03 (42% -> 68%): Mt. Ijen 3D Caldera & Geospatial Twin Telemetry
      if (c3Ref.current) {
        const alpha = smoothBand(p, 0.4, 0.48, 0.63, 0.7);
        const local = (p - 0.55) / 0.14;
        c3Ref.current.style.opacity = alpha.toFixed(3);
        c3Ref.current.style.visibility = alpha > 0.06 ? 'visible' : 'hidden';
        c3Ref.current.style.transform = `perspective(1200px) translate3d(${(-px * 12).toFixed(1)}px, ${(-local * 28).toFixed(1)}px, 0px) rotateX(${(3 - py * 4).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`;
        if (c3TitleRef.current) {
          c3TitleRef.current.style.transform = `translate3d(0px, ${velShiftY.toFixed(1)}px, 0px) skewY(${(velSkew * 0.75).toFixed(2)}deg)`;
        }
      }

      // CHAMBER 04 (68% -> 88%): Architectural Artifacts Interactive Portal Bar (keeps center 3D slabs clickable!)
      if (c4Ref.current) {
        const alpha = smoothBand(p, 0.66, 0.73, 0.84, 0.9);
        const local = (p - 0.78) / 0.11;
        c4Ref.current.style.opacity = alpha.toFixed(3);
        c4Ref.current.style.visibility = alpha > 0.06 ? 'visible' : 'hidden';
        c4Ref.current.style.transform = `perspective(1200px) translate3d(0px, ${(-local * 22).toFixed(1)}px, 0px) rotateX(${(-py * 3).toFixed(2)}deg)`;
        if (c4TitleRef.current) {
          c4TitleRef.current.style.transform = `translate3d(0px, ${velShiftY.toFixed(1)}px, 0px) skewY(${(velSkew * 0.85).toFixed(2)}deg)`;
        }
      }

      // CHAMBER 05 (88% -> 100%): Zenith Signal Beacon & Direct Contact Portals
      if (c5Ref.current) {
        const alpha = smoothBand(p, 0.86, 0.92, 1.05, 1.15);
        const enterLift = (1 - alpha) * 44;
        c5Ref.current.style.opacity = alpha.toFixed(3);
        c5Ref.current.style.visibility = alpha > 0.06 ? 'visible' : 'hidden';
        c5Ref.current.style.transform = `perspective(1200px) translate3d(0px, ${enterLift.toFixed(1)}px, 0px) rotateX(${((1 - alpha) * 14 - py * 3).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`;
        if (c5TitleRef.current) {
          c5TitleRef.current.style.transform = `translate3d(0px, ${velShiftY.toFixed(1)}px, 0px) skewY(${(velSkew * 0.7).toFixed(2)}deg)`;
        }
      }
    };

    rafId = window.requestAnimationFrame(updateSpatialHud);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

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
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#070709]/65 px-3 py-1 font-mono text-[10px] tracking-[0.22em] text-[#D4AF37] mb-4">
            <Sparkles className="w-3 h-3 text-[#FF4D00]" />
            CHAMBER 01 // MONOLITH GENESIS v2.0
          </div>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-[-0.03em] leading-[0.94] text-[#E8E6E1]">
            ACHMAD
            <br />
            TAUFIQURRACHMAN
            <span className="text-[#FF4D00]"> // OPEK</span>
          </h1>
        </div>

        <div
          ref={c1RightRef}
          className="spatial-layer flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="monolith-glass rounded-2xl px-4 py-3 max-w-md">
            <div className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#FF4D00]">
              SPATIAL &amp; FULL-STACK ARCHITECT
            </div>
            <p className="font-mono text-[11px] text-[#E8E6E1]/75 mt-1 leading-relaxed">
              WebGL Shader Craft · Real-Time Geospatial Telemetry · Interactive Systems Architecture from Banyuwangi, Indonesia.
            </p>
          </div>

          <MagneticWrapper strength={0.32} className="pointer-events-auto self-start sm:self-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(true);
                spatialState.triggerPostPulse(0.85);
                spatialState.scrollToProgress?.(0.31);
              }}
              onMouseEnter={() => soundEngine.playHoverChime(1.08)}
              className="inline-flex items-center gap-2.5 rounded-full monolith-glass-gold px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#E8E6E1] hover:border-[#FF4D00] transition-colors cursor-pointer"
            >
              <span>SCROLL TO DISSECT</span>
              <ArrowDown className="w-3.5 h-3.5 text-[#FF4D00] float-cue" />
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
        className="spatial-layer absolute inset-0 flex items-center justify-center px-4 sm:px-10 lg:px-14 pt-16 pb-16 sm:pb-10"
      >
        <div className="w-full max-w-[1380px] grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          {/* Left Floating Glassmorphic Operator Identity Panel */}
          <div
            ref={c2CardARef}
            className="spatial-layer lg:col-span-5 monolith-glass-gold rounded-2xl p-4 sm:p-6 pointer-events-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D4AF37]/20">
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF4D00]">
                02 // OPERATOR TELEMETRY
              </span>
              <span className="font-mono text-[10px] text-[#D4AF37] tabular-nums">
                16.07.2009
              </span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#E8E6E1] mt-3">
              Achmad Taufiqur Rachman
              <span className="block font-mono text-xs text-[#D4AF37] font-semibold mt-1">
                TAUFIQ // OPEK
              </span>
            </h2>

            <div className="mt-3 space-y-2 font-mono text-[11px] text-[#E8E6E1]/82">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FF4D00] shrink-0 mt-0.5" />
                <span>
                  Born July 16, 2009 · Banyuwangi, East Java{' '}
                  <span className="text-[#D4AF37]">(-8.2162°, 114.3725°)</span>
                </span>
              </div>
              <div className="rounded-xl bg-[#070709]/65 border border-[#E8E6E1]/10 p-3 space-y-1">
                <div className="text-[10px] font-bold tracking-[0.16em] text-[#D4AF37]">
                  SMAN 1 GIRI BANYUWANGI
                </div>
                <p className="text-[11px] leading-relaxed text-[#E8E6E1]/85">
                  Class <strong className="text-[#E8E6E1]">XI-2 Saintek (Arcanova)</strong> ·{' '}
                  <span className="text-[#FF4D00] font-semibold">Rank #1 Grade 10</span> (Semester 1 &amp; 2) · Class Secretary 1
                </p>
                <p className="text-[10px] text-[#E8E6E1]/70">
                  Guest Star Coordinator — <strong className="text-[#E8E6E1]">AVELORA GPGNSS XLI &amp; Dies Natalis ke-53</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-2" />

          {/* Right Floating Glassmorphic Honors & Research Panel */}
          <div
            ref={c2CardBRef}
            className="spatial-layer lg:col-span-5 monolith-glass rounded-2xl p-4 sm:p-6 pointer-events-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8E6E1]/12">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#D4AF37]">
                <Award className="w-3.5 h-3.5 text-[#FF4D00]" />
                HONORS &amp; RESEARCH MATRIX
              </span>
              <span className="font-mono text-[9px] text-[#E8E6E1]/55">12 CAD + 4 SAT</span>
            </div>

            <div className="mt-3 space-y-2.5 font-mono">
              {[
                {
                  badge: 'OPSI 2026',
                  title: 'Lead Researcher — OPSI & SMA Jatim Awards 2026',
                  sub: 'Kawah Ijen Inclusive Geotourism Architecture',
                },
                {
                  badge: 'IMPACT 2026',
                  title: 'IMPACT 2026 Researcher · IEFC 2026 Systems Architect',
                  sub: 'Geopark telemetry & full-stack resilient routing systems',
                },
                {
                  badge: '90/100 · #6',
                  title: 'National English Olympiad 2025 Winner',
                  sub: '6th Place National Distinction (Score 90/100)',
                },
              ].map((item) => (
                <div
                  key={item.badge}
                  className="rounded-xl bg-[#070709]/65 border border-[#E8E6E1]/10 hover:border-[#FF4D00]/50 p-2.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#E8E6E1]">{item.title}</span>
                    <span className="shrink-0 rounded bg-[#FF4D00]/18 border border-[#FF4D00]/40 px-1.5 py-0.5 text-[9px] font-bold text-[#FF4D00]">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#E8E6E1]/68 mt-0.5">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 03 (42% – 68%): MT. IJEN 3D CALDERA & GEOSPATIAL TWIN
          ===================================================================== */}
      <section
        ref={c3Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-20 pb-20 sm:pb-12"
      >
        <div ref={c3TitleRef} className="max-w-xl monolith-glass rounded-2xl p-4 sm:p-5 will-change-transform">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em] text-[#00DFC8]">
            <Compass className="w-3.5 h-3.5 text-[#FF4D00]" />
            03 // MT. IJEN VOLUMETRIC CALDERA &amp; SONAR TWIN
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#E8E6E1] mt-1.5">
            Kawah Ijen Elevation Twin
            <span className="text-[#D4AF37]"> · 2,386m ASL</span>
          </h2>
          <p className="font-mono text-[11px] text-[#E8E6E1]/78 mt-2 leading-relaxed">
            Volumetric sulfur vapor plume, live 3D radar contour sweep, and active telemetry packets routing <strong className="text-[#FF4D00]">IJEN-CARE</strong> mobility &amp; <strong className="text-[#D4AF37]">Smart-Node Logistics</strong> DVRP fleets.
          </p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap gap-2 font-mono text-[10px]">
            <div className="monolith-glass rounded-xl px-3.5 py-2 flex items-center gap-2">
              <Flame className="w-3.5 h-3.5 text-[#FF4D00]" />
              <span>
                CRATER LAKE <strong className="text-[#00DFC8]">pH 0.28</strong>
              </span>
            </div>
            <div className="monolith-glass rounded-xl px-3.5 py-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#FF4D00]" />
              <span>IJEN-CARE PACKET STREAM</span>
            </div>
            <MagneticWrapper strength={0.25} className="pointer-events-auto">
              <a
                href="https://waste.ijencare.my.id"
                target="_blank"
                rel="noreferrer"
                onClick={() => soundEngine.playClick(true)}
                onMouseEnter={() => soundEngine.playHoverChime(1.15)}
                className="monolith-glass-gold rounded-xl px-3.5 py-2 flex items-center gap-2 hover:border-[#FF4D00] transition-colors"
              >
                <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                <span className="text-[#D4AF37] font-bold">waste.ijencare.my.id</span>
                <ExternalLink className="w-3 h-3 text-[#FF4D00]" />
              </a>
            </MagneticWrapper>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 04 (68% – 88%): ARCHITECTURAL ARTIFACTS GALLERY
          ===================================================================== */}
      <section
        ref={c4Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-20 pb-20 sm:pb-10"
      >
        <div ref={c4TitleRef} className="max-w-lg will-change-transform">
          <div className="inline-flex items-center gap-2 rounded-full monolith-glass px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[#D4AF37]">
            <Layers className="w-3.5 h-3.5 text-[#FF4D00]" />
            04 // ARCHITECTURAL ARTIFACTS GALLERY
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#E8E6E1] mt-2">
            Holographic Project Portals
          </h2>
          <p className="font-mono text-[11px] text-[#E8E6E1]/72 mt-1">
            Hover any 3D glass monolith slab to lock magnetic focus &amp; laser edge framing — click to inspect dossier.
          </p>
        </div>

        {/* Magnetic Interactive 4-Portal Quick Selector Dock */}
        <div className="pointer-events-auto grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 max-w-4xl">
          {ARTIFACT_PROJECTS.map((proj, idx) => (
            <MagneticWrapper key={proj.id} strength={0.2}>
              <button
                type="button"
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
                  spatialState.setSelectedProject(proj.id);
                }}
                className="group w-full monolith-glass hover:border-[#FF4D00]/85 rounded-xl p-3 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-[0.16em]">
                  <span style={{ color: proj.accent }}>{proj.code.split(' / ')[0]}</span>
                  <span className="text-[#E8E6E1]/45 group-hover:text-[#FF4D00] transition-colors">
                    OPEN →
                  </span>
                </div>
                <div className="font-display text-xs sm:text-sm font-bold text-[#E8E6E1] mt-1 truncate">
                  {proj.shortTitle}
                </div>
                <div className="font-mono text-[9px] text-[#E8E6E1]/60 truncate mt-0.5">
                  {proj.category}
                </div>
              </button>
            </MagneticWrapper>
          ))}
        </div>
      </section>

      {/* =====================================================================
          CHAMBER 05 (88% – 100%): TRANSMISSION & SIGNAL BEACON
          ===================================================================== */}
      <section
        ref={c5Ref}
        style={{ opacity: 0, visibility: 'hidden' }}
        className="spatial-layer absolute inset-0 flex flex-col items-center justify-between px-5 sm:px-10 pt-24 pb-20 sm:pb-12 text-center"
      >
        <div ref={c5TitleRef} className="max-w-2xl will-change-transform">
          <div className="inline-flex items-center gap-2 rounded-full monolith-glass-gold px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.22em] text-[#D4AF37]">
            <span className="h-2 w-2 rounded-full bg-[#FF4D00] pulse-solar" />
            05 // TRANSMISSION &amp; SIGNAL BEACON
          </div>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#E8E6E1] mt-3">
            Initiate Direct Signal
          </h2>
          <p className="font-mono text-xs text-[#E8E6E1]/75 mt-2 max-w-lg mx-auto leading-relaxed">
            Banyuwangi, East Java · Open for spatial web engineering, geospatial systems, research collaborations &amp; creative technology commissions.
          </p>
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-3 w-full max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
            <MagneticWrapper strength={0.22}>
              <a
                href="https://github.com/OrangUwU"
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => soundEngine.playHoverChime(1.0)}
                onClick={() => soundEngine.playClick(true)}
                className="monolith-glass-gold hover:border-[#FF4D00] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2 transition-all group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <GitHubIcon className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <div>
                    <div className="font-mono text-[9px] text-[#D4AF37] tracking-widest">GITHUB</div>
                    <div className="font-display text-sm font-bold text-[#E8E6E1]">@OrangUwU</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#E8E6E1]/50 group-hover:text-[#FF4D00]" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper strength={0.22}>
              <a
                href="https://instagram.com/okayopek"
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => soundEngine.playHoverChime(1.12)}
                onClick={() => soundEngine.playClick(true)}
                className="monolith-glass-gold hover:border-[#FF4D00] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2 transition-all group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <InstagramIcon className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <div>
                    <div className="font-mono text-[9px] text-[#D4AF37] tracking-widest">INSTAGRAM</div>
                    <div className="font-display text-sm font-bold text-[#E8E6E1]">@okayopek</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#E8E6E1]/50 group-hover:text-[#FF4D00]" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper strength={0.22}>
              <a
                href="https://portfolioopek.vercel.app"
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => soundEngine.playHoverChime(1.24)}
                onClick={() => soundEngine.playClick(true)}
                className="monolith-glass-gold hover:border-[#FF4D00] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2 transition-all group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <Globe className="w-4 h-4 text-[#E8E6E1] shrink-0" />
                  <div>
                    <div className="font-mono text-[9px] text-[#D4AF37] tracking-widest">PORTFOLIO</div>
                    <div className="font-display text-xs font-bold text-[#E8E6E1]">portfolioopek.vercel.app</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#E8E6E1]/50 group-hover:text-[#FF4D00]" />
              </a>
            </MagneticWrapper>
          </div>

          <MagneticWrapper strength={0.34}>
            <button
              type="button"
              onClick={() => {
                soundEngine.playChamberSweep(0);
                spatialState.triggerPostPulse(1.0);
                spatialState.scrollToProgress?.(0);
              }}
              onMouseEnter={() => soundEngine.playHoverChime(1.35)}
              className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#FF4D00] hover:bg-[#ff5e18] text-[#070709] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.2em] shadow-[0_0_28px_rgba(255,77,0,0.45)] transition-all cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              [REPLAY ORBIT ↑]
            </button>
          </MagneticWrapper>
        </div>
      </section>
    </div>
  );
}
