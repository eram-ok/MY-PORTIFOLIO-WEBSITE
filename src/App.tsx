import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CertificationsSection } from './components/CertificationsSection';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ExperienceSection } from './components/ExperienceSection';
import { FaqSection } from './components/FaqSection';
import { FloatingActions } from './components/FloatingActions';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { OpenSourceSection } from './components/OpenSourceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { StackAndTerminalSection } from './components/StackAndTerminalSection';
import { TestimonialsAndContact } from './components/TestimonialsAndContact';
import { ToastContainer, ToastItem } from './components/ToastContainer';
import { WritingSection } from './components/WritingSection';
import { ARTICLES, DEVELOPER_PROFILE, PROJECTS } from './data/portfolioData';
import { useRouter } from './hooks/useRouter';
import { Article, Project } from './types/portfolio';
import { captureUtmIfConsented } from './utils/consent';
import { applySeoMetadata } from './utils/seo';

const ProjectDetailPage = lazy(() =>
  import('./components/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ArticleDetailPage = lazy(() =>
  import('./components/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const ResumeModal = lazy(() =>
  import('./components/ResumeModal').then((m) => ({ default: m.ResumeModal }))
);
const CvAccessModal = lazy(() =>
  import('./components/CvAccessModal').then((m) => ({ default: m.CvAccessModal }))
);
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);

function RouteSkeletonFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-20" aria-label="Loading page">
      <div className="skeleton-shimmer h-5 w-48 rounded" />
      <div className="skeleton-shimmer h-10 w-3/4 rounded-lg" />
      <div className="skeleton-shimmer h-64 w-full rounded-2xl" />
    </div>
  );
}

const HOME_SECTION_IDS = [
  'about',
  'stack',
  'work',
  'certifications',
  'experience',
  'open-source',
  'services',
  'writing',
  'faq',
  'contact',
];

export default function App() {
  const { route, navigate } = useRouter();
  const profile = DEVELOPER_PROFILE;

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('portfolio-theme');
        if (saved === 'light' || saved === 'dark') return saved;
      } catch {
        // Ignore storage SecurityError in restricted/sandboxed iframes
      }
      try {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } catch {
        return 'dark';
      }
    }
    return 'dark';
  });

  const [activeSection, setActiveSection] = useState<string>('');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [cvAccessOpen, setCvAccessOpen] = useState(false);
  const [cvAccessTab, setCvAccessTab] = useState<'request' | 'owner'>('request');
  const [commandOpen, setCommandOpen] = useState(false);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastCounter = useRef(1);

  // Owner auth Bearer token held strictly in React memory (never persisted to storage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);

  const pushToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'info') => {
      const id = toastCounter.current++;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Theme sync + OS preference listener (only when user hasn't manually saved a preference)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Capture UTM attribution on initial landing ONLY if visitor consented to analytics cookies
  useEffect(() => {
    captureUtmIfConsented();
  }, []);

  // Global keyboard shortcut Ctrl+K / Cmd+K for full-site search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Active section scroll-spy on homepage
  useEffect(() => {
    if (route.type !== 'home' || typeof IntersectionObserver === 'undefined') {
      setActiveSection('');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0.05 }
    );

    HOME_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [route.type]);

  const activeProject = useMemo(
    () => (route.type === 'project' ? PROJECTS.find((p) => p.id === route.id) ?? null : null),
    [route]
  );

  const activeArticle = useMemo(
    () => (route.type === 'article' ? ARTICLES.find((a) => a.id === route.id) ?? null : null),
    [route]
  );

  // Dynamic SEO metadata per route
  useEffect(() => {
    if (route.type === 'project' && activeProject) {
      applySeoMetadata({
        title: `${activeProject.title} — ${profile.name}`,
        description: activeProject.summary,
        path: `/projects/${activeProject.id}`,
        image: activeProject.image,
        type: 'article',
      });
    } else if (route.type === 'article' && activeArticle) {
      applySeoMetadata({
        title: `${activeArticle.title} — ${profile.name}`,
        description: activeArticle.excerpt,
        path: `/articles/${activeArticle.id}`,
        type: 'article',
      });
    } else if (
      route.type === 'not-found' ||
      (route.type === 'project' && !activeProject) ||
      (route.type === 'article' && !activeArticle)
    ) {
      applySeoMetadata({
        title: `Page Not Found (404) — ${profile.name}`,
        description: `The requested page could not be found on ${profile.name}'s portfolio.`,
        path: route.type === 'not-found' ? route.path : undefined,
      });
    } else {
      applySeoMetadata({
        title: `${profile.name} — Software Developer, Networking & Cybersecurity Portfolio`,
        description: profile.bio,
        path: '/',
      });
    }
  }, [route, activeProject, activeArticle, profile]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      pushToast(`Switched to ${next} theme`, 'info');
      return next;
    });
  }, [pushToast]);

  const handleNavigateHome = useCallback(
    (hash?: string) => {
      navigate('/', hash);
    },
    [navigate]
  );

  const handleSelectProject = useCallback(
    (project: Project) => {
      navigate(`/projects/${encodeURIComponent(project.id)}`);
    },
    [navigate]
  );

  const handleSelectArticle = useCallback(
    (article: Article) => {
      navigate(`/articles/${encodeURIComponent(article.id)}`);
    },
    [navigate]
  );

  const scrollToContact = useCallback(() => {
    navigate('/', '#contact');
  }, [navigate]);

  const openCvModal = useCallback((tab: 'request' | 'owner' = 'request') => {
    setCvAccessTab(tab);
    setCvAccessOpen(true);
  }, []);

  const isNotFound =
    route.type === 'not-found' ||
    (route.type === 'project' && !activeProject) ||
    (route.type === 'article' && !activeArticle);

  const notFoundPath =
    route.type === 'not-found'
      ? route.path
      : route.type === 'project'
      ? `/projects/${route.id}`
      : route.type === 'article'
      ? `/articles/${route.id}`
      : '/';

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Skip-to-content accessibility link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar
        profileName={profile.name}
        activeSection={activeSection}
        isHome={route.type === 'home'}
        onNavigateHome={handleNavigateHome}
        onContactClick={scrollToContact}
      />

      <main id="main-content" className="no-print">
        {route.type === 'home' ? (
          <>
            <Hero
              profile={profile}
              theme={theme}
              onToggleTheme={toggleTheme}
              onOpenCommandPalette={() => setCommandOpen(true)}
              onOpenCvAccess={openCvModal}
            />

            <AboutSection />

            <StackAndTerminalSection
              profile={profile}
              onSelectProject={handleSelectProject}
              onOpenResume={() => setResumeOpen(true)}
              onSetTheme={setTheme}
            />

            <ProjectsSection onSelectProject={handleSelectProject} />

            <CertificationsSection />

            <ExperienceSection
              onOpenResume={() => setResumeOpen(true)}
              onOpenCvAccess={() => openCvModal('request')}
            />

            <OpenSourceSection githubUrl={profile.socials.github} onToast={pushToast} />

            <ServicesSection />

            <WritingSection onSelectArticle={handleSelectArticle} />

            <FaqSection />

            <TestimonialsAndContact profile={profile} onToast={pushToast} />
          </>
        ) : (
          <Suspense fallback={<RouteSkeletonFallback />}>
            {route.type === 'project' && activeProject ? (
              <ProjectDetailPage
                project={activeProject}
                onNavigateHome={handleNavigateHome}
                onSelectProject={handleSelectProject}
                onToast={pushToast}
              />
            ) : route.type === 'article' && activeArticle ? (
              <ArticleDetailPage
                article={activeArticle}
                onNavigateHome={handleNavigateHome}
                onSelectArticle={handleSelectArticle}
                onToast={pushToast}
              />
            ) : isNotFound ? (
              <NotFoundPage
                path={notFoundPath}
                onNavigateHome={handleNavigateHome}
                onOpenSearch={() => setCommandOpen(true)}
              />
            ) : null}
          </Suspense>
        )}
      </main>

      <footer className="no-print border-t border-line bg-card py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-ink">
              &copy; {new Date().getFullYear()} {profile.name}. All Rights Reserved.
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Computer Science Student · Software Developer · Networking &amp; Cybersecurity Enthusiast · Updated {profile.lastUpdated}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-ink-secondary">
            {profile.socials.github && (
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-accent"
              >
                GitHub
              </a>
            )}
            {profile.socials.linkedin && (
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-accent"
              >
                LinkedIn
              </a>
            )}
            {profile.socials.instagram && (
              <a
                href={profile.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-accent"
              >
                Instagram
              </a>
            )}
            {profile.socials.x && (
              <a
                href={profile.socials.x}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-accent"
              >
                X
              </a>
            )}
            <a href={`mailto:${profile.email}`} className="transition-colors hover:text-accent">
              Email
            </a>
            <button
              type="button"
              onClick={() => openCvModal('request')}
              className="transition-colors hover:text-accent cursor-pointer"
            >
              Download CV
            </button>
            <button
              type="button"
              onClick={() => openCvModal('owner')}
              className="transition-colors hover:text-accent cursor-pointer"
            >
              CV Approvals
            </button>
            <button
              type="button"
              onClick={() => setCookieSettingsOpen(true)}
              className="transition-colors hover:text-accent cursor-pointer"
            >
              Privacy &amp; Cookies
            </button>
          </div>
        </div>
      </footer>

      <FloatingActions socials={profile.socials} onContactClick={scrollToContact} />

      <CookieConsentBanner
        forceOpenSettings={cookieSettingsOpen}
        onCloseSettings={() => setCookieSettingsOpen(false)}
        onPreferencesChange={(prefs) => {
          pushToast(
            prefs.analytics
              ? 'Cookie preferences saved (analytics enabled).'
              : 'Cookie preferences saved (essential only).',
            'info'
          );
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <Suspense fallback={null}>
        {resumeOpen && (
          <ResumeModal
            isOpen={resumeOpen}
            profile={profile}
            onRequestPdfDownload={() => openCvModal('request')}
            onToast={pushToast}
            onClose={() => setResumeOpen(false)}
          />
        )}

        {cvAccessOpen && (
          <CvAccessModal
            isOpen={cvAccessOpen}
            initialTab={cvAccessTab}
            profile={profile}
            ownerToken={ownerToken}
            onSetOwnerToken={setOwnerToken}
            onOpenFormattedCv={() => setResumeOpen(true)}
            onToast={pushToast}
            onClose={() => setCvAccessOpen(false)}
          />
        )}

        {commandOpen && (
          <CommandPalette
            isOpen={commandOpen}
            theme={theme}
            profile={profile}
            onClose={() => setCommandOpen(false)}
            onToggleTheme={toggleTheme}
            onNavigateHome={handleNavigateHome}
            onSelectProject={handleSelectProject}
            onSelectArticle={handleSelectArticle}
            onOpenResume={() => setResumeOpen(true)}
            onOpenCvAccess={openCvModal}
            onToast={pushToast}
          />
        )}
      </Suspense>
    </div>
  );
}
