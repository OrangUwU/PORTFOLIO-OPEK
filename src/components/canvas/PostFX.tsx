'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction, BloomEffect, ChromaticAberrationEffect } from 'postprocessing';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState, THEMES } from '@/lib/spatialState';

interface PostFXProps {
  perf: PerformanceTier;
}

export default function PostFX({ perf }: PostFXProps) {
  const bloomRef = useRef<BloomEffect | null>(null);
  const chromaRef = useRef<ChromaticAberrationEffect | null>(null);
  const baseOffset = useMemo(() => new THREE.Vector2(0.00038, 0.00024), []);
  const smoothedChroma = useRef(0);
  const smoothedBloomBoost = useRef(0);

  // Velocity- & Theme-Reactive Bloom Pulse + Radial Chromatic Aberration (0 React re-renders)
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const palette = THEMES[spatialState.theme];

    spatialState.postPulse = Math.max(0, spatialState.postPulse - dt * 2.15);

    const scrollKick = Math.min(1.2, Math.abs(spatialState.smoothVelocity) * 1.55);
    const pointerKick = Math.min(1, spatialState.pointerVelocity * 0.85);
    const pulseKick = spatialState.postPulse;

    const targetChroma = Math.min(1.35, scrollKick * 0.8 + pointerKick * 0.4 + pulseKick * 0.95);
    smoothedChroma.current = THREE.MathUtils.lerp(smoothedChroma.current, targetChroma, dt * 10);

    const targetBloomBoost = Math.min(1, pulseKick * 0.9 + scrollKick * 0.35);
    smoothedBloomBoost.current = THREE.MathUtils.lerp(
      smoothedBloomBoost.current,
      targetBloomBoost,
      dt * 7.5
    );

    if (bloomRef.current) {
      bloomRef.current.intensity = palette.bloomBase + smoothedBloomBoost.current * (palette.isLight ? 0.22 : 0.4);
      bloomRef.current.luminanceMaterial.threshold = palette.bloomThreshold;
    }

    if (chromaRef.current) {
      const scale = palette.isLight ? 0.6 : 1.0;
      const ox = (0.00035 + smoothedChroma.current * 0.0052) * scale;
      const oy = (0.00022 + smoothedChroma.current * 0.0032) * scale;
      chromaRef.current.offset.set(ox, oy);
    }
  });

  if (!perf.enableFullPostFX) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom
          ref={bloomRef}
          luminanceThreshold={0.85}
          mipmapBlur
          intensity={0.45}
          radius={0.58}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.55} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={bloomRef}
        luminanceThreshold={0.85}
        mipmapBlur
        intensity={0.45}
        radius={0.66}
      />
      <ChromaticAberration
        ref={chromaRef}
        blendFunction={BlendFunction.NORMAL}
        offset={baseOffset}
        radialModulation
        modulationOffset={0.24}
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={0.036}
      />
      <Vignette eskil={false} offset={0.22} darkness={0.58} />
    </EffectComposer>
  );
}
