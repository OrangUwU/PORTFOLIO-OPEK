'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ARTIFACT_PROJECTS, ArtifactProject, spatialState, THEMES } from '@/lib/spatialState';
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
    float ripple = sin(dist * 18.0 - uTime * 7.5) * exp(-dist * 2.9) * uHover * 0.085;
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
    float dist = length(uv - vec2(0.5));
    float wave = sin(dist * 22.0 - uTime * 8.2) * exp(-dist * 2.6) * uHover * 0.02;
    vec2 dir = normalize(uv - vec2(0.5) + vec2(0.0001));

    float r = texture2D(uMap, uv + dir * wave * 1.45).r;
    float g = texture2D(uMap, uv + dir * wave * 0.6).g;
    float b = texture2D(uMap, uv - dir * wave * 1.25).b;
    vec3 texCol = vec3(r, g, b);

    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    float sweep = smoothstep(0.16, 0.0, abs((uv.x + uv.y * 0.6) - mod(uTime * 0.32, 2.4) + 0.3));
    vec3 col = texCol;
    col += uAccent * fresnel * (0.42 + uHover * 0.95);
    col += vec3(0.96, 0.94, 0.88) * sweep * (0.08 + uHover * 0.24);

    float gx = step(0.94, fract(uv.x * 12.0));
    float gy = step(0.94, fract(uv.y * 16.0));
    float grid = clamp(gx + gy, 0.0, 1.0);
    col = mix(col, col * 0.45 + uAccent * grid * 1.2, uWireframe * 0.78);

    col *= uDim;
    gl_FragColor = vec4(col, mix(0.68, 0.98, uDim));
  }
`;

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
    float edgeX = max(smoothstep(0.472, 0.488, abs(vUv.x - 0.5)), 0.0);
    float edgeY = max(smoothstep(0.478, 0.492, abs(vUv.y - 0.5)), 0.0);
    float perimeter = clamp(edgeX + edgeY, 0.0, 1.0);
    if (perimeter < 0.05) discard;

    vec2 c = vUv - vec2(0.5);
    float ang = (atan(c.y, c.x) + 3.14159265) / 6.2831853;
    float speed = 0.22 + uHover * 0.65;
    float tracer1 = smoothstep(0.22, 0.0, fract(ang - uTime * speed));
    float tracer2 = smoothstep(0.22, 0.0, fract(ang - uTime * speed + 0.5));
    float laser = clamp(tracer1 + tracer2, 0.0, 1.0);

    vec3 baseRim = uAccent * (0.38 + uHover * 0.55);
    vec3 hotLaser = mix(uAccent, vec3(1.0, 0.94, 0.85), 0.3) * laser * (0.85 + uHover * 1.65);

    vec3 col = (baseRim + hotLaser) * uDim;
    float alpha = perimeter * (0.4 + laser * 0.55 + uHover * 0.35) * uDim;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

function createAlcoveHeaderTexture(project: ArtifactProject): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, 512, 96);
  ctx.strokeStyle = project.accent;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 78);
  ctx.lineTo(496, 78);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = project.accent;
  ctx.font = '700 22px monospace';
  ctx.fillText(project.alcoveMoodLabel, 18, 52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createArtifactCardTexture(project: ArtifactProject): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#101015');
  bg.addColorStop(0.55, '#09090D');
  bg.addColorStop(1, '#12100E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // Subtle architectural gallery blueprint grid
  ctx.strokeStyle = 'rgba(232, 230, 225, 0.045)';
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

  // Minimal geometric medallion watermark in alcove mood color
  ctx.save();
  ctx.translate(384, 435);
  ctx.strokeStyle = project.accent;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 160, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-110, -110, 220, 220);
  ctx.restore();

  ctx.fillStyle = project.accent;
  ctx.fillRect(48, 52, 672, 4);

  ctx.fillStyle = project.accent;
  ctx.font = '700 24px monospace';
  ctx.fillText(project.code, 48, 108);

  ctx.fillStyle = '#8F8D86';
  ctx.font = '600 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`YEAR // ${project.year}`, 720, 108);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(232, 230, 225, 0.65)';
  ctx.font = '600 18px monospace';
  ctx.fillText(project.category, 48, 152);

  ctx.fillStyle = '#E8E6E1';
  ctx.font = '700 60px sans-serif';
  const words = project.title.split(' ');
  if (words.length > 1 && project.title.length > 14) {
    ctx.fillText(words[0], 48, 286);
    ctx.fillText(words.slice(1).join(' '), 48, 356);
  } else {
    ctx.fillText(project.title, 48, 310);
  }

  const baseY = 670;
  ctx.strokeStyle = 'rgba(232, 230, 225, 0.16)';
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

  ctx.fillStyle = project.accent;
  ctx.font = '600 19px monospace';
  ctx.fillText(project.stack.slice(0, 4).join('  ·  '), 48, 822);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(48, 888, 672, 76);
  ctx.strokeStyle = project.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 888, 672, 76);

  ctx.fillStyle = '#E8E6E1';
  ctx.font = '700 22px monospace';
  ctx.fillText('ENTER ALCOVE DOSSIER  →', 78, 934);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

interface SpatialAlcoveProps {
  project: ArtifactProject;
  index: number;
  total: number;
  didDragRef: React.MutableRefObject<boolean>;
}

/**
 * CARTIER-INSPIRED 3D EXHIBITION ALCOVE
 * Sculpted architectural niche with recessed plinth, side pilasters, canopy lintel,
 * dedicated overhead mood beam, and floating holographic monolith slab.
 */
function SpatialProjectAlcove({ project, index, total, didDragRef }: SpatialAlcoveProps) {
  const alcoveRef = useRef<THREE.Group>(null);
  const slabPivotRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);
  const hoverEnergy = useRef(0);
  const dimEnergy = useRef(1);
  const pullOffset = useRef(0);
  const tiltX = useRef(0);
  const tiltY = useRef(0);

  const angle = (index / total) * Math.PI * 2;
  const radius = 4.25;
  const normalDir = useMemo(() => new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)), [angle]);
  const basePos = useMemo(
    () => new THREE.Vector3(normalDir.x * radius, 0, normalDir.z * radius),
    [normalDir]
  );

  const {
    slabGeo,
    slabMat,
    laserFrameGeo,
    laserFrameMat,
    headerGeo,
    headerMat,
    nicheMat,
    plinthTrimMat,
    beamConeGeo,
    beamConeMat,
    cardTex,
    headerTex,
  } = useMemo(() => {
    const tex = createArtifactCardTexture(project);
    const geo = new THREE.PlaneGeometry(2.3, 3.06, 24, 24);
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

    const lfGeo = new THREE.PlaneGeometry(2.48, 3.24);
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

    const hTex = createAlcoveHeaderTexture(project);
    const hGeo = new THREE.PlaneGeometry(2.4, 0.44);
    const hMat = new THREE.MeshBasicMaterial({
      map: hTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    const nMat = new THREE.MeshStandardMaterial({
      color: '#111116',
      metalness: 0.78,
      roughness: 0.34,
    });

    const trimMat = new THREE.MeshBasicMaterial({
      color: project.accent,
      transparent: true,
      opacity: 0.78,
      toneMapped: false,
    });

    // Soft overhead architectural alcove light cone tinted to this project's mood color
    const cone = new THREE.ConeGeometry(1.75, 3.9, 28, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: project.accent,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    return {
      slabGeo: geo,
      slabMat: mat,
      laserFrameGeo: lfGeo,
      laserFrameMat: lfMat,
      headerGeo: hGeo,
      headerMat: hMat,
      nicheMat: nMat,
      plinthTrimMat: trimMat,
      beamConeGeo: cone,
      beamConeMat: coneMat,
      cardTex: tex,
      headerTex: hTex,
    };
  }, [project]);

  useEffect(() => {
    return () => {
      cardTex.dispose();
      headerTex.dispose();
      slabGeo.dispose();
      slabMat.dispose();
      laserFrameGeo.dispose();
      laserFrameMat.dispose();
      headerGeo.dispose();
      headerMat.dispose();
      nicheMat.dispose();
      plinthTrimMat.dispose();
      beamConeGeo.dispose();
      beamConeMat.dispose();
    };
  }, [
    cardTex,
    headerTex,
    slabGeo,
    slabMat,
    laserFrameGeo,
    laserFrameMat,
    headerGeo,
    headerMat,
    nicheMat,
    plinthTrimMat,
    beamConeGeo,
    beamConeMat,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const activeHovered = spatialState.hoveredProjectId;
    const isFocused = spatialState.galleryIndex === index;
    const isSelfHovered = hoveredRef.current || activeHovered === project.id;
    const isOtherHovered = activeHovered !== null && activeHovered !== project.id;

    hoverEnergy.current = THREE.MathUtils.lerp(hoverEnergy.current, isSelfHovered ? 1 : 0, dt * 8);
    dimEnergy.current = THREE.MathUtils.lerp(
      dimEnergy.current,
      isOtherHovered ? 0.34 : isFocused ? 1.0 : 0.74,
      dt * 7
    );
    pullOffset.current = THREE.MathUtils.lerp(pullOffset.current, isSelfHovered ? 0.48 : 0.0, dt * 7);

    const isLight = THEMES[spatialState.theme].isLight;
    nicheMat.color.set(isLight ? '#D4D2C9' : '#111116');
    nicheMat.wireframe = spatialState.wireframeMode;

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

    headerMat.opacity = (0.72 + hoverEnergy.current * 0.28) * dimEnergy.current;
    plinthTrimMat.opacity = (0.45 + (isFocused ? 0.45 : 0) + hoverEnergy.current * 0.25) * dimEnergy.current;
    beamConeMat.opacity = (isLight ? 0.025 : 0.07 + hoverEnergy.current * 0.065) * dimEnergy.current;

    if (slabPivotRef.current) {
      const floatY = Math.sin(t * 0.95 + index * 1.4) * 0.08;
      slabPivotRef.current.position.set(0, floatY, 0.26 + pullOffset.current);

      const targetTiltX = isSelfHovered ? -spatialState.pointerNdcY * 0.2 : 0;
      const targetTiltY = isSelfHovered ? spatialState.pointerNdcX * 0.24 : 0;
      tiltX.current = THREE.MathUtils.lerp(tiltX.current, targetTiltX, dt * 6.5);
      tiltY.current = THREE.MathUtils.lerp(tiltY.current, targetTiltY, dt * 6.5);

      slabPivotRef.current.rotation.set(tiltX.current, tiltY.current, 0);
      slabPivotRef.current.scale.setScalar(1 + hoverEnergy.current * 0.06);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hoveredRef.current = true;
    spatialState.setHoveredProject(project.id);
    spatialState.cursorLabel = 'OPEN ↗';
    soundEngine.playAlcoveChord(index);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hoveredRef.current = false;
    if (spatialState.hoveredProjectId === project.id) {
      spatialState.setHoveredProject(null);
    }
    if (spatialState.cursorLabel === 'OPEN ↗') {
      spatialState.cursorLabel = null;
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (didDragRef.current) return;
    soundEngine.playClick(true);
    spatialState.triggerPostPulse(0.8);
    spatialState.setSelectedProject(project.id);
  };

  return (
    <group ref={alcoveRef} position={basePos} rotation={[0, angle, 0]}>
      {/* Recessed Architectural Gallery Alcove Structure */}
      {/* Back Matte Titanium Wall */}
      <mesh position={[0, 0, -0.45]} material={nicheMat}>
        <boxGeometry args={[3.18, 4.12, 0.14]} />
      </mesh>
      {/* Left & Right Fluted Architectural Pilasters */}
      <mesh position={[-1.56, 0, -0.02]} material={nicheMat}>
        <boxGeometry args={[0.18, 4.12, 0.96]} />
      </mesh>
      <mesh position={[1.56, 0, -0.02]} material={nicheMat}>
        <boxGeometry args={[0.18, 4.12, 0.96]} />
      </mesh>
      {/* Top Canopy Lintel & Recessed Plinth Base */}
      <mesh position={[0, 2.04, 0.02]} material={nicheMat}>
        <boxGeometry args={[3.34, 0.18, 1.08]} />
      </mesh>
      <mesh position={[0, -2.04, 0.06]} material={nicheMat}>
        <boxGeometry args={[3.38, 0.22, 1.18]} />
      </mesh>

      {/* Luminous Alcove Mood Accent Trim on Canopy & Plinth */}
      <mesh position={[0, 1.94, 0.56]} material={plinthTrimMat}>
        <boxGeometry args={[2.9, 0.028, 0.028]} />
      </mesh>
      <mesh position={[0, -1.92, 0.64]} material={plinthTrimMat}>
        <boxGeometry args={[3.0, 0.028, 0.028]} />
      </mesh>

      {/* Soft Overhead Volumetric Alcove Mood Spotlight Cone */}
      <mesh position={[0, 0.04, 0.12]} geometry={beamConeGeo} material={beamConeMat} />

      {/* Alcove Header Mood Stamp */}
      <mesh position={[0, 2.34, 0.25]} geometry={headerGeo} material={headerMat} />

      {/* Levitating Interactive Holographic Project Slab inside the Alcove */}
      <group ref={slabPivotRef} position={[0, 0, 0.26]}>
        <mesh position={[0, 0, 0.02]} geometry={laserFrameGeo} material={laserFrameMat} />
        <mesh
          geometry={slabGeo}
          material={slabMat}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        />
      </group>
    </group>
  );
}

export default function ArtifactsGalleryChamber() {
  const helixRef = useRef<THREE.Group>(null);
  const alcoveLightRef = useRef<THREE.PointLight>(null);
  const currentAngleRef = useRef(0);
  const lastSoundIndexRef = useRef(0);
  const didDragRef = useRef(false);
  const dragStateRef = useRef<{ active: boolean; startX: number; baseDrag: number }>({
    active: false,
    startX: 0,
    baseDrag: 0,
  });

  const haloGeo = useMemo(() => new THREE.TorusGeometry(4.75, 0.02, 12, 120), []);
  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#D4AF37',
        transparent: true,
        opacity: 0.36,
      }),
    []
  );

  // Trigger alcove harmonic resonance when galleryIndex changes cleanly inside Chamber 04
  useEffect(() => {
    return spatialState.subscribe('gallery', () => {
      if (
        spatialState.activeChamber === 3 &&
        spatialState.galleryIndex !== lastSoundIndexRef.current
      ) {
        lastSoundIndexRef.current = spatialState.galleryIndex;
        soundEngine.playAlcoveChord(spatialState.galleryIndex);
      }
    });
  }, []);

  // Pointer drag-to-rotate directly on the Chamber 04 alcoves (when not in Inspect Mode)
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (
        spatialState.activeChamber !== 3 ||
        spatialState.inspectMode ||
        spatialState.selectedProjectId ||
        spatialState.commandPaletteOpen
      ) {
        return;
      }
      if ((e.target as HTMLElement)?.closest('button, a')) return;
      dragStateRef.current = {
        active: true,
        startX: e.clientX,
        baseDrag: spatialState.galleryDragAngle,
      };
      didDragRef.current = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = e.clientX - dragStateRef.current.startX;
      if (Math.abs(dx) > 6) {
        didDragRef.current = true;
        spatialState.galleryManualActive = true;
        spatialState.galleryDragAngle = dragStateRef.current.baseDrag + dx * 0.0065;
        spatialState.cursorLabel = 'DRAG 360°';
      }
    };

    const onPointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      if (spatialState.cursorLabel === 'DRAG 360°') {
        spatialState.cursorLabel = null;
      }
      if (didDragRef.current) {
        const step = Math.PI / 2;
        const totalTarget = -spatialState.galleryIndex * step + spatialState.galleryDragAngle;
        const nearestIdx = Math.round(-totalTarget / step);
        spatialState.setGalleryIndex(nearestIdx, true);
        window.setTimeout(() => {
          didDragRef.current = false;
        }, 60);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  useEffect(() => {
    return () => {
      haloGeo.dispose();
      haloMat.dispose();
    };
  }, [haloGeo, haloMat]);

  const scratchColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = spatialState.scrollProgress;
    const visible = p > 0.54 && p < 0.98;
    if (helixRef.current) helixRef.current.visible = visible;
    if (!visible) return;

    const activeProject = ARTIFACT_PROJECTS[spatialState.galleryIndex] || ARTIFACT_PROJECTS[0];
    scratchColor.set(activeProject.accent);
    haloMat.color.lerp(scratchColor, dt * 4.5);

    // Smoothly shift the Chamber 04 overhead gallery mood spotlight to the focused alcove's signature color
    if (alcoveLightRef.current) {
      alcoveLightRef.current.color.lerp(scratchColor, dt * 5.0);
    }

    const step = (Math.PI * 2) / ARTIFACT_PROJECTS.length;
    let desiredRotY: number;

    if (spatialState.galleryManualActive || spatialState.hoveredProjectId) {
      const baseTarget = -spatialState.galleryIndex * step + spatialState.galleryDragAngle;
      let diff = baseTarget - currentAngleRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      desiredRotY = currentAngleRef.current + diff;
    } else {
      const localP = THREE.MathUtils.clamp((p - 0.68) / 0.2, 0, 1);
      desiredRotY = -localP * (Math.PI * 1.5) + Math.sin(state.clock.elapsedTime * 0.22) * 0.03;
      const impliedIdx = Math.min(
        ARTIFACT_PROJECTS.length - 1,
        Math.max(0, Math.round(localP * (ARTIFACT_PROJECTS.length - 1)))
      );
      if (impliedIdx !== spatialState.galleryIndex) {
        spatialState.galleryIndex = impliedIdx;
        spatialState.emit('gallery');
      }
    }

    currentAngleRef.current = THREE.MathUtils.lerp(currentAngleRef.current, desiredRotY, dt * 6.5);
    if (helixRef.current) {
      helixRef.current.rotation.y = currentAngleRef.current;
    }
  });

  return (
    <group position={[0, -28, -34]}>
      {/* Dynamic Per-Alcove Mood Overhead Gallery Light */}
      <pointLight ref={alcoveLightRef} position={[0, 3.6, 5.8]} intensity={14} distance={18} decay={1.5} color="#00DFC8" />

      <group ref={helixRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -2.25, 0]} geometry={haloGeo} material={haloMat} />
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.35, 0]} geometry={haloGeo} material={haloMat} />

        {/* 4 Distinct Lit 3D Project Alcoves */}
        {ARTIFACT_PROJECTS.map((project, idx) => (
          <SpatialProjectAlcove
            key={project.id}
            project={project}
            index={idx}
            total={ARTIFACT_PROJECTS.length}
            didDragRef={didDragRef}
          />
        ))}
      </group>
    </group>
  );
}
