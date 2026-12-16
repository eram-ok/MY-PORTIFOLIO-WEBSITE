import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SocialLinks } from '../types/portfolio';

interface FloatingActionsProps {
  socials: SocialLinks;
  onContactClick: () => void;
}

export function FloatingActions({ socials, onContactClick }: FloatingActionsProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      aria-label="Quick floating actions"
      className="no-print fixed right-4 bottom-4 z-30 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6"
    >
      {/* Subtle Desktop-Only Social Shortcuts */}
      <div className="hidden lg:flex flex-col gap-2">
        {socials.github && (
          <a
            href={socials.github}
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub Profile"
            aria-label="Open GitHub profile"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card/95 text-ink-muted shadow-md backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:text-ink"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {socials.linkedin && (
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            title="LinkedIn Profile"
            aria-label="Open LinkedIn profile"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card/95 text-ink-muted shadow-md backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:text-ink"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Floating Contact Button */}
      <button
        type="button"
        onClick={onContactClick}
        title="Contact Erasmus"
        aria-label="Jump to contact form"
        className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-white shadow-lg transition-all duration-150 hover:-translate-y-0.5 hover:bg-accent-hover cursor-pointer"
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Floating Back-to-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        title="Back to top"
        aria-label="Scroll back to top"
        tabIndex={showBackToTop ? 0 : -1}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-card/95 text-ink shadow-md backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:text-accent cursor-pointer ${
          showBackToTop
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
