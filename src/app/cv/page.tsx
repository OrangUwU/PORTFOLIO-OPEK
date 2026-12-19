'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Globe, Printer } from 'lucide-react';
import {
  ARTIFACT_PROJECTS,
  EDUCATION_AND_LEADERSHIP,
  Locale,
  OPERATOR_PROFILE,
  RESEARCH_AND_HONORS,
  TECH_STACK_CATEGORIES,
} from '@/data/portfolio';
import ProfilePortrait from '@/components/ProfilePortrait';

export default function CvPrintPage() {
  const [locale, setLocale] = useState<Locale>('en');

  return (
    <div className="min-h-screen w-full bg-[#ECEBE6] text-[#111111] py-6 sm:py-10 px-4">
      {/* Non-Printable Top Action Toolbar */}
      <div className="no-print mx-auto max-w-[820px] mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-[#ECEBE6] hover:bg-[#FF4D00] hover:text-[#111111] px-4 py-2 font-mono text-[11px] font-bold tracking-wider transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          BACK TO SPATIAL MONOLITH
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale((prev) => (prev === 'en' ? 'id' : 'en'))}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/25 bg-white px-3.5 py-2 font-mono text-[11px] font-bold tracking-wider cursor-pointer hover:border-[#FF4D00]"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF4D00]" />
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF4D00] hover:bg-[#e54500] text-white px-4 py-2 font-mono text-[11px] font-bold tracking-wider cursor-pointer shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            [Download CV / Print PDF]
          </button>
        </div>
      </div>

      {/* Print-Engineered Swiss A4 Resume Sheet */}
      <article className="print-sheet mx-auto max-w-[820px] bg-white border border-[#111111]/15 rounded-2xl p-6 sm:p-10 shadow-xl space-y-6">
        {/* Header with Natural-Color Portrait */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div className="flex items-center gap-4">
            <ProfilePortrait size="md" className="border-[#111111]/20" />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                {OPERATOR_PROFILE.fullName}
              </h1>
              <div className="font-mono text-xs font-bold text-[#FF4D00] mt-0.5">
                {OPERATOR_PROFILE.role[locale]}
              </div>
              <div className="font-mono text-[10.5px] text-[#444] mt-1">
                {OPERATOR_PROFILE.birthDate[locale]} · {OPERATOR_PROFILE.location} ({OPERATOR_PROFILE.coordinates})
              </div>
            </div>
          </div>

          <div className="font-mono text-[10px] text-[#333] sm:text-right space-y-0.5">
            <div>portfolioopek.vercel.app</div>
            <div>github.com/OrangUwU</div>
            <div>instagram.com/okayopek</div>
            <div>waste.ijencare.my.id</div>
          </div>
        </header>

        {/* Profile Summary */}
        <section>
          <h2 className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF4D00] uppercase mb-1.5">
            {locale === 'en' ? 'SUMMARY' : 'RINGKASAN PROFIL'}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#222] leading-relaxed">
            {OPERATOR_PROFILE.bio[locale]}
          </p>
        </section>

        {/* Education & Leadership */}
        <section>
          <h2 className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF4D00] uppercase mb-2.5">
            {locale === 'en' ? 'EDUCATION & LEADERSHIP' : 'PENDIDIKAN & KEPEMIMPINAN'}
          </h2>
          <div className="space-y-3">
            {EDUCATION_AND_LEADERSHIP.map((item) => (
              <div key={item.id} className="border-l-2 border-[#111111] pl-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#111111]">
                    {item.institution}
                  </h3>
                  <span className="font-mono text-[10px] text-[#555]">{item.period}</span>
                </div>
                <div className="font-mono text-[11px] font-semibold text-[#FF4D00]">
                  {item.role[locale]}
                </div>
                <p className="text-xs text-[#333] mt-0.5 leading-relaxed">{item.detail[locale]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Research, Competitions & Honors */}
        <section>
          <h2 className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF4D00] uppercase mb-2.5">
            {locale === 'en' ? 'RESEARCH, COMPETITIONS & HONORS' : 'RISET, KOMPETISI & PRESTASI'}
          </h2>
          <div className="space-y-2.5">
            {RESEARCH_AND_HONORS.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <div className="font-display text-xs sm:text-[13px] font-bold text-[#111111]">
                    {item.title[locale]}
                  </div>
                  <p className="text-[11.5px] text-[#333] leading-snug">{item.detail[locale]}</p>
                </div>
                <span className="shrink-0 font-mono text-[10px] font-bold text-[#555]">
                  {item.year}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Engineering Projects */}
        <section>
          <h2 className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF4D00] uppercase mb-2.5">
            {locale === 'en' ? 'SELECTED ENGINEERING SYSTEMS' : 'SISTEM & PROYEK UTAMA'}
          </h2>
          <div className="space-y-3">
            {ARTIFACT_PROJECTS.map((proj) => (
              <div key={proj.id} className="pb-2.5 border-b border-[#111111]/10 last:border-b-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="font-display text-sm font-bold text-[#111111]">
                    {proj.title}{' '}
                    <span className="font-mono text-[10.5px] font-normal text-[#555]">
                      — {proj.role[locale]}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#FF4D00]">{proj.liveUrl}</span>
                </div>
                <p className="text-[11.5px] text-[#222] mt-1 leading-relaxed">
                  {proj.description[locale]}
                </p>
                <div className="font-mono text-[10px] text-[#444] mt-1">
                  <strong>Stack:</strong> {proj.stack.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Categorized Technical Stack */}
        <section>
          <h2 className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF4D00] uppercase mb-2">
            {locale === 'en' ? 'TECHNICAL STACK' : 'KEAHLIAN TEKNIS'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TECH_STACK_CATEGORIES.map((cat) => (
              <div key={cat.id} className="rounded-lg bg-[#F6F5F1] border border-[#111111]/10 p-3">
                <div className="font-mono text-[10px] font-bold text-[#111111] mb-1">
                  {cat.label[locale]}
                </div>
                <div className="font-mono text-[10px] text-[#333] leading-relaxed">
                  {cat.items.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
