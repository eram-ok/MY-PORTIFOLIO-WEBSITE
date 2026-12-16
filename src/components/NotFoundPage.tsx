import { ArrowLeft, Command, FolderGit2, Mail } from 'lucide-react';

interface NotFoundPageProps {
  path: string;
  onNavigateHome: (hash?: string) => void;
  onOpenSearch: () => void;
}

export function NotFoundPage({ path, onNavigateHome, onOpenSearch }: NotFoundPageProps) {
  return (
    <section className="mx-auto flex min-h-[72vh] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
      {/* Custom Minimal Technical Route Illustration */}
      <svg
        viewBox="0 0 220 96"
        className="mb-8 h-24 w-56 text-ink-muted"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="20"
          width="58"
          height="56"
          rx="10"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <text x="39" y="53" textAnchor="middle" fill="currentColor" fontSize="13" fontFamily="monospace">
          HOST
        </text>

        <line
          x1="68"
          y1="48"
          x2="152"
          y2="48"
          stroke="#3B82F6"
          strokeWidth="1.75"
          strokeDasharray="5 5"
        />
        <circle cx="110" cy="48" r="14" fill="#141418" stroke="#3B82F6" strokeWidth="1.5" />
        <text x="110" y="52" textAnchor="middle" fill="#3B82F6" fontSize="11" fontFamily="monospace">
          404
        </text>

        <rect
          x="152"
          y="20"
          width="58"
          height="56"
          rx="10"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <text x="181" y="53" textAnchor="middle" fill="currentColor" fontSize="13" fontFamily="monospace">
          NULL
        </text>
      </svg>

      <p className="font-mono text-xs font-medium text-accent">Error 404 · Route Not Found</p>
      <h1
        className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
        style={{ textWrap: 'balance' }}
      >
        That route doesn&apos;t exist on this host.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        No page matched <code className="font-mono text-ink">{path}</code>. You can return to the
        homepage, jump straight to projects, or search the entire portfolio.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigateHome()}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return Home</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateHome('#work')}
          className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-card px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-secondary cursor-pointer"
        >
          <FolderGit2 className="h-4 w-4" aria-hidden="true" />
          <span>Browse Projects</span>
        </button>
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
        >
          <Command className="h-4 w-4" aria-hidden="true" />
          <span>Search (⌘K)</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateHome('#contact')}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>Contact</span>
        </button>
      </div>
    </section>
  );
}
