'use client';

import { useEffect, useState } from 'react';

export type GpuTier = 'high' | 'medium' | 'low';

export interface PerformanceTier {
  tier: GpuTier;
  isMobile: boolean;
  isCoarsePointer: boolean;
  dpr: [number, number];
  particleCount: number;
  terrainSegments: number;
  transmissionResolution: number;
  transmissionSamples: number;
  cameraFov: number;
  enableFullPostFX: boolean;
  reducedMotion: boolean;
}

const DEFAULT_TIER: PerformanceTier = {
  tier: 'high',
  isMobile: false,
  isCoarsePointer: false,
  dpr: [1, 1.5],
  particleCount: 1260,
  terrainSegments: 128,
  transmissionResolution: 256,
  transmissionSamples: 2,
  cameraFov: 44,
  enableFullPostFX: true,
  reducedMotion: false,
};

function computeTier(): PerformanceTier {
  if (typeof window === 'undefined') return DEFAULT_TIER;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const isMobile = width < 768;
  const isPortrait = height > width;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const navMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;

  let softwareGpu = false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
        if (/swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer)) {
          softwareGpu = true;
        }
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    // Ignore probe errors
  }

  let tier: GpuTier = 'high';
  if (softwareGpu || reducedMotion || cores <= 2 || navMem <= 2) {
    tier = 'low';
  } else if (isMobile || isCoarsePointer || cores <= 4 || navMem <= 4) {
    tier = 'medium';
  }

  const dpr: [number, number] = isMobile
    ? [1, 1.25]
    : tier === 'low'
      ? [1, 1.15]
      : [1, 1.5];

  // Responsive portrait FOV ensures 3D monolith & gallery never clip horizontally on narrow screens
  const cameraFov = isMobile ? (isPortrait ? 58 : 48) : width < 1024 ? 48 : 44;

  return {
    tier,
    isMobile,
    isCoarsePointer,
    dpr,
    particleCount: tier === 'high' ? 1260 : tier === 'medium' ? 620 : 320,
    terrainSegments: isMobile ? 80 : tier === 'low' ? 64 : 128,
    transmissionResolution: isMobile ? 128 : tier === 'low' ? 128 : 256,
    transmissionSamples: isMobile || tier === 'low' ? 1 : 2,
    cameraFov,
    enableFullPostFX: tier !== 'low',
    reducedMotion,
  };
}

export function usePerformanceTier(): PerformanceTier {
  const [perf, setPerf] = useState<PerformanceTier>(DEFAULT_TIER);

  useEffect(() => {
    const update = () => setPerf(computeTier());
    update();

    let timer: number | null = null;
    const onResize = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(update, 160);
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  return perf;
}
