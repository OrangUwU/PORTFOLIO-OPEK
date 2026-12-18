'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState, THEMES } from '@/lib/spatialState';

const RIBBON_SEGMENTS = 28;
const CURVE_SAMPLES = 44;

const RIBBON_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uEnergy;
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  void main() {
    float along = 1.0 - vUv.x;
    float edgeSoft = 1.0 - abs(vUv.y * 2.0 - 1.0);
    float core = pow(edgeSoft, 1.85);
    float pulse = 0.85 + 0.15 * sin(vUv.x * 16.0 - uTime * 9.0);

    vec3 hotCore = vec3(1.0, 0.92, 0.8);
    vec3 col = mix(uSecondary, uPrimary, smoothstep(0.15, 0.88, along));
    col = mix(col, hotCore, pow(edgeSoft, 4.0) * smoothstep(0.55, 1.0, along) * 0.55);

    float alpha = pow(along, 1.4) * core * (0.28 + uEnergy * 0.95) * pulse;
    gl_FragColor = vec4(col * (1.2 + uEnergy * 1.1), clamp(alpha, 0.0, 1.0));
  }
`;

interface ParticleRecord {
  baseX: number;
  baseY: number;
  baseZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  rotSpeed: number;
  phase: number;
}

interface CursorRibbonTrailProps {
  perf: PerformanceTier;
}

export default function CursorRibbonTrail({ perf }: CursorRibbonTrailProps) {
  const { camera } = useThree();
  const instancedRef = useRef<THREE.InstancedMesh>(null);

  // Reusable scratch vectors (zero per-frame GC)
  const scratch = useMemo(
    () => ({
      ndcVec: new THREE.Vector3(),
      rayDir: new THREE.Vector3(),
      camDir: new THREE.Vector3(),
      targetWorld: new THREE.Vector3(),
      prevHead: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      viewVec: new THREE.Vector3(),
      side: new THREE.Vector3(),
      samplePt: new THREE.Vector3(),
      nextSamplePt: new THREE.Vector3(),
      dummy: new THREE.Object3D(),
    }),
    []
  );

  // Physics-damped ribbon spine control points
  const spinePoints = useMemo(
    () => Array.from({ length: RIBBON_SEGMENTS }, () => new THREE.Vector3(0, 0, 2.5)),
    []
  );
  const spineCurve = useMemo(() => new THREE.CatmullRomCurve3(spinePoints), [spinePoints]);
  const headVelocity = useRef(new THREE.Vector3());
  const ribbonEnergy = useRef(0.2);

  // Ribbon BufferGeometry & ShaderMaterial
  const { ribbonGeo, ribbonMat } = useMemo(() => {
    const vertCount = CURVE_SAMPLES * 2;
    const positions = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices: number[] = [];

    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const t = i / (CURVE_SAMPLES - 1);
      uvs[i * 4 + 0] = t;
      uvs[i * 4 + 1] = 0;
      uvs[i * 4 + 2] = t;
      uvs[i * 4 + 3] = 1;

      if (i < CURVE_SAMPLES - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    const mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERTEX_SHADER,
      fragmentShader: RIBBON_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uEnergy: { value: 0.25 },
        uTime: { value: 0 },
        uPrimary: { value: new THREE.Color('#FF4D00') },
        uSecondary: { value: new THREE.Color('#D4AF37') },
      },
    });

    return { ribbonGeo: geo, ribbonMat: mat };
  }, []);

  // 1,200+ Instanced Micro-Prisms distributed across all 5 chambers
  const { particleGeo, particleMat, particles } = useMemo(() => {
    const count = perf.particleCount;
    const geo = new THREE.OctahedronGeometry(0.055, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: '#E8E6E1',
      metalness: 0.88,
      roughness: 0.2,
      emissive: '#381506',
      emissiveIntensity: 0.55,
    });

    const list: ParticleRecord[] = [];
    // Distribute particles gracefully along the 5-chamber flight corridor
    for (let i = 0; i < count; i++) {
      const corridorT = i / count; // 0 -> 1 along chambers
      const angle = i * 2.3999632; // Golden angle spiral
      const radius = 2.0 + ((i * 73) % 100) * 0.115;

      // Center corridor tracks roughly (0, -42*t, -48*t)
      const cx = Math.cos(angle) * radius;
      const cy = -corridorT * 44 + Math.sin(i * 1.7) * 5.2;
      const cz = -corridorT * 50 + Math.sin(angle) * radius;

      list.push({
        baseX: cx,
        baseY: cy,
        baseZ: cz,
        x: cx,
        y: cy,
        z: cz,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 0.45 + ((i * 37) % 100) * 0.014,
        rotSpeed: 0.35 + ((i * 19) % 100) * 0.015,
        phase: (i * 0.41) % (Math.PI * 2),
      });
    }

    return { particleGeo: geo, particleMat: mat, particles: list };
  }, [perf.particleCount]);

  // Set per-instance luxury colors reactive to the active 3-palette theme
  useEffect(() => {
    const paint = () => {
      const mesh = instancedRef.current;
      if (!mesh) return;
      const theme = THEMES[spatialState.theme];
      ribbonMat.uniforms.uPrimary.value.set(theme.primary);
      ribbonMat.uniforms.uSecondary.value.set(theme.secondary);
      ribbonMat.blending = theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;

      const color = new THREE.Color();
      for (let i = 0; i < particles.length; i++) {
        const r = i % 10;
        if (r === 0 || r === 1) {
          color.set(theme.primary);
        } else if (r === 2 || r === 3 || r === 4) {
          color.set(theme.secondary);
        } else {
          color.set(theme.isLight ? '#4A4B50' : '#CFCBC2');
        }
        mesh.setColorAt(i, color);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    paint();
    return spatialState.subscribe('theme', paint);
  }, [particles, ribbonMat]);

  // Explicit GPU resource cleanup
  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
      ribbonMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [ribbonGeo, ribbonMat, particleGeo, particleMat]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);
    const t = state.clock.elapsedTime;

    // 1. Unproject NDC pointer into 3D world space at a crisp plane 5.2 units ahead of camera
    camera.getWorldDirection(scratch.camDir);

    // On mobile/idle without active pointer drag, synthesize a subtle orbital lure coupled to scroll velocity
    const ndcX = spatialState.pointerActive
      ? spatialState.pointerNdcX
      : Math.sin(t * 0.65) * 0.28;
    const ndcY = spatialState.pointerActive
      ? spatialState.pointerNdcY
      : Math.cos(t * 0.52) * 0.18 - spatialState.scrollVelocity * 0.12;

    scratch.ndcVec.set(ndcX, ndcY, 0.5).unproject(camera);
    scratch.rayDir.copy(scratch.ndcVec).sub(camera.position).normalize();

    const focalDist = perf.isMobile ? 5.8 : 5.1;
    scratch.targetWorld
      .copy(camera.position)
      .addScaledVector(scratch.rayDir, focalDist);

    // Spring-damped head motion
    scratch.prevHead.copy(spinePoints[0]);
    const springK = 22.0;
    const damping = 0.78;
    headVelocity.current.x =
      (headVelocity.current.x + (scratch.targetWorld.x - spinePoints[0].x) * springK * dt) *
      damping;
    headVelocity.current.y =
      (headVelocity.current.y + (scratch.targetWorld.y - spinePoints[0].y) * springK * dt) *
      damping;
    headVelocity.current.z =
      (headVelocity.current.z + (scratch.targetWorld.z - spinePoints[0].z) * springK * dt) *
      damping;

    spinePoints[0].add(headVelocity.current);
    spatialState.pointerWorld.copy(spinePoints[0]);

    // Measure live pointer speed in world units
    const worldSpeed = spinePoints[0].distanceTo(scratch.prevHead) / Math.max(dt, 0.008);
    spatialState.pointerVelocity = THREE.MathUtils.lerp(
      spatialState.pointerVelocity,
      Math.min(2.2, worldSpeed * 0.095),
      dt * 10
    );

    // Follow chain for ribbon trail segments
    const followRate = Math.min(1, dt * 26);
    for (let i = 1; i < RIBBON_SEGMENTS; i++) {
      spinePoints[i].lerp(spinePoints[i - 1], followRate * (0.82 - i * 0.01));
    }

    // Rebuild Catmull-Rom ribbon triangle strip facing camera
    const posAttr = ribbonGeo.attributes.position as THREE.BufferAttribute;
    const activeEnergy = Math.min(
      1.4,
      spatialState.pointerVelocity * 0.9 + Math.abs(spatialState.smoothVelocity) * 0.85 + 0.14
    );
    ribbonEnergy.current = THREE.MathUtils.lerp(ribbonEnergy.current, activeEnergy, dt * 7);
    ribbonMat.uniforms.uEnergy.value = ribbonEnergy.current;
    ribbonMat.uniforms.uTime.value = t;

    const baseHalfWidth = (perf.isMobile ? 0.045 : 0.062) + ribbonEnergy.current * 0.055;

    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const u = i / (CURVE_SAMPLES - 1);
      const uNext = Math.min(1, u + 0.025);
      spineCurve.getPoint(u, scratch.samplePt);
      spineCurve.getPoint(uNext, scratch.nextSamplePt);

      scratch.tangent.subVectors(scratch.nextSamplePt, scratch.samplePt);
      if (scratch.tangent.lengthSq() < 1e-6) {
        scratch.tangent.set(1, 0, 0);
      } else {
        scratch.tangent.normalize();
      }

      scratch.viewVec.subVectors(camera.position, scratch.samplePt).normalize();
      scratch.side.crossVectors(scratch.tangent, scratch.viewVec);
      if (scratch.side.lengthSq() < 1e-6) {
        scratch.side.set(0, 1, 0);
      } else {
        scratch.side.normalize();
      }

      // Smooth silk taper from head to razor-fine tail
      const taper = Math.pow(1 - u, 1.35) * Math.sin(Math.min(1, u * 12) * Math.PI * 0.5);
      const halfW = baseHalfWidth * taper;

      const idx = i * 2;
      posAttr.setXYZ(
        idx,
        scratch.samplePt.x + scratch.side.x * halfW,
        scratch.samplePt.y + scratch.side.y * halfW,
        scratch.samplePt.z + scratch.side.z * halfW
      );
      posAttr.setXYZ(
        idx + 1,
        scratch.samplePt.x - scratch.side.x * halfW,
        scratch.samplePt.y - scratch.side.y * halfW,
        scratch.samplePt.z - scratch.side.z * halfW
      );
    }
    posAttr.needsUpdate = true;

    // 2. Update 1,200+ Instanced Micro-Prisms with pointer gravitational repulsion & swirl
    const mesh = instancedRef.current;
    if (!mesh) return;

    const px = spatialState.pointerWorld.x;
    const py = spatialState.pointerWorld.y;
    const pz = spatialState.pointerWorld.z;
    const impulseStrength = 2.6 + spatialState.pointerVelocity * 5.4;
    const influenceRadiusSq = 18.5; // radius ~4.3 units
    const scrollDrift = spatialState.scrollVelocity * 0.45;
    const wireScale = spatialState.wireframeMode ? 1.25 : 1.0;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - px;
      const dy = p.y - py;
      const dz = p.z - pz;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq < influenceRadiusSq && distSq > 0.001) {
        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / 4.3;
        const force = falloff * falloff * impulseStrength * dt;
        const inv = 1 / dist;
        // Radial repulsion + subtle tangential vortex swirl
        p.vx += (dx * inv - dz * inv * 0.45) * force;
        p.vy += (dy * inv + 0.15) * force;
        p.vz += (dz * inv + dx * inv * 0.45) * force;
      }

      // Spring restoration toward harmonic floating orbit
      const targetX = p.baseX + Math.sin(t * 0.35 + p.phase) * 0.35;
      const targetY = p.baseY + Math.cos(t * 0.42 + p.phase) * 0.35 - scrollDrift;
      const targetZ = p.baseZ + Math.sin(t * 0.28 + p.phase * 1.3) * 0.35;

      p.vx = (p.vx + (targetX - p.x) * 2.4 * dt) * 0.91;
      p.vy = (p.vy + (targetY - p.y) * 2.4 * dt) * 0.91;
      p.vz = (p.vz + (targetZ - p.z) * 2.4 * dt) * 0.91;

      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      scratch.dummy.position.set(p.x, p.y, p.z);
      scratch.dummy.rotation.set(t * p.rotSpeed + p.phase, t * p.rotSpeed * 0.7, p.phase);
      const velocityBoost = 1 + Math.min(0.85, (Math.abs(p.vx) + Math.abs(p.vy)) * 5.5);
      scratch.dummy.scale.setScalar(p.scale * wireScale * velocityBoost);
      scratch.dummy.updateMatrix();
      mesh.setMatrixAt(i, scratch.dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Silky Additive 3D Cursor Ribbon Trail */}
      <mesh geometry={ribbonGeo} material={ribbonMat} frustumCulled={false} renderOrder={20} />

      {/* 1,200+ Force-Field Responsive Instanced Micro-Prisms */}
      <instancedMesh
        ref={instancedRef}
        args={[particleGeo, particleMat, particles.length]}
        frustumCulled={false}
      />
    </group>
  );
}
