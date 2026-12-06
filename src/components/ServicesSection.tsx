import { SERVICES } from '../data/portfolioData';

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-zinc-200 bg-zinc-100/50 py-20 dark:border-zinc-800 dark:bg-zinc-950/60"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
            Services
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            How I can help your team or project.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              <div>
                <p className="font-mono text-xs text-[#2563EB] tabular-nums dark:text-[#3B82F6]">
                  0{index + 1}.
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {service.description}
                </p>
              </div>

              <p className="mt-5 border-t border-zinc-100 pt-3 font-mono text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                {service.deliverables}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
