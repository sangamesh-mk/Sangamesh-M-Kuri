import type {
  GuidanceTopic,
  PaidServiceId,
  ServiceOffering,
  WhyChooseMeItem,
  WorkingProcessStep,
} from '../types/portfolio';

export const SERVICES_CATALOG: ServiceOffering[] = [
  {
    id: 'website-design-development',
    code: '01',
    title: 'Website Design & Development',
    tagline: 'Responsive, high-clarity websites engineered for individuals and growing businesses.',
    shortDescription:
      'Modern personal portfolios, business websites, and high-converting landing pages built for mobile, tablet, and desktop.',
    fullDescription:
      'Complete design and full-stack implementation of fast, responsive websites tailored to your brand and goals. From personal portfolio sites and crisp product landing pages to custom company websites with working contact forms and backend integration.',
    startingPrice: '₹4,999',
    features: [
      'Modern and professional website development',
      'Personal portfolio websites',
      'Business and company websites',
      'Landing pages',
      'Responsive websites for mobile, tablet, and desktop',
      'Modern UI/UX design',
      'Frontend and backend development',
    ],
    technologies: [
      'React',
      'Vite',
      'TypeScript',
      'HTML5 & CSS3',
      'Tailwind CSS',
      'Node.js / Express',
      'REST APIs',
    ],
    deliverables: [
      'Fully responsive multi-device UI across mobile, tablet, and desktop',
      'Clean, maintainable source code and structured component architecture',
      'SEO metadata, fast page loading, and accessible navigation',
      'Working contact/inquiry forms and deployment guidance',
    ],
    processSummary: [
      'Requirement discovery and page structure planning',
      'UI layout design and visual identity alignment',
      'Frontend & backend implementation with responsive checks',
      'Browser testing, speed polish, and final handover',
    ],
    estimatedTimeline:
      'Project-dependent (typically finalized based on page count, custom UI, and backend scope)',
  },
  {
    id: 'android-app-development',
    code: '02',
    title: 'Android App Development',
    tagline: 'Practical, smooth Android applications built for businesses, students, and daily utility.',
    shortDescription:
      'Custom Android apps featuring clean UI/UX, structured navigation, API connectivity, and dependable database integration.',
    fullDescription:
      'End-to-end Android application development focused on usability, clean screens, and real-world utility—whether for small business workflows, student and campus communities, or productivity tools connected to cloud backends.',
    startingPrice: '₹9,999',
    features: [
      'Custom Android application development',
      'Business applications',
      'Student and educational applications',
      'Utility and productivity applications',
      'Modern UI/UX',
      'API and backend integration',
      'Database integration',
    ],
    technologies: [
      'Flutter',
      'Dart',
      'REST APIs',
      'Firebase / Cloud Firestore',
      'SQLite / Local Persistence',
      'Material UI Design',
    ],
    deliverables: [
      'Custom Android APK build ready for testing and rollout',
      'Clean mobile UI/UX screens with smooth state management',
      'Connected backend APIs, authentication, or cloud database storage',
      'Organized repository with setup and build instructions',
    ],
    processSummary: [
      'Core user flow mapping and screen wireframes',
      'Flutter/Android UI architecture and state wiring',
      'API, auth, and database integration',
      'Device testing, bug fixes, and final build delivery',
    ],
    estimatedTimeline:
      'Project-dependent (based on screen count, backend complexity, and third-party APIs)',
  },
  {
    id: 'ai-tools-agents',
    code: '03',
    title: 'AI Tools & AI Agents',
    tagline: 'Purpose-built AI assistants, chatbots, and intelligent workflow automation.',
    shortDescription:
      'Custom AI tools, Gemini-powered chatbots, autonomous tool-using agents, and workflow automation integrated into your software.',
    fullDescription:
      'Practical AI engineering focused on real utility—from custom Python AI agents with tool execution and persistent memory to tailored chatbots and intelligent automation integrated cleanly into existing web or business workflows.',
    startingPrice: '₹4,999',
    features: [
      'Custom AI-powered tools',
      'AI chatbot development',
      'Autonomous AI agents',
      'AI-powered automation',
      'AI integration into existing applications',
      'Custom AI solutions for businesses and individuals',
      'Intelligent workflow automation',
    ],
    technologies: [
      'Python',
      'Gemini API',
      'Function / Tool Calling',
      'Persistent Memory Storage',
      'REST APIs',
      'Prompt & Guardrail Design',
    ],
    deliverables: [
      'Custom AI tool, chatbot, or multi-step autonomous agent',
      'Structured prompt engineering, tool hooks, and persistent memory integration',
      'Clean API wrapper or interface ready to embed into your product',
      'Clear usage documentation and environment configuration guide',
    ],
    processSummary: [
      'Use-case scoping, safety constraints, and tool definition',
      'Model selection, prompt architecture, and memory design',
      'API or Python agent build and edge-case testing',
      'Integration support and deployment documentation',
    ],
    estimatedTimeline:
      'Project-dependent (depends on agent autonomy, custom tools, and integration surfaces)',
  },
  {
    id: 'free-consultation-guidance',
    code: '04',
    title: 'Free Consultation & Project Guidance',
    tagline: "Not sure where to start? Let's discuss your idea for FREE!",
    shortDescription:
      'Have an idea but don’t know how to turn it into reality? Let’s connect! I offer free initial discussions, suggestions, technical guidance, and project recommendations to help you identify the right solution.',
    fullDescription:
      'Every great project starts with a conversation. Let’s discuss your idea, explore possibilities, and find the right direction — completely FREE! Whether you are planning a student project, validating an early startup concept, or choosing between a website, Android app, or AI tool, we will map out clear next steps together.',
    startingPrice: 'FREE — ₹0',
    isFree: true,
    features: [
      'Free initial project discussions',
      'Suggestions for website, app, and AI project ideas',
      'Technology stack recommendations',
      'Technical feasibility guidance',
      'Suggestions for features and functionalities',
      'Basic project planning and direction',
      'Advice on selecting the right development approach',
    ],
    technologies: [
      'Architecture & Stack Advisory',
      'Feasibility Assessment',
      'Web / Android / AI Roadmapping',
      'MVP Feature Prioritization',
    ],
    deliverables: [
      '1-on-1 initial discussion focused on your goals and constraints',
      'Practical tech stack and approach recommendation',
      'Suggested core MVP features and rough build direction',
    ],
    processSummary: [
      'Share your idea or question in a quick 2-minute form or WhatsApp chat',
      'Explore feasible technical approaches together',
      'Leave with clearer direction — zero payment or obligation',
    ],
    estimatedTimeline: 'Initial discussion & guidance session (no commitment required)',
    scopeNote:
      'Free consultation covers initial discussion and basic guidance, not complete project development or unlimited technical support.',
  },
];

export const PAID_SERVICES = SERVICES_CATALOG.filter(
  (service): service is ServiceOffering & { id: PaidServiceId } => !service.isFree
);

export const WORKING_PROCESS_STEPS: WorkingProcessStep[] = [
  {
    stepNumber: '01',
    title: 'Initial Discussion',
    description: "Understand the client's idea and requirements.",
  },
  {
    stepNumber: '02',
    title: 'Planning & Proposal',
    description: 'Finalize features, pricing, and timeline.',
  },
  {
    stepNumber: '03',
    title: 'Design & Development',
    description: 'Build the project using suitable technologies.',
  },
  {
    stepNumber: '04',
    title: 'Testing & Refinement',
    description: 'Test functionality and improve quality.',
  },
  {
    stepNumber: '05',
    title: 'Final Delivery',
    description: 'Deliver the completed project to the client.',
  },
];

export const WHY_CHOOSE_ME_ITEMS: WhyChooseMeItem[] = [
  {
    id: 'affordable',
    title: 'Affordable development services',
    description:
      'Transparent starting pricing built for students, solo founders, creators, and growing local businesses.',
  },
  {
    id: 'modern-design',
    title: 'Modern and user-friendly designs',
    description:
      'Clean layouts, intuitive navigation, and responsive screens that feel natural across mobile and desktop.',
  },
  {
    id: 'customized',
    title: 'Customized solutions',
    description:
      'Every project is tailored to your exact use case rather than forcing your idea into a rigid generic template.',
  },
  {
    id: 'practical-innovative',
    title: 'Practical and innovative development',
    description:
      'Real-world problem solving combining web engineering, Android mobile apps, and modern AI workflows.',
  },
  {
    id: 'clear-communication',
    title: 'Clear communication',
    description:
      'Honest scope discussions, straightforward explanations, and regular progress updates from start to finish.',
  },
  {
    id: 'client-focused',
    title: 'Client-focused approach',
    description:
      'Focused on outcomes that help your project, product launch, or business workflow succeed smoothly.',
  },
  {
    id: 'quality',
    title: 'Commitment to quality',
    description:
      'Careful attention to responsiveness, validation, edge cases, and clean handover before final delivery.',
  },
];

export const BUDGET_OPTIONS = [
  '₹4,999 – ₹7,999',
  '₹8,000 – ₹14,999',
  '₹15,000 – ₹24,999',
  '₹25,000+',
  'Need Quotation / Discuss Later',
];

export const TIMELINE_OPTIONS = [
  '1 – 2 Weeks',
  '2 – 4 Weeks',
  '1 – 2 Months',
  'Flexible / Project-Dependent',
];

export const GUIDANCE_TOPICS: GuidanceTopic[] = [
  'Website Development',
  'Android App Development',
  'AI Tools & AI Agents',
  'General Technology Guidance',
  'Other',
];
