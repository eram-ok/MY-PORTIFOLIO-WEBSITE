import { Award, Compass } from 'lucide-react';
import { CERTIFICATES, FUTURE_CERT_GOALS } from '../data/portfolioData';

export function CertificationsSection() {
  return (
    <section
      id="certifications"
      className="border-t border-zinc-200 py-20 dark:border-zinc-800"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
            Certifications &amp; Professional Development
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Completed training, active tracks, and learning roadmap.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {CERTIFICATES.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{cert.issuer}</span>
                  <span
                    className={`font-medium ${
                      cert.status === 'Completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : cert.status === 'In Progress'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[#2563EB] dark:text-[#3B82F6]'
                    }`}
                  >
                    {cert.status}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {cert.title}
                </h3>

                {cert.note && (
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {cert.note}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" aria-hidden="true" />
                  <span>{cert.date}</span>
                </span>
                {cert.credentialId && (
                  <span className="font-mono">ID: {cert.credentialId}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Explicitly Scoped Future Learning Goals */}
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            <Compass className="h-4 w-4 text-[#2563EB] dark:text-[#3B82F6]" aria-hidden="true" />
            <span>Future Certification Goals (In Study Roadmap — Not Yet Held)</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FUTURE_CERT_GOALS.map((goal) => (
              <div
                key={goal.name}
                className="border-t border-zinc-200 pt-3 dark:border-zinc-800"
              >
                <p className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {goal.name}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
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
