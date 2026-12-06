import { ArrowUpRight, Code2, ExternalLink, Search } from 'lucide-react';
import { useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { Project, ProjectCategory } from '../types/portfolio';

interface ProjectsSectionProps {
  onSelectProject: (project: Project) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Full-Stack',
  'Networking',
  'Linux & Systems',
  'Self-Hosted',
];

function ProjectDiagramVisual({ project }: { project: Project }) {
  if (project.id === 'pihole-dns-blocking') {
    return (
      <div className="flex h-52 w-full flex-col justify-between bg-[#09090B] p-5 text-zinc-200">
        <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>Pi-hole DNS Sinkhole</span>
          <span className="text-[#3B82F6]">Port 53 · Docker</span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/80 p-2.5">
            <p className="font-mono text-base font-semibold text-white tabular-nums">LAN</p>
            <p className="text-[11px] text-zinc-400">Client Queries</p>
          </div>
          <div className="rounded-lg border border-blue-800/70 bg-zinc-900/80 p-2.5">
            <p className="font-mono text-base font-semibold text-[#3B82F6] tabular-nums">FTL</p>
            <p className="text-[11px] text-zinc-400">Blocklist Filter</p>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/80 p-2.5">
            <p className="font-mono text-base font-semibold text-emerald-400 tabular-nums">0.0.0.0</p>
            <p className="text-[11px] text-zinc-400">Ads Dropped</p>
          </div>
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
          <span>Ubuntu Server · systemd-resolved tuned</span>
          <span>Completed</span>
        </div>
      </div>
    );
  }

  if (project.id === 'jellyfin-media-server') {
    return (
      <div className="flex h-52 w-full flex-col justify-between bg-[#09090B] p-5 text-zinc-200">
        <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>Jellyfin Media Server</span>
          <span className="text-[#3B82F6]">Port 8096 · Web UI</span>
        </div>
        <svg viewBox="0 0 360 96" className="h-24 w-full" aria-hidden="true">
          <rect x="10" y="20" width="94" height="54" rx="8" fill="#18181B" stroke="#3F3F46" />
          <text x="57" y="45" textAnchor="middle" fill="#F4F4F5" fontSize="11" fontFamily="monospace">
            /srv/media
          </text>
          <text x="57" y="61" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="monospace">
            Read-Only Mount
          </text>

          <line x1="104" y1="47" x2="136" y2="47" stroke="#2563EB" strokeWidth="2" />
          <rect x="136" y="20" width="92" height="54" rx="8" fill="#18181B" stroke="#2563EB" />
          <text x="182" y="45" textAnchor="middle" fill="#F4F4F5" fontSize="11" fontFamily="monospace">
            Jellyfin
          </text>
          <text x="182" y="61" textAnchor="middle" fill="#3B82F6" fontSize="9" fontFamily="monospace">
            Docker Container
          </text>

          <line x1="228" y1="47" x2="260" y2="47" stroke="#3B82F6" strokeWidth="2" />
          <rect x="260" y="20" width="90" height="54" rx="8" fill="#18181B" stroke="#3F3F46" />
          <text x="305" y="45" textAnchor="middle" fill="#F4F4F5" fontSize="11" fontFamily="monospace">
            Clients
          </text>
          <text x="305" y="61" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="monospace">
            Browser / Mobile
          </text>
        </svg>
        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
          <span>UID/GID Scoped Volumes</span>
          <span>Completed</span>
        </div>
      </div>
    );
  }

  if (project.id === 'nextcloud-cloud-storage') {
    return (
      <div className="flex h-52 w-full flex-col justify-between bg-[#09090B] p-5 text-zinc-200">
        <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>Nextcloud Private Cloud</span>
          <span className="text-[#3B82F6]">Docker Compose Stack</span>
        </div>
        <div className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900/80 p-3 font-mono text-[11px]">
          <div className="flex justify-between text-zinc-200">
            <span>nextcloud:latest (App Container)</span>
            <span className="text-[#3B82F6]">:8081</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>mariadb:10.11 (Relational Store)</span>
            <span className="text-emerald-400">Connected</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>volumes: nextcloud_data + db_data</span>
            <span>Persistent</span>
          </div>
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
          <span>File Sync &amp; Sharing</span>
          <span>Completed</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-52 w-full flex-col justify-between bg-[#09090B] p-5 text-zinc-200">
      <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
        <span>Linux Gateway &amp; AP Lab</span>
        <span className="text-amber-400">Experimental</span>
      </div>
      <svg viewBox="0 0 360 96" className="h-24 w-full" aria-hidden="true">
        <rect x="10" y="22" width="90" height="50" rx="8" fill="#18181B" stroke="#3F3F46" />
        <text x="55" y="45" textAnchor="middle" fill="#F4F4F5" fontSize="11" fontFamily="monospace">
          hostapd
        </text>
        <text x="55" y="60" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="monospace">
          wlan0 AP
        </text>

        <line x1="100" y1="47" x2="134" y2="47" stroke="#2563EB" strokeWidth="2" />
        <rect x="134" y="22" width="92" height="50" rx="8" fill="#18181B" stroke="#2563EB" />
        <text x="180" y="45" textAnchor="middle" fill="#F4F4F5" fontSize="11" fontFamily="monospace">
          dnsmasq
        </text>
        <text x="180" y="60" textAnchor="middle" fill="#3B82F6" fontSize="9" fontFamily="monospace">
          DHCP + DNS
        </text>

        <line x1="226" y1="47" x2="260" y2="47" stroke="#3B82F6" strokeWidth="2" />
        <rect x="260" y="22" width="90" height="50" rx="8" fill="#18181B" stroke="#3F3F46" />
        <text x="305" y="45" textAnchor="middle" fill="#F4F4F5" fontSize="11" fontFamily="monospace">
          iptables
        </text>
        <text x="305" y="60" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="monospace">
          NAT → eth0
        </text>
      </svg>
      <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
        <span>TCP/IP · IPv4 Forwarding</span>
        <span>SSH Managed</span>
      </div>
    </div>
  );
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredProjects = PROJECTS.filter((project) => {
    const matchesCategory = activeCategory === 'All' || project.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.summary.toLowerCase().includes(q) ||
      project.stack.some((tech) => tech.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  return (
    <section id="work" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
            Projects &amp; Portfolio
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Software builds, networking labs, and self-hosted homelab deployments.
          </h2>
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or tech..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pr-3 pl-9 text-xs text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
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
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isActive
                    ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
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
        <p className="mt-10 rounded-2xl border border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No projects match &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const isFeatured =
              activeCategory === 'All' && !searchQuery.trim() && project.featured && index === 0;
            const hasImage = Boolean(project.image) && !failedImages[project.id];

            return (
              <article
                key={project.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors duration-150 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700 ${
                  isFeatured ? 'md:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="relative block w-full overflow-hidden border-b border-zinc-200 text-left dark:border-zinc-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
                >
                  {hasImage ? (
                    <div
                      className={`${
                        isFeatured ? 'h-64 sm:h-72' : 'h-52'
                      } w-full overflow-hidden bg-zinc-950`}
                    >
                      <img
                        src={project.image}
                        alt={project.imageAlt ?? project.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  ) : (
                    <ProjectDiagramVisual project={project} />
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-medium ${
                          project.status === 'Completed'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : project.status === 'In Progress'
                            ? 'text-[#2563EB] dark:text-[#3B82F6]'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {project.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-left transition-colors hover:text-[#2563EB] dark:hover:text-[#3B82F6] cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-6 space-y-4">
                    <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {project.stack.join(' · ')}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                      <div className="flex items-center gap-4">
                        {project.impact.slice(0, 2).map((metric) => (
                          <div key={metric.label}>
                            <p className="font-mono text-xs font-semibold text-zinc-950 tabular-nums dark:text-zinc-100">
                              {metric.value}
                            </p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] dark:text-[#3B82F6] dark:hover:text-[#60A5FA] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>View Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`View ${project.title} on GitHub`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${project.title} live demo`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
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
