import { ABOUT_CONTENT, DEVELOPER_PROFILE } from '../data/portfolioData';

export function AboutSection() {
  return (
    <section id="about" className="border-b border-line py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <p className="text-sm font-medium text-accent">About Me</p>
              <h2
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Practical engineering through building, troubleshooting, and continuous learning.
              </h2>
            </div>

            {ABOUT_CONTENT.story.map((paragraph, idx) => (
              <p key={idx} className="text-base leading-relaxed text-ink-secondary">
                {paragraph}
              </p>
            ))}

            <p className="text-base leading-relaxed text-ink-secondary">
              {ABOUT_CONTENT.approach}
            </p>

            <p className="border-t border-line pt-4 text-sm text-ink-muted">
              {ABOUT_CONTENT.outsideTech}
            </p>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="card-surface rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-ink">
                  Academic Foundation
                </h3>
                <span className="font-mono text-xs text-ink-muted">
                  Updated {DEVELOPER_PROFILE.lastUpdated}
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-accent">
                B.Sc. in Computer Science — Uganda Christian University (UCU)
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Year 2, Semester 1 · Current CGPA: 4.36 / 5.0 · Mukono, Uganda
              </p>

              <div className="mt-6 border-t border-line pt-5">
                <h4 className="font-display text-sm font-semibold text-ink">
                  Core Technical Interests
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                  {ABOUT_CONTENT.interests.map((interest) => (
                    <li key={interest} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="font-mono text-accent">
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

        {/* Three Core Professional Focus Pillars */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-line pt-10 md:grid-cols-3">
          {ABOUT_CONTENT.pillars.map((pillar, idx) => (
            <div key={pillar.title} className="space-y-2">
              <p className="font-mono text-xs font-medium text-accent-cyan tabular-nums">
                0{idx + 1}.
              </p>
              <h3 className="font-display text-base font-semibold text-ink">{pillar.title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">{pillar.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
