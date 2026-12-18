'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ARTIFACT_PROJECTS, ArtifactProject, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

const PORTAL_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 p = position;
    float dist = length(uv - vec2(0.5));
    float ripple = sin(dist * 20.0 - uTime * 8.5) * exp(-dist * 2.8) * uHover * 0.11;
    p.z += ripple;

    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PORTAL_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uHover;
  uniform float uDim;
  uniform float uWireframe;
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec2 uv = vUv;
    // Intensified chromatic glass refraction wave when hovered
    float dist = length(uv - vec2(0.5));
    float wave = sin(dist * 24.0 - uTime * 9.0) * exp(-dist * 2.4) * uHover * 0.024;
    vec2 dir = normalize(uv - vec2(0.5) + vec2(0.0001));

    float r = texture2D(uMap, uv + dir * wave * 1.55).r;
    float g = texture2D(uMap, uv + dir * wave * 0.65).g;
    float b = texture2D(uMap, uv - dir * wave * 1.35).b;
    vec3 texCol = vec3(r, g, b);

    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

    float sweep = smoothstep(0.18, 0.0, abs((uv.x + uv.y * 0.6) - mod(uTime * 0.38, 2.2) + 0.3));
    vec3 col = texCol;
    col += uAccent * fresnel * (0.52 + uHover * 1.15);
    col += vec3(0.96, 0.93, 0.86) * sweep * (0.09 + uHover * 0.28);

    // CAD wireframe overlay
    float gx = step(0.94, fract(uv.x * 12.0));
    float gy = step(0.94, fract(uv.y * 16.0));
    float grid = clamp(gx + gy, 0.0, 1.0);
    col = mix(col, col * 0.45 + uAccent * grid * 1.25, uWireframe * 0.78);

    // Dim unselected sibling slabs subtly for dramatic focus when another portal is hovered
    col *= uDim;

    gl_FragColor = vec4(col, mix(0.62, 0.97, uDim));
  }
`;

// Animated Spinning Edge-Frame Laser Border Shader
const LASER_FRAME_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LASER_FRAME_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uDim;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    // Only render the razor-thin outer perimeter ring
    float edgeX = max(smoothstep(0.468, 0.485, abs(vUv.x - 0.5)), 0.0);
    float edgeY = max(smoothstep(0.476, 0.490, abs(vUv.y - 0.5)), 0.0);
    float perimeter = clamp(edgeX + edgeY, 0.0, 1.0);
    if (perimeter < 0.05) discard;

    // Spin dual laser tracer pulses smoothly around the frame (accelerates on hover!)
    vec2 c = vUv - vec2(0.5);
    float ang = (atan(c.y, c.x) + 3.14159265) / 6.2831853;
    float speed = 0.25 + uHover * 0.75;
    float tracer1 = smoothstep(0.24, 0.0, fract(ang - uTime * speed));
    float tracer2 = smoothstep(0.24, 0.0, fract(ang - uTime * speed + 0.5));
    float laser = clamp(tracer1 + tracer2, 0.0, 1.0);

    vec3 gold = vec3(0.831, 0.686, 0.216);
    vec3 baseRim = mix(gold, uAccent, 0.55) * (0.45 + uHover * 0.6);
    vec3 hotLaser = mix(uAccent, vec3(1.0, 0.92, 0.75), 0.35) * laser * (0.9 + uHover * 1.9);

    vec3 col = (baseRim + hotLaser) * uDim;
    float alpha = perimeter * (0.42 + laser * 0.58 + uHover * 0.35) * uDim;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const COORDINATE_STAMPS = [
  '01 // -8.058°S · 114.242°E',
  '02 // DVRP-NODE · IJENCARE',
  '03 // WEBGL2 · 120FPS',
  '04 // OPSI-26 · IMPACT-26',
];

function createCoordinateStampTexture(stampText: string, indexLabel: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, 512, 112);

  // Subtle holographic reticle line
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, 92);
  ctx.lineTo(498, 92);
  ctx.stroke();

  // Giant architectural index numeral
  ctx.globalAlpha = 1;
  ctx.fillStyle = accent;
  ctx.font = '700 58px monospace';
  ctx.fillText(indexLabel, 14, 72);

  // Coordinate stamp tag
  ctx.fillStyle = '#E8E6E1';
  ctx.font = '600 22px monospace';
  ctx.fillText(stampText, 114, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Generates a crisp high-DPI obsidian & gold architectural glass texture for each 3D slab */
function createArtifactCardTexture(project: ArtifactProject): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#111117');
  bg.addColorStop(0.55, '#0A0A0E');
  bg.addColorStop(1, '#14110D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  ctx.strokeStyle = 'rgba(232, 230, 225, 0.055)';
  ctx.lineWidth = 1.5;
  for (let x = 64; x < 768; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  for (let y = 64; y < 1024; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(384, 430);
  ctx.strokeStyle = project.accent;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 168, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-190, 0);
  ctx.lineTo(190, 0);
  ctx.moveTo(0, -190);
  ctx.lineTo(0, 190);
  ctx.stroke();
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-115, -115, 230, 230);
  ctx.restore();

  ctx.fillStyle = project.accent;
  ctx.fillRect(48, 52, 672, 4);

  ctx.fillStyle = project.accent;
  ctx.font = '700 24px monospace';
  ctx.fillText(project.code, 48, 106);

  ctx.fillStyle = '#8F8D86';
  ctx.font = '600 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`YEAR // ${project.year}`, 720, 106);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(232, 230, 225, 0.65)';
  ctx.font = '600 19px monospace';
  ctx.fillText(project.category, 48, 152);

  ctx.fillStyle = '#E8E6E1';
  ctx.font = '700 62px sans-serif';
  const words = project.title.split(' ');
  if (words.length > 1 && project.title.length > 14) {
    ctx.fillText(words[0], 48, 286);
    ctx.fillText(words.slice(1).join(' '), 48, 356);
  } else {
    ctx.fillText(project.title, 48, 310);
  }

  const baseY = 670;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, baseY - 28);
  ctx.lineTo(720, baseY - 28);
  ctx.stroke();

  project.metrics.forEach((m, idx) => {
    const mx = 48 + idx * 226;
    ctx.fillStyle = '#8D8B84';
    ctx.font = '600 17px monospace';
    ctx.fillText(m.label, mx, baseY + 12);
    ctx.fillStyle = '#E8E6E1';
    ctx.font = '700 22px monospace';
    ctx.fillText(m.value, mx, baseY + 46);
  });

  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 19px monospace';
  ctx.fillText(project.stack.slice(0, 4).join('  ·  '), 48, 822);

  ctx.fillStyle = 'rgba(255, 77, 0, 0.16)';
  ctx.fillRect(48, 888, 672, 76);
  ctx.strokeStyle = project.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 888, 672, 76);

  ctx.fillStyle = '#E8E6E1';
  ctx.font = '700 23px monospace';
  ctx.fillText('CLICK SLAB TO OPEN ARCHITECTURAL DOSSIER  →', 78, 935);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

interface PortalSlabProps {
  project: ArtifactProject;
  index: number;
  total: number;
}

function ArtifactPortalSlab({ project, index, total }: PortalSlabProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bracketsRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);
  const hoverEnergy = useRef(0);
  const dimEnergy = useRef(1);
  const pullOffset = useRef(0);
  const tiltX = useRef(0);
  const tiltY = useRef(0);

  const angle = (index / total) * Math.PI * 2;
  const radius = 3.85;
  const normalDir = useMemo(() => new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)), [angle]);
  const basePos = useMemo(
    () => new THREE.Vector3(normalDir.x * radius, (index - 1.5) * 0.42, normalDir.z * radius),
    [normalDir, index]
  );

  const {
    slabGeo,
    slabMat,
    laserFrameGeo,
    laserFrameMat,
    stampGeo,
    stampMat,
    frameGeo,
    frameMat,
    bracketMat,
    cardTex,
    stampTex,
  } = useMemo(() => {
    const tex = createArtifactCardTexture(project);
    const geo = new THREE.PlaneGeometry(2.35, 3.12, 24, 24);
    const mat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_VERTEX,
      fragmentShader: PORTAL_FRAGMENT,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: tex },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uDim: { value: 1 },
        uWireframe: { value: 0 },
        uAccent: { value: new THREE.Color(project.accent) },
      },
    });

    const lfGeo = new THREE.PlaneGeometry(2.54, 3.32);
    const lfMat = new THREE.ShaderMaterial({
      vertexShader: LASER_FRAME_VERTEX,
      fragmentShader: LASER_FRAME_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uHover: { value: 0 },
        uDim: { value: 1 },
        uAccent: { value: new THREE.Color(project.accent) },
      },
    });

    const sTex = createCoordinateStampTexture(
      COORDINATE_STAMPS[index] || '01 // OPEK',
      `0${index + 1}`,
      project.accent
    );
    const sGeo = new THREE.PlaneGeometry(2.1, 0.46);
    const sMat = new THREE.MeshBasicMaterial({
      map: sTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    const fGeo = new THREE.BoxGeometry(2.44, 3.22, 0.08);
    const fMat = new THREE.MeshStandardMaterial({
      color: '#17171D',
      metalness: 0.92,
      roughness: 0.22,
    });

    const bMat = new THREE.MeshBasicMaterial({
      color: project.accent,
      transparent: true,
      opacity: 0.85,
      toneMapped: false,
    });

    return {
      slabGeo: geo,
      slabMat: mat,
      laserFrameGeo: lfGeo,
      laserFrameMat: lfMat,
      stampGeo: sGeo,
      stampMat: sMat,
      frameGeo: fGeo,
      frameMat: fMat,
      bracketMat: bMat,
      cardTex: tex,
      stampTex: sTex,
    };
  }, [project, index]);

  useEffect(() => {
    return () => {
      cardTex.dispose();
      stampTex.dispose();
      slabGeo.dispose();
      slabMat.dispose();
      laserFrameGeo.dispose();
      laserFrameMat.dispose();
      stampGeo.dispose();
      stampMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      bracketMat.dispose();
    };
  }, [
    cardTex,
    stampTex,
    slabGeo,
    slabMat,
    laserFrameGeo,
    laserFrameMat,
    stampGeo,
    stampMat,
    frameGeo,
    frameMat,
    bracketMat,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const activeHovered = spatialState.hoveredProjectId;
    const isSelfHovered = hoveredRef.current || activeHovered === project.id;
    const isOtherHovered = activeHovered !== null && activeHovered !== project.id;

    hoverEnergy.current = THREE.MathUtils.lerp(hoverEnergy.current, isSelfHovered ? 1 : 0, dt * 8.5);
    dimEnergy.current = THREE.MathUtils.lerp(dimEnergy.current, isOtherHovered ? 0.36 : 1.0, dt * 7.5);
    // Pull focused monolith slab forward (+0.62 units along its outward normal) toward camera!
    pullOffset.current = THREE.MathUtils.lerp(pullOffset.current, isSelfHovered ? 0.62 : 0.0, dt * 7.5);

    slabMat.uniforms.uTime.value = t;
    slabMat.uniforms.uHover.value = hoverEnergy.current;
    slabMat.uniforms.uDim.value = dimEnergy.current;
    slabMat.uniforms.uWireframe.value = THREE.MathUtils.lerp(
      slabMat.uniforms.uWireframe.value,
      spatialState.wireframeMode ? 1 : 0,
      dt * 6
    );

    laserFrameMat.uniforms.uTime.value = t;
    laserFrameMat.uniforms.uHover.value = hoverEnergy.current;
    laserFrameMat.uniforms.uDim.value = dimEnergy.current;

    stampMat.opacity = (0.72 + hoverEnergy.current * 0.28) * dimEnergy.current;
    bracketMat.opacity = (0.65 + hoverEnergy.current * 0.35) * dimEnergy.current;
    frameMat.wireframe = spatialState.wireframeMode;

    if (groupRef.current) {
      const floatY = Math.sin(t * 1.1 + index * 1.5) * 0.11;
      groupRef.current.position.set(
        basePos.x + normalDir.x * pullOffset.current,
        basePos.y + floatY,
        basePos.z + normalDir.z * pullOffset.current
      );

      const targetTiltX = isSelfHovered ? -spatialState.pointerNdcY * 0.24 : 0;
      const targetTiltY = isSelfHovered ? spatialState.pointerNdcX * 0.28 : 0;
      tiltX.current = THREE.MathUtils.lerp(tiltX.current, targetTiltX, dt * 7);
      tiltY.current = THREE.MathUtils.lerp(tiltY.current, targetTiltY, dt * 7);

      groupRef.current.rotation.set(tiltX.current, angle + tiltY.current, 0);
      groupRef.current.scale.setScalar(1 + hoverEnergy.current * 0.085);
    }

    // Subtle expansion of the 4 laser-etched corner brackets on magnetic hover
    if (bracketsRef.current) {
      bracketsRef.current.scale.setScalar(1 + hoverEnergy.current * 0.055);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hoveredRef.current = true;
    spatialState.setHoveredProject(project.id);
    document.body.style.cursor = 'pointer';
    soundEngine.playHoverChime(0.92 + index * 0.11);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hoveredRef.current = false;
    if (spatialState.hoveredProjectId === project.id) {
      spatialState.setHoveredProject(null);
    }
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    soundEngine.playClick(true);
    spatialState.triggerPostPulse(0.85);
    spatialState.setSelectedProject(project.id);
  };

  // Corner L-bracket coordinates around the 2.44 x 3.22 frame
  const corners: [number, number, number][] = [
    [-1.34, 1.72, 0],
    [1.34, 1.72, -Math.PI / 2],
    [1.34, -1.72, Math.PI],
    [-1.34, -1.72, Math.PI / 2],
  ];

  return (
    <group ref={groupRef} position={basePos}>
      {/* Floating 3D Holographic Index Numeral & Coordinate Stamp above Slab */}
      <mesh position={[0, 1.98, 0.06]} geometry={stampGeo} material={stampMat} />

      {/* Anodized Obsidian Frame Backing */}
      <mesh position={[0, 0, -0.05]} geometry={frameGeo} material={frameMat} />

      {/* Spinning Edge-Frame Laser Border Tracer */}
      <mesh position={[0, 0, 0.025]} geometry={laserFrameGeo} material={laserFrameMat} />

      {/* 4 Laser-Etched 3D Corner Reticle Brackets */}
      <group ref={bracketsRef} position={[0, 0, 0.05]}>
        {corners.map(([cx, cy, rotZ], i) => (
          <group key={i} position={[cx, cy, 0]} rotation={[0, 0, rotZ]}>
            <mesh position={[0.11, 0, 0]} material={bracketMat}>
              <boxGeometry args={[0.24, 0.022, 0.022]} />
            </mesh>
            <mesh position={[0, -0.11, 0]} material={bracketMat}>
              <boxGeometry args={[0.022, 0.24, 0.022]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Front Holographic Glass Portal Face */}
      <mesh
        position={[0, 0, 0.01]}
        geometry={slabGeo}
        material={slabMat}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />
    </group>
  );
}

export default function ArtifactsGalleryChamber() {
  const helixRef = useRef<THREE.Group>(null);
  const haloGeo = useMemo(() => new THREE.TorusGeometry(4.4, 0.022, 12, 120), []);
  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#D4AF37',
        transparent: true,
        opacity: 0.45,
      }),
    []
  );

  useEffect(() => {
    return () => {
      haloGeo.dispose();
      haloMat.dispose();
    };
  }, [haloGeo, haloMat]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = spatialState.scrollProgress;
    const visible = p > 0.54 && p < 0.98;
    if (helixRef.current) helixRef.current.visible = visible;
    if (!visible) return;

    const localP = THREE.MathUtils.clamp((p - 0.66) / 0.24, 0, 1);
    const targetRotY = -localP * Math.PI * 1.65 + Math.sin(state.clock.elapsedTime * 0.25) * 0.06;
    if (helixRef.current) {
      helixRef.current.rotation.y = THREE.MathUtils.lerp(
        helixRef.current.rotation.y,
        targetRotY,
        dt * 5.5
      );
    }
  });

  return (
    <group ref={helixRef} position={[0, -28, -34]}>
      {/* Architectural Reference Halo Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -2.05, 0]} geometry={haloGeo} material={haloMat} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.25, 0]} geometry={haloGeo} material={haloMat} />

      {/* 4 Interactive 3D Holographic Glass Monolith Portals */}
      {ARTIFACT_PROJECTS.map((project, idx) => (
        <ArtifactPortalSlab
          key={project.id}
          project={project}
          index={idx}
          total={ARTIFACT_PROJECTS.length}
        />
      ))}
    </group>
  );
}
