'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState } from '@/lib/spatialState';
import MonolithChamber from './MonolithChamber';
import IjenCalderaChamber from './IjenCalderaChamber';
import ArtifactsGalleryChamber from './ArtifactsGalleryChamber';
import SignalBeaconChamber from './SignalBeaconChamber';
import CursorRibbonTrail from './CursorRibbonTrail';
import PostFX from './PostFX';

interface SpatialWorldProps {
  perf: PerformanceTier;
}

function SpatialCameraRig({ perf }: { perf: PerformanceTier }) {
  const { camera } = useThree();
  const accentLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  // Synchronize responsive mobile/desktop FOV cleanly
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = perf.cameraFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, perf.cameraFov]);

  // Continuous 5-Chamber CatmullRomCurve3 Camera Flight Spline
  const { posCurve, lookCurve } = useMemo(() => {
    const positionPoints = [
      // Chamber 01: Monolith Genesis (0.00 -> 0.20)
      new THREE.Vector3(0.0, 0.25, 7.8),
      new THREE.Vector3(2.4, 0.75, 6.2),
      // Chamber 02: Optical Dissection 110° spiral inward (0.20 -> 0.42)
      new THREE.Vector3(5.2, 1.35, 1.2),
      new THREE.Vector3(2.4, -4.4, -6.2),
      // Chamber 03: Mt. Ijen 3D Caldera low-bank drone flyover (0.42 -> 0.68)
      new THREE.Vector3(-5.2, -10.1, -11.4),
      new THREE.Vector3(4.2, -10.6, -13.8),
      new THREE.Vector3(2.0, -18.2, -25.0),
      // Chamber 04: Architectural Artifacts Helix (0.68 -> 0.88)
      new THREE.Vector3(0.2, -27.4, -25.2),
      new THREE.Vector3(-1.5, -28.0, -25.6),
      // Chamber 05: Zenith Signal Beacon overview (0.88 -> 1.00)
      new THREE.Vector3(0.5, -34.6, -38.8),
      new THREE.Vector3(0.0, -35.6, -42.2),
    ];

    const lookAtPoints = [
      // Chamber 01 & 02: Lock onto Gyroscopic Monolith core
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, -7.2, -9.5),
      // Chamber 03: Sweep across Kawah Ijen acid lake & caldera rim
      new THREE.Vector3(0.0, -13.4, -18.0),
      new THREE.Vector3(-0.2, -13.6, -18.2),
      new THREE.Vector3(0.0, -22.5, -27.5),
      // Chamber 04: Center on rotating 4-portal helix
      new THREE.Vector3(0.0, -28.0, -34.0),
      new THREE.Vector3(0.0, -28.0, -34.0),
      // Chamber 05: Zenith sightline onto Signal Beacon
      new THREE.Vector3(0.0, -41.5, -48.0),
      new THREE.Vector3(0.0, -42.0, -48.0),
    ];

    return {
      posCurve: new THREE.CatmullRomCurve3(positionPoints, false, 'catmullrom', 0.45),
      lookCurve: new THREE.CatmullRomCurve3(lookAtPoints, false, 'catmullrom', 0.45),
    };
  }, []);

  const scratch = useMemo(
    () => ({
      desiredPos: new THREE.Vector3(),
      desiredLook: new THREE.Vector3(),
      smoothLook: new THREE.Vector3(0, 0, 0),
      solarCol: new THREE.Color('#FF4D00'),
      goldCol: new THREE.Color('#D4AF37'),
      craterCol: new THREE.Color('#00DFC8'),
      activeCol: new THREE.Color('#FF4D00'),
    }),
    []
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = THREE.MathUtils.clamp(spatialState.scrollProgress, 0, 1);

    posCurve.getPointAt(p, scratch.desiredPos);
    lookCurve.getPointAt(p, scratch.desiredLook);

    // Subtle luxury pointer parallax coupled to mouse / touch
    const px = spatialState.pointerNdcX * (perf.isMobile ? 0.25 : 0.52);
    const py = spatialState.pointerNdcY * (perf.isMobile ? 0.18 : 0.34);
    scratch.desiredPos.x += px;
    scratch.desiredPos.y += py;

    // Silky damped flight interpolation
    camera.position.lerp(scratch.desiredPos, Math.min(1, dt * 6.5));
    scratch.smoothLook.lerp(scratch.desiredLook, Math.min(1, dt * 7.2));
    camera.lookAt(scratch.smoothLook);

    // Subtle cinematic banking roll during fast turns/scrolls
    const roll = THREE.MathUtils.clamp(-spatialState.scrollVelocity * 0.035 - px * 0.04, -0.09, 0.09);
    camera.rotation.z += roll;

    // Continuously shift volumetric accent & rim lights along the camera corridor
    if (accentLightRef.current) {
      accentLightRef.current.position.set(
        scratch.smoothLook.x + 4.2,
        scratch.smoothLook.y + 3.6,
        scratch.smoothLook.z + 4.4
      );
      // Shift accent light subtly to turquoise-gold inside Mt. Ijen Caldera chamber
      if (p > 0.42 && p < 0.68) {
        scratch.activeCol.lerpColors(scratch.solarCol, scratch.craterCol, 0.48);
      } else if (p >= 0.85) {
        scratch.activeCol.lerpColors(scratch.solarCol, scratch.goldCol, 0.62);
      } else {
        scratch.activeCol.copy(scratch.solarCol);
      }
      accentLightRef.current.color.lerp(scratch.activeCol, dt * 4);
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.set(
        scratch.smoothLook.x - 4.6,
        scratch.smoothLook.y - 2.2,
        scratch.smoothLook.z + 3.2
      );
    }
  });

  return (
    <>
      <ambientLight intensity={0.26} color="#E8E6E1" />
      <directionalLight position={[6, 12, 8]} intensity={1.15} color="#FFF4E0" />
      <pointLight ref={accentLightRef} intensity={16} distance={26} decay={1.6} color="#FF4D00" />
      <pointLight ref={rimLightRef} intensity={11} distance={24} decay={1.6} color="#D4AF37" />
    </>
  );
}

export default function SpatialWorld({ perf }: SpatialWorldProps) {
  return (
    <Canvas
      dpr={perf.dpr}
      camera={{ position: [0, 0.25, 7.8], fov: perf.cameraFov, near: 0.1, far: 120 }}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="w-full h-full block"
    >
      <color attach="background" args={['#070709']} />
      <fog attach="fog" args={['#070709', 11, 34]} />

      {/* Offline Procedural Studio HDR Environment via Lightformers (Zero External HDR Downloads) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#FFF5E4"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FF4D00"
          position={[-8, 1, 4]}
          rotation={[0, Math.PI / 2.5, 0]}
          scale={[8, 2.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.4}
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

      {/* Master 5-Chamber Continuous Camera Flight & Dynamic Volumetric Lighting */}
      <SpatialCameraRig perf={perf} />

      {/* Chambers 01 & 02: Refractive Gyroscopic Monolith + 12-Piece Radial CAD Dissection */}
      <MonolithChamber perf={perf} />

      {/* Chamber 03: Real-Time GLSL Mt. Ijen 3D Caldera + Acid Lake + DVRP Spline Arcs */}
      <IjenCalderaChamber perf={perf} />

      {/* Chamber 04: Circular Helix of 4 Interactive Holographic Glass Monolith Portals */}
      <ArtifactsGalleryChamber />

      {/* Chamber 05: Zenith Obsidian & Solar Gold Signal Beacon */}
      <SignalBeaconChamber />

      {/* Silky 3D Cursor Ribbon Trail + 1,200+ Instanced Force-Field Micro-Prisms */}
      <CursorRibbonTrail perf={perf} />

      {/* Custom EffectComposer: High-Threshold Bloom + Dynamic Velocity Chromatic Aberration + Film Grain + Vignette */}
      <PostFX perf={perf} />
    </Canvas>
  );
}
