export type ProjectCategory =
  | 'All'
  | 'Full-Stack'
  | 'Networking'
  | 'Linux & Systems'
  | 'Self-Hosted';

export type ProjectStatus = 'Completed' | 'In Progress' | 'Experimental';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  status: ProjectStatus;
  year: string;
  summary: string;
  role: string;
  stack: string[];
  image?: string;
  imageAlt?: string;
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
  status: 'Completed' | 'In Progress' | 'Student Benefit';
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

export interface ArticleSection {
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
  readTime: string;
  excerpt: string;
  sections: ArticleSection[];
}

export interface SkillGroup {
  code: string;
  title: string;
  description: string;
  items: {
    name: string;
    level: 'Proficient' | 'Intermediate' | 'Familiar' | 'Beginner';
    focus: string;
  }[];
}

export interface OpenSourcePackage {
  name: string;
  language: string;
  registry: 'github' | 'cisco-lab' | 'linux-lab';
  repoUrl: string;
  installCmd: string;
  description: string;
  highlights: string;
  status: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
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
  resumePdfDataUrl?: string;
  resumeFileName?: string;
  socials: SocialLinks;
  heroMetrics: { value: string; label: string }[];
}
