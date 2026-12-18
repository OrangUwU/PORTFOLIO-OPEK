'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { spatialState } from '@/lib/spatialState';

const SESSION_BOOT_KEY = 'opek_monolith_v4_booted';

const CALIBRATION_STAGES = [
  { atMs: 120, code: '01', label: 'CNC_MONOLITH // MOUSE_REVEAL_GLSL' },
  { atMs: 480, code: '02', label: 'OPTICAL_CORE // IOR_1.52_DISPERSION' },
  { atMs: 920, code: '03', label: 'IJEN_ATMOSPHERE // LIVE_OPEN_METEO' },
  { atMs: 1380, code: '04', label: '3D_ALCOVES // FREE_ORBIT_READY' },
];

export default function BootShutter() {
  const [visible, setVisible] = useState(true);
  const [stageCount, setStageCount] = useState(1);
  const [progress, setProgress] = useState(14);
  const [webglReady, setWebglReady] = useState(spatialState.webglReady);

  const topShutterRef = useRef<HTMLDivElement>(null);
  const bottomShutterRef = useRef<HTMLDivElement>(null);
  const slitRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const unlockedRef = useRef(false);
  const minTimeDoneRef = useRef(false);

  const openOpticalSlit = () => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    setProgress(100);
    setStageCount(CALIBRATION_STAGES.length);

    try {
      window.sessionStorage.setItem(SESSION_BOOT_KEY, '1');
    } catch {
      // Ignore storage access restrictions
    }

    spatialState.triggerPostPulse(1.05);

    const tl = gsap.timeline({
      onComplete: () => {
        spatialState.markBootComplete();
        setVisible(false);
      },
    });

    if (contentRef.current) {
      tl.to(contentRef.current, {
        opacity: 0,
        scale: 0.96,
        duration: 0.2,
        ease: 'power2.in',
      });
    }

    if (slitRef.current) {
      tl.fromTo(
        slitRef.current,
        { scaleX: 0.08, opacity: 0.4, height: '2px' },
        { scaleX: 1, opacity: 1, height: '3px', duration: 0.24, ease: 'expo.out' },
        '-=0.06'
      ).to(
        slitRef.current,
        { opacity: 0, scaleY: 16, duration: 0.32, ease: 'power3.out' },
        '+=0.04'
      );
    }

    if (topShutterRef.current && bottomShutterRef.current) {
      tl.to(
        topShutterRef.current,
        { yPercent: -102, duration: 0.56, ease: 'expo.inOut' },
        '-=0.34'
      ).to(
        bottomShutterRef.current,
        { yPercent: 102, duration: 0.56, ease: 'expo.inOut' },
        '<'
      );
    }
  };

  useEffect(() => {
    // Session memory: skip 2.0s boot shutter seamlessly on reloads within the same session
    try {
      if (window.sessionStorage.getItem(SESSION_BOOT_KEY) === '1') {
        unlockedRef.current = true;
        spatialState.markBootComplete();
        setVisible(false);
        return;
      }
    } catch {
      // Continue normal boot if sessionStorage is unavailable
    }

    const unsubReady = spatialState.subscribe('webglReady', () => {
      setWebglReady(true);
      if (minTimeDoneRef.current) {
        openOpticalSlit();
      }
    });

    const timers: number[] = [];
    CALIBRATION_STAGES.forEach((stage, idx) => {
      timers.push(
        window.setTimeout(() => {
          setStageCount((prev) => Math.max(prev, idx + 1));
          setProgress(Math.min(96, Math.round(((idx + 1) / CALIBRATION_STAGES.length) * 92)));
        }, stage.atMs)
      );
    });

    timers.push(
      window.setTimeout(() => {
        minTimeDoneRef.current = true;
        if (spatialState.webglReady) {
          openOpticalSlit();
        }
      }, 1720)
    );

    timers.push(
      window.setTimeout(() => {
        openOpticalSlit();
      }, 2300)
    );

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        openOpticalSlit();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      unsubReady();
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div
      onPointerDown={() => {
        if (progress >= 30) openOpticalSlit();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none"
      role="status"
      aria-label="OPEK Spatial Monolith v3.0 Optical Calibration"
    >
      <div
        ref={topShutterRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#070709] border-b border-[#FF4D00]/25"
      />
      <div
        ref={bottomShutterRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#070709] border-t border-[#D4AF37]/15"
      />

      <div
        ref={slitRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#FF4D00] to-transparent shadow-[0_0_28px_#FF4D00,0_0_64px_rgba(255,77,0,0.9)]"
      />

      <div
        ref={contentRef}
        className="relative z-10 w-[min(90vw,520px)] rounded-2xl border border-[#D4AF37]/25 bg-[#0A0A0E]/95 p-5 sm:p-6 shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8E6E1]/10">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF4D00] pulse-solar" />
            <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#E8E6E1]">
              [OPEK // MONOLITH v4.0]
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#D4AF37] tabular-nums">
            {webglReady ? 'GPU LOCKED' : 'WARMING GPU'}
          </span>
        </div>

        <div className="mt-4 space-y-2 font-mono text-[11px] min-h-[106px]">
          {CALIBRATION_STAGES.slice(0, stageCount).map((stage) => (
            <div key={stage.code} className="flex items-center justify-between gap-2 text-[#E8E6E1]/85">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[#FF4D00] font-bold">{stage.code}</span>
                <span className="truncate">{stage.label}</span>
              </div>
              <span className="shrink-0 text-[10px] font-bold text-[#D4AF37]">OK</span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-[#E8E6E1]/10">
          <div className="h-[3px] w-full rounded-full bg-[#E8E6E1]/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF4D00] via-[#D4AF37] to-[#E8E6E1] transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-[#E8E6E1]/50">
            <span>BANYUWANGI_NODE // -8.2162° 114.3725°</span>
            <button
              type="button"
              onClick={openOpticalSlit}
              className="text-[#FF4D00] hover:text-[#E8E6E1] transition-colors cursor-pointer font-bold"
            >
              [SKIP // ENTER]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
