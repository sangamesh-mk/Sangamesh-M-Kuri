import type { PortfolioConfig } from '../types/portfolio';
import { CENTRALIZED_SOCIAL_LINKS } from './socialLinks';

export const DEFAULT_PORTFOLIO_DATA: PortfolioConfig = {
  profile: {
    name: 'Sangamesh M Kuri',
    headline:
      'Computer Science Engineering Student | Software Developer | AI Enthusiast | Entrepreneur',
    roles: [
      'Software Developer',
      'AI Systems Builder',
      'Flutter App Developer',
      'Technology Entrepreneur',
    ],
    heroSummary:
      'Engineering practical software systems, Gemini-powered AI agents, mobile apps, and wearable hardware prototypes with an honest focus on learning by shipping.',
    location: 'Karnataka, India',
    email: 'sangameshmkuri94@gmail.com',
    avatarUrl: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.32.57_AM_8877211c.jpeg',
    aboutIntro:
      'I am a B.Tech Computer Science & Engineering student driven by a builder mindset—focusing on applied Python and Gemini AI workflows, Flutter mobile apps, embedded sensor systems, and foundational web engineering.',
    aboutDetails: {
      interests:
        'Autonomous AI agents with tool use and persistent memory, cross-platform Flutter apps, embedded hardware sensing, full-stack web engineering, and DSA problem solving.',
      philosophy:
        'Learn by shipping and stay honest about fundamentals. Every project—from AURA AI Agent to AlertXBand—deepens my understanding through real debugging and iteration.',
      goals:
        'Grow into a strong full-stack and AI systems engineer while progressively mastering C++, Java, backend engineering, and databases on my learning roadmap.',
      passion:
        'Turning practical campus and safety ideas—like Connect Campus, AURA AI Agent, AlertXBand, and this portfolio—into working software and hardware prototypes.',
    },
    focusHighlights: [
      { label: 'Core Discipline', value: 'B.Tech Computer Science & Engineering' },
      { label: 'Completed Builds', value: 'Connect Campus · AURA · AlertXBand · Portfolio' },
      { label: 'Primary Stack', value: 'Python · Flutter · Dart · C' },
      { label: 'Applied Focus', value: 'AI Agents · Mobile · Embedded · Web' },
    ],
  },

  skillCategories: [
    {
      id: 'programming',
      title: 'Programming & Development',
      description:
        'Core languages actively written across AI agents, mobile apps, and embedded firmware.',
      skills: [
        {
          name: 'Python',
          focusTag: 'AI Agent & Scripting',
          progressPct: 68,
          projectContext: 'AURA AI Agent · Gemini integration, calculator tool & persistent memory',
        },
        {
          name: 'Dart',
          focusTag: 'Mobile App Logic',
          progressPct: 38,
          projectContext: 'Connect Campus · Flutter application state & UI logic',
        },
        {
          name: 'C',
          focusTag: 'Embedded Firmware',
          progressPct: 30,
          projectContext: 'AlertXBand · Sensor logic & CSE fundamentals',
        },
      ],
    },
    {
      id: 'mobile',
      title: 'Mobile App Development',
      description:
        'Cross-platform mobile UI workflows built for student communication.',
      skills: [
        {
          name: 'Flutter',
          focusTag: 'Cross-Platform UI',
          progressPct: 48,
          projectContext: 'Connect Campus · Campus social & communication app',
        },
      ],
    },
    {
      id: 'ai',
      title: 'AI & Intelligent Systems',
      description:
        'Practical LLM API integration, tool calling, and persistent memory design.',
      skills: [
        {
          name: 'Gemini API',
          focusTag: 'Agent Reasoning',
          progressPct: 52,
          projectContext: 'AURA AI Agent · Model integration & tool-augmented responses',
        },
      ],
    },
    {
      id: 'embedded',
      title: 'Embedded Systems & Hardware',
      description:
        'Wearable hardware prototyping, sensor interfacing, and safety triggers.',
      skills: [
        {
          name: 'Embedded Systems',
          focusTag: 'Hardware Logic',
          progressPct: 35,
          projectContext: 'AlertXBand · Wearable safety monitoring architecture',
        },
        {
          name: 'Sensors & Hardware Integration',
          focusTag: 'Signal & Trigger I/O',
          progressPct: 38,
          projectContext: 'AlertXBand · Safety sensor inputs & hardware wiring',
        },
      ],
    },
    {
      id: 'web',
      title: 'Web Development',
      description:
        'Frontend structure, styling, components, bundling, and REST API routes from my portfolio.',
      skills: [
        {
          name: 'HTML',
          focusTag: 'Semantic Structure',
          progressPct: 48,
          projectContext: 'Personal Portfolio · Document markup, SEO & accessibility',
        },
        {
          name: 'CSS',
          focusTag: 'Responsive & Theme Styling',
          progressPct: 45,
          projectContext: 'Personal Portfolio · Responsive grids & dark/light styling',
        },
        {
          name: 'React',
          focusTag: 'Component UI',
          progressPct: 34,
          projectContext: 'Personal Portfolio · Modular interactive sections & modals',
        },
        {
          name: 'Vite',
          focusTag: 'Frontend Tooling',
          progressPct: 28,
          projectContext: 'Personal Portfolio · Build pipeline & dev configuration',
        },
        {
          name: 'REST APIs',
          focusTag: 'HTTP Endpoints',
          progressPct: 25,
          projectContext: 'Personal Portfolio · Contact & analytics API endpoints',
        },
        {
          name: 'JavaScript',
          focusTag: 'Web Scripting',
          progressPct: 24,
          projectContext: 'Personal Portfolio · Client interactions & web scripting basics',
        },
      ],
    },
    {
      id: 'tools',
      title: 'Tools & Version Control',
      description:
        'Source tracking, repository management, and collaborative code workflows.',
      skills: [
        {
          name: 'Git',
          focusTag: 'Version Control',
          progressPct: 40,
          projectContext: 'Commits, branching & project history across builds',
        },
        {
          name: 'GitHub',
          focusTag: 'Repository Hosting',
          progressPct: 45,
          projectContext: 'Hosting project repositories & documentation',
        },
      ],
    },
  ],

  plannedSkills: [
    {
      name: 'C++',
      roadmapArea: 'Data structures, algorithms & competitive programming',
      statusLabel: 'Planned (Future)',
    },
    {
      name: 'Java',
      roadmapArea: 'Object-oriented systems & backend foundations',
      statusLabel: 'Planned (Future)',
    },
    {
      name: 'Advanced JavaScript',
      roadmapArea: 'Asynchronous patterns, TypeScript depth & full-stack apps',
      statusLabel: 'Planned (Future)',
    },
    {
      name: 'Backend Development',
      roadmapArea: 'Node.js, Django & scalable server architectures',
      statusLabel: 'Planned (Future)',
    },
    {
      name: 'Databases',
      roadmapArea: 'PostgreSQL, MongoDB & structured data modeling',
      statusLabel: 'Planned (Future)',
    },
    {
      name: 'Machine Learning & Computer Vision',
      roadmapArea: 'Predictive models, NLP & visual inspection pipelines',
      statusLabel: 'Planned (Future)',
    },
  ],

  projects: [
    {
      id: 'alertxband',
      name: 'AlertXBand',
      tagline: 'Smart Wearable Safety Monitoring System',
      shortDescription:
        'A smart wearable safety monitoring system designed to improve personal safety through wearable hardware, sensors, and intelligent monitoring.',
      fullDescription:
        'A smart wearable safety monitoring system designed to improve personal safety through wearable hardware, sensors, and intelligent monitoring. Built with embedded C logic and sensor hardware integration to detect critical triggers reliably.',
      architectureNotes: [
        'Embedded C control logic reading safety sensor signals and handling alert states.',
        'Hardware-sensor integration tailored for compact wearable responsiveness.',
        'Iterative bench testing to reduce accidental triggers and verify emergency response.',
      ],
      category: 'Mobile & IoT',
      status: 'Completed',
      visibility: 'public',
      technologies: ['C', 'Embedded Systems', 'Sensors & Hardware Integration', 'Git', 'GitHub'],
      imageUrl: '/src/assets/images/project_alertxband_1795927021621.jpg',
      githubUrl: 'https://github.com/sangamesh-mk/AlertXBand',
      liveDemoUrl: 'https://github.com/sangamesh-mk/AlertXBand/releases',
      year: '2025',
      role: 'Embedded Hardware Builder',
    },
    {
      id: 'connect-campus',
      name: 'Connect Campus',
      tagline: 'Flutter Campus Social & Communication App',
      shortDescription:
        'A Flutter-based campus social and communication application designed to connect students through discussions, announcements, and campus interactions.',
      fullDescription:
        'A Flutter-based campus social and communication application designed to connect students through discussions, announcements, and campus interactions. Currently in active development using Flutter and Dart.',
      architectureNotes: [
        'Cross-platform mobile interface crafted in Flutter with modular Dart UI components.',
        'Dedicated views separating campus announcements from student community channels.',
        'Designed around clean mobile navigation, readability, and fast everyday campus access.',
      ],
      category: 'Mobile & IoT',
      status: 'In Progress',
      visibility: 'private',
      technologies: ['Flutter', 'Dart', 'Git', 'GitHub'],
      imageUrl: '/src/assets/images/project_connect_campus_1795927018494.jpg',
      year: '2026',
      role: 'Flutter App Developer',
    },
    {
      id: 'aura',
      name: 'AURA AI Agent',
      tagline: 'Python Autonomous AI Agent with Gemini & Memory',
      shortDescription:
        'A Python-based autonomous AI agent featuring Gemini integration, calculator tool execution, and persistent memory.',
      fullDescription:
        'A Python-based autonomous AI agent featuring Gemini integration, calculator tool execution, and persistent memory. Actively developed to combine LLM reasoning with deterministic tools and stateful context across sessions.',
      architectureNotes: [
        'Core agent orchestration loop written independently in Python.',
        'Gemini API integration paired with dedicated calculator functionality for accurate arithmetic.',
        'Persistent memory layer preserving conversation context and user state across sessions.',
      ],
      category: 'AI & ML',
      status: 'In Progress',
      visibility: 'public',
      technologies: ['Python', 'Gemini API', 'Git', 'GitHub'],
      imageUrl: '/src/assets/images/project_aura_agent_1795927019587.jpg',
      githubUrl: 'https://github.com/sangamesh-mk/AURA-AI-Agent',
      year: '2026',
      role: 'Python & AI Builder',
    },
    {
      id: 'personal-portfolio',
      name: 'Personal Portfolio',
      tagline: 'Developer Portfolio & Engineering Showcase',
      shortDescription:
        'A professional personal portfolio showcasing my projects, technical skills, development journey, and professional links.',
      fullDescription:
        'A professional personal portfolio showcasing my projects, technical skills, development journey, and professional links. Built with React, Vite, HTML, CSS, JavaScript, and REST API endpoints with ongoing iterative enhancements.',
      architectureNotes: [
        'Modular React component architecture bundled with Vite and responsive CSS styling.',
        'Express REST API routes handling validated contact form submissions and spam checks.',
        'Dual light/dark theme support and accessible semantic HTML structure.',
      ],
      category: 'Full-Stack',
      status: 'In Progress',
      visibility: 'public',
      technologies: ['React', 'Vite', 'HTML', 'CSS', 'JavaScript', 'REST APIs'],
      imageUrl: '/src/assets/images/project_clazio_1795927019575.jpg',
      year: '2026',
      role: 'Web Developer',
    },
  ],

  timeline: [
    {
      id: 'exp-cse-student',
      title: 'Computer Science Engineering Student',
      organization: '2nd Year B.Tech Computer Science & Engineering',
      period: '2nd Year',
      category: 'Experience',
      statusBadge: 'Current',
      description:
        'Currently studying in 2nd year B.Tech Computer Science & Engineering with a focus on programming fundamentals, computer science concepts, and software development.',
      highlights: [
        'Focused on programming fundamentals, core computer science concepts, and structured software development.',
      ],
    },
    {
      id: 'exp-fullstack-dev',
      title: 'Full-Stack & Application Development',
      organization: 'Independent Application Builds',
      period: 'In Progress',
      category: 'Experience',
      statusBadge: 'In Progress',
      description: 'Independently building real-world applications.',
      highlights: [],
      subItems: [
        {
          name: 'Connect Campus',
          description:
            'Flutter-based campus social and communication application. Currently in progress.',
          statusBadge: 'Currently Building',
        },
        {
          name: 'AURA AI Agent',
          description:
            'Python-based autonomous AI agent with Gemini integration, calculator functionality, and persistent memory. Currently in progress.',
          statusBadge: 'Currently Building',
        },
        {
          name: 'Personal Portfolio',
          description:
            'Professional portfolio website. Currently being developed.',
          statusBadge: 'In Progress',
        },
      ],
    },
    {
      id: 'exp-wearable-embedded',
      title: 'Smart Wearable & Embedded Systems Development',
      organization: 'AlertXBand',
      period: 'Completed',
      category: 'Experience',
      statusBadge: 'Completed',
      description:
        'AlertXBand: Smart wearable safety monitoring system involving hardware, sensors, and embedded systems. Project completed and released through GitHub.',
      repositoryUrl: 'https://github.com/sangamesh-mk/AlertXBand',
      highlights: [
        'Smart wearable safety monitoring system involving hardware, sensors, and embedded systems.',
        'Project completed and released through GitHub.',
      ],
    },
    {
      id: 'hack-sjcit-24h',
      title: 'National-Level 24-Hour Hackathon',
      organization: 'SJCIT',
      location: 'Chikkaballapura',
      period: 'Participant',
      category: 'Hackathon',
      statusBadge: 'Participant',
      description:
        'Participated in a national-level 24-hour hackathon involving collaborative problem-solving, rapid prototyping, and technical development.',
      highlights: ['Institution: SJCIT, Chikkaballapura'],
    },
    {
      id: 'hack-sjcit-5h',
      title: '5-Hour Hackathon',
      organization: 'SJCIT',
      location: 'Chikkaballapura',
      period: 'Participant',
      category: 'Hackathon',
      statusBadge: 'Participant',
      description:
        'Participated in a 5-hour hackathon focused on innovation, teamwork, and rapid project development.',
      highlights: ['Institution: SJCIT, Chikkaballapura'],
    },
    {
      id: 'hack-sjbit-expo',
      title: 'Project Expo',
      organization: 'SJB Institute of Technology',
      period: 'Project Expo Participant',
      category: 'Hackathon',
      statusBadge: 'Participant',
      description:
        'Participated in a project expo to showcase technical project work and gain experience in project demonstrations.',
      highlights: ['Institution: SJB Institute of Technology'],
    },
    {
      id: 'acad-first-year',
      title: 'First Year Academic Results',
      organization: 'B.Tech Computer Science & Engineering',
      period: 'First Year',
      category: 'Academic',
      statusBadge: 'Completed',
      description:
        'First-year engineering semester grades and cumulative academic performance.',
      metrics: [
        { label: 'First Year CGPA', value: '8.03', prominent: true },
        { label: 'Semester 1 SGPA', value: '7.8' },
        { label: 'Semester 2 SGPA', value: '8.3' },
      ],
      highlights: [
        'Semester 1 SGPA: 7.8',
        'Semester 2 SGPA: 8.3',
        'First Year CGPA: 8.03',
      ],
    },
    {
      id: 'os-git-github',
      title: 'Git & GitHub',
      organization: 'Version Control & Personal Repositories',
      period: 'Current',
      category: 'Open Source',
      statusBadge: 'Current',
      description:
        'Using Git and GitHub for version control, source code management, and maintaining personal project repositories.',
      highlights: [],
    },
    {
      id: 'os-hackerrank',
      title: 'HackerRank',
      organization: 'Programming Practice',
      period: 'Current',
      category: 'Open Source',
      statusBadge: 'Current',
      description:
        'Practicing programming problems and improving problem-solving skills.',
      highlights: [],
    },
    {
      id: 'os-leetcode',
      title: 'LeetCode',
      organization: 'DSA & Technical Interview Preparation',
      period: 'Current',
      category: 'Open Source',
      statusBadge: 'Current',
      description:
        'Practicing data structures and algorithms to strengthen coding and technical interview preparation.',
      highlights: [],
    },
  ],

  education: [
    {
      id: 'btech-cse',
      degree: 'Bachelor of Technology (B.Tech)',
      field: 'Computer Science and Engineering',
      college: 'Visvesvaraya Institute of Advanced Technology (VIAT) Chikkaballapura',
      collegeUrl: 'https://vtu.ac.in',
      university: 'Visvesvaraya Technological University (VTU)',
      graduationYear: 'Expected 2029',
      location: 'Karnataka, India',
      coursework: [
        'Programming in C & Python',
        'Data Structures & Algorithms',
        'Operating Systems',
        'Database Management Systems',
        'Computer Networks',
        'Software Engineering',
      ],
      achievements: [
        'Completed 4 hands-on software and hardware projects alongside core B.Tech curriculum.',
        'Built an autonomous Python AI agent (AURA), a Flutter campus app (Connect Campus), and a wearable safety prototype (AlertXBand).',
      ],
    },
  ],

  socialLinks: CENTRALIZED_SOCIAL_LINKS,

  blogPosts: [
    {
      id: 'blog-aura-agent',
      slug: 'building-aura-python-ai-agent',
      title: 'Building AURA: My Journey Creating a Python AI Agent',
      excerpt:
        'How I am building AURA in Python by combining Gemini API reasoning, a dedicated calculator tool, and persistent memory across sessions.',
      category: 'AI Systems',
      status: 'published',
      author: 'Sangamesh M Kuri',
      publishedAt: 'November 2026',
      readTime: '4 min read',
      tags: ['Python', 'Gemini API', 'Calculator Tool', 'Persistent Memory'],
      introduction:
        'AURA AI Agent started as a practical Python project to go beyond one-off prompt scripts. Instead of treating a language model as a standalone chat box, my goal is to build an autonomous agent that integrates the Gemini API with a reliable calculator tool and persistent memory—currently still in active development.',
      content: [
        'One of the first design decisions in AURA was deciding where language reasoning ends and deterministic tools begin. Language models are great at understanding natural phrasing, interpreting intent, and summarizing information, but simple tasks like exact arithmetic should be handled by real Python code.',
        'By pairing Gemini API responses with a dedicated calculator tool inside the Python workflow, AURA can process user questions cleanly while keeping math operations predictable. Alongside tool support, I am adding persistent memory so the agent can retain context across runs rather than starting from zero every session.',
        'Note: AURA AI Agent is an in-progress project on GitHub, and I continue to refine its structure as I learn more about AI agent design and Python.',
      ],
      technicalExplanations: [
        'Gemini API Integration: Handles natural-language understanding and generates conversational responses from user input.',
        'Calculator Tool Routing: Directs mathematical expressions to Python evaluation logic instead of relying purely on text generation.',
        'Persistent Memory Layer: Stores conversation state or remembered details outside temporary runtime variables so context survives across sessions.',
      ],
      codeSnippets: [
        {
          title: 'Illustrative Python Tool & Memory Flow',
          language: 'python',
          code: `import json
from pathlib import Path

MEMORY_FILE = Path("aura_memory.json")

def load_memory() -> list[dict]:
    if MEMORY_FILE.exists():
        return json.loads(MEMORY_FILE.read_text(encoding="utf-8"))
    return []

def calculate(a: float, b: float, op: str) -> float:
    if op == "+": return a + b
    if op == "-": return a - b
    if op == "*": return a * b
    if op == "/" and b != 0: return a / b
    raise ValueError("Unsupported operation")`,
        },
      ],
      lessonsLearned: [
        'Separating deterministic Python functions (like a calculator) from LLM generation makes agent behavior much easier to reason about.',
        'Persistent memory changes how you design prompts and state management compared to stateless scripts.',
        'Keeping modular files in GitHub makes iterating on an in-progress AI project much cleaner.',
      ],
      conclusion:
        'Building AURA has been my main hands-on introduction to applied AI engineering in Python. As development continues, my focus remains on keeping the Gemini integration, tool behavior, and memory handling simple, reliable, and well-structured.',
    },
    {
      id: 'blog-connect-campus',
      slug: 'structuring-campus-communication-flutter-dart',
      title: 'Structuring Campus Communication in Flutter & Dart',
      excerpt:
        'Notes from building Connect Campus, a Flutter and Dart mobile application designed to organize student communication and campus interactions.',
      category: 'Mobile Development',
      status: 'published',
      author: 'Sangamesh M Kuri',
      publishedAt: 'November 2026',
      readTime: '4 min read',
      tags: ['Flutter', 'Dart', 'Mobile UI'],
      introduction:
        'Connect Campus is an ongoing Flutter application aimed at helping students connect through discussions, announcements, and everyday campus communication. Building it has been my practical entry point into cross-platform mobile UI architecture with Dart.',
      content: [
        'In typical student group chats, important campus announcements quickly get buried under casual replies. When planning Connect Campus, I wanted to organize the mobile interface so discussions and campus updates feel clearly separated and easy to navigate.',
        'Working with Flutter pushed me to think in terms of composable widgets and predictable state updates. Rather than putting every screen element into one oversized widget file, breaking views into smaller Dart components keeps the layout readable as new screens are added.',
        'Note: Connect Campus is currently in progress in a private repository as I continue learning Dart patterns and improving the application flow.',
      ],
      technicalExplanations: [
        'Widget Composition in Flutter: Splitting cards, feed rows, and navigation bars into reusable Dart widgets improves maintainability.',
        'Dart Type Safety: Modeling campus posts and discussion items with explicit Dart classes catches UI data mismatches early.',
        'Mobile-First Spacing: Designing readable list items and touch targets keeps navigation comfortable on smaller screens.',
      ],
      codeSnippets: [
        {
          title: 'Dart Data Model & Modular Feed Item Pattern',
          language: 'dart',
          code: `class CampusUpdate {
  final String title;
  final String channel;
  final String summary;

  const CampusUpdate({
    required this.title,
    required this.channel,
    required this.summary,
  });
}`,
        },
      ],
      lessonsLearned: [
        'Planning screen hierarchy before writing nested Flutter widgets saves significant refactoring time.',
        'Keeping Dart models simple makes UI prototyping faster while the app is still evolving.',
        'Consistent spacing and clear typography matter just as much on mobile as adding features.',
      ],
      conclusion:
        'Developing Connect Campus is helping me build real confidence with Flutter and Dart. Even while the project is still in progress, structuring clean mobile flows has strengthened how I approach UI engineering.',
    },
    {
      id: 'blog-alertxband',
      slug: 'building-alertxband-smart-safety-wearable',
      title: 'Building AlertXBand: From Sensors to a Smart Safety Wearable',
      excerpt:
        'How I completed and released AlertXBand, a smart wearable safety monitoring system combining hardware, sensors, and embedded C logic.',
      category: 'Embedded & Hardware',
      status: 'published',
      author: 'Sangamesh M Kuri',
      publishedAt: 'November 2026',
      readTime: '4 min read',
      tags: ['C', 'Embedded Systems', 'Sensors & Hardware Integration'],
      introduction:
        'AlertXBand is a completed smart wearable safety monitoring system designed to improve personal safety using wearable hardware, sensors, and embedded systems. Building and releasing it on GitHub gave me hands-on experience bridging C programming fundamentals with physical hardware.',
      content: [
        'Unlike pure software apps, embedded hardware projects require thinking closely about physical inputs, reliable sensor readings, and clear alert states. In AlertXBand, the central challenge was coordinating sensor inputs with embedded monitoring logic so the wearable responds dependably when triggered.',
        'Writing embedded logic in C reinforced the importance of keeping state checks straightforward and predictable. Instead of overly complex abstractions, clear condition checks and modular hardware integration made testing and verification practical.',
        'Once the core monitoring workflow was completed, I organized the project and released it publicly through GitHub at github.com/sangamesh-mk/AlertXBand.',
      ],
      technicalExplanations: [
        'Sensor & Hardware Integration: Connecting safety monitoring sensors to read continuous physical state changes.',
        'Embedded C Monitoring Logic: Evaluating input signals inside structured firmware checks to trigger safety alerts.',
        'Release Packaging on GitHub: Documenting the project and publishing releases so the completed work is accessible and reproducible.',
      ],
      codeSnippets: [
        {
          title: 'Embedded C Safety State Monitoring Pattern',
          language: 'c',
          code: `typedef enum {
  STATE_IDLE = 0,
  STATE_ALERT_TRIGGERED = 1
} SafetyState;

SafetyState evaluate_safety_trigger(int sensor_active, int threshold_met) {
  if (sensor_active && threshold_met) {
    return STATE_ALERT_TRIGGERED;
  }
  return STATE_IDLE;
}`,
        },
      ],
      lessonsLearned: [
        'Hardware and sensor integration demands patient, step-by-step verification rather than assuming inputs are clean.',
        'C fundamentals learned in coursework translate directly to embedded monitoring logic.',
        'Documenting and releasing a completed build on GitHub turns a prototype into a shareable engineering milestone.',
      ],
      conclusion:
        'Completing AlertXBand taught me how software logic and physical sensors work together inside a wearable safety system. It remains my first completed and released hardware-software build.',
    },
    {
      id: 'blog-portfolio-react-vite',
      slug: 'building-engineering-portfolio-react-vite',
      title: 'Building My Engineering Portfolio with React and Vite',
      excerpt:
        'How I am developing my personal portfolio using React, Vite, HTML, CSS, JavaScript, and REST APIs while keeping every section honest and modular.',
      category: 'Web Development',
      status: 'published',
      author: 'Sangamesh M Kuri',
      publishedAt: 'November 2026',
      readTime: '4 min read',
      tags: ['React', 'Vite', 'HTML', 'CSS', 'JavaScript', 'REST APIs'],
      introduction:
        'A developer portfolio should reflect real engineering habits rather than inflated buzzwords. I am currently developing this portfolio website using React and Vite alongside HTML, CSS, JavaScript, and REST API endpoints to present my projects, skills, and learning journey clearly.',
      content: [
        'Instead of putting the entire website inside one large file, I organized the portfolio into focused sections—Hero, About, Technical Skills, Projects, Experience & Milestones, Technical Writing, and Contact. Keeping data separated from UI components makes updating project links, skill progress, or timeline milestones straightforward.',
        'On the styling side, I used clean CSS layouts with responsive grids, consistent card heights, and a dark/light theme toggle. Adding interactive filters for projects, timeline categories, and articles also gave me hands-on practice with React state and derived filtering logic.',
        'This portfolio is continuously evolving as I ship new projects and add certifications, internships, and technical notes.',
      ],
      technicalExplanations: [
        'Modular React Sections: Splitting the page into dedicated components keeps state localized and easy to maintain.',
        'Vite Build Pipeline: Provides fast local bundling and clean TypeScript compilation for static and full-stack builds.',
        'REST API Contact Handling: Validates user contact form submissions before sending responses.',
      ],
      codeSnippets: [
        {
          title: 'Derived Filtering Pattern with React useMemo',
          language: 'tsx',
          code: `const filteredProjects = useMemo(() => {
  return filterProjects(projects, {
    searchQuery,
    selectedCategory: 'All',
    selectedTech,
  });
}, [projects, searchQuery, selectedTech]);`,
        },
      ],
      lessonsLearned: [
        'Separating structured portfolio data from presentation components makes iteration fast and clean.',
        'Symmetrical grids, accessible semantics, and honest skill representation make a portfolio far stronger than decorative clutter.',
        'Treating a personal website as an ongoing engineering project encourages better code organization.',
      ],
      conclusion:
        'Developing this portfolio with React and Vite is actively sharpening my frontend skills while giving me a practical space to document every step of my CSE journey.',
    },
    {
      id: 'blog-git-github-workflow',
      slug: 'how-i-use-git-and-github-for-projects',
      title: 'How I Use Git and GitHub to Manage My Projects',
      excerpt:
        'My practical workflow for tracking changes with Git, managing public and private repositories on GitHub, and keeping projects organized.',
      category: 'Software Engineering',
      status: 'published',
      author: 'Sangamesh M Kuri',
      publishedAt: 'November 2026',
      readTime: '3 min read',
      tags: ['Git', 'GitHub', 'Version Control'],
      introduction:
        'Across projects like AlertXBand, AURA AI Agent, Connect Campus, and this portfolio, Git and GitHub form the backbone of how I organize code, track progress, and share completed work.',
      content: [
        'Early on, it is tempting to keep multiple copied folders when experimenting with code. Learning to rely on Git commits instead made it much easier to test ideas safely and keep a clear history of what changed and why.',
        'On GitHub, I also separate repositories based on readiness and privacy—keeping AlertXBand and AURA AI Agent public while maintaining Connect Campus in a private repository during active development. Using releases and clear READMEs helps present completed builds like AlertXBand cleanly.',
      ],
      technicalExplanations: [
        'Incremental Commits: Checking status and staging focused changes keeps commit history readable.',
        'Public vs. Private Repositories: Keeping active or sensitive work private while sharing open builds publicly on GitHub.',
        'Releases & Documentation: Packaging finished versions cleanly so others can inspect or test the project.',
      ],
      codeSnippets: [
        {
          title: 'Core Daily Git Commands I Use Across Builds',
          language: 'bash',
          code: `git status
git add .
git commit -m "Update project module and documentation"
git push origin main`,
        },
      ],
      lessonsLearned: [
        'Small, descriptive commits make debugging regressions much less stressful.',
        'Consistent repository structure saves time when switching between Python, Flutter, C, and React projects.',
      ],
      conclusion:
        'Git and GitHub are foundational habits I use across every project, regardless of the language or platform.',
    },
    {
      id: 'blog-cse-learning-journey',
      slug: 'my-cse-learning-journey-fundamentals-to-projects',
      title: 'My CSE Learning Journey: From Programming Fundamentals to Real Projects',
      excerpt:
        'Reflecting on my path as a 2nd-year B.Tech CSE student—balancing coursework, 8.03 first-year CGPA, coding practice, hackathons, and hands-on builds.',
      category: 'Learning Journey',
      status: 'published',
      author: 'Sangamesh M Kuri',
      publishedAt: 'November 2026',
      readTime: '4 min read',
      tags: ['Python', 'C', 'DSA', 'Hackathons', 'B.Tech CSE'],
      introduction:
        'As a 2nd-year B.Tech Computer Science and Engineering student at Visvesvaraya Institute of Advanced Technology (VIAT) Chikkaballapura under VTU, my goal has been to connect classroom fundamentals directly with working software and hardware projects.',
      content: [
        'My first year focused heavily on building a dependable academic foundation—finishing Semester 1 with a 7.8 SGPA, Semester 2 with an 8.3 SGPA, and a First Year CGPA of 8.03. Alongside coursework, learning C and Python gave me the confidence to start building real projects instead of stopping at textbook exercises.',
        'Outside regular classes, participating in events like the National-Level 24-Hour Hackathon and 5-Hour Hackathon at SJCIT Chikkaballapura and the Project Expo at SJB Institute of Technology taught me how teamwork, rapid prototyping, and clear project demonstrations feel in practice.',
        'Today, I continue practicing programming problems on HackerRank and strengthening data structures and algorithms on LeetCode, while advancing my roadmap toward C++, Java, backend development, and databases.',
      ],
      technicalExplanations: [
        'Fundamentals First: Strengthening C and Python concepts supports both embedded builds (AlertXBand) and AI agents (AURA).',
        'Practice Through Problem Solving: Using HackerRank and LeetCode to sharpen logic and DSA thinking.',
        'Learning by Shipping: Applying concepts across mobile (Connect Campus), AI (AURA), embedded systems (AlertXBand), and web (Portfolio).',
      ],
      lessonsLearned: [
        'Steady academic consistency and hands-on building reinforce each other.',
        'Hackathons and project expos reveal how important clear communication and teamwork are under time pressure.',
        'Being honest about what you know today and what is still on your learning roadmap keeps growth focused.',
      ],
      conclusion:
        'I am still early in my engineering journey, and every project, hackathon, and coding practice session adds another building block toward becoming a well-rounded software engineer.',
    },
  ],
};
