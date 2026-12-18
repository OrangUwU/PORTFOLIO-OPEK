'use client';

import * as THREE from 'three';

export interface ChamberMeta {
  index: number;
  code: string;
  label: string;
  subtitle: string;
  range: [number, number];
  scrollTarget: number;
}

export const CHAMBERS: ChamberMeta[] = [
  {
    index: 0,
    code: '01 // GENESIS',
    label: 'MONOLITH GENESIS',
    subtitle: 'REFRACTIVE GYROSCOPIC CORE',
    range: [0.0, 0.2],
    scrollTarget: 0.0,
  },
  {
    index: 1,
    code: '02 // DISSECTION',
    label: 'OPTICAL DISSECTION',
    subtitle: 'OPERATOR TELEMETRY & HONORS',
    range: [0.2, 0.42],
    scrollTarget: 0.31,
  },
  {
    index: 2,
    code: '03 // CALDERA',
    label: 'MT. IJEN 3D TWIN',
    subtitle: '2,386M ASL // GEOSPATIAL DVRP',
    range: [0.42, 0.68],
    scrollTarget: 0.56,
  },
  {
    index: 3,
    code: '04 // ARTIFACTS',
    label: 'ARCHITECTURAL GALLERY',
    subtitle: 'HOLOGRAPHIC PROJECT PORTALS',
    range: [0.68, 0.88],
    scrollTarget: 0.78,
  },
  {
    index: 4,
    code: '05 // SIGNAL',
    label: 'SIGNAL BEACON',
    subtitle: 'TRANSMISSION & DIRECT PORTALS',
    range: [0.88, 1.0],
    scrollTarget: 0.99,
  },
];

export interface ArtifactProject {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  accent: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  metrics: { label: string; value: string }[];
  liveUrl: string;
  liveLabel: string;
  repoUrl: string;
}

export const ARTIFACT_PROJECTS: ArtifactProject[] = [
  {
    id: 'ijen-care',
    code: '01 / IJEN-CARE',
    title: 'IJEN-CARE',
    shortTitle: 'IJEN-CARE',
    category: 'GEOTOURISM & MOBILITY ARCHITECTURE',
    year: '2026',
    accent: '#FF4D00',
    tagline: 'Inclusive Geotourism & Real-Time Ride-Hailing Ecosystem for the Kawah Ijen Corridor',
    description:
      'An end-to-end inclusive geotourism and localized mobility platform connecting visitors, certified mountain guides, and Banyuwangi transport fleets. Architected for low-signal highland terrain with real-time Mapbox GL spatial tracking, live WebSocket dispatch, Midtrans payment clearing, and resilient local SQLite persistence.',
    highlights: [
      'Real-time Mapbox GL corridor telemetry & turn-by-turn Paltuding routing',
      'Socket.io bidirectional driver/guide dispatch & safety beacon stream',
      'Midtrans automated checkout & offline-capable SQLite trip ledger',
    ],
    stack: ['React Native Expo', 'Mapbox GL', 'Socket.io', 'Midtrans', 'SQLite', 'TypeScript'],
    metrics: [
      { label: 'DISPATCH', value: 'REAL-TIME WS' },
      { label: 'PAYMENTS', value: 'MIDTRANS API' },
      { label: 'RESILIENCE', value: 'OFFLINE SQLITE' },
    ],
    liveUrl: 'https://portfolioopek.vercel.app',
    liveLabel: 'EXPLORE ARCHITECTURE',
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'smart-node',
    code: '02 / SMART-NODE LOGISTICS',
    title: 'SMART-NODE LOGISTICS',
    shortTitle: 'SMART-NODE',
    category: 'IOT ULTRASONIC TELEMETRY & DVRP',
    year: '2026',
    accent: '#D4AF37',
    tagline: 'Autonomous Geopark Waste Telemetry, DVRP Optimization & WhatsApp Cloud Dispatch',
    description:
      'A smart environmental logistics engine built for the Kawah Ijen conservation zone. Ultrasonic IoT sensor bins broadcast live fill-level telemetry into a Dynamic Vehicle Routing Problem (DVRP) optimizer that computes optimal ridge pickup routes and dispatches crew alerts automatically over the WhatsApp Cloud API.',
    highlights: [
      'Ultrasonic IoT node telemetry monitoring fill thresholds across trail sectors',
      'Dynamic Vehicle Routing Problem (DVRP) path solver minimizing climb energy',
      'Automated crew dispatch & incident notifications via WhatsApp Cloud API',
    ],
    stack: ['IoT Ultrasonic', 'DVRP Solver', 'WhatsApp Cloud API', 'Spatial GIS', 'Next.js'],
    metrics: [
      { label: 'LIVE NODE', value: 'IJENCARE.MY.ID' },
      { label: 'ALGORITHM', value: 'DVRP ROUTING' },
      { label: 'ALERTS', value: 'WA CLOUD API' },
    ],
    liveUrl: 'https://waste.ijencare.my.id',
    liveLabel: 'OPEN WASTE.IJENCARE.MY.ID',
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'portfolio-opek',
    code: '03 / PORTFOLIO-OPEK',
    title: 'PORTFOLIO-OPEK',
    shortTitle: 'PORTFOLIO',
    category: 'SPATIAL 3D EDITORIAL & WEBGL',
    year: '2026',
    accent: '#E8E6E1',
    tagline: 'High-Craft 3D Interactive Portfolio Blending GLSL Shaders & Kinetic Typography',
    description:
      'Flagship spatial web showcase engineered for sustained 60–120 FPS performance across desktop and mobile viewports. Synthesizes procedural GLSL materials, post-processing optics, Lenis-synchronized camera splines, and procedural Web Audio soundscapes into an editorial luxury experience.',
    highlights: [
      'Custom procedural GLSL shaders with adaptive DPR & GPU tier scaling',
      'Zero-re-render ref-driven scroll choreography with Lenis & GSAP',
      'Full mobile responsiveness with touch-coupled spatial physics',
    ],
    stack: ['Next.js', 'React Three Fiber', 'Three.js', 'GLSL', 'GSAP', 'Lenis'],
    metrics: [
      { label: 'TARGET', value: '60-120 FPS' },
      { label: 'RENDERER', value: 'WEBGL2 / GLSL' },
      { label: 'EDGE HOST', value: 'VERCEL' },
    ],
    liveUrl: 'https://portfolioopek.vercel.app',
    liveLabel: 'VISIT PORTFOLIOOPEK.VERCEL.APP',
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'kawah-ijen-research',
    code: '04 / KAWAH IJEN RESEARCH',
    title: 'KAWAH IJEN RESEARCH',
    shortTitle: 'RESEARCH',
    category: 'OPSI 2026 · IMPACT 2026 · IEFC 2026',
    year: '2026',
    accent: '#00DFC8',
    tagline: 'Applied Scientific Research & Systems Architecture for Sustainable Geopark Operations',
    description:
      'Multi-disciplinary research portfolio led at SMAN 1 Giri Banyuwangi (XI-2 Saintek Arcanova), uniting spatial environmental analysis of the Kawah Ijen caldera with inclusive geotourism engineering, smart waste telemetry, and national-level academic innovation.',
    highlights: [
      'Lead Researcher — OPSI & SMA Jatim Awards 2026 (Kawah Ijen Inclusive Geotourism)',
      'IMPACT 2026 Environmental & Spatial Researcher · IEFC 2026 Systems Architect',
      'National English Olympiad 2025 Winner (90/100, 6th Place) · Rank #1 Grade 10',
    ],
    stack: ['Spatial Analysis', 'Systems Architecture', 'Field Telemetry', 'Geopark GIS', 'Research'],
    metrics: [
      { label: 'OPSI 2026', value: 'LEAD RESEARCHER' },
      { label: 'IEFC 2026', value: 'SYS ARCHITECT' },
      { label: 'ENG OLYMPIAD', value: '90/100 (#6)' },
    ],
    liveUrl: 'https://github.com/OrangUwU',
    liveLabel: 'VIEW GITHUB @ORANGUWU',
    repoUrl: 'https://github.com/OrangUwU',
  },
];

export function getChamberIndex(progress: number): number {
  if (progress < 0.2) return 0;
  if (progress < 0.42) return 1;
  if (progress < 0.68) return 2;
  if (progress < 0.88) return 3;
  return 4;
}

type DiscreteEvent =
  | 'chamber'
  | 'wireframe'
  | 'selectedProject'
  | 'hoveredProject'
  | 'audio'
  | 'webglReady'
  | 'boot';
type Listener = () => void;

const listeners: Record<DiscreteEvent, Set<Listener>> = {
  chamber: new Set(),
  wireframe: new Set(),
  selectedProject: new Set(),
  hoveredProject: new Set(),
  audio: new Set(),
  webglReady: new Set(),
  boot: new Set(),
};

/**
 * Mutable high-frequency runtime state shared between Lenis/GSAP, R3F useFrame, and DOM HUD refs.
 * Zero React re-renders during continuous scroll or 120 FPS animation loops.
 */
export const spatialState = {
  // Continuous scroll timeline (0.0 -> 1.0)
  scrollProgress: 0,
  targetScrollProgress: 0,
  scrollVelocity: 0,
  smoothVelocity: 0,

  // Kinetic post-processing impulse (0..1, decays smoothly in PostFX useFrame)
  postPulse: 0,

  // Pointer / touch tracking in NDC (-1..1) and world space
  pointerNdcX: 0,
  pointerNdcY: 0,
  pointerVelocity: 0,
  pointerActive: false,
  pointerWorld: new THREE.Vector3(0, 0, 2),

  // Discrete states (trigger subscribed React UI updates ONLY when changed)
  activeChamber: 0,
  wireframeMode: false,
  wireframeBlend: 0,
  audioEnabled: false,
  webglReady: false,
  bootComplete: false,
  hoveredProjectId: null as string | null,
  selectedProjectId: null as string | null,

  // Smooth jump handler registered by SpatialExperience (Lenis.scrollTo)
  scrollToProgress: null as ((progress: number) => void) | null,

  subscribe(event: DiscreteEvent, fn: Listener): () => void {
    listeners[event].add(fn);
    return () => {
      listeners[event].delete(fn);
    };
  },

  emit(event: DiscreteEvent): void {
    listeners[event].forEach((fn) => fn());
  },

  markWebGLReady(): void {
    if (this.webglReady) return;
    this.webglReady = true;
    this.emit('webglReady');
  },

  markBootComplete(): void {
    if (this.bootComplete) return;
    this.bootComplete = true;
    this.emit('boot');
  },

  triggerPostPulse(strength = 1.0): void {
    this.postPulse = Math.max(this.postPulse, Math.min(1.25, strength));
  },

  setActiveChamber(idx: number): void {
    if (this.activeChamber === idx) return;
    this.activeChamber = idx;
    this.triggerPostPulse(1.0);
    this.emit('chamber');
  },

  setWireframeMode(enabled: boolean): void {
    if (this.wireframeMode === enabled) return;
    this.wireframeMode = enabled;
    this.emit('wireframe');
  },

  toggleWireframeMode(): boolean {
    this.wireframeMode = !this.wireframeMode;
    this.emit('wireframe');
    return this.wireframeMode;
  },

  setAudioEnabled(enabled: boolean): void {
    if (this.audioEnabled === enabled) return;
    this.audioEnabled = enabled;
    this.emit('audio');
  },

  setHoveredProject(id: string | null): void {
    if (this.hoveredProjectId === id) return;
    this.hoveredProjectId = id;
    this.emit('hoveredProject');
  },

  setSelectedProject(id: string | null): void {
    if (this.selectedProjectId === id) return;
    this.selectedProjectId = id;
    this.emit('selectedProject');
  },
};
