import { Award, Compass, ExternalLink } from 'lucide-react';
import { CERTIFICATES, FUTURE_CERT_GOALS } from '../data/portfolioData';

export function CertificationsSection() {
  return (
    <section
      id="certifications"
      className="border-t border-line py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">
            Certifications &amp; Professional Development
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Completed training, academic standing, and study roadmap.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {CERTIFICATES.map((cert) => (
            <div
              key={cert.id}
              className="card-surface flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>{cert.issuer}</span>
                  <span
                    className={`font-semibold ${
                      cert.status === 'Completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : cert.status === 'In Progress'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-accent'
                    }`}
                  >
                    {cert.status}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                  {cert.title}
                </h3>

                {cert.note && (
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {cert.note}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span className="tabular-nums">{cert.date}</span>
                </span>

                <div className="flex items-center gap-3">
                  {cert.credentialId && (
                    <span className="font-mono">ID: {cert.credentialId}</span>
                  )}
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                    >
                      <span>Verify</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Explicitly Scoped Future Learning Goals */}
        <div className="mt-8 rounded-2xl border border-line bg-surface-secondary p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Future Certification Roadmap (Planned Study — Not Yet Held)</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FUTURE_CERT_GOALS.map((goal) => (
              <div
                key={goal.name}
                className="border-t border-line pt-3"
              >
                <p className="font-display text-sm font-semibold text-ink">
                  {goal.name}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {goal.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
