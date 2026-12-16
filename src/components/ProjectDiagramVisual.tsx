import { Project } from '../types/portfolio';

export function ProjectDiagramVisual({
  project,
  heightClass = 'h-52',
}: {
  project: Project;
  heightClass?: string;
}) {
  if (project.id === 'ucu-student-task-tracker') {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col justify-between bg-[#09090B] p-5 text-slate-200`}
      >
        <div className="flex items-center justify-between font-mono text-xs text-slate-400">
          <span>Coursework Deadline Planner</span>
          <span className="text-[#06B6D4]">React · TypeScript</span>
        </div>
        <div className="space-y-2 rounded-lg border border-zinc-800 bg-[#141418] p-3 font-mono text-[11px]">
          <div className="flex items-center justify-between text-slate-100">
            <span>CSC2104 · Computer Networks Lab</span>
            <span className="text-[#3B82F6]">Due in 2d</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>CSC2101 · Data Structures Assignment</span>
            <span className="text-[#06B6D4]">In Progress</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>CSC2103 · Operating Systems Report</span>
            <span className="text-emerald-400">Submitted</span>
          </div>
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] text-slate-500">
          <span>Module Grouping &amp; Urgency Sort</span>
          <span>Completed</span>
        </div>
      </div>
    );
  }

  if (project.id === 'lan-subnet-calculator-cli') {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col justify-between bg-[#09090B] p-5 text-slate-200`}
      >
        <div className="flex items-center justify-between font-mono text-xs text-slate-400">
          <span>VLSM Subnet Planner CLI</span>
          <span className="text-[#3B82F6]">Python · CIDR</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-lg border border-zinc-800 bg-[#141418] p-2.5">
            <p className="font-mono text-sm font-semibold text-white tabular-nums">/26</p>
            <p className="mt-0.5 text-[11px] text-slate-400">62 Hosts</p>
          </div>
          <div className="rounded-lg border border-blue-500/40 bg-[#141418] p-2.5">
            <p className="font-mono text-sm font-semibold text-[#3B82F6] tabular-nums">/27</p>
            <p className="mt-0.5 text-[11px] text-slate-400">30 Hosts</p>
          </div>
          <div className="rounded-lg border border-cyan-500/40 bg-[#141418] p-2.5">
            <p className="font-mono text-sm font-semibold text-[#06B6D4] tabular-nums">/30</p>
            <p className="mt-0.5 text-[11px] text-slate-400">P2P Link</p>
          </div>
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] text-slate-500">
          <span>Wildcard Mask Output</span>
          <span>0 Overlap Errors</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex ${heightClass} w-full flex-col justify-between bg-[#09090B] p-5 text-slate-200`}
    >
      <div className="flex items-center justify-between font-mono text-xs text-slate-400">
        <span className="truncate pr-2">{project.title}</span>
        <span className="text-[#06B6D4] shrink-0">{project.category}</span>
      </div>
      <svg viewBox="0 0 360 92" className="h-22 w-full" aria-hidden="true">
        <rect x="8" y="20" width="96" height="52" rx="8" fill="#141418" stroke="#3F3F46" />
        <text x="56" y="43" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="monospace">
          Local DNS
        </text>
        <text x="56" y="59" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
          *.home.arpa
        </text>

        <line x1="104" y1="46" x2="134" y2="46" stroke="#3B82F6" strokeWidth="2" />
        <rect x="134" y="20" width="94" height="52" rx="8" fill="#141418" stroke="#3B82F6" />
        <text x="181" y="43" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="monospace">
          Caddy TLS
        </text>
        <text x="181" y="59" textAnchor="middle" fill="#3B82F6" fontSize="9" fontFamily="monospace">
          Reverse Proxy
        </text>

        <line x1="228" y1="46" x2="258" y2="46" stroke="#06B6D4" strokeWidth="2" />
        <rect x="258" y="20" width="94" height="52" rx="8" fill="#141418" stroke="#3F3F46" />
        <text x="305" y="43" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="monospace">
          Services
        </text>
        <text x="305" y="59" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
          Docker Bridge
        </text>
      </svg>
      <div className="flex items-center justify-between font-mono text-[11px] text-slate-500">
        <span>{project.stack.slice(0, 3).join(' · ')}</span>
        <span>{project.status}</span>
      </div>
    </div>
  );
}
