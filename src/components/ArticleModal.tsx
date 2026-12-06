import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Article } from '../types/portfolio';

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
}

export function ArticleModal({ article, onClose }: ArticleModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#0F0F12]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-200 bg-white/95 px-6 py-5 backdrop-blur-md dark:border-zinc-800 dark:bg-[#0F0F12]/95">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {article.topic} · {article.publishedAt} · {article.readTime}
            </p>
            <h2
              id="article-modal-title"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              {article.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <p className="text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
            {article.excerpt}
          </p>

          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                {section.heading}
              </h3>

              {section.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm leading-[1.75] text-zinc-700 sm:text-base dark:text-zinc-300"
                >
                  {paragraph}
                </p>
              ))}

              {section.code && (
                <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                  <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5 text-xs font-mono text-zinc-400">
                    <span>
                      {section.code.filename} · {section.code.language}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(section.heading, section.code!.content)}
                      className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-white cursor-pointer"
                    >
                      {copiedKey === section.heading ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-100">
                    <code>{section.code.content}</code>
                  </pre>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
