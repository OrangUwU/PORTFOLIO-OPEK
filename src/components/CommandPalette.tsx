'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Copy,
  Eye,
  FileText,
  Globe,
  Grid3X3,
  Layers,
  LayoutList,
  Palette,
  QrCode,
  Search,
  Terminal,
  Volume2,
  X,
} from 'lucide-react';
import {
  ARTIFACT_PROJECTS,
  CHAMBERS,
  spatialState,
  ThemeId,
  THEMES,
} from '@/lib/spatialState';
import { OPERATOR_PROFILE, UI_COPY } from '@/data/portfolio';
import { soundEngine } from '@/lib/soundEngine';
import { useLiveTelemetry } from '@/hooks/useLiveTelemetry';

interface PaletteAction {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  keywords: string;
  icon: typeof Compass;
  run: () => void;
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [cliOutput, setCliOutput] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { github, weather } = useLiveTelemetry();

  useEffect(() => {
    return spatialState.subscribe('palette', () => {
      const next = spatialState.commandPaletteOpen;
      setOpen(next);
      if (next) {
        setQuery('');
        setSelectedIdx(0);
        setCliOutput(null);
        window.setTimeout(() => inputRef.current?.focus(), 25);
      }
    });
  }, []);

  const closePalette = () => {
    soundEngine.playClick(false);
    spatialState.setCommandPaletteOpen(false);
  };

  const actions = useMemo<PaletteAction[]>(() => {
    const list: PaletteAction[] = [];

    // 1. Chamber Warps
    CHAMBERS.forEach((ch) => {
      list.push({
        id: `warp-${ch.index}`,
        group: 'CHAMBER WARP',
        title: `${ch.code} — ${ch.label}`,
        subtitle: ch.subtitle,
        keywords: `chamber warp ${ch.index + 1} ${ch.label} ${ch.code}`,
        icon: Compass,
        run: () => {
          spatialState.setViewMode('3d');
          spatialState.setInspectMode(false);
          soundEngine.playChamberSweep(ch.index);
          spatialState.triggerPostPulse(1.0);
          window.setTimeout(() => {
            spatialState.scrollToProgress?.(ch.scrollTarget);
          }, 25);
          spatialState.setCommandPaletteOpen(false);
        },
      });
    });

    // 2. Project Dossiers
    ARTIFACT_PROJECTS.forEach((proj, idx) => {
      list.push({
        id: `proj-${proj.id}`,
        group: 'CASE STUDIES',
        title: proj.code,
        subtitle: proj.category,
        keywords: `project dossier case study ${proj.title} ${proj.stack.join(' ')}`,
        icon: Layers,
        run: () => {
          soundEngine.playClick(true);
          spatialState.setGalleryIndex(idx, true);
          spatialState.setSelectedProject(proj.id);
          spatialState.setCommandPaletteOpen(false);
        },
      });
    });

    // 3. Modes, Language, CV & QR Namecard
    list.push(
      {
        id: 'toggle-2d-view',
        group: 'PORTFOLIO MODES',
        title: 'Toggle [2D VIEW] Fast-Read Editorial Portfolio',
        subtitle: 'Instant Swiss editorial layout with zero heavy 3D scroll',
        keywords: '2d view fast read recruiter editorial light mode fallback',
        icon: LayoutList,
        run: () => {
          soundEngine.playClick(true);
          spatialState.toggleViewMode();
          spatialState.setCommandPaletteOpen(false);
        },
      },
      {
        id: 'toggle-locale',
        group: 'PORTFOLIO MODES',
        title: 'Switch Language — EN / ID (English ↔ Bahasa Indonesia)',
        subtitle: 'Instant bilingual translation across headlines, biodata & case studies',
        keywords: 'language locale en id indonesia english translate',
        icon: Globe,
        run: () => {
          soundEngine.playClick(true);
          const next = spatialState.toggleLocale();
          spatialState.showToast(
            next === 'id' ? 'Bahasa diubah ke Indonesia (ID)' : 'Language switched to English (EN)'
          );
          spatialState.setCommandPaletteOpen(false);
        },
      },
      {
        id: 'open-cv',
        group: 'QUICK ACTIONS',
        title: 'Open CV — Print-Ready PDF Resume (/cv)',
        subtitle: 'Open clean A4 Swiss CV with [Download CV / Print PDF]',
        keywords: 'cv resume pdf print download',
        icon: FileText,
        run: () => {
          soundEngine.playClick(true);
          spatialState.setCommandPaletteOpen(false);
          window.location.href = '/cv';
        },
      },
      {
        id: 'open-qr',
        group: 'QUICK ACTIONS',
        title: 'Open Digital Operator Credential Card (QR PNG)',
        subtitle: 'Scannable QR code pointing to portfolioopek.vercel.app',
        keywords: 'qr card namecard badge download share',
        icon: QrCode,
        run: () => {
          soundEngine.playClick(true);
          spatialState.setCommandPaletteOpen(false);
          spatialState.setQrModalOpen(true);
        },
      },
      {
        id: 'copy-link',
        group: 'QUICK ACTIONS',
        title: 'Copy Link — Copy https://portfolioopek.vercel.app',
        subtitle: 'Copy live portfolio URL directly to clipboard',
        keywords: 'copy link url share clipboard email',
        icon: Copy,
        run: () => {
          soundEngine.playClick(true);
          navigator.clipboard?.writeText(OPERATOR_PROFILE.channels.portfolio).catch(() => {});
          spatialState.showToast(UI_COPY[spatialState.locale].copiedToast);
          spatialState.setCommandPaletteOpen(false);
        },
      },
      {
        id: 'open-github',
        group: 'QUICK ACTIONS',
        title: 'GitHub — Visit github.com/OrangUwU',
        subtitle: github
          ? `@${github.login} · ${github.publicRepos} Public Repos · ${github.totalStars} Stars`
          : 'Open @OrangUwU GitHub profile',
        keywords: 'github orangwu repo code',
        icon: Terminal,
        run: () => {
          soundEngine.playClick(true);
          window.open(OPERATOR_PROFILE.channels.github, '_blank', 'noopener,noreferrer');
          spatialState.setCommandPaletteOpen(false);
        },
      }
    );

    // 4. Live 3-Theme Shader Switcher
    (['obsidian', 'bluefire', 'arctic'] as ThemeId[]).forEach((tId) => {
      const t = THEMES[tId];
      list.push({
        id: `theme-${tId}`,
        group: 'SHADER THEME',
        title: `Theme: ${t.label}`,
        subtitle: t.isLight
          ? 'Anodized Aluminum Daylight (#ECEBE6 + #FF4D00)'
          : tId === 'bluefire'
            ? 'Kawah Ijen Abyssal Electric Cyan (#050911 + #00DFC8)'
            : 'Obsidian Void & Champagne Gold (#070709 + #FF4D00)',
        keywords: `theme palette color light dark ${t.label} ${tId}`,
        icon: Palette,
        run: () => {
          soundEngine.playWireframeToggle(true);
          spatialState.setTheme(tId);
          spatialState.setCommandPaletteOpen(false);
        },
      });
    });

    // 5. Hardware 3D Modes
    list.push(
      {
        id: 'toggle-inspect',
        group: '3D CONTROLS',
        title: 'Toggle [INSPECT 3D] Free-Orbit Mode [O]',
        subtitle: 'Detach from spline to orbit 360° around the active chamber',
        keywords: 'inspect orbit free cam 3d mode',
        icon: Eye,
        run: () => {
          soundEngine.playClick(true);
          spatialState.setViewMode('3d');
          spatialState.toggleInspectMode();
          spatialState.setCommandPaletteOpen(false);
        },
      },
      {
        id: 'toggle-cad',
        group: '3D CONTROLS',
        title: 'Toggle [CAD WIREFRAME] Mode [W]',
        subtitle: 'Switch 3D shaders between solid titanium & CAD wireframe',
        keywords: 'wireframe cad solid shader grid',
        icon: Grid3X3,
        run: () => {
          const next = spatialState.toggleWireframeMode();
          spatialState.triggerPostPulse(0.75);
          soundEngine.playWireframeToggle(next);
          spatialState.setCommandPaletteOpen(false);
        },
      },
      {
        id: 'toggle-audio',
        group: '3D CONTROLS',
        title: 'Toggle Procedural Spatial Audio [M]',
        subtitle: 'Web Audio API ambient drone, warp rush & harmonic chimes',
        keywords: 'audio sound mute synth dsp',
        icon: Volume2,
        run: () => {
          const next = soundEngine.toggle();
          spatialState.setAudioEnabled(next);
          spatialState.setCommandPaletteOpen(false);
        },
      }
    );

    // 6. Operator CLI Telemetry Commands
    list.push(
      {
        id: 'cmd-whoami',
        group: 'OPERATOR CLI',
        title: 'whoami — Operator Identity & Leadership',
        subtitle: 'Achmad Taufiqur Rachman (Taufiq // Opek) · SMAN 1 Giri Banyuwangi',
        keywords: 'whoami bio profile identity operator opek taufiq',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.1);
          setCliOutput(
            `OPERATOR: ${OPERATOR_PROFILE.fullName} (${OPERATOR_PROFILE.moniker}) · Born July 16, 2009 (17 y/o)\nSCHOOL: SMAN 1 Giri Banyuwangi — Class XI-2 Saintek (Arca Nova), Rank #1 Grade 10 (Sem 1 & 2), Class Secretary 1\nLEADERSHIP: Guest Star Coordinator — AVELORA GPGNSS XLI & Dies Natalis ke-53${
              github ? `\nGITHUB LIVE: @${github.login} · ${github.publicRepos} Repos · ${github.totalStars} Stars` : ''
            }`
          );
        },
      },
      {
        id: 'cmd-ijen',
        group: 'OPERATOR CLI',
        title: 'ijen — Live Mt. Ijen & Banyuwangi Telemetry',
        subtitle: 'Open-Meteo live atmospheric telemetry + 2,386m ASL caldera',
        keywords: 'ijen weather caldera volcano banyuwangi temperature',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.2);
          setCliOutput(
            weather
              ? `KAWAH IJEN (-8.058, 114.242): ${weather.ijen.tempC}°C · Wind ${weather.ijen.windKmh} km/h · RH ${weather.ijen.humidityPct}% (${weather.ijen.condition})\nBANYUWANGI (-8.2162, 114.3725): ${weather.banyuwangi.tempC}°C · Wind ${weather.banyuwangi.windKmh} km/h · RH ${weather.banyuwangi.humidityPct}%`
              : 'KAWAH IJEN (2,386m ASL): Lake pH 0.28 · Smart-Node DVRP Online (waste.ijencare.my.id)'
          );
        },
      },
      {
        id: 'cmd-awards',
        group: 'OPERATOR CLI',
        title: 'awards — Verified Research & Competition Honors',
        subtitle: 'OPSI & SMA Jatim 2026 · IMPACT FIKKIA 2026 · IEFC 2026 · English Olympiad 2025',
        keywords: 'awards honors research opsi impact iefc olympiad',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.3);
          setCliOutput(
            '★ OPSI & SMA Jatim Awards 2026 — Lead Researcher ("Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen")\n★ IMPACT FIKKIA 2026 — Field Researcher (Kawah Ijen Multi-Stakeholder Communication Study)\n★ IEFC 2026 — Systems Architect (waste.ijencare.my.id)\n★ English Olympiad 2025 — Winner (90/100, 6th Place) & Finalist (87/100)'
          );
        },
      }
    );

    return list;
  }, [github, weather]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[selectedIdx]?.run();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  };

  return (
    <div
      onClick={closePalette}
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[11vh] px-4 bg-black/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="OPEK Spatial Command Palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl monolith-glass-gold overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--theme-glass-border)]">
          <Search className="w-4 h-4 theme-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump chamber, switch [2D VIEW], EN/ID, open /cv, QR card, or type `whoami`, `ijen`, `awards`..."
            className="flex-1 min-w-0 bg-transparent font-mono text-xs theme-ink placeholder:opacity-45 outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close Command Palette"
            className="w-6 h-6 rounded-md theme-chip flex items-center justify-center theme-ink-dim hover:theme-primary cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {cliOutput && (
          <div className="px-4 py-3 border-b border-[var(--theme-glass-border)] theme-chip font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
            <div className="text-[9px] font-bold tracking-[0.18em] theme-primary mb-1">
              TELEMETRY OUTPUT
            </div>
            <div className="theme-ink">{cliOutput}</div>
          </div>
        )}

        <div className="max-h-[52vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center font-mono text-xs theme-ink-dim">
              No spatial command matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => item.run()}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--theme-primary)]/18 border border-[var(--theme-primary)]/60'
                      : 'border border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 theme-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-bold theme-ink truncate">
                        {item.title}
                      </div>
                      <div className="font-mono text-[10px] theme-ink-dim truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[9px] tracking-widest theme-secondary">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--theme-glass-border)] font-mono text-[9px] tracking-wider theme-ink-dim">
          <span>↑↓ NAVIGATE · ↵ EXECUTE · ESC CLOSE</span>
          <span>[O] INSPECT · [W] CAD · [M] AUDIO</span>
        </div>
      </div>
    </div>
  );
}
