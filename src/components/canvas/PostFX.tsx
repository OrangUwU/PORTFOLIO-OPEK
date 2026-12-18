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
import { BlendFunction, ChromaticAberrationEffect } from 'postprocessing';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState } from '@/lib/spatialState';

interface PostFXProps {
  perf: PerformanceTier;
}

export default function PostFX({ perf }: PostFXProps) {
  const chromaRef = useRef<ChromaticAberrationEffect | null>(null);
  const baseOffset = useMemo(() => new THREE.Vector2(0.0004, 0.00025), []);
  const smoothedIntensity = useRef(0);

  // Dynamically spike Chromatic Aberration during rapid Lenis scroll or fast pointer flicks (0 React re-renders)
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const scrollKick = Math.min(1, Math.abs(spatialState.scrollVelocity) * 1.45);
    const pointerKick = Math.min(1, spatialState.pointerVelocity * 0.85);
    const target = Math.min(1, scrollKick * 0.85 + pointerKick * 0.45);

    smoothedIntensity.current = THREE.MathUtils.lerp(
      smoothedIntensity.current,
      target,
      dt * 8.5
    );

    if (chromaRef.current) {
      const ox = 0.00035 + smoothedIntensity.current * 0.0042;
      const oy = 0.00022 + smoothedIntensity.current * 0.0026;
      chromaRef.current.offset.set(ox, oy);
    }
  });

  if (!perf.enableFullPostFX) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.85}
          mipmapBlur
          intensity={0.4}
          radius={0.55}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.68} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        luminanceThreshold={0.85}
        mipmapBlur
        intensity={0.45}
        radius={0.64}
      />
      <ChromaticAberration
        ref={chromaRef}
        blendFunction={BlendFunction.NORMAL}
        offset={baseOffset}
        radialModulation
        modulationOffset={0.22}
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={0.042}
      />
      <Vignette eskil={false} offset={0.22} darkness={0.72} />
    </EffectComposer>
  );
}
