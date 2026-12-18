'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState, THEMES } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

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
}

/**
 * HUBTOWN-INSPIRED GLSL MOUSE-REVEAL CNC TITANIUM SURFACE SHADER
 * In shadow: matte bead-blasted dark titanium (#0B0B0D) or Arctic anodized aluminum.
 * Under the cursor optical light cone: unveils laser-etched Banyuwangi topographic isolines,
 * anodized bevel seams, precision micro-crosshairs, and specular CNC finish.
 */
const TITANIUM_REVEAL_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const TITANIUM_REVEAL_FRAGMENT = /* glsl */ `
  uniform vec3 uPointerWorld;
  uniform float uTime;
  uniform float uDissect;
  uniform float uIsLight;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  // Bead-blasted CNC aluminum micro-grain hash
  float grainHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Banyuwangi / Mt. Ijen miniature topographic field etched beneath titanium surface
  float topoHeight(vec2 p) {
    float a = sin(p.x * 3.6 + p.y * 2.1) * cos(p.y * 3.1 - p.x * 1.4);
    float b = sin(length(p * 2.4) * 3.2 - 0.6) * 0.65;
    float c = cos(p.x * 7.2 - p.y * 5.8) * 0.28;
    return a + b + c;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.55, 0.82, 0.45));
    vec3 H = normalize(L + V);

    float diff = clamp(dot(N, L), 0.0, 1.0);
    float spec = pow(max(dot(N, H), 0.0), 42.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Bead-blasted matte obsidian titanium (#0B0B0D) vs Arctic anodized aluminum
    float grain = (grainHash(floor(vWorldPos.xy * 120.0 + vWorldPos.z * 80.0)) - 0.5) * 0.028;
    vec3 darkTitanium = vec3(0.043, 0.044, 0.052) + grain;
    vec3 arcticAlu = vec3(0.76, 0.75, 0.72) + grain;
    vec3 baseMat = mix(darkTitanium, arcticAlu, uIsLight);

    // Optical Mouse-Reveal Cone (measures 3D proximity to unprojected pointer world beam)
    vec3 rayToPoint = vWorldPos - cameraPosition;
    vec3 rayToCursor = normalize(uPointerWorld - cameraPosition);
    float projDist = dot(rayToPoint, rayToCursor);
    vec3 closestOnRay = cameraPosition + rayToCursor * projDist;
    float coneDist = length(vWorldPos - closestOnRay);

    float revealCone = smoothstep(2.45, 0.22, coneDist);
    // Subtle ambient architectural light scan so surface detail breathes gently even when idle
    float idleScan = smoothstep(0.65, 0.0, abs(vWorldPos.y - sin(uTime * 0.45) * 2.4)) * 0.24;
    float reveal = clamp(revealCone + idleScan + uDissect * 0.28, 0.0, 1.0);

    // Hidden CNC Laser-Etched Banyuwangi Topographic Isolines
    float topo = topoHeight(vLocalPos.xy * 1.45 + vLocalPos.zz * 0.85);
    float iso = abs(fract(topo * 2.8 - 0.5) - 0.5) / max(fwidth(topo * 2.8), 0.0001);
    float topoLine = 1.0 - min(iso, 1.0);

    // Hidden CNC Micro-Grid & Anodized Bevel Seams
    float gx = abs(fract(vUv.x * 10.0 - 0.5) - 0.5) / max(fwidth(vUv.x * 10.0), 0.0001);
    float gy = abs(fract(vUv.y * 10.0 - 0.5) - 0.5) / max(fwidth(vUv.y * 10.0), 0.0001);
    float microGrid = (1.0 - min(min(gx, gy), 1.0)) * 0.4;

    float bevelX = smoothstep(0.42, 0.495, abs(vUv.x - 0.5));
    float bevelY = smoothstep(0.42, 0.495, abs(vUv.y - 0.5));
    float bevelSeam = clamp(bevelX + bevelY, 0.0, 1.0);

    // Compose restrained matte metal + optical reveal CNC engravings
    vec3 col = baseMat * (0.48 + diff * 0.72) + vec3(0.95, 0.94, 0.90) * spec * (0.28 + reveal * 0.55);
    col += mix(uSecondary, uPrimary, 0.35) * fresnel * (0.14 + reveal * 0.45);

    // Unveiled laser-etched details inside optical cursor cone
    vec3 etchedCol = mix(uSecondary, uPrimary, smoothstep(0.35, 0.95, revealCone));
    col += etchedCol * topoLine * reveal * (uIsLight > 0.5 ? 0.55 : 1.05);
    col += uSecondary * microGrid * reveal * 0.38;
    col += uPrimary * bevelSeam * (0.18 + reveal * 0.95);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PLASMA_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    float pulse = sin(vLocalDir.x * 6.0 + uTime * 2.6) * cos(vLocalDir.y * 6.5 - uTime * 2.1) * sin(vLocalDir.z * 5.8 + uTime * 2.4);
    vec3 displaced = position + normal * (pulse * (0.04 + uEnergy * 0.05));
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLASMA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  float plasmaField(vec3 p, float t) {
    float a = sin(p.x * 5.0 + t * 2.0) * cos(p.y * 4.6 - t * 1.7);
    float b = sin((p.y + p.z) * 7.2 + t * 2.7) * 0.55;
    float c = cos(length(p.xy * 3.8) - t * 3.2 + p.z * 5.5) * 0.45;
    return (a + b + c) * 0.5 + 0.5;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);

    float f1 = plasmaField(vLocalDir * 1.3, uTime);
    float f2 = plasmaField(vLocalDir * 2.3 + vec3(f1 * 0.45), -uTime * 0.75);
    float filaments = pow(clamp(f1 * 0.6 + f2 * 0.65, 0.0, 1.0), 1.9);

    vec3 deepCore = vec3(0.06, 0.025, 0.018);
    vec3 whiteHot = vec3(1.0, 0.96, 0.90);

    vec3 col = mix(deepCore, uPrimary, smoothstep(0.22, 0.75, filaments));
    col = mix(col, uSecondary, smoothstep(0.58, 0.94, f2));
    col += whiteHot * pow(filaments, 3.4) * (0.6 + uEnergy * 0.45);
    col += mix(uPrimary, uSecondary, 0.45) * fresnel * (1.1 + uEnergy * 0.75);

    gl_FragColor = vec4(col * (1.22 + uEnergy * 0.55), 1.0);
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
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    float r = length(vPos.xy);
    float angle = atan(vPos.y, vPos.x);
    float normAngle = (angle + 3.14159265) / 6.2831853;

    float minorTicks = smoothstep(0.92, 0.985, abs(sin(angle * 36.0)));
    float majorTicks = smoothstep(0.975, 0.996, abs(sin(angle * 6.0)));

    float innerBand = smoothstep(2.38, 2.40, r) * (1.0 - smoothstep(2.47, 2.49, r));
    float tickBand = smoothstep(2.36, 2.38, r) * (1.0 - smoothstep(2.44 + majorTicks * 0.08, 2.46 + majorTicks * 0.08, r));

    float laserPhase = fract(normAngle - uTime * 0.2);
    float laserArc = smoothstep(0.2, 0.0, laserPhase);
    float laserEdge = smoothstep(0.022, 0.0, abs(r - 2.495));

    vec3 titanium = vec3(0.09, 0.09, 0.11);
    vec3 col = titanium * innerBand * 0.65;
    col += uSecondary * minorTicks * tickBand * 0.75;
    col += uPrimary * majorTicks * tickBand * (1.35 + uDissect * 0.65);
    col += uPrimary * laserArc * laserEdge * 1.75;

    float alpha = clamp(innerBand * 0.45 + (minorTicks * 0.58 + majorTicks) * tickBand + laserArc * laserEdge * 0.85, 0.0, 1.0);
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const SATELLITES: SatelliteSpec[] = [
  { inclinationX: 0.55, inclinationZ: 0.22, radius: 2.88, speed: 0.62, phase: 0.0 },
  { inclinationX: -0.68, inclinationZ: 0.45, radius: 3.14, speed: -0.54, phase: 1.57 },
  { inclinationX: 0.32, inclinationZ: -0.74, radius: 2.98, speed: 0.7, phase: 3.14 },
  { inclinationX: -0.42, inclinationZ: -0.52, radius: 3.32, speed: -0.48, phase: 4.71 },
];

export default function MonolithChamber({ perf }: MonolithChamberProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreCageRef = useRef<THREE.Mesh>(null);
  const plasmaRef = useRef<THREE.Mesh>(null);
  const vernierRef = useRef<THREE.Mesh>(null);
  const shellLeftRef = useRef<THREE.Mesh>(null);
  const shellRightRef = useRef<THREE.Mesh>(null);
  const collarTopRef = useRef<THREE.Mesh>(null);
  const collarBottomRef = useRef<THREE.Mesh>(null);
  const cadRefs = useRef<(THREE.Mesh | null)[]>([]);
  const satRefs = useRef<(THREE.Group | null)[]>([]);
  const beamLineRef = useRef<THREE.LineSegments>(null);

  // Oryzo-style Heavy Inertial Physics State (deliberate architectural mass & spring damping)
  const inertia = useRef({
    rotX: 0,
    rotY: 0,
    velX: 0,
    velY: 0,
    zDepth: 0,
  });

  const satPulses = useRef<number[]>([0, 0, 0, 0]);
  const cadPulses = useRef<number[]>(Array(12).fill(0));
  const coreClickPulse = useRef(0);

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
        baseRadius: 1.62,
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

  const {
    titaniumRevealMat,
    plasmaGeo,
    plasmaMat,
    vernierGeo,
    vernierMat,
    monolithSlabGeo,
    collarGeo,
    finGeo,
    prismGeo,
    plateGeo,
    satPrimaryMat,
    satSecondaryMat,
    satRingMat,
    solarBeamGeo,
    solarBeamMat,
    cageMat,
  } = useMemo(() => {
    const tRevealMat = new THREE.ShaderMaterial({
      vertexShader: TITANIUM_REVEAL_VERTEX,
      fragmentShader: TITANIUM_REVEAL_FRAGMENT,
      uniforms: {
        uPointerWorld: { value: new THREE.Vector3(0, 0, 4) },
        uTime: { value: 0 },
        uDissect: { value: 0 },
        uIsLight: { value: 0 },
        uPrimary: { value: new THREE.Color('#FF4D00') },
        uSecondary: { value: new THREE.Color('#D4AF37') },
      },
    });

    const pGeo = new THREE.IcosahedronGeometry(0.66, 4);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: PLASMA_VERTEX,
      fragmentShader: PLASMA_FRAGMENT,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.25 },
        uPrimary: { value: new THREE.Color('#FF4D00') },
        uSecondary: { value: new THREE.Color('#D4AF37') },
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
        uPrimary: { value: new THREE.Color('#FF4D00') },
        uSecondary: { value: new THREE.Color('#D4AF37') },
      },
    });

    // Architectural CNC Machined Titanium Monolith Casing Slabs (flanking the crystal core)
    const mSlabGeo = new THREE.BoxGeometry(0.62, 3.85, 1.48);
    const colGeo = new THREE.TorusGeometry(2.08, 0.085, 24, 96);

    const fin = new THREE.BoxGeometry(0.22, 0.84, 0.38);
    const prism = new THREE.OctahedronGeometry(0.28, 0);
    const plate = new THREE.CylinderGeometry(0.34, 0.34, 0.1, 6);

    const sPMat = new THREE.MeshBasicMaterial({ color: '#FF5512', toneMapped: false });
    const sSMat = new THREE.MeshBasicMaterial({ color: '#F2C94C', toneMapped: false });
    const sRMat = new THREE.MeshBasicMaterial({
      color: '#D4AF37',
      transparent: true,
      opacity: 0.65,
    });

    const beamPositions = new Float32Array(12 * 2 * 3);
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(beamPositions, 3));

    const beamMat = new THREE.LineBasicMaterial({
      color: '#FF4D00',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });

    const cCageMat = new THREE.MeshBasicMaterial({
      color: '#FF4D00',
      wireframe: true,
      toneMapped: false,
    });

    return {
      titaniumRevealMat: tRevealMat,
      plasmaGeo: pGeo,
      plasmaMat: pMat,
      vernierGeo: vGeo,
      vernierMat: vMat,
      monolithSlabGeo: mSlabGeo,
      collarGeo: colGeo,
      finGeo: fin,
      prismGeo: prism,
      plateGeo: plate,
      satPrimaryMat: sPMat,
      satSecondaryMat: sSMat,
      satRingMat: sRMat,
      solarBeamGeo: beamGeo,
      solarBeamMat: beamMat,
      cageMat: cCageMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      titaniumRevealMat.dispose();
      plasmaGeo.dispose();
      plasmaMat.dispose();
      vernierGeo.dispose();
      vernierMat.dispose();
      monolithSlabGeo.dispose();
      collarGeo.dispose();
      finGeo.dispose();
      prismGeo.dispose();
      plateGeo.dispose();
      satPrimaryMat.dispose();
      satSecondaryMat.dispose();
      satRingMat.dispose();
      solarBeamGeo.dispose();
      solarBeamMat.dispose();
      cageMat.dispose();
    };
  }, [
    titaniumRevealMat,
    plasmaGeo,
    plasmaMat,
    vernierGeo,
    vernierMat,
    monolithSlabGeo,
    collarGeo,
    finGeo,
    prismGeo,
    plateGeo,
    satPrimaryMat,
    satSecondaryMat,
    satRingMat,
    solarBeamGeo,
    solarBeamMat,
    cageMat,
  ]);

  const scratch = useMemo(
    () => ({
      primaryCol: new THREE.Color(),
      secondaryCol: new THREE.Color(),
      worldPos: new THREE.Vector3(),
      vernierRimPt: new THREE.Vector3(),
    }),
    []
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);
    const t = state.clock.elapsedTime;
    const p = spatialState.scrollProgress;
    const wire = spatialState.wireframeMode;
    const theme = THEMES[spatialState.theme];

    if (rootRef.current) {
      rootRef.current.visible = p < 0.62;
    }
    if (p >= 0.62) return;

    // Live 3-theme shader color synchronization
    scratch.primaryCol.set(theme.primary);
    scratch.secondaryCol.set(theme.secondary);
    titaniumRevealMat.uniforms.uPrimary.value.lerp(scratch.primaryCol, dt * 6);
    titaniumRevealMat.uniforms.uSecondary.value.lerp(scratch.secondaryCol, dt * 6);
    titaniumRevealMat.uniforms.uIsLight.value = THREE.MathUtils.lerp(
      titaniumRevealMat.uniforms.uIsLight.value,
      theme.isLight ? 1 : 0,
      dt * 5
    );
    titaniumRevealMat.uniforms.uPointerWorld.value.copy(spatialState.pointerWorld);
    titaniumRevealMat.uniforms.uTime.value = t;
    titaniumRevealMat.wireframe = wire;

    plasmaMat.uniforms.uPrimary.value.lerp(scratch.primaryCol, dt * 6);
    plasmaMat.uniforms.uSecondary.value.lerp(scratch.secondaryCol, dt * 6);
    vernierMat.uniforms.uPrimary.value.lerp(scratch.primaryCol, dt * 6);
    vernierMat.uniforms.uSecondary.value.lerp(scratch.secondaryCol, dt * 6);
    vernierMat.blending = theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;

    satPrimaryMat.color.lerp(scratch.primaryCol, dt * 6);
    satSecondaryMat.color.lerp(scratch.secondaryCol, dt * 6);
    satRingMat.color.lerp(scratch.secondaryCol, dt * 6);
    solarBeamMat.color.lerp(scratch.primaryCol, dt * 6);
    solarBeamMat.blending = theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    cageMat.color.lerp(scratch.primaryCol, dt * 6);

    const dissectIn = smoothstep(0.16, 0.32, p);
    const dissectFade = 1 - smoothstep(0.42, 0.56, p);
    const dissect = dissectIn * dissectFade;
    const velEnergy = Math.min(1, Math.abs(spatialState.smoothVelocity) * 0.8);
    coreClickPulse.current = Math.max(0, coreClickPulse.current - dt * 2.2);

    titaniumRevealMat.uniforms.uDissect.value = dissect;
    plasmaMat.uniforms.uTime.value = t;
    plasmaMat.uniforms.uEnergy.value = THREE.MathUtils.lerp(
      plasmaMat.uniforms.uEnergy.value,
      0.2 + dissect * 0.6 + velEnergy * 0.45 + coreClickPulse.current * 0.95,
      dt * 5.5
    );
    vernierMat.uniforms.uTime.value = t;
    vernierMat.uniforms.uDissect.value = dissect;

    // ORYZO HEAVY INERTIAL PHYSICS: deliberate mass & spring-damped angular inertia
    const targetRotY = spatialState.pointerNdcX * 0.32 + p * Math.PI * 1.25;
    const targetRotX = -spatialState.pointerNdcY * 0.22;
    const stiffness = 7.2;
    const damping = 0.87;

    inertia.current.velY =
      (inertia.current.velY + (targetRotY - inertia.current.rotY) * stiffness * dt) * damping;
    inertia.current.velX =
      (inertia.current.velX + (targetRotX - inertia.current.rotX) * stiffness * dt) * damping;
    inertia.current.rotY += inertia.current.velY;
    inertia.current.rotX += inertia.current.velX;
    inertia.current.zDepth = THREE.MathUtils.lerp(
      inertia.current.zDepth,
      -smoothstep(0.0, 0.2, p) * 0.7,
      dt * 4
    );

    if (rootRef.current) {
      rootRef.current.rotation.y = inertia.current.rotY;
      rootRef.current.rotation.x = inertia.current.rotX;
      rootRef.current.position.z = inertia.current.zDepth;
      const scaleFade = 1 - smoothstep(0.44, 0.58, p) * 0.55;
      rootRef.current.scale.setScalar(scaleFade);
    }

    // Split machined dark-titanium monolith casing shells outward cleanly during Chamber 02 dissection
    const shellSpread = 1.62 + dissect * 1.48;
    if (shellLeftRef.current) {
      shellLeftRef.current.position.x = -shellSpread;
      shellLeftRef.current.rotation.z = dissect * 0.14;
    }
    if (shellRightRef.current) {
      shellRightRef.current.position.x = shellSpread;
      shellRightRef.current.rotation.z = -dissect * 0.14;
    }
    if (collarTopRef.current) {
      collarTopRef.current.rotation.x = Math.PI * 0.5 + Math.sin(t * 0.25) * 0.12;
      collarTopRef.current.position.y = 0.92 + dissect * 0.95;
      collarTopRef.current.scale.setScalar(1 + dissect * 0.22);
    }
    if (collarBottomRef.current) {
      collarBottomRef.current.rotation.x = Math.PI * 0.5 - Math.sin(t * 0.25) * 0.12;
      collarBottomRef.current.position.y = -0.92 - dissect * 0.95;
      collarBottomRef.current.scale.setScalar(1 + dissect * 0.22);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.26 + p * 3.4;
      coreRef.current.rotation.x = Math.sin(t * 0.35) * 0.22 + dissect * 0.45;
      coreRef.current.scale.setScalar(1 + dissect * 0.12 + coreClickPulse.current * 0.08);
    }

    if (coreCageRef.current) {
      coreCageRef.current.visible = wire;
      coreCageRef.current.rotation.y = t * 0.26 + p * 3.4;
      coreCageRef.current.rotation.x = Math.sin(t * 0.35) * 0.22 + dissect * 0.45;
      coreCageRef.current.scale.setScalar(1.03 + dissect * 0.12);
    }

    if (plasmaRef.current) {
      plasmaRef.current.rotation.y = -t * 0.58;
      plasmaRef.current.rotation.z = t * 0.35;
      const pulse = 0.95 + Math.sin(t * 2.2) * 0.04 + dissect * 0.2 + coreClickPulse.current * 0.24;
      plasmaRef.current.scale.setScalar(pulse);
    }

    if (vernierRef.current) {
      vernierRef.current.rotation.x = Math.PI * 0.18 + Math.sin(t * 0.24) * 0.1;
      vernierRef.current.rotation.y = Math.cos(t * 0.22) * 0.12;
      vernierRef.current.rotation.z = -t * 0.14 - p * 3.0;
      vernierRef.current.scale.setScalar(1 + dissect * 0.35);

      scratch.vernierRimPt.set(2.46, 0.25, 0);
      vernierRef.current.localToWorld(scratch.vernierRimPt);
      spatialState.dynamicAnchors['vernier-ring'].copy(scratch.vernierRimPt);
    }

    // 4 Clickable Micro-Satellite Beacons + SVG anchor sync
    SATELLITES.forEach((sat, idx) => {
      const grp = satRefs.current[idx];
      if (!grp) return;
      satPulses.current[idx] = Math.max(0, satPulses.current[idx] - dt * 2.4);

      const orbitAngle = t * sat.speed + sat.phase + dissect * Math.PI * 0.5;
      const r = sat.radius * (1 + dissect * 0.45);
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
      grp.rotation.set(t * 1.1, t * 0.85, idx);
      grp.scale.setScalar(1 + satPulses.current[idx] * 0.65);

      if (idx === 0 || idx === 1) {
        grp.getWorldPosition(scratch.worldPos);
        spatialState.dynamicAnchors[idx === 0 ? 'sat-0' : 'sat-1'].copy(scratch.worldPos);
      }
    });

    // 12 Clickable Exploded CAD Monolith Nodes + Laser Telemetry Beams
    const beamAttr = solarBeamGeo.attributes.position as THREE.BufferAttribute;
    solarBeamMat.opacity = Math.min(0.88, dissect * 1.1);

    for (let i = 0; i < cadPieces.length; i++) {
      const piece = cadPieces[i];
      const mesh = cadRefs.current[i];
      cadPulses.current[i] = Math.max(0, cadPulses.current[i] - dt * 2.6);

      const dist = piece.baseRadius + dissect * piece.explodeDistance;
      const orbitOffset = Math.sin(t * 0.65 + i * 0.7) * 0.06 * (0.2 + dissect);

      const x = piece.dir.x * (dist + orbitOffset);
      const y = piece.dir.y * (dist + orbitOffset);
      const z = piece.dir.z * (dist + orbitOffset);

      if (mesh) {
        mesh.position.set(x, y, z);
        mesh.rotation.set(
          t * 0.25 * piece.rotAxis.x + dissect * 1.1,
          t * 0.35 * piece.rotAxis.y + i * 0.5,
          t * 0.22 * piece.rotAxis.z
        );
        mesh.scale.setScalar((0.56 + dissect * 0.72) * (1 + cadPulses.current[i] * 0.35));
      }

      const vIdx = i * 2;
      beamAttr.setXYZ(vIdx, piece.dir.x * 0.55, piece.dir.y * 0.55, piece.dir.z * 0.55);
      beamAttr.setXYZ(vIdx + 1, x, y, z);
    }
    beamAttr.needsUpdate = true;
  });

  const handleSatellitePulse = (idx: number, e: ThreeEvent<PointerEvent | MouseEvent>) => {
    e.stopPropagation();
    satPulses.current[idx] = 1.0;
    soundEngine.playHoverChime(1.0 + idx * 0.14);
    spatialState.triggerPostPulse(0.55);
    if (idx === 0 || idx === 1) {
      spatialState.setSelectedCallout(idx === 0 ? 'sat-0' : 'sat-1');
    }
  };

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Layer 1: Procedural GLSL Plasma Singularity Sphere */}
      <mesh ref={plasmaRef} geometry={plasmaGeo} material={plasmaMat} />

      {/* Layer 2: Dispersive Optical Crystal Core (IOR 1.52 — Click launches radial particle shockwave!) */}
      <mesh
        ref={coreRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          spatialState.cursorLabel = 'INSPECT';
          soundEngine.playHoverChime(0.95);
        }}
        onPointerOut={() => {
          if (spatialState.cursorLabel === 'INSPECT') spatialState.cursorLabel = null;
        }}
        onClick={(e) => {
          e.stopPropagation();
          coreClickPulse.current = 1.0;
          spatialState.triggerCoreShockwave();
          soundEngine.playCoreShockwave();
          spatialState.setSelectedCallout('plasma-core');
        }}
      >
        <icosahedronGeometry args={[1.32, 1]} />
        <MeshTransmissionMaterial
          resolution={perf.transmissionResolution}
          samples={perf.transmissionSamples}
          ior={1.52}
          chromaticAberration={0.045}
          thickness={1.4}
          roughness={0.06}
          anisotropy={0.32}
          distortion={0.14}
          distortionScale={0.42}
          temporalDistortion={0.12}
          attenuationDistance={2.3}
          attenuationColor="#FFD39E"
          color="#F7F4EC"
          backside={false}
        />
      </mesh>

      {/* CAD Wireframe Shell Overlay */}
      <mesh ref={coreCageRef} visible={false} material={cageMat}>
        <icosahedronGeometry args={[1.34, 1]} />
      </mesh>

      {/* Hubtown-Inspired Mouse-Reveal Machined Dark-Titanium Architectural Monolith Shells */}
      <mesh
        ref={shellLeftRef}
        position={[-1.62, 0, 0]}
        geometry={monolithSlabGeo}
        material={titaniumRevealMat}
        onPointerOver={() => {
          spatialState.cursorLabel = 'INSPECT';
        }}
        onPointerOut={() => {
          if (spatialState.cursorLabel === 'INSPECT') spatialState.cursorLabel = null;
        }}
      />
      <mesh
        ref={shellRightRef}
        position={[1.62, 0, 0]}
        geometry={monolithSlabGeo}
        material={titaniumRevealMat}
        onPointerOver={() => {
          spatialState.cursorLabel = 'INSPECT';
        }}
        onPointerOut={() => {
          if (spatialState.cursorLabel === 'INSPECT') spatialState.cursorLabel = null;
        }}
      />
      <mesh ref={collarTopRef} position={[0, 0.92, 0]} geometry={collarGeo} material={titaniumRevealMat} />
      <mesh ref={collarBottomRef} position={[0, -0.92, 0]} geometry={collarGeo} material={titaniumRevealMat} />

      {/* CNC Ring // TI-6AL-4V Calibration Vernier Ring */}
      <mesh ref={vernierRef} geometry={vernierGeo} material={vernierMat} />

      {/* 4 Clickable & Hoverable Inclined Micro-Satellite Beacons */}
      {SATELLITES.map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            satRefs.current[idx] = el;
          }}
          onPointerOver={(e) => {
            spatialState.cursorLabel = 'INSPECT';
            handleSatellitePulse(idx, e);
          }}
          onPointerOut={() => {
            if (spatialState.cursorLabel === 'INSPECT') spatialState.cursorLabel = null;
          }}
          onClick={(e) => handleSatellitePulse(idx, e)}
        >
          <mesh material={idx % 2 === 0 ? satPrimaryMat : satSecondaryMat}>
            <octahedronGeometry args={[0.12, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={satRingMat}>
            <torusGeometry args={[0.21, 0.013, 8, 28]} />
          </mesh>
        </group>
      ))}

      {/* 12 Clickable Exploded CAD Monolith Nodes (sharing the Mouse-Reveal CNC Titanium Shader) */}
      {cadPieces.map((piece, idx) => {
        const geo =
          piece.shape === 'fin' ? finGeo : piece.shape === 'prism' ? prismGeo : plateGeo;

        return (
          <mesh
            key={idx}
            ref={(el) => {
              cadRefs.current[idx] = el;
            }}
            geometry={geo}
            material={titaniumRevealMat}
            onPointerOver={(e) => {
              e.stopPropagation();
              spatialState.cursorLabel = 'INSPECT';
              soundEngine.playHoverChime(1.1 + (idx % 4) * 0.08);
            }}
            onPointerOut={() => {
              if (spatialState.cursorLabel === 'INSPECT') spatialState.cursorLabel = null;
            }}
            onClick={(e) => {
              e.stopPropagation();
              cadPulses.current[idx] = 1.0;
              spatialState.triggerPostPulse(0.5);
              soundEngine.playClick(true);
              spatialState.setSelectedCallout(idx % 2 === 0 ? 'vernier-ring' : 'sat-0');
            }}
          />
        );
      })}

      {/* 12 Subtle Telemetry Beams connecting core to dissected CAD pieces */}
      <lineSegments ref={beamLineRef} geometry={solarBeamGeo} material={solarBeamMat} />
    </group>
  );
}
