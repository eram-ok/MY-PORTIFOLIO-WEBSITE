import { SERVICES } from '../data/portfolioData';

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-line bg-surface-secondary/50 py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">Services</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            How I can help your team or project.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <div
              key={service.id}
              className="card-surface flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-accent tabular-nums">
                  0{index + 1}.
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {service.description}
                </p>
              </div>

              <p className="mt-5 border-t border-line pt-3 font-mono text-xs text-ink-muted">
                {service.deliverables}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
