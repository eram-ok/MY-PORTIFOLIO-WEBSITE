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
import { useEffect, useRef, useState } from 'react';
import { ProfileData } from '../types/portfolio';

interface HeroProps {
  profile: ProfileData;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenCvAccess: (tab?: 'request' | 'owner') => void;
}

function AnimatedStatValue({
  metric,
}: {
  metric: ProfileData['heroMetrics'][number];
}) {
  const [display, setDisplay] = useState(metric.value);

  useEffect(() => {
    if (typeof metric.numericValue !== 'number') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(metric.value);
      return;
    }

    const target = metric.numericValue;
    const decimals = metric.decimals ?? 0;
    const suffix = metric.suffix ?? '';
    const duration = 650;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      setDisplay(`${current.toFixed(decimals)}${suffix}`);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(metric.value);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [metric]);

  return <>{display}</>;
}

export function Hero({
  profile,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenCvAccess,
}: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setImgFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [profile.heroImage]);

  const socialItems = [
    { label: 'GitHub', href: profile.socials.github, icon: Github },
    { label: 'LinkedIn', href: profile.socials.linkedin, icon: Linkedin },
    { label: 'Instagram', href: profile.socials.instagram, icon: Instagram },
    { label: 'X', href: profile.socials.x, icon: Twitter },
    { label: 'Email', href: `mailto:${profile.email}`, icon: Mail },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      {/* Subtle Technical Grid Background */}
      <div
        aria-hidden="true"
        className="hero-grid-bg pointer-events-none absolute inset-0 opacity-60 dark:opacity-50"
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-12 lg:pt-16 lg:pb-14">
        {/* Balanced Split-Screen Hero with Compact Framed Portrait */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col justify-between gap-7 lg:col-span-8">
            <div>
              <p className="text-sm font-medium text-accent">{profile.title}</p>

              <h1
                className="mt-3 font-display text-[clamp(2.25rem,4.1vw,3.45rem)] font-semibold leading-[1.08] tracking-tight text-ink"
                style={{ textWrap: 'balance' }}
              >
                {profile.headline}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
                {profile.bio}
              </p>

              {/* Clean Unboxed Availability Line */}
              <p className="mt-4 text-xs font-medium text-ink-muted">
                {profile.availabilityItems.join(' · ')}
              </p>
            </div>

            <div className="space-y-5">
              {/* Primary Action Row */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <span>View Projects</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => onOpenCvAccess('request')}
                  className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-card px-4 py-2.5 text-sm font-medium text-ink transition-all duration-150 hover:bg-surface-secondary active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV</span>
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-card px-4 py-2.5 text-sm font-medium text-ink transition-all duration-150 hover:bg-surface-secondary active:scale-[0.98] whitespace-nowrap shrink-0"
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
                      rel={isMail ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-accent whitespace-nowrap shrink-0 rounded-sm"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>

              {/* Workspace Utility Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-xs text-ink-muted">
                <button
                  type="button"
                  onClick={() => onOpenCvAccess('owner')}
                  title="Open passcode-protected CV Approval Portal"
                  className="inline-flex items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-accent whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CV Approvals</span>
                </button>

                <span aria-hidden="true" className="text-line-strong">
                  ·
                </span>

                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  title="Search projects, skills, and articles (Ctrl+K / Cmd+K)"
                  className="inline-flex items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-accent whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Command className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Search Portfolio</span>
                  <kbd className="ml-1 rounded border border-line bg-surface-secondary px-1.5 py-0.5 font-mono text-[11px] text-ink-secondary">
                    ⌘K
                  </kbd>
                </button>

                <span aria-hidden="true" className="text-line-strong">
                  ·
                </span>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="inline-flex items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-accent whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Modestly Sized Framed Profile Card */}
          <div className="flex justify-start lg:col-span-4 lg:justify-end lg:pt-8">
            <div className="card-surface w-full max-w-[300px] rounded-2xl p-5">
              <div className="relative mx-auto aspect-[4/4.5] w-44 overflow-hidden rounded-xl border border-line bg-surface-secondary sm:w-48">
                {!imgFailed ? (
                  <>
                    {!imgLoaded && (
                      <div
                        aria-hidden="true"
                        className="skeleton-shimmer absolute inset-0"
                      />
                    )}
                    <img
                      ref={imgRef}
                      src={profile.heroImage}
                      alt={`Portrait of ${profile.name}`}
                      referrerPolicy="no-referrer"
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgFailed(true)}
                      className="relative z-10 h-full w-full object-cover object-top"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#09090B] p-4 text-center text-zinc-300">
                    <Terminal className="h-8 w-8 text-accent" />
                    <p className="mt-2 font-display text-sm font-medium text-white">
                      {profile.name}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-center">
                <p className="font-display text-base font-semibold text-ink">
                  {profile.name}
                </p>
                <p className="text-xs text-ink-secondary">B.Sc. Computer Science · UCU</p>
                <p className="font-mono text-xs text-ink-muted">{profile.location}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Verifiable Proof Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-8 md:grid-cols-4">
          {profile.heroMetrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-3xl">
                <AnimatedStatValue metric={metric} />
              </p>
              <p className="mt-1 text-sm text-ink-muted">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Editorial Marquee Ribbon Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-t border-line bg-surface-secondary/70 py-2.5 text-xs font-medium tracking-wide text-ink-muted"
      >
        <div className="animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              <span>Full-Stack Development (React, TypeScript &amp; Express)</span>
              <span>·</span>
              <span>Linux Administration &amp; Docker Infrastructure</span>
              <span>·</span>
              <span>Cisco Networking &amp; VLAN Segmentation</span>
              <span>·</span>
              <span>Cybersecurity, DNS Filtering &amp; Hardening</span>
              <span>·</span>
              <span>IT Support &amp; Systems Diagnostics</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
