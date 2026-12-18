'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState } from '@/lib/spatialState';

interface CameraRigProps {
  perf: PerformanceTier;
}

interface WarpStreakRecord {
  angle: number;
  radius: number;
  zOffset: number; // -22 .. +4 in camera local space
  baseLen: number;
  speedMult: number;
}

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

  // Assign #FF4D00, #D4AF37, and #E8E6E1 glowing streak colors once
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const mod = i % 10;
      if (mod < 4) {
        color.set('#FF5512'); // Solar Amber #FF4D00 boosted for bloom
      } else if (mod < 7) {
        color.set('#E6C14A'); // Champagne Gold #D4AF37
      } else {
        color.set('#E8E6E1'); // Liquid Chrome
      }
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count]);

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
    const vel = spatialState.smoothVelocity;
    const absVel = Math.abs(vel);

    smoothedSpeed.current = THREE.MathUtils.lerp(smoothedSpeed.current, absVel, dt * 10);
    const energy = Math.min(1.8, smoothedSpeed.current);

    // Anchor cylindrical warp corridor to camera transform
    if (groupRef.current) {
      groupRef.current.position.copy(camera.position);
      groupRef.current.quaternion.copy(camera.quaternion);
    }

    // Fade opacity gracefully: whisper-quiet when idle, luminous hyperspace tunnel during fast scroll/warp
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
      // Advance streak along camera local -Z/+Z corridor proportional to scroll velocity
      s.zOffset += dirSign * (1.8 + energy * 28.0) * s.speedMult * dt;
      if (s.zOffset > 3) s.zOffset -= 26;
      if (s.zOffset < -23) s.zOffset += 26;

      // Slight radial expansion on extreme warp speed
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
  const { camera } = useThree();
  const accentLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const readySignaled = useRef(false);
  const currentFovRef = useRef(perf.isMobile ? perf.cameraFov : 42);
  const smoothBankRef = useRef(0);
  const smoothPtrX = useRef(0);
  const smoothPtrY = useRef(0);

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
      tanPrev: new THREE.Vector3(),
      tanNext: new THREE.Vector3(),
      curvature: new THREE.Vector3(),
      camForward: new THREE.Vector3(),
      camRight: new THREE.Vector3(),
      camUp: new THREE.Vector3(),
      worldUp: new THREE.Vector3(0, 1, 0),
      solarCol: new THREE.Color('#FF4D00'),
      goldCol: new THREE.Color('#D4AF37'),
      craterCol: new THREE.Color('#00DFC8'),
      activeCol: new THREE.Color('#FF4D00'),
    }),
    []
  );

  useFrame((_, rawDelta) => {
    // Signal first warm rendered frame to unlock the v2.0 Hardware Boot Shutter
    if (!readySignaled.current) {
      readySignaled.current = true;
      spatialState.markWebGLReady();
    }

    const dt = Math.min(rawDelta, 0.05);
    const p = THREE.MathUtils.clamp(spatialState.scrollProgress, 0, 1);

    // Smooth Lenis velocity into spatialState.smoothVelocity for synchronized FPV banking, FOV, streaks & HUD skew
    spatialState.smoothVelocity = THREE.MathUtils.lerp(
      spatialState.smoothVelocity,
      spatialState.scrollVelocity,
      Math.min(1, dt * 8.5)
    );
    const vel = spatialState.smoothVelocity;
    const absVel = Math.abs(vel);

    posCurve.getPointAt(p, scratch.desiredPos);
    lookCurve.getPointAt(p, scratch.desiredLook);

    // Local spline curvature calculation for precision FPV drone banking roll
    const pPrev = Math.max(0, p - 0.02);
    const pNext = Math.min(1, p + 0.02);
    posCurve.getTangentAt(pPrev, scratch.tanPrev);
    posCurve.getTangentAt(pNext, scratch.tanNext);
    scratch.curvature.subVectors(scratch.tanNext, scratch.tanPrev);

    // Build orthonormal camera-local basis (right / up) for true parallax at any curve angle
    scratch.camForward.subVectors(scratch.desiredLook, scratch.desiredPos).normalize();
    scratch.camRight.crossVectors(scratch.camForward, scratch.worldUp);
    if (scratch.camRight.lengthSq() < 1e-4) {
      scratch.camRight.set(1, 0, 0);
    } else {
      scratch.camRight.normalize();
    }
    scratch.camUp.crossVectors(scratch.camRight, scratch.camForward).normalize();

    // Smoothly damped interactive pointer / touch micro-parallax across all 3D parallax planes
    const parallaxScaleX = perf.isMobile ? 0.28 : 0.62;
    const parallaxScaleY = perf.isMobile ? 0.2 : 0.4;
    smoothPtrX.current = THREE.MathUtils.lerp(smoothPtrX.current, spatialState.pointerNdcX, dt * 5.2);
    smoothPtrY.current = THREE.MathUtils.lerp(smoothPtrY.current, spatialState.pointerNdcY, dt * 5.2);

    scratch.desiredPos.addScaledVector(scratch.camRight, smoothPtrX.current * parallaxScaleX);
    scratch.desiredPos.addScaledVector(scratch.camUp, smoothPtrY.current * parallaxScaleY);

    // Silky damped flight interpolation along spline
    camera.position.lerp(scratch.desiredPos, Math.min(1, dt * 6.8));
    scratch.smoothLook.lerp(scratch.desiredLook, Math.min(1, dt * 7.4));
    camera.lookAt(scratch.smoothLook);

    // FPV Camera Banking Roll: curve lateral curvature * velocity + subtle pointer lean
    const lateralCurve = scratch.curvature.dot(scratch.camRight);
    const targetBank = THREE.MathUtils.clamp(
      -lateralCurve * (0.28 + absVel * 0.45) - vel * 0.055 - smoothPtrX.current * 0.045,
      -0.22,
      0.22
    );
    smoothBankRef.current = THREE.MathUtils.lerp(smoothBankRef.current, targetBank, dt * 6.5);
    camera.rotation.z += smoothBankRef.current;

    // Dynamic Dolly Zoom FOV Modulation (42° -> 56° desktop during rapid scroll/warp)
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

    // Continuously shift volumetric accent & rim lights along the camera corridor
    if (accentLightRef.current) {
      accentLightRef.current.position.set(
        scratch.smoothLook.x + 4.4,
        scratch.smoothLook.y + 3.8,
        scratch.smoothLook.z + 4.4
      );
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

      {/* 340+ Velocity-Stretched Hyperspace Warp Light-Streaks */}
      <HyperspaceWarpStreaks perf={perf} />
    </>
  );
}
