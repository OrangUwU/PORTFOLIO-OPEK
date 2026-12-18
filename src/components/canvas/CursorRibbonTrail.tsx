'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState, THEMES } from '@/lib/spatialState';

const RIBBON_SEGMENTS = 24;
const CURVE_SAMPLES = 40;

const RIBBON_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Restrained silk light-painting on dark glass (subtle taper, crisp optical core, zero noisy spaghetti)
const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uEnergy;
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  void main() {
    float along = 1.0 - vUv.x;
    float edgeSoft = 1.0 - abs(vUv.y * 2.0 - 1.0);
    float core = pow(edgeSoft, 2.4);

    vec3 glassSpec = vec3(1.0, 0.96, 0.90);
    vec3 col = mix(uSecondary, uPrimary, smoothstep(0.2, 0.9, along));
    col = mix(col, glassSpec, pow(edgeSoft, 5.0) * smoothstep(0.65, 1.0, along) * 0.45);

    float alpha = pow(along, 1.85) * core * clamp(0.14 + uEnergy * 0.62, 0.0, 0.78);
    gl_FragColor = vec4(col * (1.05 + uEnergy * 0.65), alpha);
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

  const spinePoints = useMemo(
    () => Array.from({ length: RIBBON_SEGMENTS }, () => new THREE.Vector3(0, 0, 2.5)),
    []
  );
  const spineCurve = useMemo(() => new THREE.CatmullRomCurve3(spinePoints), [spinePoints]);
  const headVelocity = useRef(new THREE.Vector3());
  const ribbonEnergy = useRef(0.12);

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
        uEnergy: { value: 0.15 },
        uTime: { value: 0 },
        uPrimary: { value: new THREE.Color('#FF4D00') },
        uSecondary: { value: new THREE.Color('#D4AF37') },
      },
    });

    return { ribbonGeo: geo, ribbonMat: mat };
  }, []);

  const { particleGeo, particleMat, particles } = useMemo(() => {
    const count = perf.particleCount;
    const geo = new THREE.OctahedronGeometry(0.05, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: '#E8E6E1',
      metalness: 0.88,
      roughness: 0.22,
      emissive: '#281004',
      emissiveIntensity: 0.4,
    });

    const list: ParticleRecord[] = [];
    for (let i = 0; i < count; i++) {
      const corridorT = i / count;
      const angle = i * 2.3999632;
      const radius = 2.2 + ((i * 73) % 100) * 0.115;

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
        scale: 0.42 + ((i * 37) % 100) * 0.013,
        rotSpeed: 0.28 + ((i * 19) % 100) * 0.012,
        phase: (i * 0.41) % (Math.PI * 2),
      });
    }

    return { particleGeo: geo, particleMat: mat, particles: list };
  }, [perf.particleCount]);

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
    const nowSec = performance.now() * 0.001;

    camera.getWorldDirection(scratch.camDir);

    const ndcX = spatialState.pointerActive
      ? spatialState.pointerNdcX
      : Math.sin(t * 0.55) * 0.22;
    const ndcY = spatialState.pointerActive
      ? spatialState.pointerNdcY
      : Math.cos(t * 0.46) * 0.14 - spatialState.scrollVelocity * 0.1;

    scratch.ndcVec.set(ndcX, ndcY, 0.5).unproject(camera);
    scratch.rayDir.copy(scratch.ndcVec).sub(camera.position).normalize();

    const focalDist = perf.isMobile ? 5.8 : 5.1;
    scratch.targetWorld.copy(camera.position).addScaledVector(scratch.rayDir, focalDist);

    // Silky heavily damped head motion
    scratch.prevHead.copy(spinePoints[0]);
    const springK = 19.0;
    const damping = 0.8;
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

    const worldSpeed = spinePoints[0].distanceTo(scratch.prevHead) / Math.max(dt, 0.008);
    spatialState.pointerVelocity = THREE.MathUtils.lerp(
      spatialState.pointerVelocity,
      Math.min(2.0, worldSpeed * 0.085),
      dt * 9
    );

    const followRate = Math.min(1, dt * 28);
    for (let i = 1; i < RIBBON_SEGMENTS; i++) {
      spinePoints[i].lerp(spinePoints[i - 1], followRate * (0.84 - i * 0.01));
    }

    // Restrained light-painting width
    const posAttr = ribbonGeo.attributes.position as THREE.BufferAttribute;
    const activeEnergy = Math.min(
      1.2,
      spatialState.pointerVelocity * 0.8 + Math.abs(spatialState.smoothVelocity) * 0.55
    );
    ribbonEnergy.current = THREE.MathUtils.lerp(ribbonEnergy.current, activeEnergy, dt * 7);
    ribbonMat.uniforms.uEnergy.value = ribbonEnergy.current;
    ribbonMat.uniforms.uTime.value = t;

    const baseHalfWidth = (perf.isMobile ? 0.024 : 0.032) + ribbonEnergy.current * 0.032;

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

      const taper = Math.pow(1 - u, 1.5) * Math.sin(Math.min(1, u * 12) * Math.PI * 0.5);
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

    // 2. Update 1,260+ Instanced Micro-Prisms: Pointer Force-Field + Optical Core Radial Shockwave!
    const mesh = instancedRef.current;
    if (!mesh) return;

    const px = spatialState.pointerWorld.x;
    const py = spatialState.pointerWorld.y;
    const pz = spatialState.pointerWorld.z;
    const impulseStrength = 2.2 + spatialState.pointerVelocity * 4.8;
    const influenceRadiusSq = 18.0;
    const scrollDrift = spatialState.smoothVelocity * 0.4;
    const wireScale = spatialState.wireframeMode ? 1.2 : 1.0;

    // Expanding radial shockwave parameters when user clicks the Monolith crystal core
    const shockElapsed = nowSec - spatialState.coreShockwaveAt;
    const shockActive = shockElapsed >= 0 && shockElapsed < 1.65;
    const shockRadius = shockElapsed * 9.6;
    const shockDecay = shockActive ? 1 - shockElapsed / 1.65 : 0;
    const sx = spatialState.coreShockwaveOrigin.x;
    const sy = spatialState.coreShockwaveOrigin.y;
    const sz = spatialState.coreShockwaveOrigin.z;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Pointer repulsion + gentle swirl
      const dx = p.x - px;
      const dy = p.y - py;
      const dz = p.z - pz;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq < influenceRadiusSq && distSq > 0.001) {
        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / 4.24;
        const force = falloff * falloff * impulseStrength * dt;
        const inv = 1 / dist;
        p.vx += (dx * inv - dz * inv * 0.42) * force;
        p.vy += (dy * inv + 0.12) * force;
        p.vz += (dz * inv + dx * inv * 0.42) * force;
      }

      // Physical Damped Shockwave Wavefront from Optical Core Click!
      if (shockActive) {
        const rx = p.x - sx;
        const ry = p.y - sy;
        const rz = p.z - sz;
        const rDist = Math.sqrt(rx * rx + ry * ry + rz * rz);
        const band = Math.abs(rDist - shockRadius);
        if (band < 1.85 && rDist > 0.05) {
          const waveStrength = (1 - band / 1.85) * shockDecay * 14.5 * dt;
          const invR = 1 / rDist;
          p.vx += rx * invR * waveStrength;
          p.vy += ry * invR * waveStrength;
          p.vz += rz * invR * waveStrength;
        }
      }

      const targetX = p.baseX + Math.sin(t * 0.32 + p.phase) * 0.32;
      const targetY = p.baseY + Math.cos(t * 0.38 + p.phase) * 0.32 - scrollDrift;
      const targetZ = p.baseZ + Math.sin(t * 0.26 + p.phase * 1.3) * 0.32;

      p.vx = (p.vx + (targetX - p.x) * 2.3 * dt) * 0.91;
      p.vy = (p.vy + (targetY - p.y) * 2.3 * dt) * 0.91;
      p.vz = (p.vz + (targetZ - p.z) * 2.3 * dt) * 0.91;

      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      scratch.dummy.position.set(p.x, p.y, p.z);
      scratch.dummy.rotation.set(t * p.rotSpeed + p.phase, t * p.rotSpeed * 0.7, p.phase);
      const velocityBoost = 1 + Math.min(0.9, (Math.abs(p.vx) + Math.abs(p.vy)) * 5.2);
      scratch.dummy.scale.setScalar(p.scale * wireScale * velocityBoost);
      scratch.dummy.updateMatrix();
      mesh.setMatrixAt(i, scratch.dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={ribbonGeo} material={ribbonMat} frustumCulled={false} renderOrder={20} />
      <instancedMesh
        ref={instancedRef}
        args={[particleGeo, particleMat, particles.length]}
        frustumCulled={false}
      />
    </group>
  );
}
