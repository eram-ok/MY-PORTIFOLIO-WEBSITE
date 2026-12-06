import {
  ArrowDownRight,
  Command,
  Download,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  Terminal,
  Twitter,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProfileData } from '../types/portfolio';

interface HeroProps {
  profile: ProfileData;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenCvAccess: (tab?: 'request' | 'owner') => void;
}

export function Hero({
  profile,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenCvAccess,
}: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [profile.heroImage]);

  const socialItems = [
    { label: 'GitHub', href: profile.socials.github, icon: Github },
    { label: 'LinkedIn', href: profile.socials.linkedin, icon: Linkedin },
    { label: 'Instagram', href: profile.socials.instagram, icon: Instagram },
    { label: 'X', href: profile.socials.x, icon: Twitter },
    { label: 'Email', href: `mailto:${profile.email}`, icon: Mail },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  return (
    <section id="top" className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-12 lg:pt-16 lg:pb-14">
        {/* Balanced Split-Screen Hero with Compact Framed Portrait */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col justify-between gap-7 lg:col-span-8">
            <div>
              <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
                {profile.title}
              </p>

              <h1
                className="mt-3 font-display text-[clamp(2.2rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-zinc-950 dark:text-zinc-50"
                style={{ textWrap: 'balance' }}
              >
                {profile.headline}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {profile.bio}
              </p>

              {/* Unboxed Availability Indicator Line */}
              <p className="mt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {profile.availabilityItems.join(' · ')}
              </p>
            </div>

            <div className="space-y-5">
              {/* Primary Action Row */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#09090B]"
                >
                  <span>View My Projects</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => onOpenCvAccess('request')}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download My CV</span>
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Contact Me</span>
                </a>
              </div>

              {/* Visible Social Media Links */}
              <div
                aria-label="Social media profiles"
                className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1"
              >
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  const isMail = item.href.startsWith('mailto:');
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target={isMail ? undefined : '_blank'}
                      rel={isMail ? undefined : 'noreferrer'}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 transition-colors hover:text-[#2563EB] dark:text-zinc-300 dark:hover:text-[#3B82F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>

              {/* Workspace Utility Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <button
                  type="button"
                  onClick={() => onOpenCvAccess('owner')}
                  className="inline-flex items-center gap-1.5 font-medium text-zinc-700 transition-colors hover:text-[#2563EB] dark:text-zinc-300 dark:hover:text-[#3B82F6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CV Approvals</span>
                </button>

                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                  ·
                </span>

                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="inline-flex items-center gap-1.5 font-medium text-zinc-700 transition-colors hover:text-[#2563EB] dark:text-zinc-300 dark:hover:text-[#3B82F6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Command className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Search &amp; Menu</span>
                  <kbd className="ml-1 rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    ⌘K
                  </kbd>
                </button>

                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                  ·
                </span>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-1.5 font-medium text-zinc-700 transition-colors hover:text-[#2563EB] dark:text-zinc-300 dark:hover:text-[#3B82F6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Modestly Sized Framed Profile Card */}
          <div className="lg:col-span-4 lg:pt-8 flex justify-start lg:justify-end">
            <div className="w-full max-w-[300px] rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="mx-auto aspect-[4/4.5] w-44 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 sm:w-48 dark:border-zinc-800 dark:bg-zinc-950">
                {!imgFailed ? (
                  <img
                    src={profile.heroImage}
                    alt={`Portrait of ${profile.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-zinc-950 p-4 text-center text-zinc-300">
                    <Terminal className="h-8 w-8 text-[#3B82F6]" />
                    <p className="mt-2 font-display text-sm font-medium text-white">
                      {profile.name}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-center dark:border-zinc-800">
                <p className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {profile.name}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  B.Sc. Computer Science · UCU
                </p>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {profile.location}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-zinc-200 pt-8 md:grid-cols-4 dark:border-zinc-800">
          {profile.heroMetrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:text-3xl dark:text-zinc-50">
                {metric.value}
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Editorial Marquee Ribbon Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-t border-zinc-200 bg-zinc-100/70 py-2.5 text-xs font-medium tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
      >
        <div className="animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              <span>Full-Stack Development (React &amp; Express)</span>
              <span>·</span>
              <span>Linux Administration &amp; Homelab Infrastructure</span>
              <span>·</span>
              <span>Cisco Networking &amp; VLAN Topologies</span>
              <span>·</span>
              <span>Cybersecurity &amp; DNS Filtering</span>
              <span>·</span>
              <span>IT Support &amp; Diagnostics</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
