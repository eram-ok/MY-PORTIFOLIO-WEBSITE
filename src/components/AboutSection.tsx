import { ABOUT_CONTENT } from '../data/portfolioData';

export function AboutSection() {
  return (
    <section id="about" className="border-b border-zinc-200 py-20 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
                About Me
              </p>
              <h2
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
                style={{ textWrap: 'balance' }}
              >
                Practical engineering through building, troubleshooting, and continuous learning.
              </h2>
            </div>

            {ABOUT_CONTENT.story.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
              >
                {paragraph}
              </p>
            ))}

            <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {ABOUT_CONTENT.approach}
            </p>

            <p className="border-t border-zinc-200 pt-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              {ABOUT_CONTENT.outsideTech}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                Academic Foundation
              </h3>
              <p className="mt-2 text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
                B.Sc. in Computer Science — Uganda Christian University (UCU)
              </p>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                Year 2, Semester 1 · Current CGPA: 4.36 · Expected graduation upon completion of
                degree track
              </p>

              <div className="mt-6 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <h4 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  Core Technical Interests
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
                  {ABOUT_CONTENT.interests.map((interest) => (
                    <li key={interest} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="font-mono text-[#2563EB] dark:text-[#3B82F6]">
                        —
                      </span>
                      <span>{interest}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
