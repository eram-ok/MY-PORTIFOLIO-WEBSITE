import {
  ArrowRight,
  BookOpen,
  Copy,
  Cpu,
  Download,
  FileText,
  FolderGit2,
  HelpCircle,
  Moon,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTICLES, FAQ_ITEMS, PROJECTS, SKILL_GROUPS } from '../data/portfolioData';
import { Article, ProfileData, Project } from '../types/portfolio';

interface CommandPaletteProps {
  isOpen: boolean;
  theme: 'light' | 'dark';
  profile: ProfileData;
  onClose: () => void;
  onToggleTheme: () => void;
  onNavigateHome: (hash?: string) => void;
  onSelectProject: (project: Project) => void;
  onSelectArticle: (article: Article) => void;
  onOpenResume: () => void;
  onOpenCvAccess: (tab?: 'request' | 'owner') => void;
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  keywords: string;
  hint: string;
  icon:
    | 'nav'
    | 'project'
    | 'article'
    | 'skill'
    | 'faq'
    | 'theme'
    | 'resume'
    | 'download'
    | 'shield'
    | 'copy';
  action: () => void;
}

export function CommandPalette({
  isOpen,
  theme,
  profile,
  onClose,
  onToggleTheme,
  onNavigateHome,
  onSelectProject,
  onSelectArticle,
  onOpenResume,
  onOpenCvAccess,
  onToast,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(() => {
    const jumpTo = (id: string) => {
      onClose();
      onNavigateHome(`#${id}`);
    };

    return [
      {
        id: 'action-cv-download',
        group: 'Actions',
        label: 'Request & Download Official CV PDF',
        keywords: 'cv resume pdf download',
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
        keywords: 'owner approvals passcode admin',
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
        keywords: 'print resume summary cv',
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
        keywords: 'dark light theme appearance color',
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
        keywords: 'email copy contact clipboard',
        hint: 'Clipboard',
        icon: 'copy',
        action: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            onToast(`Copied ${profile.email} to clipboard`, 'success');
          } catch {
            onToast('Clipboard permission unavailable.', 'error');
          }
          onClose();
        },
      },
      {
        id: 'nav-about',
        group: 'Sections',
        label: 'Jump to About Me & Engineering Pillars',
        keywords: 'about bio background ucu',
        hint: '#about',
        icon: 'nav',
        action: () => jumpTo('about'),
      },
      {
        id: 'nav-stack',
        group: 'Sections',
        label: 'Jump to Technical Skills (8 Categories) & CLI',
        keywords: 'skills stack cli terminal languages networking linux security',
        hint: '#stack',
        icon: 'nav',
        action: () => jumpTo('stack'),
      },
      {
        id: 'nav-work',
        group: 'Sections',
        label: 'Jump to Featured Projects & Case Studies',
        keywords: 'projects portfolio case studies work',
        hint: '#work',
        icon: 'nav',
        action: () => jumpTo('work'),
      },
      {
        id: 'nav-certifications',
        group: 'Sections',
        label: 'Jump to Certifications & Learning Roadmap',
        keywords: 'certifications training ccna security+ roadmap',
        hint: '#certifications',
        icon: 'nav',
        action: () => jumpTo('certifications'),
      },
      {
        id: 'nav-experience',
        group: 'Sections',
        label: 'Jump to Experience, Leadership & Education',
        keywords: 'experience education coursework leadership',
        hint: '#experience',
        icon: 'nav',
        action: () => jumpTo('experience'),
      },
      {
        id: 'nav-open-source',
        group: 'Sections',
        label: 'Jump to GitHub & Open-Source Repositories',
        keywords: 'github repos open source',
        hint: '#open-source',
        icon: 'nav',
        action: () => jumpTo('open-source'),
      },
      {
        id: 'nav-services',
        group: 'Sections',
        label: 'Jump to Services',
        keywords: 'services freelance support consulting',
        hint: '#services',
        icon: 'nav',
        action: () => jumpTo('services'),
      },
      {
        id: 'nav-writing',
        group: 'Sections',
        label: 'Jump to Technical Blog & Lab Notes',
        keywords: 'blog articles writing notes',
        hint: '#writing',
        icon: 'nav',
        action: () => jumpTo('writing'),
      },
      {
        id: 'nav-faq',
        group: 'Sections',
        label: 'Jump to Frequently Asked Questions',
        keywords: 'faq questions internships availability',
        hint: '#faq',
        icon: 'nav',
        action: () => jumpTo('faq'),
      },
      {
        id: 'nav-contact',
        group: 'Sections',
        label: 'Jump to Contact Me',
        keywords: 'contact email message phone',
        hint: '#contact',
        icon: 'nav',
        action: () => jumpTo('contact'),
      },
      ...PROJECTS.map((project) => ({
        id: `project-${project.id}`,
        group: 'Projects',
        label: project.title,
        keywords: `${project.category} ${project.summary} ${project.stack.join(' ')}`,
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
        keywords: `${article.topic} ${article.excerpt}`,
        hint: `${article.topic} · ${article.readTime}`,
        icon: 'article' as const,
        action: () => {
          onClose();
          onSelectArticle(article);
        },
      })),
      ...SKILL_GROUPS.map((group) => ({
        id: `skill-${group.id}`,
        group: 'Skills',
        label: `${group.title}`,
        keywords: `${group.description} ${group.items.map((i) => `${i.name} ${i.focus}`).join(' ')}`,
        hint: `${group.items.length} skills`,
        icon: 'skill' as const,
        action: () => jumpTo('stack'),
      })),
      ...FAQ_ITEMS.map((faq) => ({
        id: `faq-${faq.id}`,
        group: 'FAQ',
        label: faq.question,
        keywords: faq.answer,
        hint: 'FAQ',
        icon: 'faq' as const,
        action: () => jumpTo('faq'),
      })),
    ];
  }, [
    theme,
    profile,
    onClose,
    onToggleTheme,
    onNavigateHome,
    onOpenResume,
    onOpenCvAccess,
    onSelectProject,
    onSelectArticle,
    onToast,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 22);
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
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
        return <FolderGit2 className="h-4 w-4 text-accent" />;
      case 'article':
        return <BookOpen className="h-4 w-4 text-accent-cyan" />;
      case 'skill':
        return <Cpu className="h-4 w-4 text-ink-muted" />;
      case 'faq':
        return <HelpCircle className="h-4 w-4 text-ink-muted" />;
      case 'resume':
        return <FileText className="h-4 w-4 text-ink-muted" />;
      case 'download':
        return <Download className="h-4 w-4 text-accent" />;
      case 'shield':
        return <ShieldCheck className="h-4 w-4 text-ink-muted" />;
      case 'copy':
        return <Copy className="h-4 w-4 text-ink-muted" />;
      case 'theme':
        return theme === 'dark' ? (
          <Sun className="h-4 w-4 text-ink-muted" />
        ) : (
          <Moon className="h-4 w-4 text-ink-muted" />
        );
      default:
        return <ArrowRight className="h-4 w-4 text-ink-muted" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-site search and command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-16 backdrop-blur-sm sm:pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, articles, skills, FAQs, or actions..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              No matching pages, projects, skills, or actions found.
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
                      ? 'bg-surface-secondary text-ink'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {renderIcon(item.icon)}
                    <span className="truncate text-sm font-medium">{item.label}</span>
                  </div>
                  <span className="font-mono text-xs text-ink-muted whitespace-nowrap shrink-0">
                    {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface-secondary/50 px-4 py-2 font-mono text-[11px] text-ink-muted">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
}
