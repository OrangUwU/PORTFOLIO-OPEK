'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { spatialState, THEMES } from '@/lib/spatialState';

const RADAR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RADAR_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r > 1.0) discard;

    float p1 = smoothstep(0.035, 0.0, abs(r - mod(uTime * 0.28, 1.0)));
    float p2 = smoothstep(0.035, 0.0, abs(r - mod(uTime * 0.28 + 0.33, 1.0)));
    float p3 = smoothstep(0.035, 0.0, abs(r - mod(uTime * 0.28 + 0.66, 1.0)));

    float staticRings =
      smoothstep(0.012, 0.0, abs(r - 0.32)) * 0.35 +
      smoothstep(0.012, 0.0, abs(r - 0.64)) * 0.35 +
      smoothstep(0.012, 0.0, abs(r - 0.94)) * 0.45;

    float axis = (smoothstep(0.006, 0.0, abs(centered.x)) + smoothstep(0.006, 0.0, abs(centered.y))) * 0.2;

    float waveSum = p1 + p2 + p3;
    vec3 col = mix(uSecondary, uPrimary, clamp(r, 0.0, 1.0)) * (waveSum * 1.45 + staticRings + axis);
    float fade = (1.0 - smoothstep(0.75, 1.0, r));
    float alpha = clamp((waveSum * 0.85 + staticRings + axis) * fade, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

export default function SignalBeaconChamber() {
  const rootRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const { radarGeo, radarMat, ring1Geo, ring2Geo, ring3Geo, goldMat, solarMat, pillarGeo, pillarMat } =
    useMemo(() => {
      const rGeo = new THREE.PlaneGeometry(14, 14);
      rGeo.rotateX(-Math.PI / 2);
      const rMat = new THREE.ShaderMaterial({
        vertexShader: RADAR_VERTEX,
        fragmentShader: RADAR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uPrimary: { value: new THREE.Color('#FF4D00') },
          uSecondary: { value: new THREE.Color('#D4AF37') },
        },
      });

      const t1 = new THREE.TorusGeometry(1.65, 0.045, 16, 96);
      const t2 = new THREE.TorusGeometry(2.45, 0.032, 16, 108);
      const t3 = new THREE.TorusGeometry(3.35, 0.022, 16, 120);

      const gMat = new THREE.MeshStandardMaterial({
        color: '#D4AF37',
        metalness: 0.94,
        roughness: 0.16,
        emissive: '#452A04',
        emissiveIntensity: 0.5,
      });

      const sMat = new THREE.MeshBasicMaterial({
        color: '#FF5612',
        toneMapped: false,
      });

      const pGeo = new THREE.CylinderGeometry(0.06, 0.28, 12, 24, 1, true);
      const pMat = new THREE.MeshBasicMaterial({
        color: '#FF4D00',
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      return {
        radarGeo: rGeo,
        radarMat: rMat,
        ring1Geo: t1,
        ring2Geo: t2,
        ring3Geo: t3,
        goldMat: gMat,
        solarMat: sMat,
        pillarGeo: pGeo,
        pillarMat: pMat,
      };
    }, []);

  useEffect(() => {
    return () => {
      radarGeo.dispose();
      radarMat.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      ring3Geo.dispose();
      goldMat.dispose();
      solarMat.dispose();
      pillarGeo.dispose();
      pillarMat.dispose();
    };
  }, [radarGeo, radarMat, ring1Geo, ring2Geo, ring3Geo, goldMat, solarMat, pillarGeo, pillarMat]);

  const themeColors = useMemo(
    () => ({
      primary: new THREE.Color(),
      secondary: new THREE.Color(),
    }),
    []
  );

  useFrame((state, rawDelta) => {
    const p = spatialState.scrollProgress;
    const visible = p > 0.74;
    if (rootRef.current) rootRef.current.visible = visible;
    if (!visible) return;

    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const theme = THEMES[spatialState.theme];
    themeColors.primary.set(theme.primary);
    themeColors.secondary.set(theme.secondary);

    radarMat.uniforms.uTime.value = t;
    radarMat.uniforms.uPrimary.value.lerp(themeColors.primary, dt * 6);
    radarMat.uniforms.uSecondary.value.lerp(themeColors.secondary, dt * 6);
    radarMat.blending = theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;

    goldMat.color.lerp(themeColors.secondary, dt * 6);
    solarMat.color.lerp(themeColors.primary, dt * 6);
    pillarMat.color.lerp(themeColors.primary, dt * 6);
    pillarMat.blending = theme.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    goldMat.wireframe = spatialState.wireframeMode;

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = Math.PI * 0.5 + Math.sin(t * 0.6) * 0.25;
      ring1Ref.current.rotation.y = t * 0.5;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = Math.PI * 0.35;
      ring2Ref.current.rotation.z = -t * 0.38;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = Math.PI * 0.5;
      ring3Ref.current.rotation.z = t * 0.22;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.85;
      coreRef.current.rotation.x = t * 0.55;
      coreRef.current.scale.setScalar(1 + Math.sin(t * 3.0) * 0.08);
    }
  });

  return (
    <group ref={rootRef} position={[0, -42, -48]}>
      {/* Expanding Golden & Solar-Amber Orbital Radar Plane */}
      <mesh position={[0, -0.3, 0]} geometry={radarGeo} material={radarMat} />

      {/* Vertical Transmission Light Pillar */}
      <mesh position={[0, 5.2, 0]} geometry={pillarGeo} material={pillarMat} />

      {/* Glowing Orbital Signal Core */}
      <mesh ref={coreRef} material={solarMat}>
        <octahedronGeometry args={[0.58, 0]} />
      </mesh>

      {/* Astrolabe Champagne Gold & Solar Orbital Rings */}
      <mesh ref={ring1Ref} geometry={ring1Geo} material={goldMat} />
      <mesh ref={ring2Ref} geometry={ring2Geo} material={goldMat} />
      <mesh ref={ring3Ref} geometry={ring3Geo} material={solarMat} />
    </group>
  );
}
