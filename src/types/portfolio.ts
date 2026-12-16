export type ProjectCategory =
  | 'All'
  | 'Web Development'
  | 'Backend Development'
  | 'Networking'
  | 'Cybersecurity'
  | 'Linux & Infrastructure'
  | 'Other';

export type ProjectStatus = 'Completed' | 'In Progress' | 'Experimental';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption: string;
}

export interface Project {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  secondaryCategories?: Exclude<ProjectCategory, 'All'>[];
  status: ProjectStatus;
  year: string;
  lastUpdated: string;
  summary: string;
  role: string;
  stack: string[];
  image?: string;
  imageAlt?: string;
  gallery?: ProjectGalleryItem[];
  featured?: boolean;
  repoUrl: string;
  liveUrl?: string;
  problem: string;
  solution: string;
  responsibilities: string[];
  features: string[];
  plannedFeatures?: string[];
  challenges: string;
  learnings: string;
  impact: ProjectMetric[];
  codeLanguage: string;
  codeFilename: string;
  codeSnippet: string;
  architectureSteps: string[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  type: 'Training & Support' | 'Leadership & Community' | 'Academic & Lab';
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface EducationItem {
  id: string;
  period: string;
  institution: string;
  credential: string;
  detail: string;
  coursework?: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  status: 'Completed' | 'In Progress' | 'Academic Standing';
  credentialId?: string;
  verificationUrl?: string;
  note?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string;
}

export interface RefereeItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  phone: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  code?: {
    language: string;
    filename: string;
    content: string;
  };
}

export interface Article {
  id: string;
  title: string;
  topic: 'Networking' | 'Linux & Systems' | 'Cybersecurity' | 'Software Development';
  publishedAt: string;
  lastUpdated: string;
  readTime: string;
  excerpt: string;
  sections: ArticleSection[];
}

export interface SkillGroup {
  id: string;
  code: string;
  title: string;
  icon:
    | 'code'
    | 'layout'
    | 'server'
    | 'database'
    | 'network'
    | 'shield'
    | 'terminal'
    | 'container';
  description: string;
  items: {
    name: string;
    focus: string;
  }[];
}

export interface GitHubRepoItem {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  topics: string[];
}

export interface GitHubProfileSummary {
  login: string;
  name: string | null;
  bio: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  htmlUrl: string;
}

export interface OpenSourceLabFallback {
  name: string;
  language: string;
  repoUrl: string;
  installCmd: string;
  description: string;
  highlights: string;
  status: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  instagram: string;
  x: string;
}

export interface ProfileData {
  name: string;
  title: string;
  headline: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  availability: string;
  availabilityItems: string[];
  heroImage: string;
  lastUpdated: string;
  socials: SocialLinks;
  heroMetrics: { value: string; numericValue?: number; suffix?: string; decimals?: number; label: string }[];
}

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  landing_path?: string;
}
