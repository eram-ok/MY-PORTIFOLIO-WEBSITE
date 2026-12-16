import { ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { ARTICLES } from '../data/portfolioData';
import { Article } from '../types/portfolio';

interface WritingSectionProps {
  onSelectArticle: (article: Article) => void;
}

const TOPICS: Array<'All' | Article['topic']> = [
  'All',
  'Networking',
  'Linux & Systems',
  'Cybersecurity',
  'Software Development',
];

export function WritingSection({ onSelectArticle }: WritingSectionProps) {
  const [activeTopic, setActiveTopic] = useState<'All' | Article['topic']>('All');
  const [query, setQuery] = useState('');

  const filteredArticles = ARTICLES.filter((article) => {
    const matchesTopic = activeTopic === 'All' || article.topic === activeTopic;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.topic.toLowerCase().includes(q);
    return matchesTopic && matchesQuery;
  });

  return (
    <section id="writing" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">Technical Blog &amp; Lab Notes</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Documenting networking, Linux, security, and web development concepts.
          </h2>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search technical articles"
            className="w-full rounded-lg border border-line bg-card py-2 pr-3 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>

      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Filter articles by topic"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface-secondary p-1"
        >
          {TOPICS.map((topic) => {
            const isActive = activeTopic === topic;
            return (
              <button
                key={topic}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTopic(topic)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="card-surface mt-8 flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink">No articles match your filter.</p>
          <button
            type="button"
            onClick={() => {
              setActiveTopic('All');
              setQuery('');
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-line border-y border-line">
          {filteredArticles.map((article) => (
            <article key={article.id} className="py-7">
              <button
                type="button"
                onClick={() => onSelectArticle(article)}
                className="group flex w-full flex-col gap-3 rounded-lg text-left md:flex-row md:items-center md:justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span className="font-medium text-accent">{article.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Updated {article.lastUpdated}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                    {article.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {article.excerpt}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary transition-colors group-hover:text-accent whitespace-nowrap shrink-0">
                  <span>Read Article</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
