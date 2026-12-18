'use client';

import * as THREE from 'three';

export type ThemeId = 'obsidian' | 'bluefire' | 'arctic';
export type IjenPresetId = 'caldera' | 'crater' | 'bluefire' | 'dvrp';

export interface ThemePalette {
  id: ThemeId;
  label: string;
  shortLabel: string;
  isLight: boolean;
  bg: string;
  fog: string;
  primary: string;
  secondary: string;
  ink: string;
  craterAccent: string;
  lightTop: string;
  lightA: string;
  lightB: string;
  ambientIntensity: number;
  bloomThreshold: number;
  bloomBase: number;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  obsidian: {
    id: 'obsidian',
    label: 'OBSIDIAN GOLD',
    shortLabel: 'OBSIDIAN',
    isLight: false,
    bg: '#070709',
    fog: '#070709',
    primary: '#FF4D00',
    secondary: '#D4AF37',
    ink: '#E8E6E1',
    craterAccent: '#00DFC8',
    lightTop: '#FFF5E4',
    lightA: '#FF4D00',
    lightB: '#D4AF37',
    ambientIntensity: 0.28,
    bloomThreshold: 0.88,
    bloomBase: 0.42,
  },
  bluefire: {
    id: 'bluefire',
    label: 'BLUE FIRE',
    shortLabel: 'BLUE FIRE',
    isLight: false,
    bg: '#050911',
    fog: '#050911',
    primary: '#00DFC8',
    secondary: '#4DA6FF',
    ink: '#E6F4FA',
    craterAccent: '#38BDF8',
    lightTop: '#D9F3FF',
    lightA: '#00DFC8',
    lightB: '#4DA6FF',
    ambientIntensity: 0.34,
    bloomThreshold: 0.84,
    bloomBase: 0.48,
  },
  arctic: {
    id: 'arctic',
    label: 'ARCTIC TITANIUM',
    shortLabel: 'ARCTIC',
    isLight: true,
    bg: '#ECEBE6',
    fog: '#ECEBE6',
    primary: '#FF4D00',
    secondary: '#111111',
    ink: '#111111',
    craterAccent: '#009E8E',
    lightTop: '#FFFFFF',
    lightA: '#FF4D00',
    lightB: '#6E7480',
    ambientIntensity: 0.94,
    bloomThreshold: 1.06,
    bloomBase: 0.24,
  },
};

export interface ChamberMeta {
  index: number;
  code: string;
  label: string;
  subtitle: string;
  range: [number, number];
  scrollTarget: number;
  focalTarget: [number, number, number];
}

export const CHAMBERS: ChamberMeta[] = [
  {
    index: 0,
    code: '01 // GENESIS',
    label: 'MACHINED MONOLITH',
    subtitle: 'CNC MOUSE-REVEAL & OPTICAL CORE',
    range: [0.0, 0.2],
    scrollTarget: 0.0,
    focalTarget: [0, 0, 0],
  },
  {
    index: 1,
    code: '02 // DISSECTION',
    label: 'OPTICAL DISSECTION',
    subtitle: 'OPERATOR CREDENTIALS & LIVE GITHUB',
    range: [0.2, 0.42],
    scrollTarget: 0.31,
    focalTarget: [0, 0, 0],
  },
  {
    index: 2,
    code: '03 // CALDERA',
    label: 'MT. IJEN FLYTHROUGH',
    subtitle: '2,386M ASL // ATMOSPHERIC GIS TWIN',
    range: [0.42, 0.68],
    scrollTarget: 0.56,
    focalTarget: [0, -13.4, -18.0],
  },
  {
    index: 3,
    code: '04 // ALCOVES',
    label: 'PROJECT ALCOVES',
    subtitle: 'CURATED 3D SPATIAL EXHIBITION',
    range: [0.68, 0.88],
    scrollTarget: 0.78,
    focalTarget: [0, -28.0, -34.0],
  },
  {
    index: 4,
    code: '05 // SIGNAL',
    label: 'SIGNAL BEACON',
    subtitle: 'TRANSMISSION & DIRECT PORTALS',
    range: [0.88, 1.0],
    scrollTarget: 0.99,
    focalTarget: [0, -42.0, -48.0],
  },
];

export interface ArchitectureNode {
  label: string;
  sub: string;
}

export interface ArtifactProject {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  accent: string;
  alcoveMoodLabel: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  metrics: { label: string; value: string }[];
  architectureNodes: ArchitectureNode[];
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
    accent: '#00DFC8',
    alcoveMoodLabel: 'ALCOVE 01 // CRATER TEAL',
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
    architectureNodes: [
      { label: 'REACT NATIVE', sub: 'EXPO MOBILE' },
      { label: 'SOCKET.IO', sub: 'LIVE DISPATCH' },
      { label: 'MAPBOX GL', sub: 'IJEN CORRIDOR' },
      { label: 'SQLITE / PAY', sub: 'MIDTRANS SYNC' },
    ],
    liveUrl: 'https://github.com/OrangUwU',
    liveLabel: 'VIEW REPOSITORY @ORANGUWU',
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'smart-node',
    code: '02 / SMART-NODE LOGISTICS',
    title: 'SMART-NODE LOGISTICS',
    shortTitle: 'SMART-NODE',
    category: 'IOT ULTRASONIC TELEMETRY & DVRP',
    year: '2026',
    accent: '#FF4D00',
    alcoveMoodLabel: 'ALCOVE 02 // SAFETY ORANGE',
    tagline: 'Autonomous Geopark Waste Telemetry, DVRP Optimization & WhatsApp Cloud Dispatch',
    description:
      'A smart environmental logistics engine architected for IEFC 2026 and the Kawah Ijen conservation corridor. Ultrasonic IoT sensor bins broadcast live fill-level telemetry into a Dynamic Vehicle Routing Problem (DVRP) optimizer that computes energy-minimal ridge pickup routes and dispatches crew alerts automatically over the WhatsApp Cloud API.',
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
    architectureNodes: [
      { label: 'ULTRASONIC', sub: 'IOT SENSOR' },
      { label: 'MQTT / API', sub: 'TELEMETRY' },
      { label: 'DVRP SOLVER', sub: 'RIDGE ROUTE' },
      { label: 'WA CLOUD API', sub: 'CREW DISPATCH' },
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
    accent: '#D4AF37',
    alcoveMoodLabel: 'ALCOVE 03 // CHAMPAGNE GOLD',
    tagline: 'Director’s Cut 3D Spatial Architecture Blending Mouse-Reveal Shaders & Editorial Motion',
    description:
      'Flagship spatial web showcase engineered for sustained 60–120 FPS performance across desktop and mobile viewports. Synthesizes Hubtown-inspired mouse-reveal CNC titanium shaders, Cartier-style lit 3D alcoves, Primland atmospheric elevation fog, and pure Web Audio acoustics into a calm, luxury experience.',
    highlights: [
      'Custom Hubtown-style mouse-reveal CNC surface & plasma singularity GLSL shaders',
      'Zero-re-render ref-driven spline flight with Free-Orbit 3D Inspect Mode',
      'Live GitHub & Open-Meteo telemetry paired with 3 live shader palettes',
    ],
    stack: ['Next.js', 'React Three Fiber', 'Three.js', 'GLSL', 'GSAP', 'Lenis'],
    metrics: [
      { label: 'TARGET', value: '60-120 FPS' },
      { label: 'RENDERER', value: 'WEBGL2 / GLSL' },
      { label: 'EDGE HOST', value: 'VERCEL' },
    ],
    architectureNodes: [
      { label: 'LENIS + GSAP', sub: 'SPLINE SCRUB' },
      { label: 'R3F / GLSL', sub: '5 CHAMBERS' },
      { label: 'POSTFX GPU', sub: 'BLOOM + CA' },
      { label: 'WEB AUDIO', sub: 'SYNTH DSP' },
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
    accent: '#94A3B8',
    alcoveMoodLabel: 'ALCOVE 04 // ATMOSPHERIC SLATE',
    tagline: 'Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen',
    description:
      'Lead scientific research conducted at SMAN 1 Giri Banyuwangi (XI-2 Saintek Arcanova) for OPSI & SMA Jatim Awards 2026, alongside IMPACT 2026 field research and IEFC 2026 systems architecture. Unites inclusive geotourism software engineering, smart IoT waste routing, and geopark telemetry for sustainable volcanic corridor operations.',
    highlights: [
      'Lead Researcher — "Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen" (OPSI & SMA Jatim Awards 2026)',
      'IMPACT 2026 Field Researcher · IEFC 2026 Systems Architect (waste.ijencare.my.id)',
      'National English Olympiad 2025 Winner (90/100, 6th Place) & Finalist (87/100) · Rank #1 Grade 10',
    ],
    stack: ['Field Research', 'Spatial GIS', 'Systems Architecture', 'Geopark Telemetry', 'OPSI 2026'],
    metrics: [
      { label: 'OPSI 2026', value: 'LEAD RESEARCHER' },
      { label: 'IEFC 2026', value: 'SYS ARCHITECT' },
      { label: 'ENG OLYMPIAD', value: '90/100 (#6)' },
    ],
    architectureNodes: [
      { label: 'FIELD STUDY', sub: 'KAWAH IJEN' },
      { label: 'SPATIAL GIS', sub: 'DEM ANALYSIS' },
      { label: 'DIGITAL ARCH', sub: 'OPSI / IEFC' },
      { label: 'ECOSYSTEM', sub: 'INCLUSIVE' },
    ],
    liveUrl: 'https://github.com/OrangUwU',
    liveLabel: 'VIEW RESEARCH @ORANGUWU',
    repoUrl: 'https://github.com/OrangUwU',
  },
];

export type CalloutId =
  | 'plasma-core'
  | 'vernier-ring'
  | 'sat-0'
  | 'sat-1'
  | 'ijen-paltuding'
  | 'ijen-bluefire'
  | 'ijen-rim'
  | 'ijen-smartnode';

export interface ProjectedPoint {
  x: number;
  y: number;
  visible: boolean;
}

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
  | 'boot'
  | 'theme'
  | 'inspect'
  | 'ijenPreset'
  | 'callout'
  | 'gallery'
  | 'palette';
type Listener = () => void;

const listeners: Record<DiscreteEvent, Set<Listener>> = {
  chamber: new Set(),
  wireframe: new Set(),
  selectedProject: new Set(),
  hoveredProject: new Set(),
  audio: new Set(),
  webglReady: new Set(),
  boot: new Set(),
  theme: new Set(),
  inspect: new Set(),
  ijenPreset: new Set(),
  callout: new Set(),
  gallery: new Set(),
  palette: new Set(),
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

  // Physical core click shockwave wave timestamp & origin (drives radial particle wave in CursorRibbonTrail)
  coreShockwaveAt: -100,
  coreShockwaveOrigin: new THREE.Vector3(0, 0, 0),

  // Pointer / touch tracking in NDC (-1..1) and world space
  pointerNdcX: 0,
  pointerNdcY: 0,
  pointerVelocity: 0,
  pointerActive: false,
  pointerWorld: new THREE.Vector3(0, 0, 2),
  cursorLabel: null as string | null,

  // Live 3D dynamic anchor coordinates updated in R3F useFrame -> projected to 2D SVG leader lines
  dynamicAnchors: {
    'plasma-core': new THREE.Vector3(0, 0, 0),
    'vernier-ring': new THREE.Vector3(2.45, 0.35, 0),
    'sat-0': new THREE.Vector3(2.85, 0.5, 0),
    'sat-1': new THREE.Vector3(-2.85, -0.5, 0),
    'ijen-paltuding': new THREE.Vector3(-4.1, -13.1, -14.4),
    'ijen-bluefire': new THREE.Vector3(1.05, -12.6, -18.6),
    'ijen-rim': new THREE.Vector3(-1.45, -11.6, -19.75),
    'ijen-smartnode': new THREE.Vector3(-2.65, -12.8, -16.1),
  } as Record<CalloutId, THREE.Vector3>,

  projectedCallouts: {
    'plasma-core': { x: 0, y: 0, visible: false },
    'vernier-ring': { x: 0, y: 0, visible: false },
    'sat-0': { x: 0, y: 0, visible: false },
    'sat-1': { x: 0, y: 0, visible: false },
    'ijen-paltuding': { x: 0, y: 0, visible: false },
    'ijen-bluefire': { x: 0, y: 0, visible: false },
    'ijen-rim': { x: 0, y: 0, visible: false },
    'ijen-smartnode': { x: 0, y: 0, visible: false },
  } as Record<CalloutId, ProjectedPoint>,

  // Chamber 04 Project Alcoves rotation state
  galleryIndex: 0,
  galleryManualActive: false,
  galleryDragAngle: 0,

  // Discrete states (trigger subscribed React UI updates ONLY when changed)
  activeChamber: 0,
  theme: 'obsidian' as ThemeId,
  wireframeMode: false,
  wireframeBlend: 0,
  inspectMode: false,
  ijenPreset: 'caldera' as IjenPresetId,
  selectedCalloutId: null as CalloutId | null,
  audioEnabled: false,
  webglReady: false,
  bootComplete: false,
  commandPaletteOpen: false,
  hoveredProjectId: null as string | null,
  selectedProjectId: null as string | null,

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

  triggerCoreShockwave(origin?: THREE.Vector3): void {
    this.coreShockwaveAt = performance.now() * 0.001;
    if (origin) {
      this.coreShockwaveOrigin.copy(origin);
    } else {
      this.coreShockwaveOrigin.set(0, 0, 0);
    }
    this.triggerPostPulse(1.0);
  },

  setActiveChamber(idx: number): void {
    if (this.activeChamber === idx) return;
    this.activeChamber = idx;
    this.triggerPostPulse(0.92);
    if (idx !== 3) {
      this.galleryManualActive = false;
      this.galleryDragAngle = 0;
    }
    this.emit('chamber');
  },

  setTheme(next: ThemeId): void {
    if (this.theme === next) return;
    this.theme = next;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = next;
    }
    this.triggerPostPulse(0.75);
    this.emit('theme');
  },

  cycleTheme(): ThemeId {
    const order: ThemeId[] = ['obsidian', 'bluefire', 'arctic'];
    const next = order[(order.indexOf(this.theme) + 1) % order.length];
    this.setTheme(next);
    return next;
  },

  setInspectMode(enabled: boolean): void {
    if (this.inspectMode === enabled) return;
    this.inspectMode = enabled;
    this.triggerPostPulse(0.6);
    this.emit('inspect');
  },

  toggleInspectMode(): boolean {
    this.setInspectMode(!this.inspectMode);
    return this.inspectMode;
  },

  setIjenPreset(preset: IjenPresetId): void {
    this.ijenPreset = preset;
    this.triggerPostPulse(0.5);
    this.emit('ijenPreset');
  },

  setSelectedCallout(id: CalloutId | null): void {
    this.selectedCalloutId = id;
    this.emit('callout');
  },

  setGalleryIndex(index: number, manual = true): void {
    const count = ARTIFACT_PROJECTS.length;
    const wrapped = ((index % count) + count) % count;
    this.galleryIndex = wrapped;
    this.galleryManualActive = manual;
    this.galleryDragAngle = 0;
    this.emit('gallery');
  },

  stepGallery(delta: number): void {
    this.setGalleryIndex(this.galleryIndex + delta, true);
  },

  setCommandPaletteOpen(open: boolean): void {
    if (this.commandPaletteOpen === open) return;
    this.commandPaletteOpen = open;
    this.emit('palette');
  },

  toggleCommandPalette(): boolean {
    this.setCommandPaletteOpen(!this.commandPaletteOpen);
    return this.commandPaletteOpen;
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
    if (id) {
      const idx = ARTIFACT_PROJECTS.findIndex((p) => p.id === id);
      if (idx !== -1) {
        this.galleryIndex = idx;
        this.galleryManualActive = true;
        this.galleryDragAngle = 0;
        this.emit('gallery');
      }
    }
    this.emit('hoveredProject');
  },

  setSelectedProject(id: string | null): void {
    if (this.selectedProjectId === id) return;
    this.selectedProjectId = id;
    this.emit('selectedProject');
  },
};
