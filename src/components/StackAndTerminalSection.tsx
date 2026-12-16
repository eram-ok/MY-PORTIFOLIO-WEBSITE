import {
  Box,
  Code2,
  Cpu,
  Database,
  Layout,
  Network,
  Search,
  Server,
  Shield,
  Terminal,
} from 'lucide-react';
import { FormEvent, KeyboardEvent, useMemo, useRef, useState } from 'react';
import { PROJECTS, SKILL_GROUPS } from '../data/portfolioData';
import { ProfileData, Project, SkillGroup } from '../types/portfolio';

interface StackAndTerminalSectionProps {
  profile: ProfileData;
  onSelectProject: (project: Project) => void;
  onOpenResume: () => void;
  onSetTheme: (theme: 'light' | 'dark') => void;
}

interface TerminalLine {
  id: number;
  type: 'input' | 'output' | 'error';
  text: string;
}

const QUICK_COMMANDS = ['help', 'whoami', 'ls projects', 'cat stack', 'resume', 'theme dark'];

function renderCategoryIcon(icon: SkillGroup['icon']) {
  const cls = 'h-4 w-4 text-accent';
  switch (icon) {
    case 'code':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'layout':
      return <Layout className={cls} aria-hidden="true" />;
    case 'server':
      return <Server className={cls} aria-hidden="true" />;
    case 'database':
      return <Database className={cls} aria-hidden="true" />;
    case 'network':
      return <Network className={cls} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={cls} aria-hidden="true" />;
    case 'container':
      return <Box className={cls} aria-hidden="true" />;
  }
}

export function StackAndTerminalSection({
  profile,
  onSelectProject,
  onOpenResume,
  onSetTheme,
}: StackAndTerminalSectionProps) {
  const [mode, setMode] = useState<'explorer' | 'terminal'>('explorer');
  const [activeGroup, setActiveGroup] = useState<string>('all');
  const [skillQuery, setSkillQuery] = useState('');

  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      type: 'output',
      text: `Welcome to ${profile.name}'s interactive shell. Type "help" for available commands.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredSkillGroups = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return SKILL_GROUPS.filter((group) => activeGroup === 'all' || group.id === activeGroup)
      .map((group) => {
        if (!q) return group;
        const matchesGroup =
          group.title.toLowerCase().includes(q) || group.description.toLowerCase().includes(q);
        const matchingItems = group.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) || item.focus.toLowerCase().includes(q)
        );
        if (matchesGroup) return group;
        if (matchingItems.length > 0) return { ...group, items: matchingItems };
        return null;
      })
      .filter((g): g is SkillGroup => g !== null);
  }, [activeGroup, skillQuery]);

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const nextId = Date.now();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    const append = (outputLines: Omit<TerminalLine, 'id'>[]) => {
      setLines((prev) => [
        ...prev,
        { id: nextId, type: 'input', text: trimmed },
        ...outputLines.map((line, idx) => ({ ...line, id: nextId + idx + 1 })),
      ]);
    };

    setHistory((prev) => [trimmed, ...prev]);
    setHistoryIndex(-1);

    if (cmd === 'clear') {
      setLines([]);
      return;
    }

    if (cmd === 'help') {
      append([
        { type: 'output', text: 'Available commands:' },
        { type: 'output', text: '  whoami             — Display engineer profile & location' },
        { type: 'output', text: '  ls projects        — List all projects with slug IDs' },
        { type: 'output', text: '  open <project-id>  — Open a project case study page' },
        { type: 'output', text: '  cat stack          — Print 8 technical skill domains' },
        { type: 'output', text: '  resume             — Open printable Curriculum Vitae preview' },
        { type: 'output', text: '  theme <light|dark> — Switch color theme' },
        { type: 'output', text: '  clear              — Clear terminal output' },
      ]);
      return;
    }

    if (cmd === 'whoami') {
      append([
        { type: 'output', text: `${profile.name} — ${profile.title}` },
        { type: 'output', text: `Location: ${profile.location}` },
        { type: 'output', text: `Email: ${profile.email} | Tel: ${profile.phone}` },
      ]);
      return;
    }

    if (cmd === 'ls' && (!arg || arg === 'projects')) {
      append(
        PROJECTS.map((p) => ({
          type: 'output',
          text: `${p.id.padEnd(32, ' ')} [${p.category}] (${p.status})`,
        }))
      );
      return;
    }

    if (cmd === 'open' && arg) {
      const match = PROJECTS.find(
        (p) => p.id.toLowerCase() === arg || p.title.toLowerCase().includes(arg)
      );
      if (match) {
        append([{ type: 'output', text: `Opening case study: ${match.title}...` }]);
        onSelectProject(match);
      } else {
        append([
          {
            type: 'error',
            text: `Project "${arg}" not found. Run "ls projects" to see available IDs.`,
          },
        ]);
      }
      return;
    }

    if (cmd === 'cat' && arg === 'stack') {
      append(
        SKILL_GROUPS.map((g) => ({
          type: 'output',
          text: `${g.code}. ${g.title}: ${g.items.map((i) => i.name).join(', ')}`,
        }))
      );
      return;
    }

    if (cmd === 'resume') {
      append([{ type: 'output', text: 'Opening Curriculum Vitae summary...' }]);
      onOpenResume();
      return;
    }

    if (cmd === 'theme' && (arg === 'light' || arg === 'dark')) {
      onSetTheme(arg);
      append([{ type: 'output', text: `Switched theme to ${arg} mode.` }]);
      return;
    }

    append([
      {
        type: 'error',
        text: `Command not found: "${trimmed}". Type "help" for available commands.`,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault();
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <section id="stack" className="border-b border-line bg-surface-secondary/45 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent">Technical Skills Explorer</p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Practical tools across software, networking, Linux, and security.
            </h2>
          </div>

          {/* Mode Toggle: Skills Explorer vs Interactive CLI */}
          <div
            role="tablist"
            aria-label="Skills view mode"
            className="inline-flex items-center gap-1 self-start rounded-xl border border-line bg-card p-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'explorer'}
              onClick={() => setMode('explorer')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'explorer'
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skills Explorer</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'terminal'}
              onClick={() => {
                setMode('terminal');
                setTimeout(() => inputRef.current?.focus(), 40);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'terminal'
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Shell</span>
            </button>
          </div>
        </div>

        {mode === 'explorer' ? (
          <div className="mt-8 space-y-6">
            {/* Interactive Filter & Search Controls */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Filter skill categories"
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeGroup === 'all'}
                  onClick={() => setActiveGroup('all')}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeGroup === 'all'
                      ? 'border-accent bg-accent text-white'
                      : 'border-line bg-card text-ink-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  All Domains (8)
                </button>
                {SKILL_GROUPS.map((group) => {
                  const isActive = activeGroup === group.id;
                  return (
                    <button
                      key={group.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveGroup(group.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'border-accent bg-accent text-white'
                          : 'border-line bg-card text-ink-secondary hover:border-line-strong hover:text-ink'
                      }`}
                    >
                      {group.title}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-64 shrink-0">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Filter skills (e.g. Docker, VLAN)..."
                  aria-label="Filter technical skills"
                  className="w-full rounded-lg border border-line bg-card py-2 pr-3 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            {filteredSkillGroups.length === 0 ? (
              <div className="rounded-2xl border border-line bg-card py-12 text-center">
                <p className="text-sm text-ink-muted">
                  No skills matched &ldquo;{skillQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSkillQuery('');
                    setActiveGroup('all');
                  }}
                  className="mt-3 text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  Reset skill filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredSkillGroups.map((group) => (
                  <div
                    key={group.id}
                    className="card-surface rounded-2xl p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-secondary">
                          {renderCategoryIcon(group.icon)}
                        </div>
                        <div>
                          <p className="font-mono text-[11px] font-medium text-accent-cyan tabular-nums">
                            {group.code}
                          </p>
                          <h3 className="font-display text-lg font-semibold text-ink">
                            {group.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                      {group.description}
                    </p>

                    <ul className="mt-5 divide-y divide-line border-t border-line">
                      {group.items.map((item) => (
                        <li key={item.name} className="py-3 first:pt-3.5 last:pb-0">
                          <p className="text-sm font-medium text-ink">{item.name}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                            {item.focus}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090B] text-zinc-100 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-[#111114] px-4 py-3">
              <p className="font-mono text-xs text-zinc-400">
                erasmus@portfolio:~ — interactive bash simulator
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_COMMANDS.map((quickCmd) => (
                  <button
                    key={quickCmd}
                    type="button"
                    onClick={() => runCommand(quickCmd)}
                    className="rounded-md border border-zinc-700 bg-[#18181B] px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-accent hover:text-white cursor-pointer"
                  >
                    {quickCmd}
                  </button>
                ))}
              </div>
            </div>

            <div
              onClick={() => inputRef.current?.focus()}
              className="h-80 overflow-y-auto p-5 font-mono text-xs leading-relaxed"
            >
              {lines.map((line) => (
                <div key={line.id} className="mb-1.5 whitespace-pre-wrap break-words">
                  {line.type === 'input' ? (
                    <p>
                      <span className="text-[#06B6D4]">erasmus@ucu</span>
                      <span className="text-zinc-500">:~$ </span>
                      <span className="text-white">{line.text}</span>
                    </p>
                  ) : line.type === 'error' ? (
                    <p className="text-rose-400">{line.text}</p>
                  ) : (
                    <p className="text-zinc-300">{line.text}</p>
                  )}
                </div>
              ))}

              <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2">
                <label htmlFor="portfolio-cli-input" className="shrink-0">
                  <span className="text-[#06B6D4]">erasmus@ucu</span>
                  <span className="text-zinc-500">:~$</span>
                </label>
                <input
                  id="portfolio-cli-input"
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Type help, whoami, ls projects..."
                  className="w-full bg-transparent text-white placeholder:text-slate-600 focus:outline-none"
                />
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
