'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Grid3X3, Volume2, VolumeX } from 'lucide-react';
import { CHAMBERS, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import MagneticWrapper from '@/components/MagneticButton';

interface TelemetryHudProps {
  perf: PerformanceTier;
}

export default function TelemetryHud({ perf }: TelemetryHudProps) {
  const [activeChamber, setActiveChamber] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  const fpsRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Subscribe ONLY to discrete state transitions (zero per-frame React re-renders)
  useEffect(() => {
    const unsubChamber = spatialState.subscribe('chamber', () => {
      setActiveChamber(spatialState.activeChamber);
    });
    const unsubWire = spatialState.subscribe('wireframe', () => {
      setWireframe(spatialState.wireframeMode);
    });
    const unsubAudio = spatialState.subscribe('audio', () => {
      setAudioOn(spatialState.audioEnabled);
    });

    return () => {
      unsubChamber();
      unsubWire();
      unsubAudio();
    };
  }, []);

  // Zero-re-render DOM ref loop for live FPS + continuous scroll progress bar
  useEffect(() => {
    let rafId = 0;
    let frames = 0;
    let lastTime = performance.now();
    let smoothedFps = 60;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      frames += 1;

      const pct = Math.round(spatialState.scrollProgress * 100);
      if (pctRef.current) {
        pctRef.current.textContent = `${String(pct).padStart(3, '0')}%`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${spatialState.scrollProgress.toFixed(4)})`;
      }

      const elapsed = now - lastTime;
      if (elapsed >= 450) {
        const instant = Math.round((frames * 1000) / elapsed);
        smoothedFps = Math.round(smoothedFps * 0.45 + instant * 0.55);
        frames = 0;
        lastTime = now;

        if (fpsRef.current) {
          fpsRef.current.textContent = `${Math.min(144, smoothedFps)} FPS`;
          fpsRef.current.style.color = smoothedFps >= 48 ? '#D4AF37' : '#FF4D00';
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleToggleWireframe = () => {
    const next = spatialState.toggleWireframeMode();
    spatialState.triggerPostPulse(0.75);
    soundEngine.playWireframeToggle(next);
  };

  const handleToggleAudio = () => {
    const next = soundEngine.toggle();
    spatialState.setAudioEnabled(next);
  };

  const handleJumpChamber = (targetProgress: number, idx: number) => {
    soundEngine.playClick(true);
    soundEngine.playChamberSweep(idx);
    spatialState.triggerPostPulse(1.0);
    spatialState.scrollToProgress?.(targetProgress);
  };

  const chamber = CHAMBERS[activeChamber] || CHAMBERS[0];

  return (
    <>
      {/* Top Minimalist Luxury Telemetry Header */}
      <header className="fixed top-0 inset-x-0 z-40 pointer-events-none px-3 sm:px-6 pt-3 sm:pt-4">
        <div className="mx-auto max-w-[1600px] flex items-center justify-between gap-2">
          {/* Left Identity & Coordinates */}
          <div className="pointer-events-auto monolith-glass rounded-full px-3 sm:px-4 py-1.5 sm:py-2 flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#FF4D00] pulse-solar shrink-0" />
            <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.18em] text-[#E8E6E1] whitespace-nowrap">
              OPEK // MONOLITH <span className="text-[#FF4D00]">v2.0</span>
            </span>
            <span className="hidden md:inline-block h-3 w-[1px] bg-[#E8E6E1]/15" />
            <span className="hidden md:inline-block font-mono text-[10px] tracking-[0.12em] text-[#D4AF37]/90 tabular-nums whitespace-nowrap">
              -8.2162°, 114.3725°
            </span>
          </div>

          {/* Center Active Chamber & Continuous Progress Scrubber */}
          <div className="hidden lg:flex flex-col items-center monolith-glass rounded-full px-5 py-1.5 min-w-[290px]">
            <div className="w-full flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em]">
              <span className="text-[#FF4D00] font-bold">{chamber.code}</span>
              <span className="text-[#E8E6E1]/75">{chamber.label}</span>
              <span ref={pctRef} className="text-[#D4AF37] font-bold tabular-nums">
                000%
              </span>
            </div>
            <div className="w-full h-[2px] bg-[#E8E6E1]/12 rounded-full mt-1 overflow-hidden">
              <div
                ref={barRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#FF4D00] via-[#D4AF37] to-[#E8E6E1]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>

          {/* Right Live FPS + CAD Wireframe + Spatial Audio Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <div className="hidden sm:flex items-center monolith-glass rounded-full px-3 py-1.5 font-mono text-[10px] tracking-widest tabular-nums">
              <span ref={fpsRef} className="font-bold text-[#D4AF37]">
                60 FPS
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleWireframe}
              title="Toggle Solid / CAD Wireframe Mode (Shortcut: W)"
              className={`monolith-glass rounded-full px-2.5 sm:px-3.5 py-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] transition-colors cursor-pointer ${
                wireframe
                  ? 'border-[#FF4D00]/80 text-[#FF4D00] shadow-[0_0_16px_rgba(255,77,0,0.3)]'
                  : 'text-[#E8E6E1]/85 hover:border-[#D4AF37]/60 hover:text-[#D4AF37]'
              }`}
            >
              {wireframe ? <Grid3X3 className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{wireframe ? 'CAD' : 'SOLID'}</span>
              <span className="hidden md:inline text-[9px] opacity-55">[W]</span>
            </button>

            <button
              type="button"
              onClick={handleToggleAudio}
              title="Toggle Procedural Spatial Soundscape (Shortcut: M)"
              className={`monolith-glass rounded-full px-2.5 sm:px-3.5 py-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] transition-colors cursor-pointer ${
                audioOn
                  ? 'border-[#D4AF37]/75 text-[#D4AF37] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                  : 'text-[#E8E6E1]/75 hover:border-[#FF4D00]/60 hover:text-[#FF4D00]'
              }`}
            >
              {audioOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{audioOn ? 'AUDIO: ON' : 'AUDIO: OFF'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Right-Edge Magnetic Quick-Jump Chapter Scrubber */}
      {!perf.isMobile ? (
        <nav
          aria-label="Spatial Chamber Navigation"
          className="fixed right-5 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-2.5"
        >
          {CHAMBERS.map((item) => {
            const active = item.index === activeChamber;
            return (
              <MagneticWrapper key={item.code} strength={0.42}>
                <button
                  type="button"
                  onClick={() => handleJumpChamber(item.scrollTarget, item.index)}
                  onMouseEnter={() => soundEngine.playHoverChime(0.85 + item.index * 0.08)}
                  className="group flex items-center gap-2.5 cursor-pointer py-1 px-1"
                >
                  <span
                    className={`font-mono text-[9px] tracking-[0.18em] transition-all duration-200 ${
                      active
                        ? 'opacity-100 text-[#E8E6E1] translate-x-0 font-bold'
                        : 'opacity-0 group-hover:opacity-90 text-[#D4AF37] translate-x-2 group-hover:translate-x-0'
                    }`}
                  >
                    {item.code}
                  </span>
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      active
                        ? 'w-3 h-3 bg-[#FF4D00] shadow-[0_0_12px_rgba(255,77,0,0.9)] ring-2 ring-[#D4AF37]/60'
                        : 'w-2 h-2 bg-[#E8E6E1]/30 group-hover:bg-[#D4AF37] group-hover:scale-125'
                    }`}
                  />
                </button>
              </MagneticWrapper>
            );
          })}
        </nav>
      ) : (
        /* Mobile Compact Bottom Quick-Jump Chapter Bar */
        <nav
          aria-label="Mobile Chamber Navigation"
          className="fixed bottom-3 inset-x-3 z-40 pointer-events-auto"
        >
          <div className="monolith-glass rounded-full px-2 py-1.5 flex items-center justify-between gap-1">
            {CHAMBERS.map((item) => {
              const active = item.index === activeChamber;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleJumpChamber(item.scrollTarget, item.index)}
                  className={`flex-1 rounded-full py-1.5 font-mono text-[9px] font-bold tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF4D00] text-[#070709]'
                      : 'text-[#E8E6E1]/65 hover:text-[#E8E6E1]'
                  }`}
                >
                  0{item.index + 1}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
