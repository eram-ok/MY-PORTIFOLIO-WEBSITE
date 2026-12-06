import { Check, Code2, Copy, ExternalLink, Layers, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Project } from '../types/portfolio';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<'architecture' | 'code'>('architecture');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveTab('architecture');
    setCopied(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(project.codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#0F0F12]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-200 bg-white/95 px-6 py-5 backdrop-blur-md dark:border-zinc-800 dark:bg-[#0F0F12]/95">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {project.category} · {project.status} · {project.year} · {project.role}
            </p>
            <h2
              id="project-modal-title"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-7 p-6">
          {project.image && (
            <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
              <img
                src={project.image}
                alt={project.imageAlt ?? project.title}
                referrerPolicy="no-referrer"
                className="h-60 w-full object-cover sm:h-68"
              />
            </div>
          )}

          <p className="text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
            {project.summary}
          </p>

          {/* Key Summary Metrics */}
          <div className="grid grid-cols-1 gap-4 border-y border-zinc-200 py-4 sm:grid-cols-3 dark:border-zinc-800">
            {project.impact.map((metric) => (
              <div key={metric.label}>
                <p className="font-mono text-lg font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{metric.label}</p>
              </div>
            ))}
          </div>

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Problem Being Solved
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.problem}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Technical Solution
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.solution}
              </p>
            </div>
          </div>

          {/* Responsibilities & Features */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                My Responsibilities
              </h3>
              <ul className="mt-2 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
                {project.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span aria-hidden="true" className="font-mono text-[#2563EB] dark:text-[#3B82F6]">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Key Features &amp; Roadmap
              </h3>
              <ul className="mt-2 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <span aria-hidden="true" className="font-mono text-emerald-600 dark:text-emerald-400">
                      ✓
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
                {project.plannedFeatures?.map((planned) => (
                  <li key={planned} className="flex items-start gap-2 text-zinc-500 dark:text-zinc-400">
                    <span aria-hidden="true" className="font-mono text-amber-600 dark:text-amber-400">
                      ○
                    </span>
                    <span>{planned}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Challenges & Learnings */}
          <div className="grid grid-cols-1 gap-6 border-t border-zinc-200 pt-5 sm:grid-cols-2 dark:border-zinc-800">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Challenges Encountered
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.challenges}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                What I Learned
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.learnings}
              </p>
            </div>
          </div>

          {/* Setup Steps / Code Snippet */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <div className="flex items-center gap-1 rounded-lg bg-zinc-200/70 p-1 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setActiveTab('architecture')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'architecture'
                      ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Setup &amp; Architecture</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'code'
                      ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Config / Code Sample</span>
                </button>
              </div>

              {activeTab === 'code' && (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {activeTab === 'architecture' ? (
              <ol className="space-y-3 p-5">
                {project.architectureSteps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3 text-sm">
                    <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums pt-0.5 dark:text-[#3B82F6]">
                      0{idx + 1}.
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  <span>{project.codeFilename}</span>
                  <span>{project.codeLanguage}</span>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
                  <code>{project.codeSnippet}</code>
                </pre>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {project.stack.join(' · ')}
            </p>
            <div className="flex items-center gap-3">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>GitHub Repository</span>
              </a>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6] whitespace-nowrap shrink-0"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
