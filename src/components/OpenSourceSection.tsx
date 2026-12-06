import { ArrowUpRight, Check, Copy, FolderGit2, Github } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CONTRIBUTION_DATA, OPEN_SOURCE_PACKAGES } from '../data/portfolioData';
import { ContributionDay } from '../types/portfolio';

interface OpenSourceSectionProps {
  githubUrl: string;
}

export function OpenSourceSection({ githubUrl }: OpenSourceSectionProps) {
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null);

  const totalContributions = useMemo(
    () => CONTRIBUTION_DATA.reduce((sum, day) => sum + day.count, 0),
    []
  );

  const weeks = useMemo(() => {
    const result: ContributionDay[][] = [];
    for (let i = 0; i < CONTRIBUTION_DATA.length; i += 7) {
      result.push(CONTRIBUTION_DATA.slice(i, i + 7));
    }
    return result;
  }, []);

  const handleCopyInstall = async (name: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedPkg(name);
      setTimeout(() => setCopiedPkg(null), 1800);
    } catch {
      setCopiedPkg(null);
    }
  };

  const levelClass = (level: ContributionDay['level']) => {
    switch (level) {
      case 0:
        return 'bg-zinc-200/80 dark:bg-zinc-800';
      case 1:
        return 'bg-blue-200 dark:bg-blue-950';
      case 2:
        return 'bg-blue-400 dark:bg-blue-800';
      case 3:
        return 'bg-[#2563EB] dark:bg-blue-600';
      case 4:
        return 'bg-blue-800 dark:bg-[#3B82F6]';
    }
  };

  return (
    <section id="open-source" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
            GitHub &amp; Developer Profile
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Featured repositories and coding activity.
          </h2>
        </div>

        <a
          href={githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>{githubUrl.replace(/^https?:\/\//, '')}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Contribution Heatmap */}
      <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="font-mono text-lg font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
              {totalContributions.toLocaleString()} contributions
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              52-week commit, lab configuration &amp; study activity log
            </p>
          </div>

          <p className="min-h-[1.25rem] font-mono text-xs text-zinc-600 tabular-nums dark:text-zinc-300">
            {hoveredDay
              ? `${hoveredDay.date}: ${hoveredDay.count} ${hoveredDay.count === 1 ? 'contribution' : 'contributions'}`
              : 'Hover any cell to inspect daily activity'}
          </p>
        </div>

        <div className="mt-5 overflow-x-auto pb-2">
          <div className="inline-flex gap-1" role="img" aria-label="52-week contribution heatmap">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {week.map((day) => (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() => setHoveredDay(day)}
                    onFocus={() => setHoveredDay(day)}
                    aria-label={`${day.date}: ${day.count} contributions`}
                    className={`h-3 w-3 rounded-[2px] transition-transform duration-100 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${levelClass(
                      day.level
                    )}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`h-2.5 w-2.5 rounded-[2px] ${levelClass(lvl as ContributionDay['level'])}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      {/* Featured Repositories */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {OPEN_SOURCE_PACKAGES.map((pkg) => {
          const isCopied = copiedPkg === pkg.name;
          return (
            <div
              key={pkg.name}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{pkg.language}</span>
                  <span className="font-mono">{pkg.status}</span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <h3 className="font-mono text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {pkg.name}
                  </h3>
                  <a
                    href={pkg.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${pkg.name} repository`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline dark:text-[#3B82F6]"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Repo</span>
                  </a>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {pkg.description}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                  <span className="truncate">{pkg.installCmd}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyInstall(pkg.name, pkg.installCmd)}
                    aria-label={`Copy command for ${pkg.name}`}
                    className="shrink-0 text-zinc-500 transition-colors hover:text-[#2563EB] dark:text-zinc-400 dark:hover:text-[#3B82F6] cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400">{pkg.highlights}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
