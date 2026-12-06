import { Cpu, Terminal } from 'lucide-react';
import { FormEvent, KeyboardEvent, useRef, useState } from 'react';
import { PROJECTS, SKILL_GROUPS } from '../data/portfolioData';
import { ProfileData, Project } from '../types/portfolio';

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

export function StackAndTerminalSection({
  profile,
  onSelectProject,
  onOpenResume,
  onSetTheme,
}: StackAndTerminalSectionProps) {
  const [mode, setMode] = useState<'matrix' | 'terminal'>('matrix');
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
        {
          type: 'output',
          text: [
            'Available commands:',
            '  whoami              Print profile summary & availability',
            '  ls projects         List all software, networking & homelab projects',
            '  open <project-id>   Open full project case study (e.g. open mamacare-health)',
            '  cat stack           Display all 8 technical skill categories',
            '  resume              Open CV summary modal',
            '  theme <light|dark>  Switch interface color theme',
            '  contact             Jump to contact section',
            '  clear               Clear terminal output',
          ].join('\n'),
        },
      ]);
      return;
    }

    if (cmd === 'whoami') {
      append([
        {
          type: 'output',
          text: `${profile.name} — ${profile.title}\nLocation: ${profile.location}\nStatus: ${profile.availability}\nEmail: ${profile.email}\nGitHub: ${profile.socials.github}\nLinkedIn: ${profile.socials.linkedin}`,
        },
      ]);
      return;
    }

    if (cmd === 'ls' && (!arg || arg === 'projects')) {
      const list = PROJECTS.map(
        (p) => `${p.id.padEnd(28, ' ')} ${p.status.padEnd(13, ' ')} ${p.category}`
      ).join('\n');
      append([
        {
          type: 'output',
          text: `ID                           STATUS        CATEGORY\n${list}\n\nTip: run "open <id>" to inspect details, responsibilities, and config snippets.`,
        },
      ]);
      return;
    }

    if (cmd === 'open') {
      const match = PROJECTS.find(
        (p) => p.id.toLowerCase() === arg || p.title.toLowerCase().includes(arg)
      );
      if (match && arg) {
        append([{ type: 'output', text: `Opening project details: ${match.title}...` }]);
        onSelectProject(match);
      } else {
        append([
          {
            type: 'error',
            text: `Project "${arg || ''}" not found. Run "ls projects" to list valid IDs.`,
          },
        ]);
      }
      return;
    }

    if (cmd === 'cat' && arg === 'stack') {
      const summary = SKILL_GROUPS.map(
        (g) => `${g.code}. ${g.title}: ${g.items.map((i) => `${i.name} (${i.level})`).join(', ')}`
      ).join('\n');
      append([{ type: 'output', text: summary }]);
      return;
    }

    if (cmd === 'resume') {
      append([{ type: 'output', text: 'Opening CV summary modal...' }]);
      onOpenResume();
      return;
    }

    if (cmd === 'theme') {
      if (arg === 'light' || arg === 'dark') {
        onSetTheme(arg);
        append([{ type: 'output', text: `Theme set to ${arg}.` }]);
      } else {
        append([{ type: 'error', text: 'Usage: theme light | theme dark' }]);
      }
      return;
    }

    if (cmd === 'contact') {
      append([{ type: 'output', text: 'Scrolling to contact form...' }]);
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    append([
      {
        type: 'error',
        text: `Command not found: "${trimmed}". Type "help" to list supported commands.`,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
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
    <section
      id="stack"
      className="border-t border-zinc-200 bg-zinc-100/50 py-20 dark:border-zinc-800 dark:bg-zinc-950/60"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
              Technical Skills
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              Organized capabilities across code, networks, Linux, and security.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Skills view mode"
            className="inline-flex items-center gap-1 self-start rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'matrix'}
              onClick={() => setMode('matrix')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'matrix'
                  ? 'bg-zinc-950 text-white dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skills Matrix (A–H)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'terminal'}
              onClick={() => {
                setMode('terminal');
                setTimeout(() => inputRef.current?.focus(), 50);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'terminal'
                  ? 'bg-zinc-950 text-white dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Shell</span>
            </button>
          </div>
        </div>

        {mode === 'matrix' ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                    {group.code}.
                  </span>
                  <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                    {group.title}
                  </h3>
                </div>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {group.description}
                </p>

                <div className="mt-5 divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {group.items.map((item) => (
                    <div key={item.name} className="flex items-baseline justify-between gap-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {item.focus}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-zinc-500 whitespace-nowrap shrink-0 dark:text-zinc-400">
                        {item.level}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090B] text-zinc-100 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-[#111114] px-4 py-3">
              <span className="font-mono text-xs text-zinc-400">
                erasmus@homelab — bash
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => runCommand(cmd)}
                    className="rounded border border-zinc-700 bg-zinc-800/80 px-2 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-[#3B82F6] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </div>

            <div
              onClick={() => inputRef.current?.focus()}
              className="max-h-96 min-h-[280px] overflow-y-auto p-5 font-mono text-xs leading-relaxed sm:text-[13px] cursor-text"
            >
              {lines.map((line) => (
                <div key={line.id} className="mb-2.5 whitespace-pre-wrap">
                  {line.type === 'input' ? (
                    <div className="flex items-center gap-2 text-zinc-100">
                      <span className="text-[#3B82F6]">$</span>
                      <span>{line.text}</span>
                    </div>
                  ) : line.type === 'error' ? (
                    <div className="text-rose-400">{line.text}</div>
                  ) : (
                    <div className="text-zinc-300">{line.text}</div>
                  )}
                </div>
              ))}

              <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2">
                <label htmlFor="portfolio-cli-input" className="text-[#3B82F6]">
                  $
                </label>
                <input
                  id="portfolio-cli-input"
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder='Type a command (e.g. "help" or "ls projects")...'
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none"
                />
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
