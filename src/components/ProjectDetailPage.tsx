import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  Maximize2,
  Share2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { Project } from '../types/portfolio';
import { ImageLightbox } from './ImageLightbox';
import { ProjectDiagramVisual } from './ProjectDiagramVisual';

interface ProjectDetailPageProps {
  project: Project;
  onNavigateHome: (hash?: string) => void;
  onSelectProject: (project: Project) => void;
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function ProjectDetailPage({
  project,
  onNavigateHome,
  onSelectProject,
  onToast,
}: ProjectDetailPageProps) {
  const [activeTab, setActiveTab] = useState<'architecture' | 'code'>('architecture');
  const [copiedCode, setCopiedCode] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    setActiveTab('architecture');
    setCopiedCode(false);
    setLightboxIndex(null);
    setHeroImgFailed(false);
  }, [project.id]);

  const gallery = useMemo(() => {
    if (project.gallery && project.gallery.length > 0) return project.gallery;
    if (project.image) {
      return [
        {
          src: project.image,
          alt: project.imageAlt ?? project.title,
          caption: project.summary,
        },
      ];
    }
    return [];
  }, [project]);

  const relatedProjects = useMemo(() => {
    return PROJECTS.filter((item) => item.id !== project.id)
      .sort((a, b) => {
        const aMatch =
          a.category === project.category ||
          a.secondaryCategories?.includes(project.category)
            ? 1
            : 0;
        const bMatch =
          b.category === project.category ||
          b.secondaryCategories?.includes(project.category)
            ? 1
            : 0;
        return bMatch - aMatch;
      })
      .slice(0, 3);
  }, [project]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(project.codeSnippet);
      setCopiedCode(true);
      onToast('Code snippet copied to clipboard');
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      onToast('Could not access clipboard', 'error');
    }
  };

  const handleShareLink = async () => {
    const shareUrl = `${window.location.origin}/projects/${project.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast('Project link copied to clipboard');
    } catch {
      onToast('Could not copy link', 'error');
    }
  };

  return (
    <article className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        <button
          type="button"
          onClick={() => onNavigateHome()}
          className="transition-colors hover:text-accent cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={() => onNavigateHome('#work')}
          className="transition-colors hover:text-accent cursor-pointer"
        >
          Projects
        </button>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate font-medium text-ink" aria-current="page">
          {project.title}
        </span>
      </nav>

      {/* Back Link */}
      <button
        type="button"
        onClick={() => onNavigateHome('#work')}
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-ink-muted transition-colors hover:text-accent cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to all projects</span>
      </button>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
          <span className="font-medium text-accent">{project.category}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`font-medium ${
              project.status === 'Completed'
                ? 'text-emerald-600 dark:text-emerald-400'
                : project.status === 'In Progress'
                ? 'text-accent'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            Status: {project.status}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{project.year}</span>
          <span aria-hidden="true">·</span>
          <span>{project.role}</span>
          <span aria-hidden="true">·</span>
          <span>Updated {project.lastUpdated}</span>
        </div>

        <h1
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
          style={{ textWrap: 'balance' }}
        >
          {project.title}
        </h1>

        <p className="max-w-3xl text-base leading-relaxed text-ink-secondary sm:text-lg">
          {project.summary}
        </p>

        {/* Action Links */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            <span>View Source on GitHub</span>
          </a>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-card px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-secondary whitespace-nowrap shrink-0"
            >
              <span>Live Deployment</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>
      </header>

      {/* Hero Visual / Gallery Preview */}
      <div className="mt-10">
        {project.image && !heroImgFailed ? (
          <div className="group relative overflow-hidden rounded-2xl border border-line bg-[#09090B]">
            <img
              src={project.image}
              alt={project.imageAlt ?? project.title}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-64 w-full object-cover sm:h-96"
            />
            {gallery.length > 0 && (
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                aria-label="Open fullscreen image gallery"
                className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-zinc-900 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect Fullscreen{gallery.length > 1 ? ` (${gallery.length})` : ''}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line">
            <ProjectDiagramVisual project={project} heightClass="h-64 sm:h-72" />
          </div>
        )}

        {gallery.length > 1 && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gallery.map((item, idx) => (
              <button
                key={item.src + idx}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group overflow-hidden rounded-xl border border-line bg-card text-left transition-colors hover:border-line-strong cursor-pointer"
              >
                <div className="h-40 overflow-hidden bg-[#09090B]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="p-3 text-xs text-ink-muted">{item.caption}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Key Verifiable Highlights Strip */}
      <div className="mt-10 grid grid-cols-1 gap-6 border-y border-line py-6 sm:grid-cols-3">
        {project.impact.map((metric) => (
          <div key={metric.label}>
            <p className="font-mono text-xl font-semibold text-ink tabular-nums">
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{metric.label}</p>
          </div>
        ))}
      </div>

      {/* Technologies Used */}
      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-ink">Technologies &amp; Tools Used</h2>
        <p className="mt-2 font-mono text-sm leading-relaxed text-ink-secondary">
          {project.stack.join(' · ')}
        </p>
      </section>

      {/* Problem & Solution */}
      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card-surface rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Problem Statement</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{project.problem}</p>
        </div>

        <div className="card-surface rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Technical Solution</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{project.solution}</p>
        </div>
      </section>

      {/* Architecture Overview & Code Sample */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-line bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="inline-flex items-center gap-1 rounded-lg bg-surface-secondary p-1">
            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'architecture'
                  ? 'bg-card text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Architecture Overview</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'code'
                  ? 'bg-card text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Configuration / Code</span>
            </button>
          </div>

          {activeTab === 'code' && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Snippet</span>
                </>
              )}
            </button>
          )}
        </div>

        {activeTab === 'architecture' ? (
          <ol className="space-y-4 p-6">
            {project.architectureSteps.map((step, idx) => (
              <li key={step} className="flex items-start gap-3.5 text-sm leading-relaxed">
                <span className="font-mono text-xs font-semibold text-accent tabular-nums pt-0.5">
                  0{idx + 1}.
                </span>
                <span className="text-ink-secondary">{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="p-5">
            <div className="mb-2.5 flex items-center justify-between font-mono text-xs text-ink-muted">
              <span>{project.codeFilename}</span>
              <span>{project.codeLanguage}</span>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-zinc-100">
              <code>{project.codeSnippet}</code>
            </pre>
          </div>
        )}
      </section>

      {/* Responsibilities & Features */}
      <section className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Implementation Responsibilities</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {project.responsibilities.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="font-mono text-accent">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Key Features &amp; Next Steps</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {project.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="font-mono text-emerald-500">
                  ✓
                </span>
                <span>{feat}</span>
              </li>
            ))}
            {project.plannedFeatures?.map((planned) => (
              <li key={planned} className="flex items-start gap-2.5 text-ink-muted">
                <span aria-hidden="true" className="font-mono text-amber-500">
                  ○
                </span>
                <span>Planned: {planned}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Development Challenges & Lessons Learned */}
      <section className="mt-10 grid grid-cols-1 gap-6 border-t border-line pt-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Development Challenges</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{project.challenges}</p>
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Lessons Learned</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{project.learnings}</p>
        </div>
      </section>

      {/* Related Projects */}
      <section className="mt-14 border-t border-line pt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-ink">Related Projects</h2>
          <button
            type="button"
            onClick={() => onNavigateHome('#work')}
            className="text-xs font-medium text-accent hover:underline cursor-pointer"
          >
            View all projects
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {relatedProjects.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => onSelectProject(rel)}
              className="card-surface card-surface-interactive flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
            >
              <div>
                <p className="text-xs text-ink-muted">
                  {rel.category} · {rel.year}
                </p>
                <h3 className="mt-2 font-display text-base font-semibold text-ink">{rel.title}</h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {rel.summary}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <span>Read Case Study</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <ImageLightbox
        items={gallery}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </article>
  );
}
