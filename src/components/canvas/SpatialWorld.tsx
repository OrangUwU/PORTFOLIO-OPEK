'use client';

import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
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
  return (
    <Canvas
      dpr={perf.dpr}
      camera={{ position: [0, 0.25, 7.8], fov: perf.isMobile ? perf.cameraFov : 42, near: 0.1, far: 120 }}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="w-full h-full block"
    >
      <color attach="background" args={['#070709']} />
      <fog attach="fog" args={['#070709', 11, 35]} />

      {/* Offline Procedural Studio HDR Environment via Lightformers (Zero External HDR Downloads) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#FFF5E4"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#FF4D00"
          position={[-8, 1, 4]}
          rotation={[0, Math.PI / 2.5, 0]}
          scale={[8, 2.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.6}
          color="#D4AF37"
          position={[8, -2, 3]}
          rotation={[0, -Math.PI / 2.5, 0]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#E8E6E1"
          position={[0, -6, -6]}
          rotation={[-Math.PI / 3, 0, 0]}
          scale={[12, 4, 1]}
        />
      </Environment>

      {/* FPV Cinematography Camera Rig: Dual Spline + Banking Roll + Dolly FOV + Hyperspace Warp Streaks */}
      <CameraRig perf={perf} />

      {/* Chambers 01 & 02: Refractive Crystal + Plasma Singularity + Vernier Rings + 4 Satellites + 12 CAD Dissection */}
      <MonolithChamber perf={perf} />

      {/* Chamber 03: Volumetric Sulfur Plume + Acid Lake Shimmer + 3D Sonar Sweep + DVRP Data Packets */}
      <IjenCalderaChamber perf={perf} />

      {/* Chamber 04: Magnetic Focus Holographic Gallery + 3D Edge Laser Frames + Floating Coordinate Stamps */}
      <ArtifactsGalleryChamber />

      {/* Chamber 05: Zenith Obsidian & Solar Gold Signal Beacon */}
      <SignalBeaconChamber />

      {/* Silky 3D Cursor Ribbon Trail + 1,260+ Instanced Force-Field Micro-Prisms */}
      <CursorRibbonTrail perf={perf} />

      {/* Velocity-Reactive Bloom Pulse + Radial Chromatic Aberration + Film Grain + Vignette */}
      <PostFX perf={perf} />
    </Canvas>
  );
}
