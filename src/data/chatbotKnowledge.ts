import type { PortfolioConfig, SocialLinkItem } from '../types/portfolio';
import { DEFAULT_PORTFOLIO_DATA } from './portfolioData';
import {
  BUDGET_OPTIONS,
  PAID_SERVICES,
  SERVICES_CATALOG,
  TIMELINE_OPTIONS,
  WHY_CHOOSE_ME_ITEMS,
  WORKING_PROCESS_STEPS,
} from './servicesData';
import { isAvailableSocialLink, sanitizeExternalUrl } from '../utils/contactValidation';
import { UPDATED_RESUME_PDF_PATH } from '../utils/pdfGenerator';

export type KnowledgeCategory =
  | 'meta'
  | 'personal'
  | 'education'
  | 'skills'
  | 'projects'
  | 'services'
  | 'pricing'
  | 'achievements'
  | 'writing'
  | 'contact';

export interface ChatbotActionLink {
  label: string;
  kind: 'external' | 'local' | 'section' | 'action';
  target: string;
}

export interface KnowledgeEntry {
  id: string;
  category: KnowledgeCategory;
  title: string;
  exactPhrases: string[];
  phrases: string[];
  keywords: string[];
  answerParagraphs: string[];
  bullets?: string[];
  followUps: string[];
  links?: ChatbotActionLink[];
}

export const CHATBOT_IDENTITY = {
  name: 'Portfolio Assistant',
  subtitle: 'Ask me about Sangamesh',
  footerText: 'Powered by Portfolio Knowledge Base',
} as const;

export const CHATBOT_WELCOME_MESSAGE =
  "Hey there! 👋 Welcome to Sangamesh's portfolio. I'm his Portfolio Assistant. I can help you explore his skills, projects, services, achievements and professional background. What would you like to know?";

export const CHATBOT_FALLBACK_MESSAGE =
  "I'm sorry, I don't have specific information about that yet. You can explore the portfolio sections or contact Sangamesh directly for more details.";

export const STARTER_SUGGESTED_QUESTIONS: string[] = [
  'Who is Sangamesh?',
  'What are his technical skills?',
  'Show me his projects.',
  'What services does he offer?',
  'Is he available for freelance projects?',
  'How can I contact him?',
];

export const FALLBACK_SUGGESTIONS: string[] = [
  'Who is Sangamesh?',
  'Show me his projects.',
  'What services does he offer?',
  'How can I contact him?',
];

function safeExternalLink(label: string, url?: string): ChatbotActionLink | null {
  if (!url) return null;
  const cleaned = sanitizeExternalUrl(url);
  if (cleaned === '#') return null;
  return { label, kind: 'external', target: cleaned };
}

function secLink(label: string, target: string): ChatbotActionLink {
  return { label, kind: 'section', target };
}

function actLink(label: string, target: string): ChatbotActionLink {
  return { label, kind: 'action', target };
}

function locLink(label: string, target: string): ChatbotActionLink {
  return { label, kind: 'local', target };
}

function findSocialUrl(socialLinks: SocialLinkItem[], id: SocialLinkItem['id']): string | null {
  const found = socialLinks.find((item) => item.id === id && isAvailableSocialLink(item));
  if (!found) return null;
  const safe = sanitizeExternalUrl(found.url);
  return safe === '#' ? null : safe;
}

export function buildChatbotKnowledge(
  config: PortfolioConfig = DEFAULT_PORTFOLIO_DATA
): KnowledgeEntry[] {
  const { profile, skillCategories, projects, timeline, education, socialLinks, blogPosts } =
    config;

  const primaryEdu = education[0];
  const githubUrl = findSocialUrl(socialLinks, 'github');
  const linkedinUrl = findSocialUrl(socialLinks, 'linkedin');
  const instagramUrl = findSocialUrl(socialLinks, 'instagram');
  const whatsappUrl = findSocialUrl(socialLinks, 'whatsapp');
  const leetcodeUrl = findSocialUrl(socialLinks, 'leetcode');
  const hackerrankUrl = findSocialUrl(socialLinks, 'hackerrank');

  const publishedPosts = blogPosts.filter((post) => post.status !== 'draft');
  const hackathons = timeline.filter((t) => t.category === 'Hackathon');
  const experiences = timeline.filter((t) => t.category === 'Experience');
  const academicEntries = timeline.filter((t) => t.category === 'Academic');
  const openSourceEntries = timeline.filter((t) => t.category === 'Open Source');
  const certifications = timeline.filter((t) => t.category === 'Certification');
  const internships = timeline.filter((t) => t.category === 'Internship');

  const auraProject = projects.find((p) => p.id === 'aura');
  const alertxProject = projects.find((p) => p.id === 'alertxband');
  const connectCampusProject = projects.find((p) => p.id === 'connect-campus');
  const portfolioProject = projects.find((p) => p.id === 'personal-portfolio');

  const customProjects = projects.filter(
    (p) => !['aura', 'alertxband', 'connect-campus', 'personal-portfolio'].includes(p.id)
  );

  const webService = PAID_SERVICES.find((s) => s.id === 'website-design-development');
  const androidService = PAID_SERVICES.find((s) => s.id === 'android-app-development');
  const aiService = PAID_SERVICES.find((s) => s.id === 'ai-tools-agents');
  const freeService = SERVICES_CATALOG.find((s) => s.isFree);

  const entries: KnowledgeEntry[] = [
    // Greeting & Assistant Identity
    {
      id: 'greeting',
      category: 'meta',
      title: 'Portfolio Assistant',
      exactPhrases: [
        'hi',
        'hello',
        'hey',
        'hey there',
        'good morning',
        'good afternoon',
        'good evening',
        'who are you',
        'what are you',
        'help',
      ],
      phrases: [
        'how can you help',
        'what can you do',
        'what do you know',
        'introduce yourself',
      ],
      keywords: ['hello', 'hi', 'hey', 'greetings', 'assistant', 'chatbot', 'help'],
      answerParagraphs: [
        `Hello! I'm ${profile.name}'s Portfolio Assistant, powered strictly by his verified portfolio knowledge base.`,
        'You can ask me about his personal background, B.Tech education, technical skills, projects, freelancing services, starting prices, hackathons, articles, or contact details.',
      ],
      followUps: [
        'Who is Sangamesh?',
        'What are his technical skills?',
        'Show me his projects.',
        'What services does he offer?',
      ],
    },

    // A. Personal Information
    {
      id: 'personal-intro',
      category: 'personal',
      title: `About ${profile.name}`,
      exactPhrases: [
        'who is sangamesh',
        'who is sangamesh m kuri',
        'tell me about sangamesh',
        'introduce sangamesh',
        'introduce him',
        'about sangamesh',
        'tell me about him',
        'who is he',
      ],
      phrases: [
        'explain his background',
        'professional background',
        'about himself',
        'what does he do',
        'what does sangamesh do',
        'his background',
        'his profile',
        'where is he from',
        'where does he live',
      ],
      keywords: [
        'who',
        'introduce',
        'introduction',
        'background',
        'biography',
        'profile',
        'overview',
        'summary',
        'location',
        'karnataka',
      ],
      answerParagraphs: [
        `${profile.name} is a ${profile.headline} based in ${profile.location}.`,
        profile.aboutIntro,
        profile.heroSummary,
      ],
      bullets: profile.focusHighlights.map((item) => `${item.label}: ${item.value}`),
      followUps: [
        'What are his skills?',
        'What projects has he built?',
        'What is his education?',
        'What are his interests and goals?',
      ],
      links: [
        { label: 'Go to About section', kind: 'section', target: '#about' },
        ...(githubUrl ? [{ label: 'GitHub', kind: 'external' as const, target: githubUrl }] : []),
        ...(linkedinUrl
          ? [{ label: 'LinkedIn', kind: 'external' as const, target: linkedinUrl }]
          : []),
      ],
    },
    {
      id: 'personal-interests-goals',
      category: 'personal',
      title: 'Interests, Philosophy & Career Goals',
      exactPhrases: [
        'what are his interests',
        'what are his career goals',
        'what are his interests and goals',
        'what is his learning philosophy',
      ],
      phrases: [
        'technical interests',
        'career goal',
        'career goals',
        'learning philosophy',
        'future goals',
        'what does he want to become',
        'his passion',
      ],
      keywords: ['interests', 'interest', 'goals', 'goal', 'philosophy', 'passion', 'mindset', 'ambition'],
      answerParagraphs: [
        `Technical Interests: ${profile.aboutDetails.interests}`,
        `Career Goals: ${profile.aboutDetails.goals}`,
        `Learning Philosophy: ${profile.aboutDetails.philosophy}`,
      ],
      followUps: [
        'What are his technical skills?',
        'Show me his projects.',
        'What is his education?',
      ],
      links: [{ label: 'Read About section', kind: 'section', target: '#about' }],
    },

    // B. Education & Academic Results
    {
      id: 'education-overview',
      category: 'education',
      title: 'Education & Academic Background',
      exactPhrases: [
        'what is his education',
        'what is his qualification',
        'what is he studying',
        'which college does he attend',
        'what is his academic background',
      ],
      phrases: [
        'college name',
        'university name',
        'btech cse',
        'b tech',
        'academic background',
        'which year',
        'graduation year',
        'academic results',
        'first year cgpa',
        'relevant coursework',
      ],
      keywords: [
        'education',
        'college',
        'university',
        'degree',
        'qualification',
        'studying',
        'study',
        'btech',
        'viat',
        'vtu',
        'cgpa',
        'sgpa',
        'grades',
        'marks',
        'semester',
        'coursework',
        'academic',
        'student',
        '2029',
      ],
      answerParagraphs: primaryEdu
        ? [
            `Sangamesh is currently pursuing a ${primaryEdu.degree} in ${primaryEdu.field} (${primaryEdu.graduationYear}) at ${primaryEdu.college}, affiliated with ${primaryEdu.university} (${primaryEdu.location}).`,
            academicEntries[0]?.metrics
              ? `Academic Performance: ${academicEntries[0].metrics
                  .map((m) => `${m.label}: ${m.value}`)
                  .join(' · ')}.`
              : 'He focuses on combining core CSE fundamentals with hands-on software and hardware builds.',
          ]
        : ['Sangamesh is a 2nd-year B.Tech Computer Science & Engineering student in Karnataka, India.'],
      bullets: primaryEdu
        ? [
            `Relevant Coursework: ${primaryEdu.coursework.join(', ')}`,
            ...primaryEdu.achievements,
          ]
        : undefined,
      followUps: [
        'What are his technical skills?',
        'What are his achievements and hackathons?',
        'Show me his projects.',
      ],
      links: [
        { label: 'View Education section', kind: 'section', target: '#education' },
        ...(primaryEdu?.collegeUrl
          ? ([safeExternalLink('VTU Official Website', primaryEdu.collegeUrl)].filter(
              Boolean
            ) as ChatbotActionLink[])
          : []),
      ],
    },

    // C. Technical Skills
    {
      id: 'skills-overview',
      category: 'skills',
      title: 'Verified Technical Skills',
      exactPhrases: [
        'what are his technical skills',
        'what are his skills',
        'show his skills',
        'tech stack',
        'what technologies does he know',
      ],
      phrases: [
        'technical skills',
        'programming languages',
        'frontend technologies',
        'web development skills',
        'mobile skills',
        'ai skills',
        'embedded skills',
        'tools and version control',
        'what stack does he use',
      ],
      keywords: [
        'skills',
        'skill',
        'stack',
        'tech',
        'technologies',
        'technology',
        'languages',
        'language',
        'proficiency',
        'python',
        'dart',
        'flutter',
        'react',
        'vite',
        'javascript',
        'html',
        'css',
        'gemini',
        'embedded',
        'git',
      ],
      answerParagraphs: [
        "Sangamesh's Currently Using skills are verified directly across his completed and active builds (Connect Campus, AURA AI Agent, AlertXBand, and his Personal Portfolio). Percentages represent learning progress:",
      ],
      bullets: [
        ...skillCategories.map(
          (cat) =>
            `${cat.title}: ${cat.skills
              .map((s) => `${s.name} (${s.progressPct}%)`)
              .join(', ')}`
        ),
        'Cloud & Deployment (used in portfolio & services): Firebase Authentication, Cloud Firestore, Express/REST APIs, and Vercel deployment.',
      ],
      followUps: [
        'Tell me about his AI & Python skills.',
        'Does he know backend or databases?',
        'Show me his projects.',
      ],
      links: [{ label: 'Explore Skills section', kind: 'section', target: '#skills' }],
    },
    {
      id: 'skills-backend-db-cloud',
      category: 'skills',
      title: 'Backend, Databases & Cloud Details',
      exactPhrases: [
        'does he know backend or databases',
        'what databases does he use',
        'what backend technologies does he know',
        'what cloud and deployment tools does he use',
      ],
      phrases: [
        'backend technologies',
        'backend development',
        'database skills',
        'cloud and deployment',
        'deployment tools',
        'sql or nosql',
      ],
      keywords: [
        'backend',
        'database',
        'databases',
        'cloud',
        'deployment',
        'deploy',
        'firebase',
        'firestore',
        'express',
        'nodejs',
        'node',
        'vercel',
        'sql',
        'sqlite',
        'rest',
        'api',
        'apis',
      ],
      answerParagraphs: [
        'In his active portfolio and service stack, Sangamesh works with REST APIs (25% learning progress in his portfolio), Firebase Authentication & Cloud Firestore, Node.js/Express endpoints, SQLite/local storage in Flutter service builds, and Vercel hosting.',
        'To stay completely honest about his proficiency: deeper backend architectures (such as advanced Node.js, Django, PostgreSQL, and MongoDB) are areas he continues exploring beyond his core Python, Flutter, C, and frontend web skills.',
      ],
      followUps: [
        'What are his technical skills?',
        'Tell me about his Personal Portfolio.',
        'What services does he offer?',
      ],
      links: [{ label: 'Explore Skills section', kind: 'section', target: '#skills' }],
    },
    {
      id: 'skills-ai-ml',
      category: 'skills',
      title: 'AI & Intelligent Systems Skills',
      exactPhrases: ['tell me about his ai skills', 'tell me about his ai & python skills'],
      phrases: [
        'ai and machine learning',
        'ai technologies',
        'machine learning',
        'gemini api',
        'ai agent skills',
      ],
      keywords: ['ai', 'ml', 'llm', 'gemini', 'agent', 'agents', 'prompt', 'intelligence', 'memory'],
      answerParagraphs: [
        "Sangamesh applies AI engineering through Python (68% learning progress) and the Gemini API (52% learning progress), focusing on tool-augmented AI agents, deterministic tool calling, and persistent memory workflows—demonstrated in his AURA AI Agent project.",
        'Note: Traditional ML/Computer Vision model training is something he is still working toward rather than claiming as an existing mastery.',
      ],
      followUps: [
        'Tell me about AURA.',
        'Does he offer AI services?',
        'What are his technical skills?',
      ],
      links: [{ label: 'View AI Skills', kind: 'section', target: '#skills' }],
    },

    // D. Projects Overview + Specific Projects + Honest Unpublished Projects
    {
      id: 'projects-overview',
      category: 'projects',
      title: 'Featured Projects',
      exactPhrases: [
        'show me his projects',
        'what has he built',
        'tell me about his work',
        'show projects',
        'what are his projects',
        'his projects',
      ],
      phrases: [
        'built so far',
        'software projects',
        'project list',
        'completed builds',
        'portfolio projects',
      ],
      keywords: ['projects', 'project', 'built', 'builds', 'work', 'works', 'apps', 'prototypes'],
      answerParagraphs: [
        `Sangamesh currently showcases ${projects.length} verified builds in his portfolio spanning Embedded/IoT hardware, Flutter mobile, Python AI agents, and full-stack web engineering:`,
      ],
      bullets: projects.map(
        (p) => `${p.name} (${p.status} · ${p.year}) — ${p.shortDescription} [${p.technologies.join(', ')}]`
      ),
      followUps: [
        'Tell me about AURA.',
        'Tell me about AlertXBand.',
        'Tell me about Connect Campus.',
        'How can I view his GitHub?',
      ],
      links: [
        { label: 'Explore Projects section', kind: 'section', target: '#projects' },
        ...(githubUrl ? [{ label: 'GitHub Profile', kind: 'external' as const, target: githubUrl }] : []),
      ],
    },
    ...(auraProject
      ? [
          {
            id: 'project-aura',
            category: 'projects' as const,
            title: auraProject.name,
            exactPhrases: [
              'tell me about aura',
              'what is aura',
              'aura ai agent',
              'aura project',
            ],
            phrases: ['autonomous ai agent', 'aura agent', 'python ai agent'],
            keywords: ['aura', 'calculator', 'persistent'],
            answerParagraphs: [
              `${auraProject.name} (${auraProject.status} · ${auraProject.year}) — ${auraProject.tagline}.`,
              auraProject.fullDescription,
            ],
            bullets: [
              `Technologies: ${auraProject.technologies.join(', ')}`,
              `Role: ${auraProject.role}`,
              ...auraProject.architectureNotes,
            ],
            followUps: [
              'Tell me about AlertXBand.',
              'Tell me about Connect Campus.',
              'Does he offer AI services?',
            ],
            links: [
              ...(auraProject.githubUrl
                ? ([
                    safeExternalLink('AURA GitHub Repository', auraProject.githubUrl),
                  ].filter((l): l is ChatbotActionLink => Boolean(l)))
                : []),
              ...(auraProject.liveDemoUrl
                ? ([
                    safeExternalLink('AURA Live Demo', auraProject.liveDemoUrl),
                  ].filter((l): l is ChatbotActionLink => Boolean(l)))
                : []),
              secLink('View Projects section', '#projects'),
            ],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...(alertxProject
      ? [
          {
            id: 'project-alertxband',
            category: 'projects',
            title: alertxProject.name,
            exactPhrases: [
              'tell me about alertxband',
              'what is alertxband',
              'alertxband project',
              'wearable safety project',
            ],
            phrases: ['smart wearable safety', 'safety monitoring system', 'alertx band'],
            keywords: ['alertxband', 'wearable', 'sensor', 'sensors', 'safety', 'iot', 'hardware'],
            answerParagraphs: [
              `${alertxProject.name} (${alertxProject.status} · ${alertxProject.year}) — ${alertxProject.tagline}.`,
              alertxProject.fullDescription,
            ],
            bullets: [
              `Technologies: ${alertxProject.technologies.join(', ')}`,
              `Role: ${alertxProject.role}`,
              ...alertxProject.architectureNotes,
            ],
            followUps: [
              'Tell me about AURA.',
              'Tell me about Connect Campus.',
              'How can I view his GitHub?',
            ],
            links: [
              ...(alertxProject.githubUrl
                ? ([
                    safeExternalLink('AlertXBand GitHub Repo', alertxProject.githubUrl),
                  ].filter((l): l is ChatbotActionLink => Boolean(l)))
                : []),
              ...(alertxProject.liveDemoUrl
                ? ([
                    safeExternalLink('AlertXBand Release / Demo', alertxProject.liveDemoUrl),
                  ].filter((l): l is ChatbotActionLink => Boolean(l)))
                : []),
            ],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...(connectCampusProject
      ? [
          {
            id: 'project-connect-campus',
            category: 'projects',
            title: connectCampusProject.name,
            exactPhrases: [
              'tell me about connect campus',
              'what is connect campus',
              'connect campus app',
            ],
            phrases: ['campus social', 'campus communication app', 'flutter app'],
            keywords: ['campus', 'connect', 'flutter', 'dart', 'mobile'],
            answerParagraphs: [
              `${connectCampusProject.name} (${connectCampusProject.status} · ${connectCampusProject.year}) — ${connectCampusProject.tagline}.`,
              connectCampusProject.fullDescription,
              'Note: Its source code is currently maintained in a private repository during active development, and a public demo is not yet released.',
            ],
            bullets: [
              `Technologies: ${connectCampusProject.technologies.join(', ')}`,
              `Role: ${connectCampusProject.role}`,
              ...connectCampusProject.architectureNotes,
            ],
            followUps: [
              'Tell me about AURA.',
              'Does he build Android apps?',
              'Show me his projects.',
            ],
            links: [secLink('View Projects section', '#projects')],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...(portfolioProject
      ? [
          {
            id: 'project-personal-portfolio',
            category: 'projects',
            title: portfolioProject.name,
            exactPhrases: [
              'tell me about his personal portfolio',
              'how was this portfolio built',
              'what tech powers this website',
            ],
            phrases: ['personal portfolio project', 'this website', 'this portfolio'],
            keywords: ['website', 'showcase', 'vite', 'react', 'theme', 'tailwind'],
            answerParagraphs: [
              `${portfolioProject.name} (${portfolioProject.status} · ${portfolioProject.year}) — ${portfolioProject.tagline}.`,
              portfolioProject.fullDescription,
            ],
            bullets: [
              `Technologies: ${portfolioProject.technologies.join(', ')}`,
              ...portfolioProject.architectureNotes,
            ],
            followUps: [
              'Does he build portfolio websites?',
              'Show me his projects.',
              'How can I contact him?',
            ],
            links: [secLink('Explore Projects section', '#projects')],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...customProjects.map(
      (proj): KnowledgeEntry => ({
        id: `project-custom-${proj.id}`,
        category: 'projects',
        title: proj.name,
        exactPhrases: [
          `tell me about ${proj.name.toLowerCase()}`,
          `what is ${proj.name.toLowerCase()}`,
        ],
        phrases: [proj.name.toLowerCase()],
        keywords: [proj.name.toLowerCase(), ...proj.technologies.map((t) => t.toLowerCase())],
        answerParagraphs: [
          `${proj.name} (${proj.status} · ${proj.year}) — ${proj.tagline}.`,
          proj.fullDescription,
        ],
        bullets: [
          `Technologies: ${proj.technologies.join(', ')}`,
          ...proj.architectureNotes,
        ],
        followUps: ['Show me his projects.', 'How can I contact him?'],
        links: [
          ...(proj.githubUrl
            ? ([safeExternalLink('GitHub Repository', proj.githubUrl)].filter(
                (l): l is ChatbotActionLink => Boolean(l)
              ))
            : []),
          ...(proj.liveDemoUrl
            ? ([safeExternalLink('Live Demo', proj.liveDemoUrl)].filter(
                (l): l is ChatbotActionLink => Boolean(l)
              ))
            : []),
        ],
      })
    ),

    // Honest non-fabricated handling for FRUITIQ & CLAZIO (requested in brief, not yet in portfolio data)
    {
      id: 'project-fruitiq',
      category: 'projects',
      title: 'FRUITIQ — Not Yet Published in Portfolio',
      exactPhrases: [
        'show fruitiq',
        'tell me about fruitiq',
        'what is fruitiq',
        'fruitiq project',
      ],
      phrases: ['fruit freshness analysis', 'fruitiq application'],
      keywords: ['fruitiq', 'fruit', 'freshness'],
      answerParagraphs: [
        'FRUITIQ (Fruit Freshness Analysis Application) is not currently listed in Sangamesh’s verified portfolio project catalog, so I do not have confirmed specifications, technologies, or repository links for it.',
        'If you would like to know more about FRUITIQ or request a demo/status update, please contact Sangamesh directly—or feel free to explore his published builds below.',
      ],
      followUps: [
        'Show me his projects.',
        'Tell me about AURA.',
        'How can I contact him?',
      ],
      links: [
        { label: 'Explore Published Projects', kind: 'section', target: '#projects' },
        { label: 'Contact Sangamesh', kind: 'section', target: '#contact' },
      ],
    },
    {
      id: 'project-clazio',
      category: 'projects',
      title: 'CLAZIO — Not Yet Published in Portfolio',
      exactPhrases: [
        'show clazio',
        'tell me about clazio',
        'what is clazio',
        'clazio project',
      ],
      phrases: ['smart classroom management', 'clazio system'],
      keywords: ['clazio', 'classroom'],
      answerParagraphs: [
        'CLAZIO (Smart Classroom Management System) is not currently published in Sangamesh’s active portfolio project list, so verified features, technologies, and repository links for it are not available in my knowledge base.',
        'Please reach out to Sangamesh directly for details on CLAZIO, or ask about his verified builds like AURA AI Agent, AlertXBand, Connect Campus, and his Personal Portfolio.',
      ],
      followUps: [
        'Show me his projects.',
        'Tell me about Connect Campus.',
        'How can I contact him?',
      ],
      links: [
        { label: 'Explore Published Projects', kind: 'section', target: '#projects' },
        { label: 'Contact Sangamesh', kind: 'section', target: '#contact' },
      ],
    },

    // E. Freelancing Services & Availability
    {
      id: 'services-overview',
      category: 'services',
      title: 'Services & Consultation',
      exactPhrases: [
        'what services does he offer',
        'what services does he provide',
        'show his services',
        'freelancing services',
      ],
      phrases: [
        'services he offers',
        'services he provides',
        'services i provide',
        'does he develop websites',
        'can he build applications',
        'custom software development',
      ],
      keywords: [
        'services',
        'service',
        'offer',
        'offers',
        'provide',
        'provides',
        'freelance',
        'freelancing',
        'build',
        'develop',
        'development',
      ],
      answerParagraphs: [
        'Sangamesh provides custom software development across websites, Android apps, and AI tools/agents—plus a free initial consultation for planning your idea:',
      ],
      bullets: SERVICES_CATALOG.map(
        (s) => `${s.code}. ${s.title} (${s.startingPrice}) — ${s.shortDescription}`
      ),
      followUps: [
        'What is the pricing?',
        'Is he available for freelance projects?',
        'Can I book a free consultation?',
        'How does he work?',
      ],
      links: [
        { label: 'View Services section', kind: 'section', target: '#services' },
        { label: 'Start a Project', kind: 'action', target: 'open-hire-me' },
        { label: 'Free Consultation', kind: 'action', target: 'open-consultation' },
      ],
    },
    ...(webService
      ? [
          {
            id: 'service-web',
            category: 'services' as const,
            title: webService.title,
            exactPhrases: [
              'does he develop websites',
              'does he build portfolio websites',
              'website development service',
            ],
            phrases: [
              'website design and development',
              'portfolio website development',
              'web application development',
              'landing page',
              'business website',
            ],
            keywords: ['website', 'websites', 'landing', 'portfolio', 'web', 'frontend'],
            answerParagraphs: [
              `${webService.title} starts at ${webService.startingPrice}. ${webService.fullDescription}`,
              `Technologies used: ${webService.technologies.join(', ')}.`,
            ],
            bullets: webService.features,
            followUps: [
              'What is the pricing?',
              'How can I hire him?',
              'Does he build Android apps?',
            ],
            links: [
              actLink('Request Website Service', 'open-hire-me'),
              secLink('View Services section', '#services'),
            ],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...(androidService
      ? [
          {
            id: 'service-android',
            category: 'services',
            title: androidService.title,
            exactPhrases: [
              'does he build android apps',
              'can he build applications',
              'android app development',
            ],
            phrases: [
              'android application development',
              'mobile app development',
              'build an app',
              'android app',
            ],
            keywords: ['android', 'apk', 'mobile', 'application', 'applications', 'app'],
            answerParagraphs: [
              `${androidService.title} starts at ${androidService.startingPrice}. ${androidService.fullDescription}`,
              `Technologies used: ${androidService.technologies.join(', ')}.`,
            ],
            bullets: androidService.features,
            followUps: [
              'What is the pricing?',
              'Tell me about Connect Campus.',
              'How can I hire him?',
            ],
            links: [
              actLink('Request Android Service', 'open-hire-me'),
              secLink('View Services section', '#services'),
            ],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...(aiService
      ? [
          {
            id: 'service-ai',
            category: 'services',
            title: aiService.title,
            exactPhrases: ['does he offer ai services', 'ai tools and agents'],
            phrases: [
              'ai tools',
              'ai agents',
              'ai chatbot',
              'workflow automation',
              'custom ai solution',
            ],
            keywords: ['chatbot', 'chatbots', 'automation', 'agent', 'agents', 'ai'],
            answerParagraphs: [
              `${aiService.title} starts at ${aiService.startingPrice}. ${aiService.fullDescription}`,
              `Technologies used: ${aiService.technologies.join(', ')}.`,
            ],
            bullets: aiService.features,
            followUps: [
              'Tell me about AURA.',
              'What is the pricing?',
              'How can I hire him?',
            ],
            links: [
              actLink('Request AI Service', 'open-hire-me'),
              secLink('View Services section', '#services'),
            ],
          } satisfies KnowledgeEntry,
        ]
      : []),
    ...(freeService
      ? [
          {
            id: 'service-consultation',
            category: 'services',
            title: freeService.title,
            exactPhrases: [
              'can i book a free consultation',
              'free consultation',
              'free project guidance',
            ],
            phrases: ['discuss my idea', 'free advice', 'tech guidance', 'not sure where to start'],
            keywords: ['consultation', 'consult', 'guidance', 'advice', 'free', 'discuss', 'idea'],
            answerParagraphs: [
              `${freeService.title} (${freeService.startingPrice}) — ${freeService.fullDescription}`,
              freeService.scopeNote || '',
            ].filter(Boolean),
            bullets: freeService.features,
            followUps: [
              'What services does he offer?',
              'What is the pricing?',
              'How can I contact him?',
            ],
            links: [
              actLink('Open Free Consultation Form', 'open-consultation'),
              ...(whatsappUrl
                ? [{ label: 'Chat on WhatsApp', kind: 'external' as const, target: whatsappUrl }]
                : []),
            ],
          } satisfies KnowledgeEntry,
        ]
      : []),
    {
      id: 'freelance-availability-hire',
      category: 'services',
      title: 'Freelance Availability & How to Hire',
      exactPhrases: [
        'is he available for freelance projects',
        'can i hire him',
        'how can i hire him',
        'how can i request a project',
        'can i submit a project inquiry',
      ],
      phrases: [
        'available for freelance',
        'open to work',
        'open for internships',
        'start a project',
        'project inquiry',
        'hire sangamesh',
        'request a project',
      ],
      keywords: [
        'available',
        'availability',
        'hire',
        'freelance',
        'internship',
        'internships',
        'collaborate',
        'collaboration',
        'request',
        'inquiry',
        'book',
      ],
      answerParagraphs: [
        'Yes! Sangamesh is available for freelance projects (websites, Android apps, and custom AI tools/agents) as well as software engineering internships and product collaborations.',
        'You can submit your project requirements directly using the Start a Project inquiry form, book a Free Consultation if you are still shaping your idea, or message him via Email or WhatsApp.',
      ],
      followUps: [
        'What is the pricing?',
        'How does he work?',
        'How can I contact him?',
      ],
      links: [
        { label: 'Open Project Inquiry Form', kind: 'action', target: 'open-hire-me' },
        { label: 'Book Free Consultation', kind: 'action', target: 'open-consultation' },
        { label: 'Go to Contact Form', kind: 'section', target: '#contact' },
      ],
    },
    {
      id: 'working-process',
      category: 'services',
      title: 'Working Process & Why Choose Sangamesh',
      exactPhrases: ['how does he work', 'what is his working process', 'why choose him'],
      phrases: [
        'working process',
        'development process',
        'why choose sangamesh',
        'why work with him',
        'delivery timeline',
        'how long does a project take',
      ],
      keywords: ['process', 'workflow', 'steps', 'timeline', 'delivery', 'choose', 'quality'],
      answerParagraphs: [
        'Sangamesh follows a structured 5-step working process from initial discussion to final handover, with timelines finalized based on project scope:',
      ],
      bullets: [
        ...WORKING_PROCESS_STEPS.map(
          (step) => `${step.stepNumber}. ${step.title} — ${step.description}`
        ),
        `Timeline options supported in inquiries: ${TIMELINE_OPTIONS.join(', ')}.`,
        `Core commitments: ${WHY_CHOOSE_ME_ITEMS.slice(0, 4)
          .map((item) => item.title)
          .join(' · ')}.`,
      ],
      followUps: [
        'What is the pricing?',
        'Is he available for freelance projects?',
        'Can I book a free consultation?',
      ],
      links: [
        { label: 'View Process section', kind: 'section', target: '#process' },
        { label: 'Start a Project', kind: 'action', target: 'open-hire-me' },
      ],
    },

    // F. Pricing (strictly actual starting prices; no invented estimates)
    {
      id: 'pricing-overview',
      category: 'pricing',
      title: 'Service Pricing Overview',
      exactPhrases: [
        'what is the pricing',
        'how much does he charge',
        'what are his prices',
        'pricing details',
      ],
      phrases: [
        'starting price',
        'starting prices',
        'budget options',
        'project cost',
        'how much for a website',
        'how much for an app',
        'request custom quote',
      ],
      keywords: [
        'price',
        'prices',
        'pricing',
        'cost',
        'costs',
        'charge',
        'charges',
        'rate',
        'rates',
        'fee',
        'fees',
        'budget',
        'quote',
        'quotation',
        'rupees',
        'inr',
        '₹4999',
        '₹7999',
        '₹9999',
        '₹14999',
      ],
      answerParagraphs: [
        'Here are the verified starting prices listed in Sangamesh’s portfolio:',
        'Note: These amounts are starting prices rather than fixed rates. Final pricing depends on your project complexity, features, and integrations—use the Start a Project form to request a tailored quotation.',
      ],
      bullets: [
        ...SERVICES_CATALOG.map((s) => `${s.title}: Starting at ${s.startingPrice}`),
        `Inquiry budget brackets: ${BUDGET_OPTIONS.join(' | ')}`,
      ],
      followUps: [
        'Is he available for freelance projects?',
        'Can I book a free consultation?',
        'What services does he offer?',
      ],
      links: [
        { label: 'Request Custom Quote / Hire Me', kind: 'action', target: 'open-hire-me' },
        { label: 'Book Free Consultation', kind: 'action', target: 'open-consultation' },
        { label: 'View Pricing on Page', kind: 'section', target: '#services' },
      ],
    },

    // G. Experience, Hackathons, Certifications, Coding Practice
    {
      id: 'achievements-hackathons',
      category: 'achievements',
      title: 'Achievements, Hackathons & Academic Milestones',
      exactPhrases: [
        'what are his achievements',
        'what are his achievements and hackathons',
        'tell me about his hackathons',
        'what hackathons has he participated in',
      ],
      phrases: [
        'hackathon participation',
        'awards and achievements',
        'academic achievements',
        'open source contributions',
        'coding practice',
      ],
      keywords: [
        'achievement',
        'achievements',
        'hackathon',
        'hackathons',
        'award',
        'awards',
        'expo',
        'sjcit',
        'sjbit',
        'competition',
        'competitions',
        'leetcode',
        'hackerrank',
        'geeksforgeeks',
        'opensource',
      ],
      answerParagraphs: [
        "Here are Sangamesh's verified hackathons, technical exposures, academic milestones, and coding practice records:",
      ],
      bullets: [
        ...hackathons.map(
          (h) =>
            `${h.title} at ${h.organization}${h.location ? `, ${h.location}` : ''} (${h.statusBadge || h.period}) — ${h.description}`
        ),
        ...academicEntries.map((a) => `${a.title}: ${a.highlights.join(' · ')}`),
        ...openSourceEntries.map((o) => `${o.title} (${o.organization}): ${o.description}`),
      ],
      followUps: [
        'Does he have any certifications or internships?',
        'What is his experience?',
        'Show me his projects.',
      ],
      links: [
        { label: 'View Experience & Milestones', kind: 'section', target: '#experience' },
        ...(leetcodeUrl
          ? [{ label: 'LeetCode', kind: 'external' as const, target: leetcodeUrl }]
          : []),
        ...(hackerrankUrl
          ? [{ label: 'HackerRank', kind: 'external' as const, target: hackerrankUrl }]
          : []),
      ],
    },
    {
      id: 'experience-timeline',
      category: 'achievements',
      title: 'Engineering & Student Experience',
      exactPhrases: [
        'what is his experience',
        'tell me about his experience',
        'work experience',
      ],
      phrases: ['technical experience', 'development experience', 'what is he building now'],
      keywords: ['experience', 'building', 'timeline', 'journey', 'role', 'roles'],
      answerParagraphs: [
        "Sangamesh's current engineering experience focuses on academic CSE foundations alongside independent software, AI, and embedded system builds:",
      ],
      bullets: experiences.map(
        (exp) =>
          `${exp.title} (${exp.organization} · ${exp.statusBadge || exp.period}) — ${exp.description}`
      ),
      followUps: [
        'What are his achievements and hackathons?',
        'Does he have any certifications or internships?',
        'Show me his projects.',
      ],
      links: [{ label: 'View Experience section', kind: 'section', target: '#experience' }],
    },
    {
      id: 'certifications-internships',
      category: 'achievements',
      title: 'Certifications & Internships',
      exactPhrases: [
        'does he have any certifications',
        'does he have any certifications or internships',
        'show his certificates',
        'has he done any internships',
      ],
      phrases: [
        'certifications and internships',
        'technical certificates',
        'internship experience',
        'formal internships',
      ],
      keywords: [
        'certification',
        'certifications',
        'certificate',
        'certificates',
        'credential',
        'credentials',
        'internship',
        'internships',
        'intern',
      ],
      answerParagraphs:
        certifications.length > 0 || internships.length > 0
          ? [
              'Here are the verified certifications and internships currently published in Sangamesh’s portfolio:',
            ]
          : [
              'Sangamesh has not listed formal certifications or past corporate internships yet in his published portfolio timeline—keeping his profile strictly honest.',
              'Instead, his hands-on experience comes from completed builds (AlertXBand), active software & AI projects (AURA AI Agent, Connect Campus, Personal Portfolio), an 8.03 first-year CGPA, and hackathon/expo participation. He is actively open to software engineering internships!',
            ],
      bullets:
        certifications.length > 0 || internships.length > 0
          ? [...internships, ...certifications].map(
              (item) => `${item.title} (${item.organization} · ${item.period}) — ${item.description}`
            )
          : undefined,
      followUps: [
        'What are his achievements and hackathons?',
        'What is his education?',
        'How can I contact him?',
      ],
      links: [
        { label: 'View Timeline section', kind: 'section', target: '#experience' },
        { label: 'Contact for Internships', kind: 'section', target: '#contact' },
      ],
    },

    // Technical Writing / Articles & Resume
    {
      id: 'technical-writing',
      category: 'writing',
      title: 'Technical Writing & Engineering Notes',
      exactPhrases: [
        'show his articles',
        'has he written any blogs',
        'technical writing',
      ],
      phrases: [
        'blog posts',
        'engineering notes',
        'technical articles',
        'read his writing',
      ],
      keywords: ['blog', 'blogs', 'article', 'articles', 'writing', 'posts', 'notes', 'read'],
      answerParagraphs: [
        `Sangamesh has published ${publishedPosts.length} technical engineering notes directly on his portfolio covering AI agents, Flutter architecture, embedded sensors, web tooling, Git/GitHub, and his CSE learning journey:`,
      ],
      bullets: publishedPosts.map(
        (post) => `${post.title} (${post.category} · ${post.readTime})`
      ),
      followUps: [
        'Tell me about AURA.',
        'Tell me about AlertXBand.',
        'Show me his projects.',
      ],
      links: [{ label: 'Browse Technical Writing', kind: 'section', target: '#writing' }],
    },
    {
      id: 'resume-cv',
      category: 'contact',
      title: 'Resume / Curriculum Vitae (PDF)',
      exactPhrases: [
        'show his resume',
        'can i download his resume',
        'download resume',
        'where is his cv',
      ],
      phrases: ['curriculum vitae', 'resume pdf', 'get his cv', 'download cv'],
      keywords: ['resume', 'cv', 'pdf', 'curriculum', 'vitae', 'download'],
      answerParagraphs: [
        'Sangamesh’s updated Resume (PDF) covers his B.Tech CSE education (8.03 first-year CGPA), technical skills, project experience (AURA AI Agent, Connect Campus, AlertXBand, Personal Portfolio), and hackathons.',
        'You can download or view the PDF right from the quick actions below.',
      ],
      followUps: [
        'What is his education?',
        'What are his technical skills?',
        'How can I contact him?',
      ],
      links: [
        actLink('Download PDF Resume', 'download-resume'),
        locLink('View Resume PDF', UPDATED_RESUME_PDF_PATH),
      ],
    },

    // H. Contact Information & Social Profiles
    {
      id: 'contact-info',
      category: 'contact',
      title: 'Contact Information & Social Links',
      exactPhrases: [
        'how can i contact him',
        'contact sangamesh',
        'what is his email',
        'how can i view his github',
        'social links',
      ],
      phrases: [
        'email address',
        'phone number',
        'whatsapp number',
        'github profile',
        'linkedin profile',
        'instagram profile',
        'reach out',
        'get in touch',
        'contact form',
      ],
      keywords: [
        'contact',
        'email',
        'mail',
        'gmail',
        'reach',
        'message',
        'github',
        'linkedin',
        'instagram',
        'whatsapp',
        'twitter',
        'youtube',
        'telegram',
        'discord',
        'social',
        'links',
      ],
      answerParagraphs: [
        `You can reach ${profile.name} directly at ${profile.email}, via WhatsApp, through his on-page Contact Form, or across his verified developer profiles:`,
      ],
      bullets: socialLinks
        .filter((item) => isAvailableSocialLink(item))
        .slice(0, 8)
        .map((item) => `${item.name}: ${item.handle}`),
      followUps: [
        'Is he available for freelance projects?',
        'Show his resume.',
        'What services does he offer?',
      ],
      links: [
        { label: `Email (${profile.email})`, kind: 'external', target: `mailto:${profile.email}` },
        ...(githubUrl ? [{ label: 'GitHub', kind: 'external' as const, target: githubUrl }] : []),
        ...(linkedinUrl
          ? [{ label: 'LinkedIn', kind: 'external' as const, target: linkedinUrl }]
          : []),
        ...(instagramUrl
          ? [{ label: 'Instagram', kind: 'external' as const, target: instagramUrl }]
          : []),
        ...(whatsappUrl
          ? [{ label: 'WhatsApp', kind: 'external' as const, target: whatsappUrl }]
          : []),
        { label: 'Go to Contact Form', kind: 'section', target: '#contact' },
        { label: 'Open Project Inquiry', kind: 'action', target: 'open-hire-me' },
      ],
    },
  ];

  return entries;
}
