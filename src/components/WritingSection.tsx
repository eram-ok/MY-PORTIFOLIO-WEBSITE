import { ArrowUpRight, Search } from 'lucide-react';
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
      article.excerpt.toLowerCase().includes(q);
    return matchesTopic && matchesQuery;
  });

  return (
    <section id="writing" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
            Technical Blog &amp; Lab Notes
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Documenting networking, Linux, security, and web development concepts.
          </h2>
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search technical articles"
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pr-3 pl-9 text-xs text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>
      </div>

      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Filter articles by topic"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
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
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-zinc-200 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No articles match your filter.
        </p>
      ) : (
        <div className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {filteredArticles.map((article) => (
            <article key={article.id} className="py-7">
              <button
                type="button"
                onClick={() => onSelectArticle(article)}
                className="group flex w-full flex-col gap-3 text-left md:flex-row md:items-center md:justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
              >
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{article.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.readTime}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-[#2563EB] dark:text-zinc-50 dark:group-hover:text-[#3B82F6]">
                    {article.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {article.excerpt}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 transition-colors group-hover:text-[#2563EB] dark:text-zinc-300 dark:group-hover:text-[#3B82F6] whitespace-nowrap shrink-0">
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
