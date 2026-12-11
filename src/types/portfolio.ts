export type ThemeMode = 'dark' | 'light';

export type ProjectCategory = 'All' | 'AI & ML' | 'Full-Stack' | 'Mobile & IoT';

export type SocialPlatformId =
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'twitter'
  | 'youtube'
  | 'facebook'
  | 'discord'
  | 'telegram'
  | 'whatsapp'
  | 'email'
  | 'blog'
  | 'leetcode'
  | 'hackerrank'
  | 'codeforces'
  | 'geeksforgeeks';

export interface SocialLinkItem {
  id: SocialPlatformId;
  name: string;
  handle: string;
  url: string;
  category: 'Code & Build' | 'Competitive Programming' | 'Social & Direct';
  available?: boolean;
}

export interface ProfileData {
  name: string;
  headline: string;
  roles: string[];
  heroSummary: string;
  location: string;
  email: string;
  avatarUrl: string;
  aboutIntro: string;
  aboutDetails: {
    interests: string;
    philosophy: string;
    goals: string;
    passion: string;
  };
  focusHighlights: {
    label: string;
    value: string;
  }[];
}

export interface SkillItem {
  name: string;
  focusTag: string;
  progressPct: number;
  projectContext?: string;
}

export interface PlannedSkillItem {
  name: string;
  roadmapArea: string;
  statusLabel: 'Planned (Future)' | string;
  progressPct?: number;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: SkillItem[];
}

export type ProjectStatus = 'Completed' | 'In Progress';
export type ProjectVisibility = 'public' | 'private';

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  architectureNotes: string[];
  category: Exclude<ProjectCategory, 'All'>;
  status: ProjectStatus;
  visibility: ProjectVisibility;
  technologies: string[];
  imageUrl: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  year: string;
  role: string;
}

export type TimelineCategory =
  | 'Experience'
  | 'Internship'
  | 'Hackathon'
  | 'Certification'
  | 'Academic'
  | 'Open Source';

export type TimelineStatus =
  | 'Current'
  | 'Completed'
  | 'Participant'
  | 'In Progress'
  | 'Currently Building';

export interface TimelineSubItem {
  name: string;
  description: string;
  statusBadge?: TimelineStatus;
  url?: string;
}

export interface TimelineMetric {
  label: string;
  value: string;
  prominent?: boolean;
}

export interface CertificateAttachment {
  fileName: string;
  mimeType: string;
  dataUrl: string;
}

export interface TimelineEntry {
  id: string;
  title: string;
  organization: string;
  location?: string;
  period: string;
  category: TimelineCategory;
  statusBadge?: TimelineStatus;
  description: string;
  highlights: string[];
  subItems?: TimelineSubItem[];
  metrics?: TimelineMetric[];
  repositoryUrl?: string;
  credentialId?: string;
  verificationUrl?: string;
  certificateFile?: CertificateAttachment;
  editableNote?: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  field: string;
  college: string;
  collegeUrl?: string;
  university: string;
  graduationYear: string;
  location: string;
  coursework: string[];
  achievements: string[];
}

export type ArticleStatus = 'published' | 'draft';

export interface ArticleCodeSnippet {
  title: string;
  language: string;
  code: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  status: ArticleStatus;
  author: string;
  publishedAt: string;
  readTime: string;
  coverImageUrl?: string;
  tags: string[];
  introduction: string;
  content: string[];
  technicalExplanations: string[];
  codeSnippets?: ArticleCodeSnippet[];
  lessonsLearned: string[];
  conclusion: string;
}

export interface PortfolioConfig {
  profile: ProfileData;
  skillCategories: SkillCategory[];
  plannedSkills: PlannedSkillItem[];
  projects: ProjectItem[];
  timeline: TimelineEntry[];
  education: EducationEntry[];
  socialLinks: SocialLinkItem[];
  blogPosts: BlogPost[];
}

export type PaidServiceId =
  | 'website-design-development'
  | 'android-app-development'
  | 'ai-tools-agents';

export type ServiceId = PaidServiceId | 'free-consultation-guidance';

export type GuidanceTopic =
  | 'Website Development'
  | 'Android App Development'
  | 'AI Tools & AI Agents'
  | 'General Technology Guidance'
  | 'Other';

export interface ServiceOffering {
  id: ServiceId;
  code: string;
  title: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  startingPrice: string;
  isFree?: boolean;
  features: string[];
  technologies: string[];
  deliverables: string[];
  processSummary: string[];
  estimatedTimeline: string;
  scopeNote?: string;
}

export interface WorkingProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface WhyChooseMeItem {
  id: string;
  title: string;
  description: string;
}

export interface ProjectInquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  serviceId: PaidServiceId;
  projectTitle: string;
  requirements: string;
  budget: string;
  timeline: string;
  additionalInfo: string;
  website?: string;
}

export interface FreeConsultationPayload {
  fullName: string;
  contact: string;
  ideaQuestion: string;
  guidanceType: GuidanceTopic;
  website?: string;
}
