'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Layers,
  X,
} from 'lucide-react';
import {
  ArchitectureNode,
  ARTIFACT_PROJECTS,
  ArtifactProject,
  spatialState,
} from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

/** Inline SVG System Architecture Flowchart with animated glowing data-flow links */
function ArchitectureFlowchart({
  nodes,
  accent,
}: {
  nodes: ArchitectureNode[];
  accent: string;
}) {
  return (
    <div className="mt-5 rounded-xl theme-chip p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-[0.18em] theme-primary">
          <Cpu className="w-3 h-3" />
          SYSTEM ARCHITECTURE FLOW
        </span>
        <span className="font-mono text-[8px] tracking-widest theme-ink-dim">LIVE PIPELINE</span>
      </div>

      <svg
        viewBox="0 0 560 92"
        className="w-full h-auto block"
        role="img"
        aria-label="System Architecture Flowchart"
      >
        {/* Connecting animated signal lines */}
        {[0, 1, 2].map((i) => {
          const x1 = 114 + i * 144;
          const x2 = 148 + i * 144;
          return (
            <g key={`link-${i}`}>
              <line
                x1={x1}
                y1={46}
                x2={x2}
                y2={46}
                stroke={accent}
                strokeWidth="2"
                className="arch-flow-line"
              />
              <polygon points={`${x2 - 2},41 ${x2 + 4},46 ${x2 - 2},51`} fill={accent} />
            </g>
          );
        })}

        {/* 4 Hardware Architecture Stage Nodes */}
        {nodes.slice(0, 4).map((node, idx) => {
          const x = 6 + idx * 144;
          return (
            <g key={node.label} transform={`translate(${x}, 14)`}>
              <rect
                width="110"
                height="64"
                rx="10"
                fill="var(--theme-bg)"
                stroke={idx === 0 || idx === 3 ? accent : 'var(--theme-glass-border)'}
                strokeWidth="1.5"
              />
              <circle cx="14" cy="16" r="3" fill={accent} />
              <text
                x="23"
                y="19"
                fill="var(--theme-ink-dim)"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="700"
              >
                0{idx + 1}
              </text>
              <text
                x="11"
                y="39"
                fill="var(--theme-ink)"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {node.label.slice(0, 14)}
              </text>
              <text
                x="11"
                y="54"
                fill={accent}
                fontSize="8"
                fontFamily="monospace"
                fontWeight="600"
              >
                {node.sub.slice(0, 15)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ProjectDossierDrawer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    return spatialState.subscribe('selectedProject', () => {
      setSelectedId(spatialState.selectedProjectId);
    });
  }, []);

  const currentIdx = ARTIFACT_PROJECTS.findIndex((item) => item.id === selectedId);
  const project: ArtifactProject | undefined =
    currentIdx >= 0 ? ARTIFACT_PROJECTS[currentIdx] : undefined;

  const stepProject = (delta: number) => {
    if (currentIdx < 0) return;
    const nextIdx = (currentIdx + delta + ARTIFACT_PROJECTS.length) % ARTIFACT_PROJECTS.length;
    const next = ARTIFACT_PROJECTS[nextIdx];
    soundEngine.playClick(true);
    spatialState.setGalleryIndex(nextIdx, true);
    spatialState.setSelectedProject(next.id);
  };

  // Left / Right arrow switching while dossier drawer is open
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepProject(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepProject(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx]);

  if (!project) return null;

  const handleClose = () => {
    soundEngine.playClick(false);
    spatialState.setSelectedProject(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-md"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Architectural Dossier`}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl h-full overflow-y-auto monolith-glass-gold border-l border-[var(--theme-glass-gold-border)] p-5 sm:p-8 flex flex-col justify-between gap-6"
      >
        <div>
          {/* Top Dossier Switcher + Close Bar */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--theme-glass-border)]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-cursor="PREV"
                onClick={() => stepProject(-1)}
                className="theme-chip hover:border-[var(--theme-primary)] rounded-full px-2.5 py-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-wider transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5 theme-primary" />
                PREV
              </button>
              <span className="font-mono text-[10px] theme-ink-dim px-1.5 tabular-nums">
                0{currentIdx + 1} / 0{ARTIFACT_PROJECTS.length}
              </span>
              <button
                type="button"
                data-cursor="NEXT"
                onClick={() => stepProject(1)}
                className="theme-chip hover:border-[var(--theme-primary)] rounded-full px-2.5 py-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-wider transition-colors cursor-pointer"
              >
                NEXT
                <ChevronRight className="w-3.5 h-3.5 theme-primary" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Architectural Dossier"
              className="w-8 h-8 rounded-full theme-chip hover:border-[var(--theme-primary)] hover:theme-primary flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Title Header */}
          <div>
            <div
              className="font-mono text-[10px] font-bold tracking-[0.22em]"
              style={{ color: project.accent }}
            >
              {project.code} // YEAR {project.year}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold theme-ink mt-1">
              {project.title}
            </h3>
            <div className="font-mono text-[10px] tracking-[0.16em] theme-secondary mt-1">
              {project.category}
            </div>
          </div>

          <p className="font-display text-sm sm:text-base font-medium theme-ink mt-4 leading-snug">
            {project.tagline}
          </p>
          <p className="font-mono text-xs theme-ink-soft mt-2.5 leading-relaxed">
            {project.description}
          </p>

          {/* Inline SVG System Architecture Flowchart */}
          <ArchitectureFlowchart nodes={project.architectureNodes} accent={project.accent} />

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5 mt-4">
            {project.metrics.map((m) => (
              <div key={m.label} className="rounded-xl theme-chip p-3">
                <div className="font-mono text-[9px] tracking-widest theme-ink-dim">
                  {m.label}
                </div>
                <div className="font-mono text-xs font-bold theme-primary mt-1">{m.value}</div>
              </div>
            ))}
          </div>

          {/* Architectural Highlights */}
          <div className="mt-5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] theme-primary mb-2.5">
              <Layers className="w-3.5 h-3.5" />
              ARCHITECTURAL HIGHLIGHTS
            </div>
            <ul className="space-y-2">
              {project.highlights.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 font-mono text-xs theme-ink-soft leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 theme-primary shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="mt-5">
            <div className="font-mono text-[10px] font-bold tracking-[0.18em] theme-ink-dim mb-2">
              SYSTEM STACK
            </div>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full theme-chip px-3 py-1 font-mono text-[10px]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Direct Links Footer */}
        <div className="pt-4 border-t border-[var(--theme-glass-border)] flex flex-col sm:flex-row gap-2.5">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor="OPEN ↗"
            onClick={() => soundEngine.playClick(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl text-[#070709] py-3 px-4 font-mono text-[11px] font-bold tracking-[0.16em] transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--theme-primary)' }}
          >
            {project.liveLabel}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor="OPEN ↗"
            onClick={() => soundEngine.playClick(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl theme-chip hover:border-[var(--theme-primary)] py-3 px-4 font-mono text-[11px] font-bold tracking-[0.14em] transition-colors"
          >
            <GitHubIcon className="w-3.5 h-3.5 theme-primary" />
            @OrangUwU
          </a>
        </div>
      </aside>
    </div>
  );
}
