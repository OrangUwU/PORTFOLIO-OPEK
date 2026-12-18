'use client';

import { useEffect, useRef, useState } from 'react';
import { CalloutId, IjenPresetId, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

interface CalloutConfig {
  id: CalloutId;
  chamberMin: number;
  chamberMax: number;
  title: string;
  subtitle: string;
  detail: string;
  offsetX: number;
  offsetY: number;
  preset?: IjenPresetId;
}

const CALLOUTS: CalloutConfig[] = [
  {
    id: 'plasma-core',
    chamberMin: 0.0,
    chamberMax: 0.43,
    title: 'OPTICAL CORE // IOR 1.52',
    subtitle: 'CLICK FOR SHOCKWAVE',
    detail: 'Dispersive MeshTransmissionMaterial crystal encasing a procedural GLSL plasma singularity. Click to pulse the 1,260-particle halo.',
    offsetX: -178,
    offsetY: -86,
  },
  {
    id: 'vernier-ring',
    chamberMin: 0.0,
    chamberMax: 0.43,
    title: 'CNC RING // TI-6AL-4V',
    subtitle: 'MOUSE-REVEAL TITANIUM',
    detail: 'Machined bead-blasted titanium casing with laser-etched Banyuwangi topographic isolines unveiled beneath the cursor light cone.',
    offsetX: 118,
    offsetY: -64,
  },
  {
    id: 'sat-0',
    chamberMin: 0.16,
    chamberMax: 0.43,
    title: 'CAD NODE-01 // TELEMETRY',
    subtitle: 'INCLINED ORBITAL BEACON',
    detail: 'Autonomous micro-satellite beacon locking telemetry alignment across Chamber 02 radial dissection.',
    offsetX: 105,
    offsetY: 56,
  },
  {
    id: 'sat-1',
    chamberMin: 0.18,
    chamberMax: 0.43,
    title: 'CAD NODE-02 // GYRO',
    subtitle: 'INERTIAL STABILIZER',
    detail: 'Secondary inclined orbital node governing mass-damped angular inertia & optical dispersion.',
    offsetX: -195,
    offsetY: 62,
  },
  {
    id: 'ijen-paltuding',
    chamberMin: 0.42,
    chamberMax: 0.68,
    title: 'PALTUDING BASECAMP',
    subtitle: '1,850M ASL · DISPATCH GATE',
    detail: 'Primary geopark staging depot & IJEN-CARE shuttle/guide matching terminal.',
    offsetX: -168,
    offsetY: 42,
    preset: 'dvrp',
  },
  {
    id: 'ijen-bluefire',
    chamberMin: 0.42,
    chamberMax: 0.68,
    title: 'BLUE FIRE SECTOR',
    subtitle: '2,148M · 600°C FUMAROLE',
    detail: 'Active sulfuric gas ignition vent emitting rising volumetric plumes above the turquoise acid lake.',
    offsetX: 98,
    offsetY: -54,
    preset: 'bluefire',
  },
  {
    id: 'ijen-rim',
    chamberMin: 0.42,
    chamberMax: 0.68,
    title: 'CRATER RIM — 2,386M',
    subtitle: '8°03\'S 114°14\'E · SUMMIT',
    detail: 'Eastern caldera rim panoramic telemetry array monitoring SO₂ dispersion & crater pH 0.28.',
    offsetX: -165,
    offsetY: -78,
    preset: 'caldera',
  },
  {
    id: 'ijen-smartnode',
    chamberMin: 0.42,
    chamberMax: 0.68,
    title: 'SMART-NODE HUB',
    subtitle: 'WASTE.IJENCARE.MY.ID · DVRP',
    detail: 'IoT ultrasonic waste bin relay feeding real-time fill metrics to the DVRP solver & WhatsApp Cloud API.',
    offsetX: 95,
    offsetY: 54,
    preset: 'dvrp',
  },
];

export default function SpatialCallouts() {
  const [selectedId, setSelectedId] = useState<CalloutId | null>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const elbowRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const badgeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    return spatialState.subscribe('callout', () => {
      setSelectedId(spatialState.selectedCalloutId);
    });
  }, []);

  // Zero-React-re-render rAF loop updating SVG leader lines & badges directly from spatialState.projectedCallouts
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = window.requestAnimationFrame(update);
      const p = spatialState.scrollProgress;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isCompact = vw < 768;

      for (let i = 0; i < CALLOUTS.length; i++) {
        const cfg = CALLOUTS[i];
        const proj = spatialState.projectedCallouts[cfg.id];
        const line = lineRefs.current[i];
        const elbow = elbowRefs.current[i];
        const dot = dotRefs.current[i];
        const badge = badgeRefs.current[i];

        // Hide Monolith callouts on compact mobile when Chamber 02 bottom tabs are up, keep Ijen pins crisp!
        const inChamber = p >= cfg.chamberMin && p <= cfg.chamberMax;
        const hideCompactSat = isCompact && (cfg.id === 'sat-0' || cfg.id === 'sat-1');
        const show = inChamber && proj.visible && !hideCompactSat && !spatialState.selectedProjectId;

        if (!show) {
          if (line) line.style.opacity = '0';
          if (elbow) elbow.style.opacity = '0';
          if (dot) dot.style.opacity = '0';
          if (badge) {
            badge.style.opacity = '0';
            badge.style.pointerEvents = 'none';
          }
          continue;
        }

        // Smooth edge alpha at chamber entry/exit
        const edgeIn = Math.min(1, (p - cfg.chamberMin) / 0.04);
        const edgeOut = Math.min(1, (cfg.chamberMax - p) / 0.04);
        const alpha = Math.max(0, Math.min(1, edgeIn * edgeOut));

        const scaleOff = isCompact ? 0.56 : 1.0;
        const ox = cfg.offsetX * scaleOff;
        const oy = cfg.offsetY * scaleOff;

        // Clamp badge inside safe viewport margins
        const bx = Math.max(12, Math.min(vw - (isCompact ? 150 : 196), proj.x + ox));
        const by = Math.max(66, Math.min(vh - (isCompact ? 115 : 96), proj.y + oy));
        const elbowX = bx + (ox < 0 ? (isCompact ? 136 : 178) : 0);
        const elbowY = by + 16;

        if (dot) {
          dot.setAttribute('cx', proj.x.toFixed(1));
          dot.setAttribute('cy', proj.y.toFixed(1));
          dot.style.opacity = alpha.toFixed(3);
        }
        if (line) {
          line.setAttribute('x1', proj.x.toFixed(1));
          line.setAttribute('y1', proj.y.toFixed(1));
          line.setAttribute('x2', elbowX.toFixed(1));
          line.setAttribute('y2', elbowY.toFixed(1));
          line.style.opacity = (alpha * 0.72).toFixed(3);
        }
        if (elbow) {
          elbow.setAttribute('x1', elbowX.toFixed(1));
          elbow.setAttribute('y1', elbowY.toFixed(1));
          elbow.setAttribute('x2', (elbowX + (ox < 0 ? -18 : 18)).toFixed(1));
          elbow.setAttribute('y2', elbowY.toFixed(1));
          elbow.style.opacity = (alpha * 0.9).toFixed(3);
        }
        if (badge) {
          badge.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
          badge.style.opacity = alpha.toFixed(3);
          badge.style.pointerEvents = alpha > 0.35 ? 'auto' : 'none';
        }
      }
    };

    rafId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const activeCallout = CALLOUTS.find((c) => c.id === selectedId);

  return (
    <div className="fixed inset-0 z-[22] pointer-events-none overflow-hidden select-none">
      {/* Razor-Sharp 3D-to-2D Projected SVG Leader Lines */}
      <svg className="w-full h-full block" aria-hidden="true">
        {CALLOUTS.map((cfg, idx) => (
          <g key={cfg.id}>
            <line
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              stroke="var(--theme-primary)"
              strokeWidth="0.8"
              strokeDasharray="2 3"
              style={{ opacity: 0 }}
            />
            <line
              ref={(el) => {
                elbowRefs.current[idx] = el;
              }}
              stroke="var(--theme-primary)"
              strokeWidth="1"
              style={{ opacity: 0 }}
            />
            <circle
              ref={(el) => {
                dotRefs.current[idx] = el;
              }}
              r="3.2"
              fill="var(--theme-primary)"
              stroke="var(--theme-ink)"
              strokeWidth="1"
              style={{ opacity: 0 }}
            />
          </g>
        ))}
      </svg>

      {/* Projected Floating Micro-Badges */}
      {CALLOUTS.map((cfg, idx) => {
        const isSelected = selectedId === cfg.id;
        return (
          <button
            key={cfg.id}
            ref={(el) => {
              badgeRefs.current[idx] = el;
            }}
            type="button"
            data-cursor="INSPECT"
            style={{ opacity: 0, pointerEvents: 'none' }}
            onMouseEnter={() => soundEngine.playHoverChime(0.95 + idx * 0.06)}
            onClick={() => {
              soundEngine.playClick(true);
              spatialState.setSelectedCallout(isSelected ? null : cfg.id);
              if (cfg.preset) {
                spatialState.setIjenPreset(cfg.preset);
              }
            }}
            className={`fixed top-0 left-0 will-change-transform rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
              isSelected
                ? 'monolith-glass-gold border-[var(--theme-primary)]'
                : 'monolith-glass hover:border-[var(--theme-primary)]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-[0.14em] whitespace-nowrap">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--theme-primary)' }}
              />
              <span className="theme-ink">{cfg.title}</span>
            </div>
            <div className="font-mono text-[8px] tracking-wider theme-ink-dim whitespace-nowrap mt-0.5">
              {cfg.subtitle}
            </div>
          </button>
        );
      })}

      {/* Compact Dismissible Hotspot Detail Pill when a 3D Pin/Satellite is Clicked */}
      {activeCallout && (
        <div className="pointer-events-auto fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,440px)] monolith-glass-gold rounded-2xl px-4 py-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[9px] font-bold tracking-[0.18em] theme-primary">
              LOCKED HOTSPOT // {activeCallout.title}
            </div>
            <p className="font-mono text-[10px] sm:text-[11px] theme-ink-soft mt-1 leading-relaxed">
              {activeCallout.detail}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(false);
              spatialState.setSelectedCallout(null);
            }}
            className="shrink-0 font-mono text-[9px] font-bold tracking-widest theme-ink-dim hover:theme-primary cursor-pointer"
          >
            [×]
          </button>
        </div>
      )}
    </div>
  );
}
