import { Download, FileText } from 'lucide-react';
import { EDUCATION, EXPERIENCE } from '../data/portfolioData';

interface ExperienceSectionProps {
  onOpenResume: () => void;
  onOpenCvAccess: () => void;
}

export function ExperienceSection({ onOpenResume, onOpenCvAccess }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="border-t border-line bg-surface-secondary/50 py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-accent">
              Experience, Leadership &amp; Education
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Practical training, campus leadership, and Computer Science coursework.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start">
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-secondary whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View CV Summary</span>
            </button>

            <button
              type="button"
              onClick={onOpenCvAccess}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PDF CV</span>
            </button>
          </div>
        </div>

        {/* Experience & Leadership */}
        <div className="mt-12 divide-y divide-line border-y border-line">
          {EXPERIENCE.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:gap-10"
            >
              <div className="lg:col-span-4">
                <p className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                  {item.period} · {item.type}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-ink">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  {item.company} · {item.location}
                </p>
              </div>

              <div className="space-y-4 lg:col-span-8">
                <p className="text-base leading-relaxed text-ink-secondary">
                  {item.summary}
                </p>

                <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-3">
                      <span aria-hidden="true" className="font-mono text-accent">
                        —
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <p className="pt-1 font-mono text-xs text-ink-muted">
                  {item.technologies.join(' · ')}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Education Timeline & Coursework */}
        <div id="education" className="mt-14">
          <h3 className="font-display text-xl font-semibold text-ink">
            Education &amp; Relevant Coursework
          </h3>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {EDUCATION.map((edu) => (
              <div
                key={edu.id}
                className="card-surface rounded-2xl p-6"
              >
                <p className="font-mono text-xs text-ink-muted tabular-nums">
                  {edu.period}
                </p>
                <h4 className="mt-1.5 font-display text-lg font-semibold text-ink">
                  {edu.institution}
                </h4>
                <p className="mt-1 text-sm font-semibold text-accent">
                  {edu.credential}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{edu.detail}</p>
                {edu.coursework && (
                  <p className="mt-4 border-t border-line pt-3 font-mono text-xs leading-relaxed text-ink-muted">
                    Relevant Areas: {edu.coursework.join(' · ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
