import { ArrowUpRight, Code2, ExternalLink, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { Project, ProjectCategory } from '../types/portfolio';
import { ProjectDiagramVisual } from './ProjectDiagramVisual';

interface ProjectsSectionProps {
  onSelectProject: (project: Project) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Web Development',
  'Backend Development',
  'Networking',
  'Cybersecurity',
  'Linux & Infrastructure',
  'Other',
];

function StatusIndicator({ status }: { status: Project['status'] }) {
  const styles =
    status === 'Completed'
      ? { dot: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' }
      : status === 'In Progress'
      ? { dot: 'bg-accent', text: 'text-accent' }
      : { dot: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' };

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${styles.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  const filteredProjects = PROJECTS.filter((project) => {
    const matchesCategory =
      activeCategory === 'All' ||
      project.category === activeCategory ||
      Boolean(project.secondaryCategories?.includes(activeCategory));

    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.summary.toLowerCase().includes(q) ||
      project.category.toLowerCase().includes(q) ||
      project.stack.some((tech) => tech.toLowerCase().includes(q));

    return matchesCategory && matchesQuery;
  });

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
  };

  return (
    <section id="work" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">Featured Projects</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Software builds, networking labs, and infrastructure engineering.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Select any project to inspect the problem statement, architecture flow, implementation
            notes, and code excerpts on its dedicated case study page.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or technologies..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-line bg-card py-2 pr-3 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface-secondary p-1"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <div className="card-surface mt-10 flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
          <p className="text-sm font-medium text-ink">
            No projects match your current filter
            {searchQuery.trim() ? ` (“${searchQuery.trim()}”)` : ''}.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Try switching categories or clearing your search query.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const isFeatured =
              activeCategory === 'All' && !searchQuery.trim() && project.featured && index === 0;
            const hasImage = Boolean(project.image) && !failedImages[project.id];
            const isLoaded = Boolean(loadedImages[project.id]);

            return (
              <article
                key={project.id}
                className={`card-surface card-surface-interactive group flex flex-col overflow-hidden rounded-2xl ${
                  isFeatured ? 'md:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  aria-label={`Open case study for ${project.title}`}
                  className="relative block w-full overflow-hidden border-b border-line text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  {hasImage ? (
                    <div
                      className={`relative ${
                        isFeatured ? 'h-64 sm:h-72' : 'h-52'
                      } w-full overflow-hidden bg-surface-secondary`}
                    >
                      {!isLoaded && (
                        <div
                          aria-hidden="true"
                          className="skeleton-shimmer absolute inset-0"
                        />
                      )}
                      <img
                        src={project.image}
                        alt={project.imageAlt ?? project.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onLoad={() =>
                          setLoadedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="relative z-10 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  ) : (
                    <ProjectDiagramVisual project={project} />
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <StatusIndicator status={project.status} />
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-ink">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-left transition-colors hover:text-accent cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-6 space-y-4">
                    <p className="font-mono text-xs text-ink-muted">
                      {project.stack.join(' · ')}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                      <div className="flex items-center gap-4">
                        {project.impact.slice(0, 2).map((metric) => (
                          <div key={metric.label}>
                            <p className="font-mono text-xs font-semibold text-ink tabular-nums">
                              {metric.value}
                            </p>
                            <p className="text-[11px] text-ink-muted">{metric.label}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>View Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          title={`GitHub repository for ${project.title}`}
                          aria-label={`View ${project.title} on GitHub`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={`Live demo for ${project.title}`}
                            aria-label={`Open ${project.title} live demo`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
