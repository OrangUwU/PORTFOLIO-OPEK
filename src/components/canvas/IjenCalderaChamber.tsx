'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PerformanceTier } from '@/hooks/usePerformanceTier';
import { CalloutId, IjenPresetId, spatialState, THEMES } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

interface IjenCalderaChamberProps {
  perf: PerformanceTier;
}

interface CalderaPinSpec {
  id: CalloutId;
  x: number;
  z: number;
  preset: IjenPresetId;
  color: string;
}

const CALDERA_PINS: CalderaPinSpec[] = [
  { id: 'ijen-paltuding', x: -4.1, z: 3.6, preset: 'dvrp', color: '#00DFC8' },
  { id: 'ijen-bluefire', x: 1.05, z: -0.6, preset: 'bluefire', color: '#4DA6FF' },
  { id: 'ijen-rim', x: -1.45, z: -1.75, preset: 'caldera', color: '#FF4D00' },
  { id: 'ijen-smartnode', x: -2.65, z: 1.9, preset: 'dvrp', color: '#D4AF37' },
];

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
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vElev;

  void main() {
    vLocalPos = position;
    vElev = position.y;
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uWireframe;
  uniform float uReveal;
  uniform float uScanRadius;
  uniform float uIsLight;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uVoidBg;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vElev;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.5, 0.85, 0.42));
    float diff = clamp(dot(N, L), 0.0, 1.0);
    // Explore Primland-style crisp ridge rim illumination
    float ridgeRim = pow(1.0 - max(dot(N, V), 0.0), 2.8) * smoothstep(0.45, 2.2, vElev);

    // Dark obsidian volcanic rock vs Arctic Titanium anodized topographic terrain
    vec3 darkLow = vec3(0.03, 0.032, 0.042);
    vec3 darkMid = vec3(0.105, 0.11, 0.122);
    vec3 darkHigh = vec3(0.24, 0.21, 0.17);

    vec3 lightLow = vec3(0.74, 0.73, 0.69);
    vec3 lightMid = vec3(0.84, 0.83, 0.79);
    vec3 lightHigh = vec3(0.95, 0.94, 0.91);

    float hNorm = clamp((vElev + 0.35) / 2.75, 0.0, 1.0);
    vec3 darkBase = mix(mix(darkLow, darkMid, smoothstep(0.12, 0.65, hNorm)), darkHigh, smoothstep(0.65, 0.98, hNorm));
    vec3 lightBase = mix(mix(lightLow, lightMid, smoothstep(0.12, 0.65, hNorm)), lightHigh, smoothstep(0.65, 0.98, hNorm));
    vec3 baseCol = mix(darkBase, lightBase, uIsLight);

    float majorStep = 0.27;
    float minorStep = 0.0675;
    float majorD = abs(fract(vElev / majorStep - 0.5) - 0.5) / max(fwidth(vElev / majorStep), 0.0001);
    float minorD = abs(fract(vElev / minorStep - 0.5) - 0.5) / max(fwidth(vElev / minorStep), 0.0001);
    float majorMask = 1.0 - min(majorD, 1.0);
    float minorMask = (1.0 - min(minorD, 1.0)) * 0.3;

    float rDist = length(vLocalPos.xz);
    float scanBand = smoothstep(0.62, 0.0, abs(rDist - uScanRadius)) * (1.0 - smoothstep(5.5, 7.6, uScanRadius));
    float scanCore = smoothstep(0.16, 0.0, abs(rDist - uScanRadius)) * (1.0 - smoothstep(5.5, 7.6, uScanRadius));

    // Blue Fire fumarole cobalt glow on SE caldera wall
    float blueDist = length(vLocalPos.xz - vec2(1.05, -0.6));
    float blueGlow = exp(-blueDist * blueDist * 2.2) * (0.65 + 0.25 * sin(uTime * 3.4));

    vec3 contourCol = mix(uSecondary, uPrimary, smoothstep(0.75, 2.1, vElev));
    vec3 solidCol = baseCol * (0.42 + diff * 0.78);

    vec3 darkContoured = solidCol
      + contourCol * (majorMask * 0.78 + minorMask * 0.2)
      + mix(uSecondary, vec3(0.45, 0.85, 0.95), 0.35) * ridgeRim * 0.52
      + vec3(0.18, 0.58, 1.0) * blueGlow * 0.85
      + uPrimary * (majorMask * scanBand * 1.9 + minorMask * scanBand * 0.8 + scanCore * 0.75);

    vec3 lightContoured = mix(solidCol, contourCol, clamp(majorMask * 0.62 + minorMask * 0.18, 0.0, 0.85));
    lightContoured = mix(lightContoured, uPrimary, clamp(scanBand * majorMask * 0.85 + scanCore * 0.6, 0.0, 0.95));

    vec3 shaded = mix(darkContoured, lightContoured, uIsLight);

    // Layered Elevation Valley Mist (Explore Primland atmospheric depth)
    float valleyMist = (1.0 - smoothstep(-0.25, 0.95, vElev)) * 0.42;
    vec3 mistTint = mix(vec3(0.05, 0.09, 0.13), vec3(0.91, 0.90, 0.87), uIsLight);
    shaded = mix(shaded, mistTint, valleyMist);

    // CAD Wireframe grid mode blend
    float gx = abs(fract(vLocalPos.x * 1.8 - 0.5) - 0.5) / max(fwidth(vLocalPos.x * 1.8), 0.0001);
    float gz = abs(fract(vLocalPos.z * 1.8 - 0.5) - 0.5) / max(fwidth(vLocalPos.z * 1.8), 0.0001);
    float cadGrid = 1.0 - min(min(gx, gz), 1.0);
    vec3 cadBase = mix(vec3(0.02, 0.022, 0.028), vec3(0.92, 0.91, 0.88), uIsLight);
    vec3 cadCol = mix(
      cadBase + uSecondary * cadGrid * 0.52 + uPrimary * majorMask * (1.1 + scanBand * 1.35) + uPrimary * scanCore * 0.88,
      mix(cadBase, uPrimary, clamp(majorMask * 0.88 + cadGrid * 0.25 + scanCore * 0.68, 0.0, 1.0)),
      uIsLight
    );

    vec3 col = mix(shaded, cadCol, uWireframe);

    float edgeFade = 1.0 - smoothstep(4.6, 6.4, max(abs(vLocalPos.x), abs(vLocalPos.z)));
    col = mix(uVoidBg, col, edgeFade * uReveal);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const LAKE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 p = position;
    p.y += sin(p.x * 4.5 + uTime * 1.6) * 0.016 + cos(p.z * 5.2 - uTime * 1.25) * 0.016;
    vPos = p;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const LAKE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  varying vec2 vUv;
  varying vec3 vPos;
  varying vec3 vWorldPos;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);

    float rx = cos(vPos.x * 8.5 + uTime * 2.0) * 0.14 + sin((vPos.x + vPos.z) * 14.0 - uTime * 2.6) * 0.08;
    float rz = sin(vPos.z * 7.8 - uTime * 1.7) * 0.14 + cos((vPos.x - vPos.z) * 13.0 + uTime * 2.2) * 0.08;
    vec3 N = normalize(vec3(rx, 1.0, rz));
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.45, 0.78, 0.42));
    vec3 R = reflect(-L, N);

    float spec = pow(max(dot(R, V), 0.0), 28.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    float w1 = sin(vPos.x * 6.5 + uTime * 1.6) * cos(vPos.z * 5.8 - uTime * 1.3);
    float w2 = sin((vPos.x - vPos.z) * 10.5 + uTime * 2.1) * 0.5;
    float caustic = smoothstep(0.15, 0.92, (w1 + w2) * 0.5 + 0.5);

    vec3 deepTeal = vec3(0.01, 0.26, 0.35);
    vec3 acidTurquoise = vec3(0.0, 0.875, 0.784);
    vec3 luminousShore = vec3(0.48, 0.99, 0.90);
    vec3 goldGlint = vec3(1.0, 0.88, 0.62);

    vec3 col = mix(deepTeal, acidTurquoise, clamp(0.42 + caustic * 0.58 - r * 0.2, 0.0, 1.0));
    col = mix(col, luminousShore, smoothstep(0.66, 0.96, r) * 0.62);
    col += goldGlint * spec * 1.35;
    col += vec3(0.35, 0.96, 0.90) * fresnel * 0.55;

    gl_FragColor = vec4(col * (0.95 + caustic * 0.25) * uReveal, 0.94 * uReveal);
  }
`;

const VAPOR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VAPOR_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uPhase;
  varying vec2 vUv;

  float wispNoise(vec2 p) {
    float a = sin(p.x * 3.8 + uTime * 0.45 + uPhase) * cos(p.y * 4.4 - uTime * 0.85);
    float b = sin(p.x * 7.5 - p.y * 6.2 - uTime * 1.15) * 0.5;
    float c = cos((p.x + p.y) * 11.0 - uTime * 1.45 + uPhase) * 0.25;
    return (a + b + c) * 0.5 + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float horizFade = smoothstep(0.0, 0.35, uv.x) * (1.0 - smoothstep(0.65, 1.0, uv.x));
    float vertFade = smoothstep(0.0, 0.22, uv.y) * pow(1.0 - uv.y, 1.45);

    vec2 advect = vec2(uv.x * 1.6 + sin(uv.y * 3.5 - uTime * 0.7) * 0.16, uv.y * 1.5 - uTime * 0.22);
    float n1 = wispNoise(advect);
    float n2 = wispNoise(advect * 1.9 + vec2(0.4, -0.3));
    float density = smoothstep(0.28, 0.88, n1 * 0.65 + n2 * 0.55);

    vec3 craterMist = vec3(0.32, 0.90, 0.86);
    vec3 sulfurGlow = vec3(0.96, 0.72, 0.28);
    vec3 col = mix(craterMist, sulfurGlow, smoothstep(0.2, 0.85, uv.y) * 0.58 + n2 * 0.22);

    float alpha = horizFade * vertFade * density * 0.34 * uReveal;
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const SONAR_RING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SONAR_RING_FRAGMENT = /* glsl */ `
  uniform float uAlpha;
  uniform vec3 uPrimary;
  varying vec2 vUv;

  void main() {
    float band = 1.0 - abs(vUv.y * 2.0 - 1.0);
    float core = pow(band, 2.2);
    vec3 col = mix(uPrimary, vec3(1.0, 0.9, 0.7), core * 0.45);
    gl_FragColor = vec4(col * 1.65, core * uAlpha);
  }
`;

export default function IjenCalderaChamber({ perf }: IjenCalderaChamberProps) {
  const rootRef = useRef<THREE.Group>(null);
  const sonarRingRef = useRef<THREE.Mesh>(null);
  const sonarDomeRef = useRef<THREE.Mesh>(null);
  const packetARefs = useRef<(THREE.Mesh | null)[]>([]);
  const packetBRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pinBeaconRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Precompute exact terrain elevation for every clickable 3D geographic pin & register world anchor
  const pinPositions = useMemo(() => {
    return CALDERA_PINS.map((pin) => {
      const elev = sampleCalderaElevation(pin.x, pin.z);
      // Group sits at [0, -14, -18]
      spatialState.dynamicAnchors[pin.id].set(pin.x, -14 + elev + 0.92, -18 + pin.z);
      return { ...pin, elev };
    });
  }, []);

  const {
    terrainGeo,
    terrainMat,
    lakeGeo,
    lakeMat,
    vaporGeo,
    vaporMats,
    sonarRingGeo,
    sonarRingMat,
    sonarDomeGeo,
    sonarDomeMat,
    routeCurveA,
    routeGeoA,
    routeMatA,
    routeCurveB,
    routeGeoB,
    routeMatB,
    packetGeo,
    packetMatA,
    packetMatB,
    packetMatC,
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
        uScanRadius: { value: 0 },
        uIsLight: { value: 0 },
        uPrimary: { value: new THREE.Color('#FF4D00') },
        uSecondary: { value: new THREE.Color('#D4AF37') },
        uVoidBg: { value: new THREE.Color('#070709') },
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

    const vGeo = new THREE.PlaneGeometry(3.2, 2.8);
    const vMats = [0, 1.5, 3.1, 4.7].map(
      (phase) =>
        new THREE.ShaderMaterial({
          vertexShader: VAPOR_VERTEX,
          fragmentShader: VAPOR_FRAGMENT,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            uTime: { value: 0 },
            uReveal: { value: 1 },
            uPhase: { value: phase },
          },
        })
    );

    const sRingGeo = new THREE.CylinderGeometry(1.0, 1.0, 0.45, 64, 1, true);
    const sRingMat = new THREE.ShaderMaterial({
      vertexShader: SONAR_RING_VERTEX,
      fragmentShader: SONAR_RING_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
      uniforms: {
        uAlpha: { value: 0.65 },
        uPrimary: { value: new THREE.Color('#FF4D00') },
      },
    });

    const sDomeGeo = new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const sDomeMat = new THREE.MeshBasicMaterial({
      color: '#FF4D00',
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      wireframe: true,
    });

    const terrainPt = (x: number, z: number, lift: number) =>
      new THREE.Vector3(x, sampleCalderaElevation(x, z) + lift, z);

    const curveA = new THREE.CatmullRomCurve3([
      terrainPt(-4.4, 3.8, 0.25),
      terrainPt(-3.1, 2.2, 0.65),
      terrainPt(-1.9, 0.2, 0.95),
      terrainPt(-1.4, -1.7, 0.72),
      terrainPt(0.4, -2.2, 0.85),
      terrainPt(1.9, -0.7, 0.48),
    ]);
    const tubeA = new THREE.TubeGeometry(curveA, 80, 0.028, 8, false);
    const matA = new THREE.MeshBasicMaterial({
      color: '#FF5A12',
      toneMapped: false,
      transparent: true,
      opacity: 0.82,
    });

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
    const tubeB = new THREE.TubeGeometry(curveB, 96, 0.022, 8, true);
    const matB = new THREE.MeshBasicMaterial({
      color: '#F2C94C',
      toneMapped: false,
      transparent: true,
      opacity: 0.7,
    });

    const pktGeo = new THREE.CapsuleGeometry(0.055, 0.24, 6, 12);
    pktGeo.rotateX(Math.PI / 2);
    const pktMatA = new THREE.MeshBasicMaterial({ color: '#FF6A20', toneMapped: false });
    const pktMatB = new THREE.MeshBasicMaterial({ color: '#FFE066', toneMapped: false });
    const pktMatC = new THREE.MeshBasicMaterial({ color: '#00F5D4', toneMapped: false });

    return {
      terrainGeo: geo,
      terrainMat: tMat,
      lakeGeo: lGeo,
      lakeMat: lMat,
      vaporGeo: vGeo,
      vaporMats: vMats,
      sonarRingGeo: sRingGeo,
      sonarRingMat: sRingMat,
      sonarDomeGeo: sDomeGeo,
      sonarDomeMat: sDomeMat,
      routeCurveA: curveA,
      routeGeoA: tubeA,
      routeMatA: matA,
      routeCurveB: curveB,
      routeGeoB: tubeB,
      routeMatB: matB,
      packetGeo: pktGeo,
      packetMatA: pktMatA,
      packetMatB: pktMatB,
      packetMatC: pktMatC,
    };
  }, [perf.terrainSegments]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainMat.dispose();
      lakeGeo.dispose();
      lakeMat.dispose();
      vaporGeo.dispose();
      vaporMats.forEach((m) => m.dispose());
      sonarRingGeo.dispose();
      sonarRingMat.dispose();
      sonarDomeGeo.dispose();
      sonarDomeMat.dispose();
      routeGeoA.dispose();
      routeMatA.dispose();
      routeGeoB.dispose();
      routeMatB.dispose();
      packetGeo.dispose();
      packetMatA.dispose();
      packetMatB.dispose();
      packetMatC.dispose();
    };
  }, [
    terrainGeo,
    terrainMat,
    lakeGeo,
    lakeMat,
    vaporGeo,
    vaporMats,
    sonarRingGeo,
    sonarRingMat,
    sonarDomeGeo,
    sonarDomeMat,
    routeGeoA,
    routeMatA,
    routeGeoB,
    routeMatB,
    packetGeo,
    packetMatA,
    packetMatB,
    packetMatC,
  ]);

  const scratch = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      target: new THREE.Vector3(),
      primary: new THREE.Color(),
      secondary: new THREE.Color(),
      bg: new THREE.Color(),
    }),
    []
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = spatialState.scrollProgress;

    const visible = p > 0.26 && p < 0.82;
    if (rootRef.current) rootRef.current.visible = visible;
    if (!visible) return;

    const theme = THEMES[spatialState.theme];
    scratch.primary.set(theme.primary);
    scratch.secondary.set(theme.secondary);
    scratch.bg.set(theme.bg);

    terrainMat.uniforms.uPrimary.value.lerp(scratch.primary, dt * 6);
    terrainMat.uniforms.uSecondary.value.lerp(scratch.secondary, dt * 6);
    terrainMat.uniforms.uVoidBg.value.lerp(scratch.bg, dt * 6);
    terrainMat.uniforms.uIsLight.value = THREE.MathUtils.lerp(
      terrainMat.uniforms.uIsLight.value,
      theme.isLight ? 1 : 0,
      dt * 5
    );
    sonarRingMat.uniforms.uPrimary.value.lerp(scratch.primary, dt * 6);
    sonarDomeMat.color.lerp(scratch.primary, dt * 6);

    const revealIn = THREE.MathUtils.clamp((p - 0.31) / 0.14, 0, 1);
    const revealOut = 1 - THREE.MathUtils.clamp((p - 0.67) / 0.12, 0, 1);
    const reveal = revealIn * revealOut;

    const scanRadius = 0.2 + ((t * 1.85) % 7.4);
    const scanFade = (1 - Math.max(0, (scanRadius - 5.2) / 2.4)) * reveal;

    terrainMat.uniforms.uTime.value = t;
    terrainMat.uniforms.uReveal.value = reveal;
    terrainMat.uniforms.uScanRadius.value = scanRadius;
    terrainMat.uniforms.uWireframe.value = THREE.MathUtils.lerp(
      terrainMat.uniforms.uWireframe.value,
      spatialState.wireframeMode ? 1 : 0,
      dt * 6
    );

    lakeMat.uniforms.uTime.value = t;
    lakeMat.uniforms.uReveal.value = reveal;

    for (let i = 0; i < vaporMats.length; i++) {
      vaporMats[i].uniforms.uTime.value = t;
      vaporMats[i].uniforms.uReveal.value = reveal * (theme.isLight ? 0.45 : 1.0);
    }

    if (sonarRingRef.current) {
      sonarRingRef.current.scale.set(scanRadius, 1, scanRadius);
      sonarRingMat.uniforms.uAlpha.value = scanFade * (theme.isLight ? 0.45 : 0.72);
    }
    if (sonarDomeRef.current) {
      sonarDomeRef.current.scale.set(scanRadius, scanRadius * 0.42, scanRadius);
      sonarDomeMat.opacity = scanFade * (theme.isLight ? 0.04 : 0.08);
    }

    routeMatA.opacity = 0.82 * reveal;
    routeMatB.opacity = 0.7 * reveal;

    // Pulse clickable geographic pin beacons
    pinBeaconRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const isSelected = spatialState.selectedCalloutId === CALDERA_PINS[idx].id;
      mesh.rotation.y = t * 1.6 + idx;
      mesh.scale.setScalar((isSelected ? 1.55 : 1.0) + Math.sin(t * 4.5 + idx) * 0.14);
    });

    // 4 glowing data packets along IJEN-CARE spline
    packetARefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const u = (t * 0.14 + idx * 0.25) % 1;
      routeCurveA.getPointAt(u, scratch.pos);
      routeCurveA.getTangentAt(u, scratch.tan);
      mesh.position.copy(scratch.pos);
      scratch.target.copy(scratch.pos).add(scratch.tan);
      mesh.lookAt(scratch.target);
      mesh.scale.setScalar(0.85 + Math.sin(t * 6 + idx) * 0.18);
    });

    // 4 glowing data packets along Smart-Node DVRP loop
    packetBRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const u = (t * 0.095 + idx * 0.25) % 1;
      routeCurveB.getPointAt(u, scratch.pos);
      routeCurveB.getTangentAt(u, scratch.tan);
      mesh.position.copy(scratch.pos);
      scratch.target.copy(scratch.pos).add(scratch.tan);
      mesh.lookAt(scratch.target);
      mesh.scale.setScalar(0.85 + Math.cos(t * 5.5 + idx) * 0.16);
    });
  });

  return (
    <group ref={rootRef} position={[0, -14, -18]}>
      {/* Real-Time GLSL Mt. Ijen 3D Caldera Elevation Mesh */}
      <mesh geometry={terrainGeo} material={terrainMat} />

      {/* Acidic Turquoise Crater Lake Basin with Specular Shimmer */}
      <mesh position={[0, 0.16, 0]} geometry={lakeGeo} material={lakeMat} />

      {/* Volumetric Rising Sulfur Gas Plume Curtains */}
      <group position={[0.15, 1.45, -0.15]}>
        {vaporMats.map((mat, idx) => (
          <mesh
            key={idx}
            geometry={vaporGeo}
            material={mat}
            rotation={[0, (idx * Math.PI) / 4, 0]}
          />
        ))}
      </group>

      {/* Expanding 3D Radar Scan Wave */}
      <mesh ref={sonarRingRef} position={[0, 0.85, 0]} geometry={sonarRingGeo} material={sonarRingMat} />
      <mesh ref={sonarDomeRef} position={[0, 0.2, 0]} geometry={sonarDomeGeo} material={sonarDomeMat} />

      {/* 4 Clickable 3D Geographic Pins anchored on Caldera Topography */}
      {pinPositions.map((pin, idx) => (
        <group key={pin.id} position={[pin.x, pin.elev, pin.z]}>
          {/* Laser vertical stem */}
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.88, 8]} />
            <meshBasicMaterial color={pin.color} toneMapped={false} />
          </mesh>
          {/* Clickable glowing octo-beacon */}
          <mesh
            ref={(el) => {
              pinBeaconRefs.current[idx] = el;
            }}
            position={[0, 0.92, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              spatialState.cursorLabel = 'INSPECT';
              soundEngine.playHoverChime(0.95 + idx * 0.1);
            }}
            onPointerOut={() => {
              if (spatialState.cursorLabel === 'INSPECT') spatialState.cursorLabel = null;
            }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playClick(true);
              spatialState.setSelectedCallout(pin.id);
              spatialState.setIjenPreset(pin.preset);
            }}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshBasicMaterial color={pin.color} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* IJEN-CARE & Smart-Node DVRP 3D Spline Arcs */}
      <mesh geometry={routeGeoA} material={routeMatA} />
      <mesh geometry={routeGeoB} material={routeMatB} />

      {/* 4 Animated IJEN-CARE Mobility Data Packets */}
      {[0, 1, 2, 3].map((idx) => (
        <mesh
          key={`pktA-${idx}`}
          ref={(el) => {
            packetARefs.current[idx] = el;
          }}
          geometry={packetGeo}
          material={packetMatA}
        />
      ))}

      {/* 4 Animated Smart-Node Logistics DVRP Data Packets */}
      {[0, 1, 2, 3].map((idx) => (
        <mesh
          key={`pktB-${idx}`}
          ref={(el) => {
            packetBRefs.current[idx] = el;
          }}
          geometry={packetGeo}
          material={idx % 2 === 0 ? packetMatB : packetMatC}
        />
      ))}
    </group>
  );
}
