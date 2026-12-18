'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { spatialState } from '@/lib/spatialState';

export default function MagneticCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pillTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled || !ringRef.current || !dotRef.current || !pillRef.current) return;

    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.24, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.24, ease: 'power3.out' });
    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.06, ease: 'power2.out' });
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.06, ease: 'power2.out' });
    const pillX = gsap.quickTo(pillRef.current, 'x', { duration: 0.18, ease: 'power3.out' });
    const pillY = gsap.quickTo(pillRef.current, 'y', { duration: 0.18, ease: 'power3.out' });

    let domCursorLabel: string | null = null;
    let pointerVisible = false;
    let pressed = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pointerVisible = true;
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);
      pillX(e.clientX + 18);
      pillY(e.clientY - 18);

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest('[data-cursor]') as HTMLElement | null;
      if (tagged) {
        domCursorLabel = tagged.getAttribute('data-cursor');
      } else if (target?.closest('a, button')) {
        domCursorLabel = 'OPEN ↗';
      } else {
        domCursorLabel = null;
      }
    };

    const onDown = () => {
      pressed = true;
    };
    const onUp = () => {
      pressed = false;
    };
    const onLeave = () => {
      pointerVisible = false;
    };

    const syncVisuals = () => {
      rafId = window.requestAnimationFrame(syncVisuals);
      const activeLabel =
        spatialState.inspectMode && !domCursorLabel
          ? 'DRAG 360°'
          : domCursorLabel || spatialState.cursorLabel;

      if (ringRef.current && dotRef.current && pillRef.current && pillTextRef.current) {
        ringRef.current.style.opacity = pointerVisible ? '1' : '0';
        dotRef.current.style.opacity = pointerVisible ? '1' : '0';

        const ringScale = pressed ? 0.78 : activeLabel ? 1.42 : 1.0;
        ringRef.current.style.setProperty('--reticle-scale', String(ringScale));

        if (activeLabel && pointerVisible) {
          pillTextRef.current.textContent = `[${activeLabel}]`;
          pillRef.current.style.opacity = '1';
          pillRef.current.style.scale = '1';
        } else {
          pillRef.current.style.opacity = '0';
          pillRef.current.style.scale = '0.9';
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(syncVisuals);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden select-none" aria-hidden="true">
      {/* Precision Hardware Crosshair Ring */}
      <div
        ref={ringRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 -ml-4 -mt-4 w-8 h-8 rounded-full border border-[var(--theme-primary)]/80 transition-[opacity] duration-150 will-change-transform flex items-center justify-center"
      >
        <span
          className="block w-full h-full rounded-full border border-[var(--theme-ink)]/30 transition-transform duration-150"
          style={{ transform: 'scale(var(--reticle-scale, 1))' }}
        />
        <span className="absolute -top-1.5 w-[1px] h-1.5 bg-[var(--theme-primary)]" />
        <span className="absolute -bottom-1.5 w-[1px] h-1.5 bg-[var(--theme-primary)]" />
        <span className="absolute -left-1.5 h-[1px] w-1.5 bg-[var(--theme-primary)]" />
        <span className="absolute -right-1.5 h-[1px] w-1.5 bg-[var(--theme-primary)]" />
      </div>

      {/* Center Precision Dot */}
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-[var(--theme-primary)] shadow-[0_0_10px_var(--theme-primary)] will-change-transform"
      />

      {/* Contextual Morphing Pill Badge ([INSPECT], [OPEN ↗], [DRAG 360°], [WARP]) */}
      <div
        ref={pillRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 rounded-full monolith-glass-gold px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.16em] theme-primary whitespace-nowrap transition-[opacity,scale] duration-150 will-change-transform"
      >
        <span ref={pillTextRef}>[INSPECT]</span>
      </div>
    </div>
  );
}
