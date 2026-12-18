'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import {
  CalloutId,
  CHAMBERS,
  IjenPresetId,
  spatialState,
  THEMES,
} from '@/lib/spatialState';

interface CameraRigProps {
  perf: PerformanceTier;
}

interface WarpStreakRecord {
  angle: number;
  radius: number;
  zOffset: number;
  baseLen: number;
  speedMult: number;
}

const IJEN_CAMERA_PRESETS: Record<
  IjenPresetId,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  caldera: {
    pos: [-4.6, -10.0, -11.2],
    look: [0.0, -13.4, -18.0],
  },
  crater: {
    pos: [2.5, -11.5, -15.4],
    look: [0.1, -13.7, -18.1],
  },
  bluefire: {
    pos: [3.6, -11.7, -17.2],
    look: [1.05, -12.9, -18.6],
  },
  dvrp: {
    pos: [-6.1, -10.3, -12.5],
    look: [-2.1, -13.1, -16.8],
  },
};

const CALLOUT_IDS: CalloutId[] = [
  'plasma-core',
  'vernier-ring',
  'sat-0',
  'sat-1',
  'ijen-paltuding',
  'ijen-bluefire',
  'ijen-rim',
  'ijen-smartnode',
];

function HyperspaceWarpStreaks({ perf }: { perf: PerformanceTier }) {
  const count = perf.isMobile ? 180 : 340;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const { streakGeo, streakMat, streaks } = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.018, 0.018, 1.0);
    const mat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    const records: WarpStreakRecord[] = [];
    for (let i = 0; i < count; i++) {
      const golden = i * 2.3999632;
      const r = 1.65 + ((i * 53) % 100) * 0.068;
      records.push({
        angle: golden,
        radius: r,
        zOffset: -((i * 19.37) % 26) + 2,
        baseLen: 0.35 + ((i * 29) % 100) * 0.012,
        speedMult: 0.75 + ((i * 41) % 100) * 0.008,
      });
    }
    return { streakGeo: geo, streakMat: mat, streaks: records };
  }, [count]);

  // Repaint instance streak colors cleanly whenever the active 3-palette theme changes
  useEffect(() => {
    const paintColors = () => {
      const mesh = meshRef.current;
      if (!mesh) return;
      const theme = THEMES[spatialState.theme];
      streakMat.blending = theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      streakMat.needsUpdate = true;

      const color = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const mod = i % 10;
        if (mod < 4) {
          color.set(theme.primary);
        } else if (mod < 7) {
          color.set(theme.secondary);
        } else {
          color.set(theme.ink);
        }
        mesh.setColorAt(i, color);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    paintColors();
    return spatialState.subscribe('theme', paintColors);
  }, [count, streakMat]);

  useEffect(() => {
    return () => {
      streakGeo.dispose();
      streakMat.dispose();
    };
  }, [streakGeo, streakMat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const smoothedSpeed = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);
    const vel = spatialState.inspectMode ? 0 : spatialState.smoothVelocity;
    const absVel = Math.abs(vel);

    smoothedSpeed.current = THREE.MathUtils.lerp(smoothedSpeed.current, absVel, dt * 10);
    const energy = Math.min(1.8, smoothedSpeed.current);

    if (groupRef.current) {
      groupRef.current.position.copy(camera.position);
      groupRef.current.quaternion.copy(camera.quaternion);
    }

    const targetOpacity = Math.min(0.92, Math.max(0.0, (energy - 0.04) * 1.15));
    streakMat.opacity = THREE.MathUtils.lerp(streakMat.opacity, targetOpacity, dt * 9);

    const mesh = meshRef.current;
    if (!mesh) return;

    if (streakMat.opacity < 0.008) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const dirSign = vel >= 0 ? 1 : -1;
    const stretchFactor = 0.25 + energy * 4.8;
    const thickness = 0.85 + Math.min(0.65, energy * 0.45);

    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      s.zOffset += dirSign * (1.8 + energy * 28.0) * s.speedMult * dt;
      if (s.zOffset > 3) s.zOffset -= 26;
      if (s.zOffset < -23) s.zOffset += 26;

      const r = s.radius * (1 + energy * 0.08);
      dummy.position.set(Math.cos(s.angle) * r, Math.sin(s.angle) * r, s.zOffset);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(thickness, thickness, s.baseLen * stretchFactor);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[streakGeo, streakMat, count]}
        frustumCulled={false}
        renderOrder={15}
      />
    </group>
  );
}

export default function CameraRig({ perf }: CameraRigProps) {
  const { camera, scene, size } = useThree();
  const [inspectMode, setInspectMode] = useState(spatialState.inspectMode);

  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const accentLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  const readySignaled = useRef(false);
  const currentFovRef = useRef(perf.isMobile ? perf.cameraFov : 42);
  const smoothBankRef = useRef(0);
  const smoothPtrX = useRef(0);
  const smoothPtrY = useRef(0);
  const returnBlendRef = useRef(1); // 0 -> 1 smooth slerp/lerp back onto spline after leaving Inspect Mode

  // Subscribe to discrete inspect mode changes
  useEffect(() => {
    return spatialState.subscribe('inspect', () => {
      const next = spatialState.inspectMode;
      setInspectMode(next);
      if (next && orbitRef.current) {
        // Lock OrbitControls pivot neatly onto the current active chamber focal point
        const chamber = CHAMBERS[spatialState.activeChamber] || CHAMBERS[0];
        if (chamber.index === 2) {
          const preset = IJEN_CAMERA_PRESETS[spatialState.ijenPreset];
          orbitRef.current.target.set(...preset.look);
        } else {
          orbitRef.current.target.set(...chamber.focalTarget);
        }
        orbitRef.current.update();
      } else if (!next) {
        // Smooth transition back onto the spline with zero snapping jump
        returnBlendRef.current = 0;
      }
    });
  }, []);

  // Also smoothly update OrbitControls target when switching Chamber 03 presets while inspecting
  useEffect(() => {
    return spatialState.subscribe('ijenPreset', () => {
      if (spatialState.activeChamber === 2 && spatialState.inspectMode && orbitRef.current) {
        const preset = IJEN_CAMERA_PRESETS[spatialState.ijenPreset];
        orbitRef.current.target.set(...preset.look);
      }
    });
  }, []);

  // Continuous 5-Chamber CatmullRomCurve3 Camera Flight Spline
  const { posCurve, lookCurve } = useMemo(() => {
    const positionPoints = [
      new THREE.Vector3(0.0, 0.25, 7.8),
      new THREE.Vector3(2.4, 0.75, 6.2),
      new THREE.Vector3(5.2, 1.35, 1.2),
      new THREE.Vector3(2.4, -4.4, -6.2),
      new THREE.Vector3(-5.2, -10.1, -11.4),
      new THREE.Vector3(4.2, -10.6, -13.8),
      new THREE.Vector3(2.0, -18.2, -25.0),
      new THREE.Vector3(0.2, -27.4, -25.2),
      new THREE.Vector3(-1.5, -28.0, -25.6),
      new THREE.Vector3(0.5, -34.6, -38.8),
      new THREE.Vector3(0.0, -35.6, -42.2),
    ];

    const lookAtPoints = [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, -7.2, -9.5),
      new THREE.Vector3(0.0, -13.4, -18.0),
      new THREE.Vector3(-0.2, -13.6, -18.2),
      new THREE.Vector3(0.0, -22.5, -27.5),
      new THREE.Vector3(0.0, -28.0, -34.0),
      new THREE.Vector3(0.0, -28.0, -34.0),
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
      presetPos: new THREE.Vector3(),
      presetLook: new THREE.Vector3(),
      tanPrev: new THREE.Vector3(),
      tanNext: new THREE.Vector3(),
      curvature: new THREE.Vector3(),
      camForward: new THREE.Vector3(),
      camRight: new THREE.Vector3(),
      camUp: new THREE.Vector3(),
      worldUp: new THREE.Vector3(0, 1, 0),
      projVec: new THREE.Vector3(),
      targetQuat: new THREE.Quaternion(),
      lookMat: new THREE.Matrix4(),
      bgCol: new THREE.Color('#070709'),
      accentCol: new THREE.Color('#FF4D00'),
      rimCol: new THREE.Color('#D4AF37'),
      craterCol: new THREE.Color('#00DFC8'),
    }),
    []
  );

  useFrame((_, rawDelta) => {
    if (!readySignaled.current) {
      readySignaled.current = true;
      spatialState.markWebGLReady();
    }

    const dt = Math.min(rawDelta, 0.05);
    const p = THREE.MathUtils.clamp(spatialState.scrollProgress, 0, 1);
    const theme = THEMES[spatialState.theme];

    // 1. Live 3-Theme smooth background, exponential atmospheric fog & studio lighting interpolation
    scratch.bgCol.set(theme.bg);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(scratch.bgCol, dt * 5.0);
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(scratch.bgCol, dt * 5.0);
      // Explore Primland layered mist density rises gracefully inside Chamber 03 Mt. Ijen flythrough
      const inIjen = p > 0.42 && p < 0.68 ? 1 : 0;
      const targetDensity = inIjen ? 0.042 : 0.022;
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, targetDensity, dt * 3.2);
    } else if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(scratch.bgCol, dt * 5.0);
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        ambientLightRef.current.intensity,
        theme.ambientIntensity,
        dt * 5.0
      );
    }

    // 2. Smooth Lenis scroll velocity
    spatialState.smoothVelocity = THREE.MathUtils.lerp(
      spatialState.smoothVelocity,
      spatialState.scrollVelocity,
      Math.min(1, dt * 8.5)
    );
    const vel = spatialState.smoothVelocity;
    const absVel = Math.abs(vel);

    // 3. Camera Control: Free-Orbit [INSPECT 3D] vs Continuous Spline Flight
    if (spatialState.inspectMode && orbitRef.current) {
      // If inside Chamber 03 with a preset, gently pull orbit target toward preset look point
      if (spatialState.activeChamber === 2) {
        const preset = IJEN_CAMERA_PRESETS[spatialState.ijenPreset];
        scratch.presetLook.set(...preset.look);
        orbitRef.current.target.lerp(scratch.presetLook, dt * 4.0);
      }
      orbitRef.current.update();
      scratch.smoothLook.copy(orbitRef.current.target);

      // Ease FOV back to crisp base angle while inspecting
      if (camera instanceof THREE.PerspectiveCamera) {
        const baseFov = perf.isMobile ? perf.cameraFov : 42;
        const nextFov = THREE.MathUtils.lerp(currentFovRef.current, baseFov, dt * 5);
        if (Math.abs(nextFov - currentFovRef.current) > 0.015) {
          currentFovRef.current = nextFov;
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
      }
    } else {
      // Smoothly ramp spline grip back from 0 -> 1 after exiting Inspect Mode (zero jump!)
      returnBlendRef.current = Math.min(1, returnBlendRef.current + dt * 2.2);
      const grip = 0.35 + returnBlendRef.current * 0.65;

      posCurve.getPointAt(p, scratch.desiredPos);
      lookCurve.getPointAt(p, scratch.desiredLook);

      // Inside Chamber 03, allow smooth blending toward selected Mt. Ijen camera presets (CRATER DIVE / DVRP ROUTE)
      if (p > 0.43 && p < 0.67 && spatialState.ijenPreset !== 'caldera') {
        const preset = IJEN_CAMERA_PRESETS[spatialState.ijenPreset];
        scratch.presetPos.set(...preset.pos);
        scratch.presetLook.set(...preset.look);
        const chamberWeight =
          THREE.MathUtils.clamp((p - 0.43) / 0.06, 0, 1) *
          (1 - THREE.MathUtils.clamp((p - 0.61) / 0.06, 0, 1));
        scratch.desiredPos.lerp(scratch.presetPos, chamberWeight * 0.85);
        scratch.desiredLook.lerp(scratch.presetLook, chamberWeight * 0.85);
      }

      // Local spline curvature for precision FPV drone banking roll
      const pPrev = Math.max(0, p - 0.02);
      const pNext = Math.min(1, p + 0.02);
      posCurve.getTangentAt(pPrev, scratch.tanPrev);
      posCurve.getTangentAt(pNext, scratch.tanNext);
      scratch.curvature.subVectors(scratch.tanNext, scratch.tanPrev);

      // Camera-local right/up basis for omnidirectional pointer micro-parallax
      scratch.camForward.subVectors(scratch.desiredLook, scratch.desiredPos).normalize();
      scratch.camRight.crossVectors(scratch.camForward, scratch.worldUp);
      if (scratch.camRight.lengthSq() < 1e-4) {
        scratch.camRight.set(1, 0, 0);
      } else {
        scratch.camRight.normalize();
      }
      scratch.camUp.crossVectors(scratch.camRight, scratch.camForward).normalize();

      const parallaxScaleX = perf.isMobile ? 0.28 : 0.62;
      const parallaxScaleY = perf.isMobile ? 0.2 : 0.4;
      smoothPtrX.current = THREE.MathUtils.lerp(smoothPtrX.current, spatialState.pointerNdcX, dt * 5.2);
      smoothPtrY.current = THREE.MathUtils.lerp(smoothPtrY.current, spatialState.pointerNdcY, dt * 5.2);

      scratch.desiredPos.addScaledVector(scratch.camRight, smoothPtrX.current * parallaxScaleX);
      scratch.desiredPos.addScaledVector(scratch.camUp, smoothPtrY.current * parallaxScaleY);

      camera.position.lerp(scratch.desiredPos, Math.min(1, dt * 6.8 * grip));
      scratch.smoothLook.lerp(scratch.desiredLook, Math.min(1, dt * 7.4 * grip));

      // Smooth quaternion slerp orientation back to spline lookAt + FPV banking roll
      scratch.lookMat.lookAt(camera.position, scratch.smoothLook, scratch.worldUp);
      scratch.targetQuat.setFromRotationMatrix(scratch.lookMat);

      const lateralCurve = scratch.curvature.dot(scratch.camRight);
      const targetBank = THREE.MathUtils.clamp(
        -lateralCurve * (0.28 + absVel * 0.45) - vel * 0.055 - smoothPtrX.current * 0.045,
        -0.22,
        0.22
      );
      smoothBankRef.current = THREE.MathUtils.lerp(smoothBankRef.current, targetBank, dt * 6.5);

      if (returnBlendRef.current < 0.99) {
        camera.quaternion.slerp(scratch.targetQuat, Math.min(1, dt * 5.5));
      } else {
        camera.quaternion.copy(scratch.targetQuat);
        camera.rotateZ(smoothBankRef.current);
      }

      // Dynamic Dolly Zoom FOV modulation (42° -> 56° desktop on rapid scroll)
      if (camera instanceof THREE.PerspectiveCamera) {
        const baseFov = perf.isMobile ? perf.cameraFov : 42;
        const maxBoost = perf.isMobile ? 10 : 14;
        const targetFov = baseFov + Math.min(1, absVel * 0.85) * maxBoost;
        const nextFov = THREE.MathUtils.lerp(currentFovRef.current, targetFov, dt * 6.0);
        if (Math.abs(nextFov - currentFovRef.current) > 0.015) {
          currentFovRef.current = nextFov;
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
      }
    }

    // 4. Continuously track volumetric lights along active look focus with 3-theme color sync
    if (accentLightRef.current) {
      accentLightRef.current.position.set(
        scratch.smoothLook.x + 4.4,
        scratch.smoothLook.y + 3.8,
        scratch.smoothLook.z + 4.4
      );
      scratch.accentCol.set(theme.lightA);
      if (p > 0.42 && p < 0.68 && theme.id === 'obsidian') {
        scratch.craterCol.set(theme.craterAccent);
        scratch.accentCol.lerp(scratch.craterCol, 0.42);
      }
      accentLightRef.current.color.lerp(scratch.accentCol, dt * 4.5);
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.set(
        scratch.smoothLook.x - 4.6,
        scratch.smoothLook.y - 2.2,
        scratch.smoothLook.z + 3.2
      );
      scratch.rimCol.set(theme.lightB);
      rimLightRef.current.color.lerp(scratch.rimCol, dt * 4.5);
    }

    // 5. Project 3D world-space hotspot anchors -> 2D screen coordinates for SVG Leader Lines (0 React re-renders)
    const halfW = size.width * 0.5;
    const halfH = size.height * 0.5;
    for (let i = 0; i < CALLOUT_IDS.length; i++) {
      const id = CALLOUT_IDS[i];
      const worldPt = spatialState.dynamicAnchors[id];
      const out = spatialState.projectedCallouts[id];
      scratch.projVec.copy(worldPt).project(camera);

      const inFront = scratch.projVec.z >= -1 && scratch.projVec.z <= 1;
      const sx = scratch.projVec.x * halfW + halfW;
      const sy = -scratch.projVec.y * halfH + halfH;
      const inBounds = sx > -40 && sx < size.width + 40 && sy > -40 && sy < size.height + 40;

      out.x = sx;
      out.y = sy;
      out.visible = inFront && inBounds;
    }
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} intensity={0.28} color="#FFFFFF" />
      <directionalLight position={[6, 12, 8]} intensity={1.25} color="#FFF8EC" />
      <pointLight ref={accentLightRef} intensity={16} distance={26} decay={1.6} color="#FF4D00" />
      <pointLight ref={rimLightRef} intensity={11} distance={24} decay={1.6} color="#D4AF37" />

      {/* Free-Orbit Inspect Mode Controls (Enabled via [INSPECT 3D] or `O` key; scrolling smoothly snaps back) */}
      <OrbitControls
        ref={orbitRef}
        enabled={inspectMode}
        enableDamping
        dampingFactor={0.075}
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.85}
        minDistance={2.8}
        maxDistance={15}
      />

      {/* 340+ Velocity-Stretched Hyperspace Warp Light-Streaks */}
      <HyperspaceWarpStreaks perf={perf} />
    </>
  );
}
