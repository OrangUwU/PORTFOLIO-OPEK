'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  X,
} from 'lucide-react';
import {
  ArchitectureNode,
  ARTIFACT_PROJECTS,
  ArtifactProject,
  EvidenceSlot,
  Locale,
  UI_COPY,
} from '@/data/portfolio';
import { spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function ArchitectureFlowchart({
  nodes,
  accent,
}: {
  nodes: ArchitectureNode[];
  accent: string;
}) {
  return (
    <div className="mt-4 rounded-xl theme-chip p-3">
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

function EvidenceCard({
  slot,
  accent,
  locale,
}: {
  slot: EvidenceSlot;
  accent: string;
  locale: Locale;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="rounded-xl theme-chip overflow-hidden">
      <div className="aspect-[16/10] w-full bg-[#0B0B0F] relative flex items-center justify-center overflow-hidden border-b border-[var(--theme-glass-border)]">
        {!imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={slot.imagePath}
            alt={slot.title[locale]}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-4 text-center">
            <ImageIcon className="w-6 h-6 mb-2 opacity-60" style={{ color: accent }} />
            <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#E8E6E1]">
              {slot.code} // {slot.category[locale]}
            </div>
            <div className="font-mono text-[9.5px] text-[#E8E6E1]/55 mt-1 max-w-xs">
              {slot.caption[locale]}
            </div>
          </div>
        )}
      </div>
      <div className="p-3">
        <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-widest">
          <span style={{ color: accent }}>{slot.category[locale]}</span>
          <span className="theme-ink-dim">{slot.code}</span>
        </div>
        <div className="font-display text-xs sm:text-sm font-bold theme-ink mt-0.5">
          {slot.title[locale]}
        </div>
      </div>
    </div>
  );
}

export default function ProjectDossierDrawer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>(spatialState.locale);
  const [activeTab, setActiveTab] = useState<'case' | 'evidence'>('case');

  useEffect(() => {
    const u1 = spatialState.subscribe('selectedProject', () => {
      setSelectedId(spatialState.selectedProjectId);
      setActiveTab('case');
    });
    const u2 = spatialState.subscribe('locale', () => setLocale(spatialState.locale));
    return () => {
      u1();
      u2();
    };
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

  const copy = UI_COPY[locale];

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
        className="relative w-full max-w-xl h-full overflow-y-auto monolith-glass-gold border-l border-[var(--theme-glass-gold-border)] p-5 sm:p-7 flex flex-col justify-between gap-6"
      >
        <div>
          {/* Top Prev/Next Switcher + Close Bar */}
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
            <div className="font-mono text-[10px] tracking-[0.14em] theme-secondary mt-1">
              {copy.roleLabel}: {project.role[locale]}
            </div>
          </div>

          {/* Drawer Tabs: Case Study vs Evidence Gallery */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl theme-chip p-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(false);
                setActiveTab('case');
              }}
              className={`rounded-lg py-1.5 font-mono text-[9.5px] font-bold tracking-wider cursor-pointer transition-colors ${
                activeTab === 'case' ? 'text-[#070709]' : 'theme-ink-dim hover:theme-ink'
              }`}
              style={{
                backgroundColor: activeTab === 'case' ? 'var(--theme-primary)' : 'transparent',
              }}
            >
              {copy.caseStudyTab}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(false);
                setActiveTab('evidence');
              }}
              className={`rounded-lg py-1.5 font-mono text-[9.5px] font-bold tracking-wider cursor-pointer transition-colors ${
                activeTab === 'evidence' ? 'text-[#070709]' : 'theme-ink-dim hover:theme-ink'
              }`}
              style={{
                backgroundColor: activeTab === 'evidence' ? 'var(--theme-primary)' : 'transparent',
              }}
            >
              {copy.evidenceTab}
            </button>
          </div>

          {activeTab === 'case' ? (
            <>
              {/* Problem Statement */}
              <div className="mt-4 rounded-xl theme-chip p-3.5">
                <div className="font-mono text-[9px] font-bold tracking-[0.18em] theme-primary">
                  {copy.problemLabel}
                </div>
                <p className="font-mono text-[11px] theme-ink-soft mt-1.5 leading-relaxed">
                  {project.problem[locale]}
                </p>
              </div>

              {/* Architecture Overview */}
              <p className="font-mono text-xs theme-ink-soft mt-3 leading-relaxed">
                {project.description[locale]}
              </p>

              {/* Inline SVG System Architecture Flowchart */}
              <ArchitectureFlowchart nodes={project.architectureNodes} accent={project.accent} />

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 mt-4">
                {project.metrics.map((m) => (
                  <div key={m.label} className="rounded-xl theme-chip p-2.5">
                    <div className="font-mono text-[8.5px] tracking-widest theme-ink-dim">
                      {m.label}
                    </div>
                    <div className="font-mono text-[11px] font-bold theme-primary mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Features */}
              <div className="mt-4">
                <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.18em] theme-primary mb-2">
                  <Layers className="w-3.5 h-3.5" />
                  {copy.featuresLabel}
                </div>
                <ul className="space-y-1.5">
                  {project.highlights.map((line) => (
                    <li
                      key={line.en}
                      className="flex items-start gap-2 font-mono text-[11px] theme-ink-soft leading-relaxed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 theme-primary shrink-0 mt-0.5" />
                      <span>{line[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical Challenge & Solution ("Lessons Learned") */}
              <div className="mt-4 grid grid-cols-1 gap-2.5">
                <div className="rounded-xl theme-chip p-3 border-l-2 border-l-[#FF4D00]">
                  <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-[0.16em] text-[#FF4D00]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {copy.challengeLabel}
                  </div>
                  <p className="font-mono text-[11px] theme-ink-soft mt-1 leading-relaxed">
                    {project.challenge[locale]}
                  </p>
                </div>

                <div className="rounded-xl theme-chip p-3 border-l-2 border-l-[#00DFC8]">
                  <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-[0.16em] text-[#00DFC8]">
                    <Lightbulb className="w-3.5 h-3.5" />
                    {copy.solutionLabel}
                  </div>
                  <p className="font-mono text-[11px] theme-ink-soft mt-1 leading-relaxed">
                    {project.solution[locale]}
                  </p>
                </div>
              </div>

              {/* Tech Stack */}
              <div className="mt-4">
                <div className="font-mono text-[9.5px] font-bold tracking-[0.18em] theme-ink-dim mb-2">
                  SYSTEM STACK
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full theme-chip px-2.5 py-1 font-mono text-[10px]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Evidence & Gallery Tab */
            <div className="mt-4 space-y-3">
              <p className="font-mono text-[11px] theme-ink-soft leading-relaxed">
                {locale === 'en'
                  ? 'Documentation slots curated for Kawah Ijen field interviews, National English Olympiad certificates, IoT hardware benches, and AVELORA GPGNSS XLI operations.'
                  : 'Slot dokumentasi untuk foto wawancara lapangan Kawah Ijen, sertifikat Olimpiade Bahasa Inggris, uji perangkat IoT, dan dokumentasi AVELORA GPGNSS XLI.'}
              </p>
              <div className="grid grid-cols-1 gap-3">
                {project.evidenceSlots.map((slot) => (
                  <EvidenceCard
                    key={slot.id}
                    slot={slot}
                    accent={project.accent}
                    locale={locale}
                  />
                ))}
              </div>
            </div>
          )}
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
            {project.liveLabel[locale]}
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
