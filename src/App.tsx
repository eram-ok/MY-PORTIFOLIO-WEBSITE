import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ArticleModal } from './components/ArticleModal';
import { CertificationsSection } from './components/CertificationsSection';
import { CommandPalette } from './components/CommandPalette';
import { CvAccessModal } from './components/CvAccessModal';
import { ExperienceSection } from './components/ExperienceSection';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { OpenSourceSection } from './components/OpenSourceSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeModal } from './components/ResumeModal';
import { ServicesSection } from './components/ServicesSection';
import { StackAndTerminalSection } from './components/StackAndTerminalSection';
import { TestimonialsAndContact } from './components/TestimonialsAndContact';
import { WritingSection } from './components/WritingSection';
import { DEVELOPER_PROFILE } from './data/portfolioData';
import { Article, Project } from './types/portfolio';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('portfolio-theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  const profile = DEVELOPER_PROFILE;

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [cvAccessOpen, setCvAccessOpen] = useState(false);
  const [cvAccessTab, setCvAccessTab] = useState<'request' | 'owner'>('request');
  const [commandOpen, setCommandOpen] = useState(false);

  // Owner auth Bearer token held strictly in React memory (never persisted to storage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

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

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openCvModal = (tab: 'request' | 'owner' = 'request') => {
    setCvAccessTab(tab);
    setCvAccessOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#F4F4F5]">
      <Navbar profileName={profile.name} onContactClick={scrollToContact} />

      <main className="no-print">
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
          onSelectProject={setSelectedProject}
          onOpenResume={() => setResumeOpen(true)}
          onSetTheme={setTheme}
        />

        <ProjectsSection onSelectProject={setSelectedProject} />

        <CertificationsSection />

        <ExperienceSection
          onOpenResume={() => setResumeOpen(true)}
          onOpenCvAccess={() => openCvModal('request')}
        />

        <OpenSourceSection githubUrl={profile.socials.github} />

        <ServicesSection />

        <WritingSection onSelectArticle={setSelectedArticle} />

        <TestimonialsAndContact profile={profile} />
      </main>

      <footer className="no-print border-t border-zinc-200 bg-white py-10 dark:border-zinc-800 dark:bg-[#09090B]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              &copy; {new Date().getFullYear()} {profile.name}. All Rights Reserved. Built with React.
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Computer Science Student · Software Developer · Networking &amp; Cybersecurity Enthusiast
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {profile.socials.github && (
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                GitHub
              </a>
            )}
            {profile.socials.linkedin && (
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                LinkedIn
              </a>
            )}
            {profile.socials.instagram && (
              <a
                href={profile.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                Instagram
              </a>
            )}
            {profile.socials.x && (
              <a
                href={profile.socials.x}
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                X
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              className="hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Email
            </a>
            <button
              type="button"
              onClick={() => openCvModal('request')}
              className="hover:text-zinc-950 dark:hover:text-zinc-100 cursor-pointer"
            >
              Download CV
            </button>
            <button
              type="button"
              onClick={() => openCvModal('owner')}
              className="hover:text-zinc-950 dark:hover:text-zinc-100 cursor-pointer"
            >
              CV Approvals
            </button>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      <ResumeModal
        isOpen={resumeOpen}
        profile={profile}
        onRequestPdfDownload={() => openCvModal('request')}
        onClose={() => setResumeOpen(false)}
      />

      <CvAccessModal
        isOpen={cvAccessOpen}
        initialTab={cvAccessTab}
        profile={profile}
        ownerToken={ownerToken}
        onSetOwnerToken={setOwnerToken}
        onOpenFormattedCv={() => setResumeOpen(true)}
        onClose={() => setCvAccessOpen(false)}
      />

      <CommandPalette
        isOpen={commandOpen}
        theme={theme}
        profile={profile}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={toggleTheme}
        onSelectProject={setSelectedProject}
        onSelectArticle={setSelectedArticle}
        onOpenResume={() => setResumeOpen(true)}
        onOpenCvAccess={openCvModal}
      />
    </div>
  );
}
