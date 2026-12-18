'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { spatialState } from '@/lib/spatialState';

interface IjenCalderaChamberProps {
  perf: PerformanceTier;
}

function hashRidge(x: number, z: number): number {
  const a = Math.sin(x * 1.12 + z * 0.78) * Math.cos(z * 1.24 - x * 0.45);
  const b = Math.sin(x * 2.35 - z * 1.92 + 0.9) * 0.48;
  const c = Math.cos(x * 4.2 + z * 3.85 - 1.1) * 0.22;
  return (a + b + c) / 1.7;
}

function sampleCalderaElevation(x: number, z: number): number {
  const ex = x * 0.88;
  const ez = z * 1.06;
  const r = Math.hypot(ex, ez);

  const rimPeak = Math.exp(-Math.pow((r - 2.35) / 1.45, 2)) * 2.35;
  const craterBowl = Math.exp(-Math.pow(r / 1.48, 2.35)) * 2.45;
  const outerSlope = Math.exp(-Math.pow(r / 5.5, 2)) * 0.92;
  const eastRidge = Math.max(0, -z * 0.12 + x * 0.1) * Math.exp(-Math.pow(r / 4.8, 2));
  const noise = hashRidge(x * 0.72, z * 0.72) * 0.36 * Math.min(1, r / 1.5);

  return Math.max(-0.52, outerSlope + rimPeak - craterBowl + eastRidge + noise);
}

const TERRAIN_VERTEX = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormal;
  varying float vElev;

  void main() {
    vLocalPos = position;
    vElev = position.y;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uWireframe;
  uniform float uReveal;

  varying vec3 vLocalPos;
  varying vec3 vNormal;
  varying float vElev;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(0.5, 0.85, 0.42));
    float diff = clamp(dot(N, L), 0.0, 1.0);

    // Obsidian volcanic rock -> dark titanium slope -> warm ash summit
    vec3 obsidianRock = vec3(0.032, 0.035, 0.045);
    vec3 basalt = vec3(0.11, 0.115, 0.125);
    vec3 summitAsh = vec3(0.24, 0.21, 0.17);

    float hNorm = clamp((vElev + 0.35) / 2.75, 0.0, 1.0);
    vec3 baseCol = mix(obsidianRock, basalt, smoothstep(0.12, 0.65, hNorm));
    baseCol = mix(baseCol, summitAsh, smoothstep(0.65, 0.98, hNorm));

    // Anti-aliased topographic contour isolines (#FF4D00 solar amber + #D4AF37 champagne gold)
    float majorStep = 0.27;
    float minorStep = 0.0675;
    float majorD = abs(fract(vElev / majorStep - 0.5) - 0.5) / max(fwidth(vElev / majorStep), 0.0001);
    float minorD = abs(fract(vElev / minorStep - 0.5) - 0.5) / max(fwidth(vElev / minorStep), 0.0001);
    float majorMask = 1.0 - min(majorD, 1.0);
    float minorMask = (1.0 - min(minorD, 1.0)) * 0.32;

    // Expanding radial reconnaissance radar ring
    float rDist = length(vLocalPos.xz);
    float scanR = mod(uTime * 1.6, 8.2);
    float scanRing = smoothstep(0.28, 0.0, abs(rDist - scanR)) * (1.0 - scanR / 8.2);

    vec3 solar = vec3(1.0, 0.302, 0.0);
    vec3 gold = vec3(0.831, 0.686, 0.216);
    vec3 contourCol = mix(gold, solar, smoothstep(0.75, 2.1, vElev));

    vec3 solidCol = baseCol * (0.35 + diff * 0.88);
    // Boost contour intensity slightly so Bloom picks up high rim laser contours
    solidCol += contourCol * (majorMask * 0.95 + minorMask * 0.24);
    solidCol += solar * scanRing * 0.72;

    // CAD Wireframe grid mode blend
    float gx = abs(fract(vLocalPos.x * 1.8 - 0.5) - 0.5) / max(fwidth(vLocalPos.x * 1.8), 0.0001);
    float gz = abs(fract(vLocalPos.z * 1.8 - 0.5) - 0.5) / max(fwidth(vLocalPos.z * 1.8), 0.0001);
    float cadGrid = 1.0 - min(min(gx, gz), 1.0);
    vec3 cadCol = vec3(0.02, 0.022, 0.028)
      + gold * cadGrid * 0.58
      + solar * majorMask * 1.18
      + solar * scanRing * 0.8;

    vec3 col = mix(solidCol, cadCol, uWireframe);

    // Radial edge fade seamlessly into obsidian void
    float edgeFade = 1.0 - smoothstep(4.8, 6.4, max(abs(vLocalPos.x), abs(vLocalPos.z)));
    col *= edgeFade * uReveal;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const LAKE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 p = position;
    p.y += sin(p.x * 4.2 + uTime * 1.4) * 0.014 + cos(p.z * 4.8 - uTime * 1.1) * 0.014;
    vPos = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const LAKE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);

    float w1 = sin(vPos.x * 6.5 + uTime * 1.6) * cos(vPos.z * 5.8 - uTime * 1.3);
    float w2 = sin((vPos.x - vPos.z) * 10.5 + uTime * 2.1) * 0.5;
    float caustic = smoothstep(0.18, 0.92, (w1 + w2) * 0.5 + 0.5);

    vec3 deepTeal = vec3(0.01, 0.28, 0.36);
    vec3 acidTurquoise = vec3(0.0, 0.875, 0.784);
    vec3 luminousShore = vec3(0.42, 0.98, 0.88);

    vec3 col = mix(deepTeal, acidTurquoise, clamp(0.42 + caustic * 0.58 - r * 0.22, 0.0, 1.0));
    float shore = smoothstep(0.68, 0.96, r);
    col = mix(col, luminousShore, shore * 0.6);

    gl_FragColor = vec4(col * (0.95 + caustic * 0.25) * uReveal, 0.92 * uReveal);
  }
`;

export default function IjenCalderaChamber({ perf }: IjenCalderaChamberProps) {
  const rootRef = useRef<THREE.Group>(null);
  const droneARef = useRef<THREE.Mesh>(null);
  const droneBRef = useRef<THREE.Mesh>(null);
  const droneCRef = useRef<THREE.Mesh>(null);

  const {
    terrainGeo,
    terrainMat,
    lakeGeo,
    lakeMat,
    routeCurveA,
    routeGeoA,
    routeMatA,
    routeCurveB,
    routeGeoB,
    routeMatB,
  } = useMemo(() => {
    const segs = perf.terrainSegments;
    const geo = new THREE.PlaneGeometry(13.2, 13.2, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, sampleCalderaElevation(x, z));
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();

    const tMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uWireframe: { value: 0 },
        uReveal: { value: 1 },
      },
    });

    const lGeo = new THREE.CircleGeometry(1.75, 48);
    lGeo.rotateX(-Math.PI / 2);
    const lMat = new THREE.ShaderMaterial({
      vertexShader: LAKE_VERTEX,
      fragmentShader: LAKE_FRAGMENT,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 1 },
      },
    });

    const terrainPt = (x: number, z: number, lift: number) =>
      new THREE.Vector3(x, sampleCalderaElevation(x, z) + lift, z);

    // Arc A: IJEN-CARE Geotourism Mobility Corridor (Solar Amber #FF4D00)
    const curveA = new THREE.CatmullRomCurve3([
      terrainPt(-4.4, 3.8, 0.25),
      terrainPt(-3.1, 2.2, 0.65),
      terrainPt(-1.9, 0.2, 0.95),
      terrainPt(-1.4, -1.7, 0.72),
      terrainPt(0.4, -2.2, 0.85),
      terrainPt(1.9, -0.7, 0.48),
    ]);
    const tubeA = new THREE.TubeGeometry(curveA, 80, 0.032, 8, false);
    const matA = new THREE.MeshBasicMaterial({
      color: '#FF5A12',
      toneMapped: false,
      transparent: true,
      opacity: 0.88,
    });

    // Arc B: Smart-Node Logistics DVRP Routing Loop (waste.ijencare.my.id — Champagne Gold #D4AF37)
    const curveB = new THREE.CatmullRomCurve3(
      [
        terrainPt(-3.2, 2.4, 0.4),
        terrainPt(-0.9, 2.9, 0.85),
        terrainPt(2.1, 2.2, 0.62),
        terrainPt(2.8, -0.2, 0.72),
        terrainPt(1.4, -2.4, 0.58),
        terrainPt(-2.2, -1.9, 0.52),
      ],
      true
    );
    const tubeB = new THREE.TubeGeometry(curveB, 96, 0.024, 8, true);
    const matB = new THREE.MeshBasicMaterial({
      color: '#F2C94C',
      toneMapped: false,
      transparent: true,
      opacity: 0.75,
    });

    return {
      terrainGeo: geo,
      terrainMat: tMat,
      lakeGeo: lGeo,
      lakeMat: lMat,
      routeCurveA: curveA,
      routeGeoA: tubeA,
      routeMatA: matA,
      routeCurveB: curveB,
      routeGeoB: tubeB,
      routeMatB: matB,
    };
  }, [perf.terrainSegments]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainMat.dispose();
      lakeGeo.dispose();
      lakeMat.dispose();
      routeGeoA.dispose();
      routeMatA.dispose();
      routeGeoB.dispose();
      routeMatB.dispose();
    };
  }, [
    terrainGeo,
    terrainMat,
    lakeGeo,
    lakeMat,
    routeGeoA,
    routeMatA,
    routeGeoB,
    routeMatB,
  ]);

  const scratchPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = spatialState.scrollProgress;

    const visible = p > 0.26 && p < 0.82;
    if (rootRef.current) rootRef.current.visible = visible;
    if (!visible) return;

    const revealIn = THREE.MathUtils.clamp((p - 0.31) / 0.14, 0, 1);
    const revealOut = 1 - THREE.MathUtils.clamp((p - 0.67) / 0.12, 0, 1);
    const reveal = revealIn * revealOut;

    terrainMat.uniforms.uTime.value = t;
    terrainMat.uniforms.uReveal.value = reveal;
    terrainMat.uniforms.uWireframe.value = THREE.MathUtils.lerp(
      terrainMat.uniforms.uWireframe.value,
      spatialState.wireframeMode ? 1 : 0,
      dt * 6
    );

    lakeMat.uniforms.uTime.value = t;
    lakeMat.uniforms.uReveal.value = reveal;

    routeMatA.opacity = 0.88 * reveal;
    routeMatB.opacity = 0.72 * reveal;

    // Animated DVRP & Geotourism Telemetry Nodes cruising along 3D spline arcs
    if (droneARef.current) {
      routeCurveA.getPointAt((t * 0.11) % 1, scratchPos);
      droneARef.current.position.copy(scratchPos);
    }
    if (droneBRef.current) {
      routeCurveB.getPointAt((t * 0.075) % 1, scratchPos);
      droneBRef.current.position.copy(scratchPos);
    }
    if (droneCRef.current) {
      routeCurveB.getPointAt((t * 0.075 + 0.5) % 1, scratchPos);
      droneCRef.current.position.copy(scratchPos);
    }
  });

  return (
    <group ref={rootRef} position={[0, -14, -18]}>
      {/* Real-Time GLSL Mt. Ijen 3D Caldera Elevation Mesh */}
      <mesh geometry={terrainGeo} material={terrainMat} />

      {/* Acidic Turquoise Crater Lake Basin */}
      <mesh position={[0, 0.16, 0]} geometry={lakeGeo} material={lakeMat} />

      {/* IJEN-CARE & Smart-Node DVRP 3D Spline Arcs */}
      <mesh geometry={routeGeoA} material={routeMatA} />
      <mesh geometry={routeGeoB} material={routeMatB} />

      {/* Animated Luminous Fleet Telemetry Beacons */}
      <mesh ref={droneARef}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color="#FF661A" toneMapped={false} />
      </mesh>
      <mesh ref={droneBRef}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshBasicMaterial color="#FFE066" toneMapped={false} />
      </mesh>
      <mesh ref={droneCRef}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshBasicMaterial color="#00F5D4" toneMapped={false} />
      </mesh>
    </group>
  );
}
