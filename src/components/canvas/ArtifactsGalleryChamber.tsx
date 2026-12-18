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
    // Subtle holographic refraction ripple on hover/tap
    float dist = length(uv - vec2(0.5));
    float ripple = sin(dist * 18.0 - uTime * 7.5) * exp(-dist * 3.0) * uHover * 0.085;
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
  uniform float uWireframe;
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec2 uv = vUv;
    // Chromatic glass refraction wave when hovered
    float dist = length(uv - vec2(0.5));
    float wave = sin(dist * 22.0 - uTime * 8.0) * exp(-dist * 2.6) * uHover * 0.016;
    vec2 dir = normalize(uv - vec2(0.5) + vec2(0.0001));

    float r = texture2D(uMap, uv + dir * wave * 1.4).r;
    float g = texture2D(uMap, uv + dir * wave * 0.6).g;
    float b = texture2D(uMap, uv - dir * wave * 1.2).b;
    vec3 texCol = vec3(r, g, b);

    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Subtle luxury holographic shimmer sweep
    float sweep = smoothstep(0.16, 0.0, abs((uv.x + uv.y * 0.6) - mod(uTime * 0.35, 2.2) + 0.3));
    vec3 col = texCol;
    col += uAccent * fresnel * (0.55 + uHover * 0.9);
    col += vec3(0.95, 0.92, 0.85) * sweep * (0.08 + uHover * 0.2);

    // CAD wireframe overlay
    float gx = step(0.94, fract(uv.x * 12.0));
    float gy = step(0.94, fract(uv.y * 16.0));
    float grid = clamp(gx + gy, 0.0, 1.0);
    col = mix(col, col * 0.45 + uAccent * grid * 1.25, uWireframe * 0.78);

    // Crisp luminous outer edge reticle
    float borderX = smoothstep(0.465, 0.498, abs(uv.x - 0.5));
    float borderY = smoothstep(0.465, 0.498, abs(uv.y - 0.5));
    float edge = clamp(borderX + borderY, 0.0, 1.0);
    col += uAccent * edge * (0.55 + uHover * 0.95);

    gl_FragColor = vec4(col, 0.95);
  }
`;

/** Generates a crisp high-DPI obsidian & gold architectural glass texture for each 3D slab */
function createArtifactCardTexture(project: ArtifactProject): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Obsidian frosted substrate gradient
  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#111117');
  bg.addColorStop(0.55, '#0A0A0E');
  bg.addColorStop(1, '#14110D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // Subtle architectural CAD blueprint grid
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

  // Geometric Accent Emblem in center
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

  // Top Header Strip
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

  // Category pill
  ctx.fillStyle = 'rgba(232, 230, 225, 0.65)';
  ctx.font = '600 19px monospace';
  ctx.fillText(project.category, 48, 152);

  // Monumental Slab Title
  ctx.fillStyle = '#E8E6E1';
  ctx.font = '700 62px sans-serif';
  const words = project.title.split(' ');
  if (words.length > 1 && project.title.length > 14) {
    ctx.fillText(words[0], 48, 286);
    ctx.fillText(words.slice(1).join(' '), 48, 356);
  } else {
    ctx.fillText(project.title, 48, 310);
  }

  // Metrics Bar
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

  // Stack tags strip
  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 19px monospace';
  ctx.fillText(project.stack.slice(0, 4).join('  ·  '), 48, 822);

  // Bottom Interactive CTA Bar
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
  const hoveredRef = useRef(false);
  const hoverEnergy = useRef(0);
  const tiltX = useRef(0);
  const tiltY = useRef(0);

  const angle = (index / total) * Math.PI * 2;
  const radius = 3.85;
  const basePos = useMemo(
    () => new THREE.Vector3(Math.sin(angle) * radius, (index - 1.5) * 0.42, Math.cos(angle) * radius),
    [angle, index]
  );

  const { slabGeo, slabMat, frameGeo, frameMat, cardTex } = useMemo(() => {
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
        uWireframe: { value: 0 },
        uAccent: { value: new THREE.Color(project.accent) },
      },
    });

    const fGeo = new THREE.BoxGeometry(2.44, 3.22, 0.08);
    const fMat = new THREE.MeshStandardMaterial({
      color: '#17171D',
      metalness: 0.92,
      roughness: 0.22,
    });

    return { slabGeo: geo, slabMat: mat, frameGeo: fGeo, frameMat: fMat, cardTex: tex };
  }, [project]);

  useEffect(() => {
    return () => {
      cardTex.dispose();
      slabGeo.dispose();
      slabMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
    };
  }, [cardTex, slabGeo, slabMat, frameGeo, frameMat]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const isHudHover = spatialState.hoveredProjectId === project.id;
    const targetHover = hoveredRef.current || isHudHover ? 1 : 0;

    hoverEnergy.current = THREE.MathUtils.lerp(hoverEnergy.current, targetHover, dt * 8.5);
    slabMat.uniforms.uTime.value = t;
    slabMat.uniforms.uHover.value = hoverEnergy.current;
    slabMat.uniforms.uWireframe.value = THREE.MathUtils.lerp(
      slabMat.uniforms.uWireframe.value,
      spatialState.wireframeMode ? 1 : 0,
      dt * 6
    );
    frameMat.wireframe = spatialState.wireframeMode;

    if (groupRef.current) {
      const floatY = Math.sin(t * 1.1 + index * 1.5) * 0.12;
      groupRef.current.position.set(basePos.x, basePos.y + floatY, basePos.z);

      const targetTiltX = hoveredRef.current ? -spatialState.pointerNdcY * 0.22 : 0;
      const targetTiltY = hoveredRef.current ? spatialState.pointerNdcX * 0.26 : 0;
      tiltX.current = THREE.MathUtils.lerp(tiltX.current, targetTiltX, dt * 7);
      tiltY.current = THREE.MathUtils.lerp(tiltY.current, targetTiltY, dt * 7);

      groupRef.current.rotation.set(tiltX.current, angle + tiltY.current, 0);
      groupRef.current.scale.setScalar(1 + hoverEnergy.current * 0.075);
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
    spatialState.setSelectedProject(project.id);
  };

  return (
    <group ref={groupRef} position={basePos}>
      {/* Anodized Obsidian Frame Backing */}
      <mesh position={[0, 0, -0.05]} geometry={frameGeo} material={frameMat} />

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

    // Continuous smooth helix rotation driven directly by Chamber 04 scroll progression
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
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.9, 0]} geometry={haloGeo} material={haloMat} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.9, 0]} geometry={haloGeo} material={haloMat} />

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
