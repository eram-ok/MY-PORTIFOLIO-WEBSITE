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
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  onClose: () => void;
}

export function ResumeModal({
  isOpen,
  profile,
  onRequestPdfDownload,
  onToast,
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
      ...EDUCATION.map(
        (ed) => `- **${ed.institution}** (${ed.period}): ${ed.credential} — ${ed.detail}`
      ),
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
      onToast('Copied Markdown CV to clipboard.', 'success');
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      onToast('Clipboard permission unavailable.', 'error');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="print-only-area max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card/95 px-6 py-4 backdrop-blur-md">
          <h2 id="resume-modal-title" className="font-display text-lg font-semibold text-ink">
            Curriculum Vitae Summary
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedMd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0 cursor-pointer"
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Official PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable CV Body */}
        <div className="space-y-8 p-6 sm:p-10">
          <div className="border-b border-line pb-6">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
              {profile.name}
            </h1>
            <p className="mt-1 text-sm font-semibold text-accent">{profile.title}</p>
            <p className="mt-2 font-mono text-xs text-ink-muted">
              {profile.location} · {profile.phone} · {profile.email}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{profile.bio}</p>
          </div>

          <section>
            <h3 className="font-display text-sm font-semibold text-ink">Education</h3>
            <div className="mt-4 space-y-4">
              {EDUCATION.map((edu) => (
                <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {edu.institution} — {edu.credential}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{edu.detail}</p>
                    {edu.coursework && edu.coursework.length > 0 && (
                      <p className="mt-1 text-xs text-ink-muted">
                        Relevant coursework: {edu.coursework.join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {edu.period}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-line pt-6">
            <h3 className="font-display text-sm font-semibold text-ink">
              Practical Experience &amp; Leadership
            </h3>
            <div className="mt-4 space-y-6">
              {EXPERIENCE.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-ink">
                      {exp.role} — {exp.company}
                    </h4>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-secondary">{exp.summary}</p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                    {exp.highlights.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-line pt-6">
            <h3 className="font-display text-sm font-semibold text-ink">Technical Skills</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-sm font-semibold text-ink">
                    {group.code} {group.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {group.items.map((i) => i.name).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-ink">
                Certifications &amp; Training
              </h3>
              <div className="mt-3 space-y-3">
                {CERTIFICATES.map((cert) => (
                  <div key={cert.id}>
                    <p className="text-sm font-medium text-ink">{cert.title}</p>
                    <p className="text-xs text-ink-muted">
                      {cert.issuer} · {cert.date} · {cert.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-ink">Referees</h3>
              <div className="mt-3 space-y-3">
                {REFEREES.map((ref) => (
                  <div key={ref.id}>
                    <p className="text-sm font-medium text-ink">{ref.name}</p>
                    <p className="text-xs text-ink-muted">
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
