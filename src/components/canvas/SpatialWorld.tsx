'use client';

import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState, ThemeId, THEMES } from '@/lib/spatialState';
import CameraRig from './CameraRig';
import MonolithChamber from './MonolithChamber';
import IjenCalderaChamber from './IjenCalderaChamber';
import ArtifactsGalleryChamber from './ArtifactsGalleryChamber';
import SignalBeaconChamber from './SignalBeaconChamber';
import CursorRibbonTrail from './CursorRibbonTrail';
import PostFX from './PostFX';

interface SpatialWorldProps {
  perf: PerformanceTier;
}

export default function SpatialWorld({ perf }: SpatialWorldProps) {
  const [themeId, setThemeId] = useState<ThemeId>(spatialState.theme);

  useEffect(() => {
    return spatialState.subscribe('theme', () => {
      setThemeId(spatialState.theme);
    });
  }, []);

  const palette = THEMES[themeId];

  return (
    <Canvas
      dpr={perf.dpr}
      camera={{ position: [0, 0.25, 7.8], fov: perf.isMobile ? perf.cameraFov : 42, near: 0.1, far: 120 }}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: palette.isLight ? 1.02 : 1.08,
      }}
      className="w-full h-full block"
    >
      <color attach="background" args={['#070709']} />
      <fogExp2 attach="fog" args={['#070709', 0.024]} />

      {/* Live Theme-Reactive Studio HDR Lightformer Environment (Zero External HDR Downloads) */}
      <Environment key={themeId} resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={palette.isLight ? 4.2 : 3.4}
          color={palette.lightTop}
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          color={palette.lightA}
          position={[-8, 1, 4]}
          rotation={[0, Math.PI / 2.5, 0]}
          scale={[8, 2.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.6}
          color={palette.lightB}
          position={[8, -2, 3]}
          rotation={[0, -Math.PI / 2.5, 0]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={palette.isLight ? 2.4 : 1.6}
          color={palette.isLight ? '#ECEBE6' : '#E8E6E1'}
          position={[0, -6, -6]}
          rotation={[-Math.PI / 3, 0, 0]}
          scale={[12, 4, 1]}
        />
      </Environment>

      {/* FPV Cinematography Camera Rig + Free-Orbit Inspect Mode + 3D Projection Bridge + Hyperspace Streaks */}
      <CameraRig perf={perf} />

      {/* Chambers 01 & 02: Refractive Crystal + Plasma Singularity + Vernier Ring + Clickable Satellites + 12 CAD Pieces */}
      <MonolithChamber perf={perf} />

      {/* Chamber 03: Volumetric Sulfur Plume + Acid Lake Shimmer + 3D Sonar Sweep + 4 Interactive Caldera Pins */}
      <IjenCalderaChamber perf={perf} />

      {/* Chamber 04: Interactive Drag + Magnetic Focus Holographic Gallery + 3D Laser Edge Frames */}
      <ArtifactsGalleryChamber />

      {/* Chamber 05: Zenith Theme-Reactive Orbital Signal Beacon */}
      <SignalBeaconChamber />

      {/* Silky 3D Cursor Ribbon Trail + 1,260+ Instanced Force-Field Micro-Prisms */}
      <CursorRibbonTrail perf={perf} />

      {/* Velocity- & Theme-Reactive Bloom + Radial Chromatic Aberration + Film Grain + Vignette */}
      <PostFX perf={perf} />
    </Canvas>
  );
}
