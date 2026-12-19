'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  Award,
  Box,
  Clock,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  MapPin,
  QrCode,
  Star,
  Wind,
} from 'lucide-react';
import {
  ARTIFACT_PROJECTS,
  EDUCATION_AND_LEADERSHIP,
  OPERATOR_PROFILE,
  RESEARCH_AND_HONORS,
  TECH_STACK_CATEGORIES,
  UI_COPY,
} from '@/data/portfolio';
import { Locale, spatialState } from '@/lib/spatialState';
import { useLiveTelemetry } from '@/hooks/useLiveTelemetry';
import { soundEngine } from '@/lib/soundEngine';
import ProfilePortrait from '@/components/ProfilePortrait';

export default function Editorial2DView() {
  const [locale, setLocale] = useState<Locale>(spatialState.locale);
  const [wibTime, setWibTime] = useState('--:--:-- WIB');
  const { github, weather } = useLiveTelemetry();

  useEffect(() => {
    return spatialState.subscribe('locale', () => setLocale(spatialState.locale));
  }, []);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => setWibTime(`${fmt.format(new Date())} WIB`);
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const copy = UI_COPY[locale];

  const handleCopyPortfolioLink = () => {
    soundEngine.playClick(true);
    navigator.clipboard?.writeText(OPERATOR_PROFILE.channels.portfolio).catch(() => {});
    spatialState.showToast(copy.copiedToast);
  };

  return (
    <div
      className="relative z-30 min-h-screen w-full pt-20 pb-14 px-4 sm:px-8 lg:px-12"
      style={{ backgroundColor: 'var(--theme-bg)', color: 'var(--theme-ink)' }}
    >
      <div className="mx-auto max-w-5xl space-y-14">
        {/* 1. HERO / OPERATOR DOSSIER HEADER */}
        <section className="monolith-glass-gold rounded-3xl p-6 sm:p-9">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <ProfilePortrait size="lg" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00DFC8]/15 border border-[#00DFC8]/40 px-2.5 py-0.5 text-[#00DFC8]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00DFC8]" />
                    {OPERATOR_PROFILE.availability[locale]}
                  </span>
                  <span className="theme-ink-dim inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3 theme-primary" />
                    {wibTime}
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight theme-ink leading-[1.02]">
                  {OPERATOR_PROFILE.fullName}
                </h1>
                <div className="font-mono text-xs sm:text-sm font-semibold theme-primary">
                  {OPERATOR_PROFILE.moniker} · {OPERATOR_PROFILE.role[locale]}
                </div>
                <p className="font-mono text-xs theme-ink-soft max-w-2xl leading-relaxed pt-1">
                  {OPERATOR_PROFILE.bio[locale]}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[10.5px] theme-ink-dim">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 theme-primary" />
                    {OPERATOR_PROFILE.location} ({OPERATOR_PROFILE.coordinates})
                  </span>
                  <span>·</span>
                  <span>{OPERATOR_PROFILE.birthDate[locale]}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Action Strip + Live Telemetry Chips */}
          <div className="mt-6 pt-5 border-t border-[var(--theme-glass-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(true);
                  spatialState.setViewMode('3d');
                }}
                className="inline-flex items-center gap-1.5 rounded-full text-[#070709] px-4 py-2 font-mono text-[10.5px] font-bold tracking-[0.14em] cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--theme-primary)' }}
              >
                <Box className="w-3.5 h-3.5" />
                LAUNCH 3D MONOLITH
              </button>
              <Link
                href="/cv"
                className="inline-flex items-center gap-1.5 rounded-full theme-chip hover:border-[var(--theme-primary)] px-4 py-2 font-mono text-[10.5px] font-bold tracking-[0.14em] transition-colors"
              >
                <FileText className="w-3.5 h-3.5 theme-primary" />
                {copy.openCvBtn}
              </Link>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(true);
                  spatialState.setQrModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full theme-chip hover:border-[var(--theme-primary)] px-3.5 py-2 font-mono text-[10.5px] font-bold tracking-[0.14em] cursor-pointer transition-colors"
              >
                <QrCode className="w-3.5 h-3.5 theme-secondary" />
                {copy.qrCardBtn}
              </button>
              <button
                type="button"
                onClick={handleCopyPortfolioLink}
                className="inline-flex items-center gap-1.5 rounded-full theme-chip hover:border-[var(--theme-primary)] px-3.5 py-2 font-mono text-[10.5px] font-bold tracking-[0.14em] cursor-pointer transition-colors"
              >
                <Copy className="w-3.5 h-3.5 theme-primary" />
                {copy.copyLinkBtn}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tabular-nums">
              {github && (
                <a
                  href={github.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-chip rounded-full px-3 py-1.5 inline-flex items-center gap-1.5 hover:border-[var(--theme-primary)]"
                >
                  <Star className="w-3 h-3 theme-primary" />
                  <span>
                    @{github.login}: {github.publicRepos} repos · {github.totalStars}★
                  </span>
                </a>
              )}
              {weather && (
                <span className="theme-chip rounded-full px-3 py-1.5 inline-flex items-center gap-1.5">
                  <Wind className="w-3 h-3 theme-secondary" />
                  <span>
                    BWI {weather.banyuwangi.tempC}°C · IJEN {weather.ijen.tempC}°C
                  </span>
                </span>
              )}
            </div>
          </div>
        </section>

        {/* 2. EDUCATION & LEADERSHIP + RESEARCH & HONORS */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="monolith-glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.2em] theme-primary">
              <GraduationCap className="w-4 h-4" />
              {locale === 'en' ? 'EDUCATION & LEADERSHIP' : 'PENDIDIKAN & KEPEMIMPINAN'}
            </div>
            <div className="space-y-4">
              {EDUCATION_AND_LEADERSHIP.map((item) => (
                <div key={item.id} className="rounded-xl theme-chip p-4">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] theme-secondary font-bold">
                    <span>{item.institution}</span>
                    <span className="shrink-0">{item.period}</span>
                  </div>
                  <div className="font-display text-sm font-bold theme-ink mt-1">
                    {item.role[locale]}
                  </div>
                  <p className="font-mono text-[11px] theme-ink-soft mt-1.5 leading-relaxed">
                    {item.detail[locale]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="monolith-glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.2em] theme-primary">
              <Award className="w-4 h-4" />
              {locale === 'en' ? 'RESEARCH, COMPETITIONS & HONORS' : 'RISET, KOMPETISI & PRESTASI'}
            </div>
            <div className="space-y-3">
              {RESEARCH_AND_HONORS.map((item) => (
                <div key={item.id} className="rounded-xl theme-chip p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-bold theme-ink">
                      {item.title[locale]}
                    </span>
                    <span className="shrink-0 rounded bg-[var(--theme-primary)]/18 border border-[var(--theme-primary)]/40 px-2 py-0.5 font-mono text-[9px] font-bold theme-primary">
                      {item.badge}
                    </span>
                  </div>
                  <p className="font-mono text-[10.5px] theme-ink-soft mt-1 leading-relaxed">
                    {item.detail[locale]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. CATEGORIZED TECH STACK */}
        <section className="monolith-glass rounded-2xl p-6">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.2em] theme-primary mb-4">
            <Cpu className="w-4 h-4" />
            {locale === 'en' ? 'CATEGORIZED ENGINEERING STACK' : 'KATEGORI STACK TEKNOLOGI'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TECH_STACK_CATEGORIES.map((cat) => (
              <div key={cat.id} className="rounded-xl theme-chip p-4">
                <div className="font-mono text-[10px] font-bold tracking-[0.16em] theme-secondary mb-2.5">
                  {cat.label[locale].toUpperCase()}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.items.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--theme-glass-border)] px-2.5 py-1 font-mono text-[10px] theme-ink"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. DEEP CASE STUDIES & ARCHITECTURE */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.2em] theme-primary">
              <Layers className="w-4 h-4" />
              {locale === 'en' ? 'FLAGSHIP CASE STUDIES & ARCHITECTURE' : 'STUDI KASUS UTAMA & ARSITEKTUR'}
            </div>
            <span className="font-mono text-[10px] theme-ink-dim">04 SYSTEMS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ARTIFACT_PROJECTS.map((proj, idx) => (
              <article
                key={proj.id}
                className="monolith-glass rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[var(--theme-primary)] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-[0.16em]">
                    <span style={{ color: proj.accent }}>{proj.code}</span>
                    <span className="theme-ink-dim">{proj.year}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold theme-ink mt-1">{proj.title}</h3>
                  <div className="font-mono text-[10px] theme-secondary mt-0.5">
                    {proj.role[locale]}
                  </div>
                  <p className="font-mono text-[11px] theme-ink-soft mt-2.5 leading-relaxed">
                    {proj.problem[locale]}
                  </p>

                  {/* Compact Inline Flow Summary */}
                  <div className="mt-3 rounded-xl theme-chip px-3 py-2 font-mono text-[9.5px] flex flex-wrap items-center gap-1.5">
                    {proj.architectureNodes.map((n, i) => (
                      <span key={n.label} className="inline-flex items-center gap-1.5">
                        <strong className="theme-ink">{n.label}</strong>
                        {i < proj.architectureNodes.length - 1 && (
                          <span style={{ color: proj.accent }}>→</span>
                        )}
                      </span>
                    ))}
                  </div>

                  {/* Lessons Learned Summary */}
                  <div className="mt-3 font-mono text-[10.5px] theme-ink-soft">
                    <span className="font-bold theme-primary">SOLUTION: </span>
                    {proj.solution[locale]}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--theme-glass-border)] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick(true);
                      spatialState.setGalleryIndex(idx, true);
                      spatialState.setSelectedProject(proj.id);
                    }}
                    className="rounded-full theme-chip hover:border-[var(--theme-primary)] px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider cursor-pointer transition-colors"
                  >
                    OPEN FULL DOSSIER →
                  </button>
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-bold theme-primary hover:underline"
                  >
                    {proj.liveLabel[locale]}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. FUNCTIONAL FOOTER */}
        <footer className="monolith-glass rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[10.5px]">
          <div className="theme-ink-soft">
            © {new Date().getFullYear()} {OPERATOR_PROFILE.fullName} · {OPERATOR_PROFILE.coordinates}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={OPERATOR_PROFILE.channels.github}
              target="_blank"
              rel="noreferrer"
              className="theme-ink hover:theme-primary font-bold"
            >
              @OrangUwU
            </a>
            <a
              href={OPERATOR_PROFILE.channels.instagram}
              target="_blank"
              rel="noreferrer"
              className="theme-ink hover:theme-primary font-bold"
            >
              @okayopek
            </a>
            <Link href="/cv" className="theme-secondary hover:theme-primary font-bold">
              /cv
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 theme-primary font-bold cursor-pointer"
            >
              <ArrowUp className="w-3 h-3" />
              {copy.replayOrbit}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
