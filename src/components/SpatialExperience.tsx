'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { CHAMBERS, getChamberIndex, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';
import TelemetryHud from '@/components/TelemetryHud';
import HudOverlay from '@/components/HudOverlay';
import SpatialCallouts from '@/components/SpatialCallouts';
import ProjectDossierDrawer from '@/components/ProjectDossierDrawer';
import CommandPalette from '@/components/CommandPalette';
import MagneticCursor from '@/components/MagneticCursor';
import BootShutter from '@/components/BootShutter';
import WebGLErrorBoundary from '@/components/WebGLErrorBoundary';

const SpatialWorld = dynamic(() => import('@/components/canvas/SpatialWorld'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#070709] text-[#E8E6E1] font-mono">
      <div className="w-10 h-10 rounded-full border border-[#FF4D00]/40 border-t-[#FF4D00] animate-spin mb-4" />
      <div className="text-[11px] font-bold tracking-[0.24em] text-[#D4AF37]">
        INITIALIZING OPEK // SPATIAL MONOLITH v4.0
      </div>
      <div className="text-[10px] tracking-[0.18em] text-[#E8E6E1]/45 mt-1">
        WEBGL2 · GLSL · POSTFX · LIVE TELEMETRY
      </div>
    </div>
  ),
});

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export default function SpatialExperience() {
  const perf = usePerformanceTier();
  const trackRef = useRef<HTMLDivElement>(null);

  // Master Lenis + GSAP ScrollTrigger (scrub: 0.8) continuous scroll timeline
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    });

    const onLenisScroll = (e: { velocity: number }) => {
      ScrollTrigger.update();
      spatialState.scrollVelocity = clamp(e.velocity * 0.045, -3.5, 3.5);
      // Scrolling while in Free-Orbit [INSPECT 3D] smoothly snaps back onto the spline!
      if (spatialState.inspectMode && Math.abs(e.velocity) > 0.35) {
        spatialState.setInspectMode(false);
      }
    };
    lenis.on('scroll', onLenisScroll);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
      spatialState.scrollVelocity *= 0.92;
      soundEngine.updateScrollModulation(spatialState.smoothVelocity, spatialState.scrollProgress);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const progressProxy = { value: 0 };
    const scrollTween = gsap.to(progressProxy, {
      value: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: trackRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        onUpdate: () => {
          const p = progressProxy.value;
          spatialState.scrollProgress = p;
          const nextChamber = getChamberIndex(p);
          if (nextChamber !== spatialState.activeChamber) {
            spatialState.setActiveChamber(nextChamber);
            soundEngine.playChamberSweep(nextChamber);
          }
        },
      },
    });

    spatialState.scrollToProgress = (targetProgress: number) => {
      const clamped = Math.max(0, Math.min(1, targetProgress));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      lenis.scrollTo(clamped * maxScroll, { duration: 1.5 });
    };

    const syncScrollLock = () => {
      if (spatialState.selectedProjectId || spatialState.commandPaletteOpen) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    const unsubDrawer = spatialState.subscribe('selectedProject', syncScrollLock);
    const unsubPalette = spatialState.subscribe('palette', syncScrollLock);

    return () => {
      unsubDrawer();
      unsubPalette();
      spatialState.scrollToProgress = null;
      scrollTween.scrollTrigger?.kill();
      scrollTween.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  // Global Pointer / Touch Tracking + Keyboard Shortcuts (Cmd+K, O, W, M, 1-5, Esc)
  useEffect(() => {
    const updatePointer = (clientX: number, clientY: number) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      spatialState.pointerNdcX = (clientX / w) * 2 - 1;
      spatialState.pointerNdcY = -((clientY / h) * 2 - 1);
      spatialState.pointerActive = true;
    };

    const onPointerMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      // Cmd+K / Ctrl+K opens/closes Spatial Command Palette globally
      if ((e.metaKey || e.ctrlKey) && key === 'k') {
        e.preventDefault();
        soundEngine.playClick(true);
        spatialState.toggleCommandPalette();
        return;
      }

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (spatialState.commandPaletteOpen) return;

      if (key === 'o') {
        soundEngine.playClick(true);
        spatialState.toggleInspectMode();
      } else if (key === 'w') {
        const next = spatialState.toggleWireframeMode();
        spatialState.triggerPostPulse(0.75);
        soundEngine.playWireframeToggle(next);
      } else if (key === 'm') {
        const next = soundEngine.toggle();
        spatialState.setAudioEnabled(next);
      } else if (key === 'escape') {
        if (spatialState.selectedProjectId) {
          soundEngine.playClick(false);
          spatialState.setSelectedProject(null);
        } else if (spatialState.inspectMode) {
          soundEngine.playClick(false);
          spatialState.setInspectMode(false);
        } else if (spatialState.selectedCalloutId) {
          spatialState.setSelectedCallout(null);
        }
      } else if (['1', '2', '3', '4', '5'].includes(key)) {
        const idx = Number(key) - 1;
        const target = CHAMBERS[idx];
        if (target) {
          spatialState.setInspectMode(false);
          soundEngine.playChamberSweep(idx);
          spatialState.triggerPostPulse(1.0);
          spatialState.scrollToProgress?.(target.scrollTarget);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <main className="relative w-full text-[var(--theme-ink)]" style={{ backgroundColor: 'var(--theme-bg)' }}>
      {/* 2.0s Hardware Boot Shutter with #FF4D00 Optical Slit Reveal (Session-Cached) */}
      <BootShutter />

      {/* Fixed Full-Viewport 100vw x 100dvh WebGL Spatial World */}
      <div className="fixed inset-0 z-10 w-screen h-[100dvh]">
        <WebGLErrorBoundary>
          <SpatialWorld perf={perf} />
        </WebGLErrorBoundary>
      </div>

      {/* Projected 3D-to-2D SVG Leader Lines & Interactive 3D Hotspots */}
      <SpatialCallouts />

      {/* Continuous 3D Perspective Floating Spatial UI */}
      <HudOverlay />

      {/* Minimalist Top Telemetry HUD + Theme Switcher + Inspect Toggle + Chapter Scrubber */}
      <TelemetryHud perf={perf} />

      {/* Non-Clipped Slide-Over Architectural Dossier Drawer (with Prev/Next + SVG Flowchart) */}
      <ProjectDossierDrawer />

      {/* Spatial Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette />

      {/* Desktop Custom Hardware Magnetic Crosshair Reticle Cursor */}
      <MagneticCursor />

      {/* 600vh Continuous Scroll Track Driving Lenis + GSAP ScrollTrigger (0% -> 100%) */}
      <div
        ref={trackRef}
        aria-hidden="true"
        className="relative z-0 w-full h-[600vh] pointer-events-none"
      />
    </main>
  );
}
