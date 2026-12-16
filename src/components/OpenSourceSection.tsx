import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  FolderGit2,
  GitFork,
  Github,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { OPEN_SOURCE_LAB_FALLBACKS } from '../data/portfolioData';
import { GitHubProfileSummary, GitHubRepoItem } from '../types/portfolio';

interface OpenSourceSectionProps {
  githubUrl: string;
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

interface GitHubApiResponse {
  source: 'github' | 'fallback';
  profile: GitHubProfileSummary | null;
  repos: GitHubRepoItem[];
  fetchedAt?: string;
}

export function OpenSourceSection({ githubUrl, onToast }: OpenSourceSectionProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<GitHubApiResponse | null>(null);
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function fetchRepos() {
      try {
        const res = await fetch('/api/github/repos', { signal: controller.signal });
        if (!res.ok) throw new Error('Failed to load GitHub repositories');
        const payload = (await res.json()) as GitHubApiResponse;
        if (active) {
          setData(payload);
        }
      } catch {
        if (active) {
          setData({ source: 'fallback', profile: null, repos: [] });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchRepos();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleCopyCommand = async (name: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedPkg(name);
      onToast(`Copied command for ${name}`, 'success');
      window.setTimeout(() => setCopiedPkg(null), 1800);
    } catch {
      onToast('Clipboard permission unavailable in this browser.', 'error');
    }
  };

  const hasLiveRepos = data?.source === 'github' && data.repos.length > 0;

  return (
    <section id="open-source" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">GitHub &amp; Open-Source Activity</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Public repositories and documented lab work.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {hasLiveRepos
              ? 'Live repository metadata fetched securely through the server proxy with zero client-side tokens.'
              : 'Selected coursework repositories, lab blueprints, and self-hosted configurations published on GitHub.'}
          </p>
        </div>

        <a
          href={githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-line bg-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>{githubUrl.replace(/^https?:\/\//, '')}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Live GitHub Profile Strip when available */}
      {!loading && data?.profile && (
        <div className="card-surface mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-secondary text-accent">
              <Github className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-sm font-semibold text-ink">@{data.profile.login}</p>
              {data.profile.bio && (
                <p className="text-xs text-ink-muted">{data.profile.bio}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-ink-secondary tabular-nums">
            <span>
              <strong className="text-ink">{data.profile.publicRepos}</strong> Public Repos
            </span>
            <span>
              <strong className="text-ink">{data.profile.followers}</strong> Followers
            </span>
            <span>
              <strong className="text-ink">{data.profile.following}</strong> Following
            </span>
          </div>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div
          aria-label="Loading GitHub repositories"
          className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="card-surface space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="skeleton-shimmer h-4 w-24 rounded" />
                <div className="skeleton-shimmer h-4 w-16 rounded" />
              </div>
              <div className="skeleton-shimmer h-5 w-48 rounded" />
              <div className="space-y-2">
                <div className="skeleton-shimmer h-3.5 w-full rounded" />
                <div className="skeleton-shimmer h-3.5 w-3/4 rounded" />
              </div>
              <div className="skeleton-shimmer h-9 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : hasLiveRepos && data ? (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {data.repos.map((repo) => (
            <article
              key={repo.id}
              className="card-surface card-surface-interactive flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="font-mono">{repo.language || 'Repository'}</span>
                  <span className="font-mono tabular-nums">
                    Updated {new Date(repo.updatedAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-3">
                  <h3 className="truncate font-mono text-base font-semibold text-ink">
                    {repo.name}
                  </h3>
                  <div className="flex items-center gap-2 shrink-0">
                    {repo.homepage && (
                      <a
                        href={repo.homepage}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open live site for ${repo.name}`}
                        title="Live site"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line text-ink-muted transition-colors hover:border-accent hover:text-accent"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Repo</span>
                    </a>
                  </div>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {repo.description ||
                    'Public GitHub repository by Erasmus Okiror — inspect source code and documentation on GitHub.'}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs text-ink-muted">
                <div className="flex items-center gap-4 font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    <span>{repo.stars}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>{repo.forks}</span>
                  </span>
                </div>

                {repo.topics.length > 0 && (
                  <p className="truncate font-mono text-[11px] text-ink-muted">
                    {repo.topics.slice(0, 3).join(' · ')}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {OPEN_SOURCE_LAB_FALLBACKS.map((pkg) => {
            const isCopied = copiedPkg === pkg.name;
            return (
              <div
                key={pkg.name}
                className="card-surface card-surface-interactive flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>{pkg.language}</span>
                    <span className="font-mono">{pkg.status}</span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <h3 className="font-mono text-base font-semibold text-ink">{pkg.name}</h3>
                    <a
                      href={pkg.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${pkg.name} on GitHub`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {pkg.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-secondary px-3 py-2 font-mono text-xs text-ink">
                    <span className="truncate">{pkg.installCmd}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCommand(pkg.name, pkg.installCmd)}
                      aria-label={`Copy command for ${pkg.name}`}
                      title="Copy command"
                      className="shrink-0 text-ink-muted transition-colors hover:text-accent cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-ink-muted">{pkg.highlights}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
