import {
  ArrowRight,
  BookOpen,
  Copy,
  Download,
  FileText,
  FolderGit2,
  Moon,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTICLES, PROJECTS } from '../data/portfolioData';
import { Article, ProfileData, Project } from '../types/portfolio';

interface CommandPaletteProps {
  isOpen: boolean;
  theme: 'light' | 'dark';
  profile: ProfileData;
  onClose: () => void;
  onToggleTheme: () => void;
  onSelectProject: (project: Project) => void;
  onSelectArticle: (article: Article) => void;
  onOpenResume: () => void;
  onOpenCvAccess: (tab?: 'request' | 'owner') => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: 'nav' | 'project' | 'article' | 'theme' | 'resume' | 'download' | 'shield' | 'copy';
  action: () => void;
}

export function CommandPalette({
  isOpen,
  theme,
  profile,
  onClose,
  onToggleTheme,
  onSelectProject,
  onSelectArticle,
  onOpenResume,
  onOpenCvAccess,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(() => {
    const jumpTo = (id: string) => {
      onClose();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return [
      {
        id: 'action-cv-download',
        group: 'Actions',
        label: 'Request & Download Official CV PDF',
        hint: 'Email gated',
        icon: 'download',
        action: () => {
          onClose();
          onOpenCvAccess('request');
        },
      },
      {
        id: 'action-cv-owner',
        group: 'Actions',
        label: 'Open Owner CV Approval Portal',
        hint: 'Approvals',
        icon: 'shield',
        action: () => {
          onClose();
          onOpenCvAccess('owner');
        },
      },
      {
        id: 'action-resume',
        group: 'Actions',
        label: 'View Printable Curriculum Vitae Summary',
        hint: 'Print View',
        icon: 'resume',
        action: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'action-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        hint: 'Theme',
        icon: 'theme',
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'action-copy-email',
        group: 'Actions',
        label: `Copy Email (${profile.email})`,
        hint: 'Clipboard',
        icon: 'copy',
        action: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
          } catch {
            // ignore clipboard rejection
          }
          onClose();
        },
      },
      {
        id: 'nav-about',
        group: 'Sections',
        label: 'Jump to About Me & Academic Foundation',
        hint: '#about',
        icon: 'nav',
        action: () => jumpTo('about'),
      },
      {
        id: 'nav-stack',
        group: 'Sections',
        label: 'Jump to Technical Skills (Categories A–H) & CLI',
        hint: '#stack',
        icon: 'nav',
        action: () => jumpTo('stack'),
      },
      {
        id: 'nav-work',
        group: 'Sections',
        label: 'Jump to Projects & Homelab Case Studies',
        hint: '#work',
        icon: 'nav',
        action: () => jumpTo('work'),
      },
      {
        id: 'nav-certifications',
        group: 'Sections',
        label: 'Jump to Certifications & Learning Roadmap',
        hint: '#certifications',
        icon: 'nav',
        action: () => jumpTo('certifications'),
      },
      {
        id: 'nav-experience',
        group: 'Sections',
        label: 'Jump to Experience & Leadership',
        hint: '#experience',
        icon: 'nav',
        action: () => jumpTo('experience'),
      },
      {
        id: 'nav-education',
        group: 'Sections',
        label: 'Jump to Education & Coursework',
        hint: '#education',
        icon: 'nav',
        action: () => jumpTo('education'),
      },
      {
        id: 'nav-open-source',
        group: 'Sections',
        label: 'Jump to GitHub & Developer Activity',
        hint: '#open-source',
        icon: 'nav',
        action: () => jumpTo('open-source'),
      },
      {
        id: 'nav-services',
        group: 'Sections',
        label: 'Jump to Services',
        hint: '#services',
        icon: 'nav',
        action: () => jumpTo('services'),
      },
      {
        id: 'nav-writing',
        group: 'Sections',
        label: 'Jump to Blog & Technical Articles',
        hint: '#writing',
        icon: 'nav',
        action: () => jumpTo('writing'),
      },
      {
        id: 'nav-contact',
        group: 'Sections',
        label: 'Jump to Contact Me',
        hint: '#contact',
        icon: 'nav',
        action: () => jumpTo('contact'),
      },
      ...PROJECTS.map((project) => ({
        id: `project-${project.id}`,
        group: 'Projects',
        label: project.title,
        hint: `${project.status} · ${project.category}`,
        icon: 'project' as const,
        action: () => {
          onClose();
          onSelectProject(project);
        },
      })),
      ...ARTICLES.map((article) => ({
        id: `article-${article.id}`,
        group: 'Articles',
        label: article.title,
        hint: `${article.topic} · ${article.readTime}`,
        icon: 'article' as const,
        action: () => {
          onClose();
          onSelectArticle(article);
        },
      })),
    ];
  }, [
    theme,
    profile,
    onClose,
    onToggleTheme,
    onOpenResume,
    onOpenCvAccess,
    onSelectProject,
    onSelectArticle,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  if (!isOpen) return null;

  const renderIcon = (icon: CommandItem['icon']) => {
    switch (icon) {
      case 'project':
        return <FolderGit2 className="h-4 w-4 text-zinc-400" />;
      case 'article':
        return <BookOpen className="h-4 w-4 text-zinc-400" />;
      case 'resume':
        return <FileText className="h-4 w-4 text-zinc-400" />;
      case 'download':
        return <Download className="h-4 w-4 text-[#2563EB] dark:text-[#3B82F6]" />;
      case 'shield':
        return <ShieldCheck className="h-4 w-4 text-zinc-400" />;
      case 'copy':
        return <Copy className="h-4 w-4 text-zinc-400" />;
      case 'theme':
        return theme === 'dark' ? (
          <Sun className="h-4 w-4 text-zinc-400" />
        ) : (
          <Moon className="h-4 w-4 text-zinc-400" />
        );
      default:
        return <ArrowRight className="h-4 w-4 text-zinc-400" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
          <Search className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, articles, sections, or actions..."
            className="w-full bg-transparent text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder-zinc-500"
          />
          <kbd className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[11px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No matching commands found.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.action}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {renderIcon(item.icon)}
                    <span className="truncate text-sm font-medium">{item.label}</span>
                  </div>
                  <span className="font-mono text-xs text-zinc-400 whitespace-nowrap shrink-0">
                    {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
