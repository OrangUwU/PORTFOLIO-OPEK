'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { CHAMBERS, getChamberIndex, spatialState, ViewMode } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';
import TelemetryHud from '@/components/TelemetryHud';
import HudOverlay from '@/components/HudOverlay';
import SpatialCallouts from '@/components/SpatialCallouts';
import Editorial2DView from '@/components/Editorial2DView';
import ProjectDossierDrawer from '@/components/ProjectDossierDrawer';
import CommandPalette from '@/components/CommandPalette';
import DigitalNamecardModal from '@/components/DigitalNamecardModal';
import ToastNotification from '@/components/ToastNotification';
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
  const [viewMode, setViewMode] = useState<ViewMode>(spatialState.viewMode);

  useEffect(() => {
    return spatialState.subscribe('viewMode', () => {
      setViewMode(spatialState.viewMode);
    });
  }, []);

  // Automatically default to fast-read [2D VIEW] when user requests prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      spatialState.markBootComplete();
      spatialState.setViewMode('2d');
    }
  }, []);

  // Master Lenis + GSAP ScrollTrigger (scrub: 0.8) continuous scroll timeline (active in 3D Mode)
  useEffect(() => {
    if (viewMode !== '3d') return;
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

    const progressProxy = { value: spatialState.scrollProgress };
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
      if (
        spatialState.selectedProjectId ||
        spatialState.commandPaletteOpen ||
        spatialState.qrModalOpen
      ) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    const unsubDrawer = spatialState.subscribe('selectedProject', syncScrollLock);
    const unsubPalette = spatialState.subscribe('palette', syncScrollLock);
    const unsubQr = spatialState.subscribe('qrModal', syncScrollLock);

    return () => {
      unsubDrawer();
      unsubPalette();
      unsubQr();
      spatialState.scrollToProgress = null;
      scrollTween.scrollTrigger?.kill();
      scrollTween.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, [viewMode]);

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

      if ((e.metaKey || e.ctrlKey) && key === 'k') {
        e.preventDefault();
        soundEngine.playClick(true);
        spatialState.toggleCommandPalette();
        return;
      }

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (spatialState.commandPaletteOpen) return;

      if (key === 'o' && spatialState.viewMode === '3d') {
        soundEngine.playClick(true);
        spatialState.toggleInspectMode();
      } else if (key === 'w' && spatialState.viewMode === '3d') {
        const next = spatialState.toggleWireframeMode();
        spatialState.triggerPostPulse(0.75);
        soundEngine.playWireframeToggle(next);
      } else if (key === 'm') {
        const next = soundEngine.toggle();
        spatialState.setAudioEnabled(next);
      } else if (key === 'escape') {
        if (spatialState.qrModalOpen) {
          soundEngine.playClick(false);
          spatialState.setQrModalOpen(false);
        } else if (spatialState.selectedProjectId) {
          soundEngine.playClick(false);
          spatialState.setSelectedProject(null);
        } else if (spatialState.inspectMode) {
          soundEngine.playClick(false);
          spatialState.setInspectMode(false);
        } else if (spatialState.selectedCalloutId) {
          spatialState.setSelectedCallout(null);
        }
      } else if (['1', '2', '3', '4', '5'].includes(key) && spatialState.viewMode === '3d') {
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
      {/* 2.0s Optical Slit Boot Shutter (Session-Cached, skipped in 2D reduced-motion mode) */}
      {viewMode === '3d' && <BootShutter />}

      {viewMode === '3d' ? (
        <>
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

          {/* 600vh Continuous Scroll Track Driving Lenis + GSAP ScrollTrigger */}
          <div
            ref={trackRef}
            aria-hidden="true"
            className="relative z-0 w-full h-[600vh] pointer-events-none"
          />
        </>
      ) : (
        /* Fast-Read High-Contrast Swiss Editorial [2D VIEW] Portfolio */
        <Editorial2DView />
      )}

      {/* Minimalist Top Telemetry HUD (Live WIB Clock, [2D VIEW], EN/ID, Theme, QR, Cmd+K) */}
      <TelemetryHud perf={perf} />

      {/* Deep Case Studies Slide-Over Architectural Dossier Drawer */}
      <ProjectDossierDrawer />

      {/* Spatial Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette />

      {/* Shareable Digital Operator Credential Card with Scannable QR PNG Export */}
      <DigitalNamecardModal />

      {/* Copy Link & Action Toast Notifications */}
      <ToastNotification />

      {/* Desktop Custom Hardware Magnetic Crosshair Reticle Cursor */}
      <MagneticCursor />
    </main>
  );
}
