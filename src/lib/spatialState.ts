'use client';

import * as THREE from 'three';
import {
  ARTIFACT_PROJECTS,
  ArtifactProject,
  ArchitectureNode,
  Locale,
} from '@/data/portfolio';

export { ARTIFACT_PROJECTS };
export type { ArtifactProject, ArchitectureNode, Locale };

export type ThemeId = 'obsidian' | 'bluefire' | 'arctic';
export type IjenPresetId = 'caldera' | 'crater' | 'bluefire' | 'dvrp';
export type ViewMode = '3d' | '2d';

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
  | 'palette'
  | 'locale'
  | 'viewMode'
  | 'qrModal'
  | 'toast';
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
  locale: new Set(),
  viewMode: new Set(),
  qrModal: new Set(),
  toast: new Set(),
};

let toastTimer: number | null = null;

/**
 * Mutable high-frequency runtime state shared between Lenis/GSAP, R3F useFrame, and DOM HUD refs.
 * Zero React re-renders during continuous scroll or 120 FPS animation loops.
 */
export const spatialState = {
  scrollProgress: 0,
  targetScrollProgress: 0,
  scrollVelocity: 0,
  smoothVelocity: 0,
  postPulse: 0,

  coreShockwaveAt: -100,
  coreShockwaveOrigin: new THREE.Vector3(0, 0, 0),

  pointerNdcX: 0,
  pointerNdcY: 0,
  pointerVelocity: 0,
  pointerActive: false,
  pointerWorld: new THREE.Vector3(0, 0, 2),
  cursorLabel: null as string | null,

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

  galleryIndex: 0,
  galleryManualActive: false,
  galleryDragAngle: 0,

  // Discrete UI states
  activeChamber: 0,
  theme: 'obsidian' as ThemeId,
  locale: 'en' as Locale,
  viewMode: '3d' as ViewMode,
  wireframeMode: false,
  wireframeBlend: 0,
  inspectMode: false,
  ijenPreset: 'caldera' as IjenPresetId,
  selectedCalloutId: null as CalloutId | null,
  audioEnabled: false,
  webglReady: false,
  bootComplete: false,
  commandPaletteOpen: false,
  qrModalOpen: false,
  toastMessage: null as string | null,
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

  setLocale(next: Locale): void {
    if (this.locale === next) return;
    this.locale = next;
    this.emit('locale');
  },

  toggleLocale(): Locale {
    const next: Locale = this.locale === 'en' ? 'id' : 'en';
    this.setLocale(next);
    return next;
  },

  setViewMode(mode: ViewMode): void {
    if (this.viewMode === mode) return;
    this.viewMode = mode;
    if (mode === '2d') {
      this.inspectMode = false;
      this.emit('inspect');
    }
    this.emit('viewMode');
  },

  toggleViewMode(): ViewMode {
    const next: ViewMode = this.viewMode === '3d' ? '2d' : '3d';
    this.setViewMode(next);
    return next;
  },

  setQrModalOpen(open: boolean): void {
    if (this.qrModalOpen === open) return;
    this.qrModalOpen = open;
    this.emit('qrModal');
  },

  showToast(message: string): void {
    this.toastMessage = message;
    this.emit('toast');
    if (typeof window !== 'undefined') {
      if (toastTimer !== null) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        this.toastMessage = null;
        this.emit('toast');
      }, 2600);
    }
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
