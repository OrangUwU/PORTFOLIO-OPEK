'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState } from '@/lib/spatialState';

interface MonolithChamberProps {
  perf: PerformanceTier;
}

interface CadPieceSpec {
  dir: THREE.Vector3;
  baseRadius: number;
  explodeDistance: number;
  shape: 'fin' | 'prism' | 'plate';
  rotAxis: THREE.Vector3;
}

interface SatelliteSpec {
  inclinationX: number;
  inclinationZ: number;
  radius: number;
  speed: number;
  phase: number;
  accent: string;
}

const PLASMA_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    float pulse = sin(vLocalDir.x * 6.0 + uTime * 3.1) * cos(vLocalDir.y * 6.5 - uTime * 2.4) * sin(vLocalDir.z * 5.8 + uTime * 2.8);
    vec3 displaced = position + normal * (pulse * (0.045 + uEnergy * 0.055));
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLASMA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  // Multi-harmonic 3D plasma interference field
  float plasmaField(vec3 p, float t) {
    float a = sin(p.x * 5.2 + t * 2.2) * cos(p.y * 4.8 - t * 1.9);
    float b = sin((p.y + p.z) * 7.5 + t * 3.1) * 0.55;
    float c = cos(length(p.xy * 4.0) - t * 3.6 + p.z * 6.0) * 0.45;
    return (a + b + c) * 0.5 + 0.5;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.1);

    float f1 = plasmaField(vLocalDir * 1.3, uTime);
    float f2 = plasmaField(vLocalDir * 2.4 + vec3(f1 * 0.5), -uTime * 0.8);
    float filaments = pow(clamp(f1 * 0.6 + f2 * 0.65, 0.0, 1.0), 1.8);

    vec3 obsidianCore = vec3(0.14, 0.03, 0.01);
    vec3 solarAmber = vec3(1.0, 0.302, 0.0);    // #FF4D00
    vec3 champagneGold = vec3(0.831, 0.686, 0.216); // #D4AF37
    vec3 whiteHot = vec3(1.0, 0.94, 0.82);

    vec3 col = mix(obsidianCore, solarAmber, smoothstep(0.18, 0.72, filaments));
    col = mix(col, champagneGold, smoothstep(0.55, 0.92, f2));
    col += whiteHot * pow(filaments, 3.2) * (0.7 + uEnergy * 0.5);
    col += mix(solarAmber, champagneGold, 0.45) * fresnel * (1.25 + uEnergy * 0.8);

    // Push above luminanceThreshold 0.85 so core filaments glow luxuriously through the crystal
    gl_FragColor = vec4(col * (1.35 + uEnergy * 0.65), 1.0);
  }
`;

const VERNIER_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VERNIER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uDissect;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    float r = length(vPos.xy);
    float angle = atan(vPos.y, vPos.x); // -PI..PI
    float normAngle = (angle + 3.14159265) / 6.2831853;

    // 72 minor vernier graduation ticks + 12 major precision indices
    float minorTicks = smoothstep(0.91, 0.985, abs(sin(angle * 36.0)));
    float majorTicks = smoothstep(0.97, 0.996, abs(sin(angle * 6.0)));

    float innerBand = smoothstep(2.38, 2.40, r) * (1.0 - smoothstep(2.47, 2.49, r));
    float tickBand = smoothstep(2.36, 2.38, r) * (1.0 - smoothstep(2.44 + majorTicks * 0.08, 2.46 + majorTicks * 0.08, r));

    // Rotating solar laser sweep arc around the Vernier ring
    float laserPhase = fract(normAngle - uTime * 0.24);
    float laserArc = smoothstep(0.22, 0.0, laserPhase);
    float laserEdge = smoothstep(0.025, 0.0, abs(r - 2.495));

    vec3 titanium = vec3(0.09, 0.092, 0.11);
    vec3 gold = vec3(0.831, 0.686, 0.216);
    vec3 solar = vec3(1.0, 0.302, 0.0);

    vec3 col = titanium * innerBand * 0.6;
    col += gold * minorTicks * tickBand * 0.85;
    col += solar * majorTicks * tickBand * (1.65 + uDissect * 0.8);
    col += solar * laserArc * laserEdge * 2.2;

    float alpha = clamp(innerBand * 0.45 + (minorTicks * 0.65 + majorTicks) * tickBand + laserArc * laserEdge * 0.95, 0.0, 1.0);
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const SATELLITES: SatelliteSpec[] = [
  { inclinationX: 0.55, inclinationZ: 0.22, radius: 2.85, speed: 0.85, phase: 0.0, accent: '#FF5512' },
  { inclinationX: -0.68, inclinationZ: 0.45, radius: 3.12, speed: -0.72, phase: 1.57, accent: '#F2C94C' },
  { inclinationX: 0.32, inclinationZ: -0.74, radius: 2.95, speed: 0.96, phase: 3.14, accent: '#FF5512' },
  { inclinationX: -0.42, inclinationZ: -0.52, radius: 3.35, speed: -0.64, phase: 4.71, accent: '#E8E6E1' },
];

export default function MonolithChamber({ perf }: MonolithChamberProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreCageRef = useRef<THREE.Mesh>(null);
  const plasmaRef = useRef<THREE.Mesh>(null);
  const vernierRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const cadRefs = useRef<(THREE.Mesh | null)[]>([]);
  const satRefs = useRef<(THREE.Group | null)[]>([]);
  const beamLineRef = useRef<THREE.LineSegments>(null);

  // 12 deterministic radial CAD sub-assembly pieces for Chamber 02 Optical Dissection
  const cadPieces = useMemo<CadPieceSpec[]>(() => {
    const items: CadPieceSpec[] = [];
    for (let i = 0; i < 12; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 12);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi) * 0.88,
        Math.sin(phi) * Math.sin(theta)
      ).normalize();

      const shapes: ('fin' | 'prism' | 'plate')[] = ['fin', 'prism', 'plate'];

      items.push({
        dir,
        baseRadius: 1.55,
        explodeDistance: 2.4 + (i % 3) * 0.55,
        shape: shapes[i % 3],
        rotAxis: new THREE.Vector3(
          Math.sin(i * 1.3),
          Math.cos(i * 0.9),
          Math.sin(i * 2.1)
        ).normalize(),
      });
    }
    return items;
  }, []);

  // Shared Geometries & Shaders (explicitly disposed on unmount)
  const {
    plasmaGeo,
    plasmaMat,
    vernierGeo,
    vernierMat,
    ring1Geo,
    ring2Geo,
    ring3Geo,
    finGeo,
    prismGeo,
    plateGeo,
    titaniumMat,
    goldMat,
    chromeMat,
    solarBeamGeo,
    solarBeamMat,
  } = useMemo(() => {
    const pGeo = new THREE.IcosahedronGeometry(0.68, 4);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: PLASMA_VERTEX,
      fragmentShader: PLASMA_FRAGMENT,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.25 },
      },
    });

    const vGeo = new THREE.RingGeometry(2.34, 2.54, 128);
    const vMat = new THREE.ShaderMaterial({
      vertexShader: VERNIER_VERTEX,
      fragmentShader: VERNIER_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uDissect: { value: 0 },
      },
    });

    const r1 = new THREE.TorusGeometry(2.12, 0.062, 20, 96);
    const r2 = new THREE.TorusGeometry(2.68, 0.046, 18, 96);
    const r3 = new THREE.TorusGeometry(3.18, 0.032, 16, 108);

    const fin = new THREE.BoxGeometry(0.18, 0.78, 0.34);
    const prism = new THREE.OctahedronGeometry(0.28, 0);
    const plate = new THREE.CylinderGeometry(0.32, 0.32, 0.09, 6);

    const tMat = new THREE.MeshStandardMaterial({
      color: '#17171D',
      metalness: 0.92,
      roughness: 0.22,
    });
    const gMat = new THREE.MeshStandardMaterial({
      color: '#D4AF37',
      metalness: 0.95,
      roughness: 0.16,
      emissive: '#3D2704',
      emissiveIntensity: 0.38,
    });
    const cMat = new THREE.MeshStandardMaterial({
      color: '#E8E6E1',
      metalness: 0.96,
      roughness: 0.12,
    });

    // 12 dynamic laser telemetry beams (24 vertices = 12 segments from core -> each CAD component)
    const beamPositions = new Float32Array(12 * 2 * 3);
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(beamPositions, 3));

    const beamMat = new THREE.LineBasicMaterial({
      color: '#FF4D00',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });

    return {
      plasmaGeo: pGeo,
      plasmaMat: pMat,
      vernierGeo: vGeo,
      vernierMat: vMat,
      ring1Geo: r1,
      ring2Geo: r2,
      ring3Geo: r3,
      finGeo: fin,
      prismGeo: prism,
      plateGeo: plate,
      titaniumMat: tMat,
      goldMat: gMat,
      chromeMat: cMat,
      solarBeamGeo: beamGeo,
      solarBeamMat: beamMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      plasmaGeo.dispose();
      plasmaMat.dispose();
      vernierGeo.dispose();
      vernierMat.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      ring3Geo.dispose();
      finGeo.dispose();
      prismGeo.dispose();
      plateGeo.dispose();
      titaniumMat.dispose();
      goldMat.dispose();
      chromeMat.dispose();
      solarBeamGeo.dispose();
      solarBeamMat.dispose();
    };
  }, [
    plasmaGeo,
    plasmaMat,
    vernierGeo,
    vernierMat,
    ring1Geo,
    ring2Geo,
    ring3Geo,
    finGeo,
    prismGeo,
    plateGeo,
    titaniumMat,
    goldMat,
    chromeMat,
    solarBeamGeo,
    solarBeamMat,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = spatialState.scrollProgress;
    const wire = spatialState.wireframeMode;

    if (rootRef.current) {
      rootRef.current.visible = p < 0.62;
    }
    if (p >= 0.62) return;

    titaniumMat.wireframe = wire;
    goldMat.wireframe = wire;
    chromeMat.wireframe = wire;

    const dissectIn = smoothstep(0.16, 0.32, p);
    const dissectFade = 1 - smoothstep(0.42, 0.56, p);
    const dissect = dissectIn * dissectFade;
    const velEnergy = Math.min(1, Math.abs(spatialState.smoothVelocity) * 0.9);

    // Update Plasma Singularity & Vernier Ring GLSL uniforms
    plasmaMat.uniforms.uTime.value = t;
    plasmaMat.uniforms.uEnergy.value = THREE.MathUtils.lerp(
      plasmaMat.uniforms.uEnergy.value,
      0.22 + dissect * 0.65 + velEnergy * 0.55,
      dt * 6
    );
    vernierMat.uniforms.uTime.value = t;
    vernierMat.uniforms.uDissect.value = dissect;

    // Subtle pointer tilt response on the monolith
    const ptrX = spatialState.pointerNdcX * 0.24;
    const ptrY = spatialState.pointerNdcY * 0.18;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        ptrX + p * Math.PI * 1.4,
        dt * 4.5
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -ptrY * 0.6,
        dt * 4.5
      );
      const scaleFade = 1 - smoothstep(0.44, 0.58, p) * 0.55;
      rootRef.current.scale.setScalar(scaleFade);
    }

    // Core crystal spin & subtle breathing
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.35 + p * 4.0;
      coreRef.current.rotation.x = Math.sin(t * 0.45) * 0.28 + dissect * 0.5;
      coreRef.current.scale.setScalar(1 + dissect * 0.14);
    }

    if (coreCageRef.current) {
      coreCageRef.current.visible = wire;
      coreCageRef.current.rotation.y = t * 0.35 + p * 4.0;
      coreCageRef.current.rotation.x = Math.sin(t * 0.45) * 0.28 + dissect * 0.5;
      coreCageRef.current.scale.setScalar(1.03 + dissect * 0.14);
    }

    if (plasmaRef.current) {
      plasmaRef.current.rotation.y = -t * 0.72;
      plasmaRef.current.rotation.z = t * 0.45;
      const pulse = 0.94 + Math.sin(t * 2.6) * 0.05 + dissect * 0.22;
      plasmaRef.current.scale.setScalar(pulse);
    }

    // Precision Vernier Ring counter-rotation & dissection expansion
    if (vernierRef.current) {
      vernierRef.current.rotation.x = Math.PI * 0.18 + Math.sin(t * 0.3) * 0.12;
      vernierRef.current.rotation.y = Math.cos(t * 0.28) * 0.15;
      vernierRef.current.rotation.z = -t * 0.18 - p * 3.4;
      vernierRef.current.scale.setScalar(1 + dissect * 0.36);
    }

    // 3 Concentric Gyroscopic Rings expanding outward during Optical Dissection
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.42 + p * 5.2;
      ring1Ref.current.rotation.y = t * 0.28;
      ring1Ref.current.scale.setScalar(1 + dissect * 0.26);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.34 - p * 4.4;
      ring2Ref.current.rotation.z = Math.PI * 0.35 + Math.sin(t * 0.5) * 0.2;
      ring2Ref.current.scale.setScalar(1 + dissect * 0.42);
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = Math.PI * 0.42 + Math.cos(t * 0.35) * 0.18;
      ring3Ref.current.rotation.z = t * 0.22 + p * 3.1;
      ring3Ref.current.scale.setScalar(1 + dissect * 0.56);
    }

    // 4 Inclined Micro-Satellite Beacons locking & expanding smoothly across Chambers 01-02
    SATELLITES.forEach((sat, idx) => {
      const grp = satRefs.current[idx];
      if (!grp) return;
      const orbitAngle = t * sat.speed + sat.phase + dissect * Math.PI * 0.5;
      const r = sat.radius * (1 + dissect * 0.48);
      // Position inside inclined orbital plane
      const lx = Math.cos(orbitAngle) * r;
      const lz = Math.sin(orbitAngle) * r;
      const cosX = Math.cos(sat.inclinationX);
      const sinX = Math.sin(sat.inclinationX);
      const cosZ = Math.cos(sat.inclinationZ);
      const sinZ = Math.sin(sat.inclinationZ);

      const y1 = -lz * sinX;
      const z1 = lz * cosX;
      const x2 = lx * cosZ - y1 * sinZ;
      const y2 = lx * sinZ + y1 * cosZ;

      grp.position.set(x2, y2, z1);
      grp.rotation.set(t * 1.4, t * 1.1, idx);
    });

    // Update 12 Exploding CAD Components + Glowing #FF4D00 Laser Telemetry Beams
    const beamAttr = solarBeamGeo.attributes.position as THREE.BufferAttribute;
    solarBeamMat.opacity = Math.min(0.94, dissect * 1.15);

    for (let i = 0; i < cadPieces.length; i++) {
      const piece = cadPieces[i];
      const mesh = cadRefs.current[i];
      const dist = piece.baseRadius + dissect * piece.explodeDistance;
      const orbitOffset = Math.sin(t * 0.8 + i * 0.7) * 0.08 * (0.2 + dissect);

      const x = piece.dir.x * (dist + orbitOffset);
      const y = piece.dir.y * (dist + orbitOffset);
      const z = piece.dir.z * (dist + orbitOffset);

      if (mesh) {
        mesh.position.set(x, y, z);
        mesh.rotation.set(
          t * 0.35 * piece.rotAxis.x + dissect * 1.2,
          t * 0.45 * piece.rotAxis.y + i * 0.5,
          t * 0.3 * piece.rotAxis.z
        );
        const pieceScale = 0.58 + dissect * 0.72;
        mesh.scale.setScalar(pieceScale);
      }

      const vIdx = i * 2;
      beamAttr.setXYZ(vIdx, piece.dir.x * 0.55, piece.dir.y * 0.55, piece.dir.z * 0.55);
      beamAttr.setXYZ(vIdx + 1, x, y, z);
    }
    beamAttr.needsUpdate = true;
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Layer 1: Procedural GLSL Plasma Singularity Sphere pulsing in #FF4D00 & #D4AF37 */}
      <mesh ref={plasmaRef} geometry={plasmaGeo} material={plasmaMat} />

      {/* Layer 2: Refractive Dispersive Crystal Core (MeshTransmissionMaterial) */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.32, 1]} />
        <MeshTransmissionMaterial
          resolution={perf.transmissionResolution}
          samples={perf.transmissionSamples}
          ior={1.55}
          chromaticAberration={0.06}
          thickness={1.5}
          roughness={0.07}
          anisotropy={0.35}
          distortion={0.18}
          distortionScale={0.45}
          temporalDistortion={0.14}
          attenuationDistance={2.2}
          attenuationColor="#FFD39E"
          color="#F7F4EC"
          backside={false}
        />
      </mesh>

      {/* CAD Wireframe Shell Overlay (Visible when W key / CAD mode is engaged) */}
      <mesh ref={coreCageRef} visible={false}>
        <icosahedronGeometry args={[1.34, 1]} />
        <meshBasicMaterial color="#FF4D00" wireframe toneMapped={false} />
      </mesh>

      {/* Pre-Warm Animated Laser & Precision Vernier Tick Calibration Ring */}
      <mesh ref={vernierRef} geometry={vernierGeo} material={vernierMat} />

      {/* Layer 3: Concentric Anodized Titanium & Champagne Gold Gyroscopic Rings */}
      <mesh ref={ring1Ref} geometry={ring1Geo} material={titaniumMat} />
      <mesh ref={ring2Ref} geometry={ring2Geo} material={goldMat} />
      <mesh ref={ring3Ref} geometry={ring3Geo} material={chromeMat} />

      {/* 4 Inclined Orbital Micro-Satellite Beacons */}
      {SATELLITES.map((sat, idx) => (
        <group
          key={idx}
          ref={(el) => {
            satRefs.current[idx] = el;
          }}
        >
          <mesh>
            <octahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color={sat.accent} toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.012, 8, 28]} />
            <meshBasicMaterial color="#D4AF37" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}

      {/* Layer 4: 12 Exploding CAD Components for Chamber 02 Optical Dissection */}
      {cadPieces.map((piece, idx) => {
        const geo =
          piece.shape === 'fin'
            ? finGeo
            : piece.shape === 'prism'
              ? prismGeo
              : plateGeo;
        const mat =
          idx % 3 === 0 ? titaniumMat : idx % 3 === 1 ? goldMat : chromeMat;

        return (
          <mesh
            key={idx}
            ref={(el) => {
              cadRefs.current[idx] = el;
            }}
            geometry={geo}
            material={mat}
          />
        );
      })}

      {/* 12 Glowing #FF4D00 Laser Telemetry Beams linking core to dissected CAD pieces */}
      <lineSegments ref={beamLineRef} geometry={solarBeamGeo} material={solarBeamMat} />
    </group>
  );
}
