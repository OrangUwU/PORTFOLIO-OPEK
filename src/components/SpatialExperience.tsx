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
import ProjectDossierDrawer from '@/components/ProjectDossierDrawer';
import BootShutter from '@/components/BootShutter';
import WebGLErrorBoundary from '@/components/WebGLErrorBoundary';

const SpatialWorld = dynamic(() => import('@/components/canvas/SpatialWorld'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#070709] text-[#E8E6E1] font-mono">
      <div className="w-10 h-10 rounded-full border border-[#FF4D00]/40 border-t-[#FF4D00] animate-spin mb-4" />
      <div className="text-[11px] font-bold tracking-[0.24em] text-[#D4AF37]">
        INITIALIZING OPEK // SPATIAL MONOLITH
      </div>
      <div className="text-[10px] tracking-[0.18em] text-[#E8E6E1]/45 mt-1">
        WEBGL2 · GLSL · POSTFX PIPELINE
      </div>
    </div>
  ),
});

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
      spatialState.scrollVelocity = THREE_CLAMP(e.velocity * 0.045, -3.5, 3.5);
    };
    lenis.on('scroll', onLenisScroll);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
      // Smoothly decay velocity and modulate Web Audio spatial drone + warp air rush
      spatialState.scrollVelocity *= 0.92;
      soundEngine.updateScrollModulation(spatialState.smoothVelocity, spatialState.scrollProgress);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Master scrubbed proxy tween from 0.0 -> 1.0 across the 600vh track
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

    // Register smooth Lenis chapter warp helper
    spatialState.scrollToProgress = (targetProgress: number) => {
      const clamped = Math.max(0, Math.min(1, targetProgress));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      lenis.scrollTo(clamped * maxScroll, { duration: 1.5 });
    };

    // Pause Lenis scrolling cleanly while the architectural dossier slide-over is open
    const unsubDrawer = spatialState.subscribe('selectedProject', () => {
      if (spatialState.selectedProjectId) {
        lenis.stop();
      } else {
        lenis.start();
      }
    });

    return () => {
      unsubDrawer();
      spatialState.scrollToProgress = null;
      scrollTween.scrollTrigger?.kill();
      scrollTween.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  // Global Mouse + Mobile Touch-Drag Pointer Tracking & Keyboard Shortcuts
  useEffect(() => {
    const updatePointer = (clientX: number, clientY: number) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      spatialState.pointerNdcX = (clientX / w) * 2 - 1;
      spatialState.pointerNdcY = -((clientY / h) * 2 - 1);
      spatialState.pointerActive = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();

      if (key === 'w') {
        const next = spatialState.toggleWireframeMode();
        spatialState.triggerPostPulse(0.75);
        soundEngine.playWireframeToggle(next);
      } else if (key === 'm') {
        const next = soundEngine.toggle();
        spatialState.setAudioEnabled(next);
      } else if (key === 'escape' && spatialState.selectedProjectId) {
        soundEngine.playClick(false);
        spatialState.setSelectedProject(null);
      } else if (['1', '2', '3', '4', '5'].includes(key)) {
        const idx = Number(key) - 1;
        const target = CHAMBERS[idx];
        if (target) {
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
    <main className="relative w-full bg-[#070709] text-[#E8E6E1]">
      {/* 2.0s Hardware Boot Calibration Shutter with #FF4D00 Optical Slit Reveal */}
      <BootShutter />

      {/* Fixed Full-Viewport 100vw x 100vh WebGL Spatial World */}
      <div className="fixed inset-0 z-10 w-screen h-[100dvh]">
        <WebGLErrorBoundary>
          <SpatialWorld perf={perf} />
        </WebGLErrorBoundary>
      </div>

      {/* Continuous 3D Perspective Floating Spatial UI (Zero-Re-Render DOM Ref Transforms) */}
      <HudOverlay />

      {/* Minimalist Top Telemetry HUD + Chapter Scrubber */}
      <TelemetryHud perf={perf} />

      {/* Non-Clipped Slide-Over Architectural Dossier Drawer */}
      <ProjectDossierDrawer />

      {/* 600vh Continuous Scroll Track Driving Lenis + GSAP ScrollTrigger (0% -> 100%) */}
      <div
        ref={trackRef}
        aria-hidden="true"
        className="relative z-0 w-full h-[600vh] pointer-events-none"
      />
    </main>
  );
}

function THREE_CLAMP(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
