import { Check, Copy, Download, Printer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  PROJECTS,
  REFEREES,
  SKILL_GROUPS,
} from '../data/portfolioData';
import { ProfileData } from '../types/portfolio';

interface ResumeModalProps {
  isOpen: boolean;
  profile: ProfileData;
  onRequestPdfDownload: () => void;
  onClose: () => void;
}

export function ResumeModal({
  isOpen,
  profile,
  onRequestPdfDownload,
  onClose,
}: ResumeModalProps) {
  const [copiedMd, setCopiedMd] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyMarkdown = async () => {
    const md = [
      `# ${profile.name}`,
      `${profile.title} | ${profile.location} | ${profile.phone} | ${profile.email}`,
      '',
      '## Education',
      ...EDUCATION.map((ed) => `- **${ed.institution}** (${ed.period}): ${ed.credential} — ${ed.detail}`),
      '',
      '## Practical Experience',
      ...EXPERIENCE.flatMap((e) => [
        `### ${e.role} — ${e.company} (${e.period})`,
        e.summary,
        ...e.highlights.map((h) => `- ${h}`),
        '',
      ]),
      '## Selected Projects',
      ...PROJECTS.map((p) => `- **${p.title}** (${p.year}): ${p.summary}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      setCopiedMd(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="print-only-area max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#0F0F12]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-[#0F0F12]/95">
          <h2
            id="resume-modal-title"
            className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50"
          >
            Curriculum Vitae Summary
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedMd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied Markdown</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print View</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestPdfDownload();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Official PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable CV Body */}
        <div className="space-y-8 p-6 sm:p-10">
          <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {profile.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
              {profile.title}
            </p>
            <p className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {profile.location} · {profile.phone} · {profile.email}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {profile.bio}
            </p>
          </div>

          <section>
            <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              Education
            </h3>
            <div className="mt-4 space-y-4">
              {EDUCATION.map((edu) => (
                <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                      {edu.institution} — {edu.credential}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{edu.detail}</p>
                    {edu.coursework && edu.coursework.length > 0 && (
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Relevant coursework: {edu.coursework.join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                    {edu.period}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              Practical Experience &amp; Leadership
            </h3>
            <div className="mt-4 space-y-6">
              {EXPERIENCE.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
                      {exp.role} — {exp.company}
                    </h4>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{exp.summary}</p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {exp.highlights.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              Technical Skills
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    {group.code} {group.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {group.items.map((i) => i.name).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 border-t border-zinc-200 pt-6 sm:grid-cols-2 dark:border-zinc-800">
            <div>
              <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Certifications &amp; Training
              </h3>
              <div className="mt-3 space-y-3">
                {CERTIFICATES.map((cert) => (
                  <div key={cert.id}>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {cert.title}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {cert.issuer} · {cert.date} · {cert.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Referees
              </h3>
              <div className="mt-3 space-y-3">
                {REFEREES.map((ref) => (
                  <div key={ref.id}>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {ref.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {ref.role} · {ref.organization} · {ref.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
