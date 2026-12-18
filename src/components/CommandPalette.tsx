'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Copy,
  Eye,
  Grid3X3,
  Layers,
  Palette,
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
          spatialState.setInspectMode(false);
          soundEngine.playChamberSweep(ch.index);
          spatialState.triggerPostPulse(1.0);
          spatialState.scrollToProgress?.(ch.scrollTarget);
          spatialState.setCommandPaletteOpen(false);
        },
      });
    });

    // 2. Project Dossiers
    ARTIFACT_PROJECTS.forEach((proj, idx) => {
      list.push({
        id: `proj-${proj.id}`,
        group: 'ARCHITECTURAL DOSSIERS',
        title: proj.code,
        subtitle: proj.category,
        keywords: `project dossier ${proj.title} ${proj.stack.join(' ')}`,
        icon: Layers,
        run: () => {
          soundEngine.playClick(true);
          spatialState.setGalleryIndex(idx, true);
          spatialState.setSelectedProject(proj.id);
          spatialState.setCommandPaletteOpen(false);
        },
      });
    });

    // 3. Live 3-Theme Shader Switcher
    (['obsidian', 'bluefire', 'arctic'] as ThemeId[]).forEach((tId) => {
      const t = THEMES[tId];
      list.push({
        id: `theme-${tId}`,
        group: 'SHADER & MATERIAL THEME',
        title: `Theme: ${t.label}`,
        subtitle: t.isLight
          ? 'Anodized Aluminum Light Mode (#ECEBE6 + #FF4D00)'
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

    // 4. Hardware Mode Toggles
    list.push(
      {
        id: 'toggle-inspect',
        group: 'HARDWARE MODES',
        title: 'Toggle [INSPECT 3D] Free-Orbit Mode [O]',
        subtitle: 'Detach from spline to orbit 360° around the active chamber',
        keywords: 'inspect orbit free cam 3d mode',
        icon: Eye,
        run: () => {
          soundEngine.playClick(true);
          spatialState.toggleInspectMode();
          spatialState.setCommandPaletteOpen(false);
        },
      },
      {
        id: 'toggle-cad',
        group: 'HARDWARE MODES',
        title: 'Toggle [SOLID / CAD WIREFRAME] Mode [W]',
        subtitle: 'Switch all 3D shaders and terrain between solid & laser CAD wireframe',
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
        group: 'HARDWARE MODES',
        title: 'Toggle Procedural Spatial Audio [M]',
        subtitle: 'Web Audio API ambient drone, warp rush & FM chimes',
        keywords: 'audio sound mute synth dsp',
        icon: Volume2,
        run: () => {
          const next = soundEngine.toggle();
          spatialState.setAudioEnabled(next);
          spatialState.setCommandPaletteOpen(false);
        },
      }
    );

    // 5. Quick Operator Info Commands
    list.push(
      {
        id: 'cmd-whoami',
        group: 'OPERATOR CLI',
        title: 'whoami — Operator Identity & Credentials',
        subtitle: 'Achmad Taufiqur Rachman (Taufiq // Opek) · SMAN 1 Giri Banyuwangi',
        keywords: 'whoami bio profile identity operator opek taufiq',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.1);
          setCliOutput(
            `OPERATOR: Achmad Taufiqur Rachman (Taufiq // Opek) · Born July 16, 2009 · Banyuwangi (-8.2162°, 114.3725°)\nSCHOOL: SMAN 1 Giri Banyuwangi (XI-2 Saintek Arcanova, Rank #1 Grade 10, Class Secretary 1)\nEVENTS: Guest Star Coordinator — AVELORA GPGNSS XLI & Dies Natalis ke-53${
              github ? `\nGITHUB: @${github.login} · ${github.publicRepos} Public Repos · ${github.totalStars} Stars` : ''
            }`
          );
        },
      },
      {
        id: 'cmd-ijen',
        group: 'OPERATOR CLI',
        title: 'ijen — Live Mt. Ijen & Banyuwangi Telemetry',
        subtitle: '2,386m ASL · Crater pH 0.28 · Open-Meteo Live Atmospheric Feed',
        keywords: 'ijen weather caldera volcano banyuwangi temperature',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.2);
          const ijenStr = weather
            ? `KAWAH IJEN (-8.058, 114.242): ${weather.ijen.tempC}°C · Wind ${weather.ijen.windKmh} km/h · RH ${weather.ijen.humidityPct}% (${weather.ijen.condition})\nBANYUWANGI (-8.2162, 114.3725): ${weather.banyuwangi.tempC}°C · Wind ${weather.banyuwangi.windKmh} km/h · RH ${weather.banyuwangi.humidityPct}%`
            : 'KAWAH IJEN (2,386m ASL): Lake pH 0.28 · Smart-Node DVRP Online (waste.ijencare.my.id)';
          setCliOutput(ijenStr);
        },
      },
      {
        id: 'cmd-awards',
        group: 'OPERATOR CLI',
        title: 'awards — Verified Honors & Research',
        subtitle: 'OPSI & SMA Jatim 2026 · IMPACT 2026 · IEFC 2026 · Nat. English Olympiad 2025',
        keywords: 'awards honors research opsi impact iefc olympiad',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.3);
          setCliOutput(
            '★ OPSI & SMA Jatim Awards 2026 — Lead Researcher ("Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen")\n★ IMPACT 2026 Field Researcher · IEFC 2026 Systems Architect (waste.ijencare.my.id)\n★ National English Olympiad 2025 — Winner (90/100, 6th Place) & Finalist (87/100)\n★ SMAN 1 Giri Banyuwangi — Rank #1 Grade 10 (Semester 1 & 2)'
          );
        },
      },
      {
        id: 'cmd-github',
        group: 'OPERATOR CLI',
        title: 'github — Live @OrangUwU Repository Telemetry',
        subtitle: 'Public repos, total stars, top languages & latest active deployment',
        keywords: 'github repos stars orangwu code git',
        icon: Terminal,
        run: () => {
          soundEngine.playHoverChime(1.25);
          const ghText = github
            ? `GITHUB // @${github.login} (${github.live ? 'LIVE API' : 'CACHED'})\nPUBLIC REPOS: ${github.publicRepos} · TOTAL STARS: ${github.totalStars} · FOLLOWERS: ${github.followers}\nTOP STACK: ${github.topLanguages.join(' · ')}\nLATEST REPO: ${github.latestRepo} (${github.profileUrl})`
            : 'GITHUB // @OrangUwU · https://github.com/OrangUwU';
          setCliOutput(ghText);
        },
      },
      {
        id: 'cmd-copy-link',
        group: 'OPERATOR CLI',
        title: 'copy link — Copy Direct Portfolio & Contact URL',
        subtitle: 'Copies portfolioopek.vercel.app & @OrangUwU / @okayopek contact bundle',
        keywords: 'copy link email contact url clipboard share',
        icon: Copy,
        run: () => {
          soundEngine.playClick(true);
          const text = 'https://portfolioopek.vercel.app — Achmad Taufiqur Rachman (Opek) | GitHub: https://github.com/OrangUwU | IG: @okayopek';
          navigator.clipboard?.writeText(text).catch(() => {});
          setCliOutput('COPIED TO CLIPBOARD // https://portfolioopek.vercel.app · @OrangUwU · @okayopek');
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
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[12vh] px-4 bg-black/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="OPEK Spatial Command Palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl monolith-glass-gold overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--theme-glass-border)]">
          <Search className="w-4 h-4 theme-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to chamber, enter alcove, switch theme, or type `whoami`, `ijen`, `awards`, `github`, `copy link`..."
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

        {/* Live CLI Output Drawer (when running whoami/ijen/awards/copy email) */}
        {cliOutput && (
          <div className="px-4 py-3 border-b border-[var(--theme-glass-border)] theme-chip font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
            <div className="text-[9px] font-bold tracking-[0.18em] theme-primary mb-1">
              TELEMETRY OUTPUT
            </div>
            <div className="theme-ink">{cliOutput}</div>
          </div>
        )}

        {/* Filtered Command List */}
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

        {/* Shortcut Hint Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--theme-glass-border)] font-mono text-[9px] tracking-wider theme-ink-dim">
          <span>↑↓ NAVIGATE · ↵ EXECUTE · ESC CLOSE</span>
          <span>[O] INSPECT · [W] CAD · [M] AUDIO</span>
        </div>
      </div>
    </div>
  );
}
