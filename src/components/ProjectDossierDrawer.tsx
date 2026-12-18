'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Layers, X } from 'lucide-react';
import { ARTIFACT_PROJECTS, ArtifactProject, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export default function ProjectDossierDrawer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = spatialState.subscribe('selectedProject', () => {
      setSelectedId(spatialState.selectedProjectId);
    });
    return unsub;
  }, []);

  const project: ArtifactProject | undefined = ARTIFACT_PROJECTS.find(
    (item) => item.id === selectedId
  );

  if (!project) return null;

  const handleClose = () => {
    soundEngine.playClick(false);
    spatialState.setSelectedProject(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#070709]/65 backdrop-blur-md"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Architectural Dossier`}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl h-full overflow-y-auto monolith-glass-gold border-l border-[#D4AF37]/30 p-6 sm:p-8 flex flex-col justify-between gap-6"
      >
        <div>
          {/* Top Dossier Strip */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E8E6E1]/12">
            <div>
              <div
                className="font-mono text-[10px] font-bold tracking-[0.22em]"
                style={{ color: project.accent }}
              >
                {project.code} // YEAR {project.year}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#E8E6E1] mt-1">
                {project.title}
              </h3>
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#D4AF37] mt-1">
                {project.category}
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Architectural Dossier"
              className="w-9 h-9 rounded-full border border-[#E8E6E1]/20 hover:border-[#FF4D00] hover:text-[#FF4D00] flex items-center justify-center text-[#E8E6E1] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tagline & Summary */}
          <p className="font-display text-sm sm:text-base font-medium text-[#E8E6E1] mt-5 leading-snug">
            {project.tagline}
          </p>
          <p className="font-mono text-xs text-[#E8E6E1]/75 mt-3 leading-relaxed">
            {project.description}
          </p>

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5 mt-6">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl bg-[#070709]/75 border border-[#E8E6E1]/10 p-3"
              >
                <div className="font-mono text-[9px] tracking-widest text-[#E8E6E1]/50">
                  {m.label}
                </div>
                <div className="font-mono text-xs font-bold text-[#D4AF37] mt-1">{m.value}</div>
              </div>
            ))}
          </div>

          {/* Architectural Highlights */}
          <div className="mt-6">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#FF4D00] mb-3">
              <Layers className="w-3.5 h-3.5" />
              ARCHITECTURAL HIGHLIGHTS
            </div>
            <ul className="space-y-2.5">
              {project.highlights.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 font-mono text-xs text-[#E8E6E1]/85 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="mt-6">
            <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#E8E6E1]/55 mb-2.5">
              SYSTEM STACK
            </div>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[#D4AF37]/30 bg-[#070709]/70 px-3 py-1 font-mono text-[10px] text-[#E8E6E1]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Direct Links Footer */}
        <div className="pt-4 border-t border-[#E8E6E1]/12 flex flex-col sm:flex-row gap-2.5">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => soundEngine.playClick(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e18] text-[#070709] py-3 px-4 font-mono text-[11px] font-bold tracking-[0.16em] transition-colors"
          >
            {project.liveLabel}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => soundEngine.playClick(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 hover:border-[#D4AF37] bg-[#070709]/70 text-[#E8E6E1] py-3 px-4 font-mono text-[11px] font-bold tracking-[0.14em] transition-colors"
          >
            <GitHubIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
            @OrangUwU
          </a>
        </div>
      </aside>
    </div>
  );
}
