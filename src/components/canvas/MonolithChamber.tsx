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
  color: string;
  rotAxis: THREE.Vector3;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function MonolithChamber({ perf }: MonolithChamberProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreCageRef = useRef<THREE.Mesh>(null);
  const innerSolarRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const cadRefs = useRef<(THREE.Mesh | null)[]>([]);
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
      const colors = ['#18181E', '#D4AF37', '#26262E', '#E8E6E1'];

      items.push({
        dir,
        baseRadius: 1.55,
        explodeDistance: 2.35 + (i % 3) * 0.55,
        shape: shapes[i % 3],
        color: colors[i % colors.length],
        rotAxis: new THREE.Vector3(
          Math.sin(i * 1.3),
          Math.cos(i * 0.9),
          Math.sin(i * 2.1)
        ).normalize(),
      });
    }
    return items;
  }, []);

  // Shared Geometries & Materials (explicitly disposed on unmount)
  const {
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
    const r1 = new THREE.TorusGeometry(2.15, 0.065, 20, 96);
    const r2 = new THREE.TorusGeometry(2.65, 0.048, 18, 96);
    const r3 = new THREE.TorusGeometry(3.15, 0.032, 16, 108);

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
      emissiveIntensity: 0.35,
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

    // Visibility culling once camera is deep inside Chambers 04-05
    if (rootRef.current) {
      rootRef.current.visible = p < 0.62;
    }
    if (p >= 0.62) return;

    titaniumMat.wireframe = wire;
    goldMat.wireframe = wire;
    chromeMat.wireframe = wire;

    // Chamber 02 radial explosion factor (0 in Hero -> 1 at peak Dissection -> smoothly eases out into Chamber 03)
    const dissectIn = smoothstep(0.16, 0.32, p);
    const dissectFade = 1 - smoothstep(0.42, 0.56, p);
    const dissect = dissectIn * dissectFade;

    // Subtle pointer tilt response on the sculpture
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
      // Graceful scale fade as camera descends to Mt. Ijen Caldera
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

    if (innerSolarRef.current) {
      innerSolarRef.current.rotation.y = -t * 0.9;
      innerSolarRef.current.rotation.z = t * 0.6;
      const pulse = 0.56 + Math.sin(t * 2.8) * 0.05 + dissect * 0.18;
      innerSolarRef.current.scale.setScalar(pulse);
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

    // Update 12 Exploding CAD Components + Glowing #FF4D00 Laser Telemetry Beams
    const beamAttr = solarBeamGeo.attributes.position as THREE.BufferAttribute;
    solarBeamMat.opacity = Math.min(0.92, dissect * 1.15);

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
        // Compactly tucked into the monolith shell at hero, dramatically expanding on dissection
        const pieceScale = 0.58 + dissect * 0.72;
        mesh.scale.setScalar(pieceScale);
      }

      // Laser telemetry beam connecting core edge -> exploded CAD component
      const vIdx = i * 2;
      beamAttr.setXYZ(vIdx, piece.dir.x * 0.55, piece.dir.y * 0.55, piece.dir.z * 0.55);
      beamAttr.setXYZ(vIdx + 1, x, y, z);
    }
    beamAttr.needsUpdate = true;
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Layer 1: Inner Solar Filament Core (blooms above luminanceThreshold=0.85) */}
      <mesh ref={innerSolarRef}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshBasicMaterial color="#FF5A12" toneMapped={false} />
      </mesh>

      {/* Layer 2: Refractive Dispersive Crystal Core (MeshTransmissionMaterial) */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.32, 1]} />
        <MeshTransmissionMaterial
          resolution={perf.transmissionResolution}
          samples={perf.transmissionSamples}
          ior={1.55}
          chromaticAberration={0.06}
          thickness={1.5}
          roughness={0.08}
          anisotropy={0.35}
          distortion={0.16}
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

      {/* Layer 3: Concentric Anodized Titanium & Champagne Gold Gyroscopic Rings */}
      <mesh ref={ring1Ref} geometry={ring1Geo} material={titaniumMat} />
      <mesh ref={ring2Ref} geometry={ring2Geo} material={goldMat} />
      <mesh ref={ring3Ref} geometry={ring3Geo} material={chromeMat} />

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
