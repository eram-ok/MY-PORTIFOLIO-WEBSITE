import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  Linkedin,
  Share2,
  Twitter,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ARTICLES } from '../data/portfolioData';
import { Article } from '../types/portfolio';

interface ArticleDetailPageProps {
  article: Article;
  onNavigateHome: (hash?: string) => void;
  onSelectArticle: (article: Article) => void;
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function ArticleDetailPage({
  article,
  onNavigateHome,
  onSelectArticle,
  onToast,
}: ArticleDetailPageProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string>(article.sections[0]?.id ?? '');

  useEffect(() => {
    setActiveSectionId(article.sections[0]?.id ?? '');
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        }
      },
      { rootMargin: '-18% 0px -65% 0px' }
    );

    for (const sec of article.sections) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [article]);

  const handleCopyCode = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast('Code snippet copied to clipboard');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onToast('Could not access clipboard', 'error');
    }
  };

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/articles/${article.id}` : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast('Article link copied to clipboard');
    } catch {
      onToast('Could not copy link', 'error');
    }
  };

  const relatedArticles = ARTICLES.filter((a) => a.id !== article.id).slice(0, 2);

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
          onClick={() => onNavigateHome('#writing')}
          className="transition-colors hover:text-accent cursor-pointer"
        >
          Blog &amp; Notes
        </button>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate font-medium text-ink" aria-current="page">
          {article.title}
        </span>
      </nav>

      <button
        type="button"
        onClick={() => onNavigateHome('#writing')}
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-ink-muted transition-colors hover:text-accent cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to all articles</span>
      </button>

      <header className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
          <span className="font-medium text-accent">{article.topic}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Published {article.publishedAt}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Updated {article.lastUpdated}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{article.readTime}</span>
        </div>

        <h1
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {article.title}
        </h1>

        <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
          {article.excerpt}
        </p>

        {/* Share Controls */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Link</span>
          </button>
          <a
            href={`https://x.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink"
          >
            <Twitter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share on X</span>
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink"
          >
            <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share on LinkedIn</span>
          </a>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 border-t border-line pt-10 lg:grid-cols-12">
        {/* Table of Contents */}
        <aside className="lg:col-span-4 lg:order-2">
          <div className="sticky top-24 rounded-2xl border border-line bg-card p-5">
            <h2 className="font-display text-sm font-semibold text-ink">On This Page</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {article.sections.map((section) => {
                const isActive = activeSectionId === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`block py-1 transition-colors ${
                        isActive
                          ? 'font-semibold text-accent'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {section.heading}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Body Content */}
        <div className="space-y-10 lg:col-span-8 lg:order-1">
          {article.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                {section.heading}
              </h2>

              {section.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-base leading-[1.78] text-ink-secondary"
                >
                  {paragraph}
                </p>
              ))}

              {section.code && (
                <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#09090B]">
                  <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5 font-mono text-xs text-zinc-400">
                    <span>
                      {section.code.filename} · {section.code.language}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(section.id, section.code!.content)}
                      className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-white cursor-pointer"
                    >
                      {copiedKey === section.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
                    <code>{section.code.content}</code>
                  </pre>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      {/* Related Notes */}
      <section className="mt-14 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">More Lab Notes</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {relatedArticles.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => onSelectArticle(rel)}
              className="card-surface card-surface-interactive flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
            >
              <div>
                <p className="text-xs text-ink-muted">
                  {rel.topic} · {rel.readTime}
                </p>
                <h3 className="mt-2 font-display text-base font-semibold text-ink">{rel.title}</h3>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <span>Read Note</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </article>
  );
}
