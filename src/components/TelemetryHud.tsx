'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Command,
  Compass,
  Eye,
  Grid3X3,
  LayoutList,
  Palette,
  QrCode,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHAMBERS, Locale, spatialState, ThemeId, THEMES, ViewMode } from '@/lib/spatialState';
import { UI_COPY } from '@/data/portfolio';
import { soundEngine } from '@/lib/soundEngine';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { useLiveTelemetry } from '@/hooks/useLiveTelemetry';
import MagneticWrapper from '@/components/MagneticButton';

interface TelemetryHudProps {
  perf: PerformanceTier;
}

export default function TelemetryHud({ perf }: TelemetryHudProps) {
  const [activeChamber, setActiveChamber] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [themeId, setThemeId] = useState<ThemeId>(spatialState.theme);
  const [locale, setLocale] = useState<Locale>(spatialState.locale);
  const [viewMode, setViewMode] = useState<ViewMode>(spatialState.viewMode);
  const { weather } = useLiveTelemetry();

  const fpsRef = useRef<HTMLSpanElement>(null);
  const wibRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubs = [
      spatialState.subscribe('chamber', () => setActiveChamber(spatialState.activeChamber)),
      spatialState.subscribe('wireframe', () => setWireframe(spatialState.wireframeMode)),
      spatialState.subscribe('audio', () => setAudioOn(spatialState.audioEnabled)),
      spatialState.subscribe('inspect', () => setInspectMode(spatialState.inspectMode)),
      spatialState.subscribe('theme', () => setThemeId(spatialState.theme)),
      spatialState.subscribe('locale', () => setLocale(spatialState.locale)),
      spatialState.subscribe('viewMode', () => setViewMode(spatialState.viewMode)),
    ];
    return () => unsubs.forEach((fn) => fn());
  }, []);

  // Zero-re-render DOM ref loop for live WIB clock, FPS & scroll progress
  useEffect(() => {
    let rafId = 0;
    let frames = 0;
    let lastTime = performance.now();
    let smoothedFps = 60;

    const wibFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const updateWib = () => {
      if (wibRef.current) {
        wibRef.current.textContent = `${wibFormatter.format(new Date())} WIB`;
      }
    };
    updateWib();
    const wibInterval = window.setInterval(updateWib, 1000);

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
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(wibInterval);
    };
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

  const handleToggleInspect = () => {
    soundEngine.playClick(true);
    spatialState.toggleInspectMode();
  };

  const handleCycleTheme = () => {
    soundEngine.playWireframeToggle(true);
    spatialState.cycleTheme();
  };

  const handleToggleLocale = () => {
    soundEngine.playClick(false);
    spatialState.toggleLocale();
  };

  const handleToggleViewMode = () => {
    soundEngine.playClick(true);
    spatialState.toggleViewMode();
  };

  const handleJumpChamber = (targetProgress: number, idx: number) => {
    spatialState.setInspectMode(false);
    soundEngine.playClick(true);
    soundEngine.playChamberSweep(idx);
    spatialState.triggerPostPulse(1.0);
    spatialState.scrollToProgress?.(targetProgress);
  };

  const chamber = CHAMBERS[activeChamber] || CHAMBERS[0];
  const palette = THEMES[themeId];
  const copy = UI_COPY[locale];

  return (
    <>
      {/* Top Minimalist Luxury Telemetry Header */}
      <header className="fixed top-0 inset-x-0 z-40 pointer-events-none px-2.5 sm:px-5 pt-2.5 sm:pt-4">
        <div className="mx-auto max-w-[1660px] flex items-center justify-between gap-2">
          {/* Left Identity, Availability Dot, Live WIB Clock & Banyuwangi Temp */}
          <div className="pointer-events-auto monolith-glass rounded-full px-3 sm:px-4 py-1.5 flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full pulse-solar shrink-0"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            />
            <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.16em] theme-ink whitespace-nowrap">
              OPEK // <span className="theme-primary">v4.0</span>
            </span>
            <span className="hidden md:inline-block h-3 w-[1px] bg-[var(--theme-glass-border)]" />
            <span
              ref={wibRef}
              className="hidden md:inline-block font-mono text-[10px] theme-secondary font-bold tabular-nums whitespace-nowrap"
            >
              --:--:-- WIB
            </span>
            {weather && (
              <>
                <span className="hidden xl:inline-block h-3 w-[1px] bg-[var(--theme-glass-border)]" />
                <span className="hidden xl:inline-block font-mono text-[10px] theme-ink-soft tabular-nums whitespace-nowrap">
                  BWI {weather.banyuwangi.tempC}°C
                </span>
              </>
            )}
          </div>

          {/* Center Active Chamber & Progress Scrubber (Visible in 3D Mode) */}
          {viewMode === '3d' && (
            <div className="hidden lg:flex flex-col items-center monolith-glass rounded-full px-5 py-1.5 min-w-[260px]">
              <div className="w-full flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em]">
                <span className="theme-primary font-bold">{chamber.code}</span>
                <span className="theme-ink-soft">{chamber.label}</span>
                <span ref={pctRef} className="theme-secondary font-bold tabular-nums">
                  000%
                </span>
              </div>
              <div className="w-full h-[2px] bg-[var(--theme-glass-border)] rounded-full mt-1 overflow-hidden">
                <div
                  ref={barRef}
                  className="h-full w-full origin-left"
                  style={{
                    transform: 'scaleX(0)',
                    background: 'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary))',
                  }}
                />
              </div>
            </div>
          )}

          {/* Right Mode Controls: [2D VIEW], [EN/ID], [INSPECT 3D], [THEME], [CAD], [AUDIO], [QR], [⌘K] */}
          <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5">
            {viewMode === '3d' && (
              <div className="hidden 2xl:flex items-center monolith-glass rounded-full px-3 py-1.5 font-mono text-[10px] tracking-widest tabular-nums">
                <span ref={fpsRef} className="font-bold theme-secondary">
                  60 FPS
                </span>
              </div>
            )}

            {/* Fast-Read [2D VIEW] / [3D VIEW] Toggle */}
            <button
              type="button"
              data-cursor="MODE"
              onClick={handleToggleViewMode}
              title={viewMode === '3d' ? 'Switch to Fast-Read 2D Swiss Portfolio' : 'Return to 3D Spatial Monolith'}
              className={`monolith-glass rounded-full px-2.5 py-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] transition-colors cursor-pointer ${
                viewMode === '2d'
                  ? 'border-[var(--theme-primary)] theme-primary'
                  : 'theme-ink-soft hover:theme-primary'
              }`}
            >
              {viewMode === '3d' ? <LayoutList className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {viewMode === '3d' ? copy.view2dLabel : copy.view3dLabel}
              </span>
            </button>

            {/* Instant EN / ID Bilingual Toggle */}
            <button
              type="button"
              data-cursor="LANG"
              onClick={handleToggleLocale}
              title="Switch Language (English / Bahasa Indonesia)"
              className="monolith-glass rounded-full px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-wider theme-ink hover:theme-primary transition-colors cursor-pointer"
            >
              {locale.toUpperCase()}
            </button>

            {/* Free-Orbit [INSPECT 3D] Toggle (3D Mode only) */}
            {viewMode === '3d' && (
              <button
                type="button"
                data-cursor={inspectMode ? 'FLY TO' : 'DRAG 360°'}
                onClick={handleToggleInspect}
                title="Free-Orbit 3D Inspect Mode (Shortcut: O)"
                className={`monolith-glass rounded-full px-2.5 py-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] transition-colors cursor-pointer ${
                  inspectMode
                    ? 'border-[var(--theme-primary)] theme-primary shadow-[0_0_18px_rgba(255,77,0,0.3)]'
                    : 'theme-ink-soft hover:theme-primary'
                }`}
              >
                {inspectMode ? <Compass className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span className="hidden md:inline">
                  {inspectMode ? copy.resumeOrbitLabel : copy.inspect3dLabel}
                </span>
              </button>
            )}

            {/* 3-Palette Theme Switcher */}
            <button
              type="button"
              data-cursor="THEME"
              onClick={handleCycleTheme}
              title={`Switch Theme (${palette.label})`}
              className="monolith-glass rounded-full px-2.5 py-1.5 flex items-center gap-1 font-mono text-[10px] font-bold tracking-[0.12em] theme-ink-soft hover:theme-primary transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5 theme-primary" />
              <span className="hidden xl:inline">{palette.shortLabel}</span>
            </button>

            {/* Solid / CAD Wireframe Toggle (3D Mode only) */}
            {viewMode === '3d' && (
              <button
                type="button"
                data-cursor="CAD"
                onClick={handleToggleWireframe}
                title="Toggle Solid / CAD Wireframe (Shortcut: W)"
                className={`hidden sm:flex monolith-glass rounded-full px-2.5 py-1.5 items-center gap-1 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                  wireframe ? 'border-[var(--theme-primary)] theme-primary' : 'theme-ink-soft hover:theme-primary'
                }`}
              >
                {wireframe ? <Grid3X3 className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
              </button>
            )}

            {/* Audio Toggle */}
            <button
              type="button"
              data-cursor="AUDIO"
              onClick={handleToggleAudio}
              title="Toggle Procedural Spatial Audio (Shortcut: M)"
              className={`hidden sm:flex monolith-glass rounded-full px-2.5 py-1.5 items-center gap-1 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                audioOn ? 'border-[var(--theme-primary)] theme-primary' : 'theme-ink-soft hover:theme-primary'
              }`}
            >
              {audioOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Digital QR Credential Card Button */}
            <button
              type="button"
              data-cursor="QR CARD"
              onClick={() => {
                soundEngine.playClick(true);
                spatialState.setQrModalOpen(true);
              }}
              title="Open Shareable Digital QR Namecard"
              className="hidden md:flex monolith-glass rounded-full px-2.5 py-1.5 items-center justify-center theme-ink-soft hover:theme-primary transition-colors cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
            </button>

            {/* Cmd+K Command Palette Trigger */}
            <button
              type="button"
              data-cursor="CMD+K"
              onClick={() => {
                soundEngine.playClick(true);
                spatialState.toggleCommandPalette();
              }}
              title="Open Spatial Command Palette (Cmd+K / Ctrl+K)"
              className="monolith-glass-gold rounded-full px-2.5 sm:px-3 py-1.5 flex items-center gap-1 font-mono text-[10px] font-bold tracking-wider theme-ink hover:border-[var(--theme-primary)] transition-colors cursor-pointer"
            >
              <Command className="w-3 h-3 theme-primary" />
              <span>K</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Free-Orbit Inspect Banner */}
      {viewMode === '3d' && inspectMode && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <div className="monolith-glass-gold rounded-full px-4 py-1.5 flex items-center gap-3 font-mono text-[10px] tracking-[0.14em]">
            <span className="h-2 w-2 rounded-full bg-[var(--theme-primary)] pulse-solar" />
            <span className="theme-ink font-bold">
              FREE-ORBIT INSPECT // DRAG 360° · SCROLL TO SNAP BACK
            </span>
            <button
              type="button"
              onClick={handleToggleInspect}
              className="rounded-full bg-[var(--theme-primary)] text-[#070709] px-2.5 py-0.5 font-bold cursor-pointer"
            >
              [RESUME ORBIT]
            </button>
          </div>
        </div>
      )}

      {/* 3D Mode Quick-Jump Chapter Scrubber */}
      {viewMode === '3d' &&
        (!perf.isMobile ? (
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
                    data-cursor="FLY TO"
                    onClick={() => handleJumpChamber(item.scrollTarget, item.index)}
                    onMouseEnter={() => soundEngine.playHoverChime(0.85 + item.index * 0.08)}
                    className="group flex items-center gap-2.5 cursor-pointer py-1 px-1"
                  >
                    <span
                      className={`font-mono text-[9px] tracking-[0.18em] transition-all duration-200 ${
                        active
                          ? 'opacity-100 theme-ink translate-x-0 font-bold'
                          : 'opacity-0 group-hover:opacity-90 theme-primary translate-x-2 group-hover:translate-x-0'
                      }`}
                    >
                      {item.code}
                    </span>
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        active
                          ? 'w-3 h-3 shadow-[0_0_12px_var(--theme-primary)] ring-2 ring-[var(--theme-secondary)]/60'
                          : 'w-2 h-2 bg-[var(--theme-ink)]/30 group-hover:scale-125'
                      }`}
                      style={{
                        backgroundColor: active ? 'var(--theme-primary)' : undefined,
                      }}
                    />
                  </button>
                </MagneticWrapper>
              );
            })}
          </nav>
        ) : (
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
                      active ? 'text-[#070709]' : 'theme-ink-soft'
                    }`}
                    style={{
                      backgroundColor: active ? 'var(--theme-primary)' : 'transparent',
                    }}
                  >
                    0{item.index + 1}
                  </button>
                );
              })}
            </div>
          </nav>
        ))}
    </>
  );
}
