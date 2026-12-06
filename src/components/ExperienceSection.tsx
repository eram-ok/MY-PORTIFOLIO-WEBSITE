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
      className="border-t border-zinc-200 bg-zinc-100/50 py-20 dark:border-zinc-800 dark:bg-zinc-950/60"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
              Experience, Leadership &amp; Education
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              Practical training, campus leadership, and Computer Science coursework.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start">
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View CV Summary</span>
            </button>

            <button
              type="button"
              onClick={onOpenCvAccess}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PDF CV</span>
            </button>
          </div>
        </div>

        {/* Experience & Leadership */}
        <div className="mt-12 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {EXPERIENCE.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:gap-10"
            >
              <div className="lg:col-span-4">
                <p className="font-mono text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                  {item.period} · {item.type}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {item.company} · {item.location}
                </p>
              </div>

              <div className="space-y-4 lg:col-span-8">
                <p className="text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {item.summary}
                </p>

                <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-3">
                      <span aria-hidden="true" className="font-mono text-[#2563EB] dark:text-[#3B82F6]">
                        —
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <p className="pt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {item.technologies.join(' · ')}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Education Timeline & Coursework */}
        <div id="education" className="mt-14">
          <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
            Education &amp; Relevant Coursework
          </h3>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {EDUCATION.map((edu) => (
              <div
                key={edu.id}
                className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <p className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  {edu.period}
                </p>
                <h4 className="mt-1.5 font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {edu.institution}
                </h4>
                <p className="mt-1 text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
                  {edu.credential}
                </p>
                <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{edu.detail}</p>
                {edu.coursework && (
                  <p className="mt-4 border-t border-zinc-100 pt-3 font-mono text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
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
