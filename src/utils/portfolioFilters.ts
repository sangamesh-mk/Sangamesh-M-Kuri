import type {
  BlogPost,
  ProjectCategory,
  ProjectItem,
  SkillCategory,
  TimelineCategory,
  TimelineEntry,
} from '../types/portfolio';

export interface ProjectFilterOptions {
  searchQuery: string;
  selectedCategory: ProjectCategory;
  selectedTech: string | null;
}

export function filterProjects(
  projects: ProjectItem[],
  options: ProjectFilterOptions
): ProjectItem[] {
  const query = options.searchQuery.trim().toLowerCase();

  return projects.filter((project) => {
    if (
      options.selectedCategory !== 'All' &&
      project.category !== options.selectedCategory
    ) {
      return false;
    }

    if (
      options.selectedTech &&
      !project.technologies.some(
        (tech) => tech.toLowerCase() === options.selectedTech?.toLowerCase()
      )
    ) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      project.name,
      project.tagline,
      project.shortDescription,
      project.category,
      ...project.technologies,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

export function extractUniqueTechnologies(projects: ProjectItem[]): string[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tech of project.technologies) {
      counts.set(tech, (counts.get(tech) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tech]) => tech);
}

export function computeSkillUsageCount(
  skillName: string,
  projects: ProjectItem[]
): number {
  const normalized = skillName.trim().toLowerCase();
  return projects.filter((project) =>
    project.technologies.some((t) => t.toLowerCase() === normalized)
  ).length;
}

export function getMaxSkillUsageCount(
  categories: SkillCategory[],
  projects: ProjectItem[]
): number {
  let max = 1;
  for (const cat of categories) {
    for (const skill of cat.skills) {
      const count = computeSkillUsageCount(skill.name, projects);
      if (count > max) {
        max = count;
      }
    }
  }
  return max;
}

export interface BlogFilterOptions {
  searchQuery: string;
  selectedCategory: string;
  includeDrafts?: boolean;
}

export function filterBlogPosts(
  posts: BlogPost[],
  options: BlogFilterOptions
): BlogPost[] {
  const query = options.searchQuery.trim().toLowerCase();
  const includeDrafts = options.includeDrafts ?? false;

  return posts.filter((post) => {
    if (!includeDrafts && post.status === 'draft') {
      return false;
    }
    if (
      options.selectedCategory !== 'All' &&
      post.category !== options.selectedCategory
    ) {
      return false;
    }
    if (!query) {
      return true;
    }
    const haystack = [
      post.title,
      post.excerpt,
      post.category,
      post.introduction,
      ...post.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}

export function slugifyTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `article-${Date.now()}`;
}

export function estimateReadTime(textParts: string[]): string {
  const wordCount = textParts
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(wordCount / 180));
  return `${minutes} min read`;
}

export function getRelatedArticles(
  current: BlogPost,
  allPosts: BlogPost[],
  limit = 2
): BlogPost[] {
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));
  return allPosts
    .filter((post) => post.id !== current.id && post.status === 'published')
    .map((post) => {
      let score = post.category === current.category ? 2 : 0;
      for (const tag of post.tags) {
        if (currentTags.has(tag.toLowerCase())) {
          score += 1;
        }
      }
      return { post, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.post);
}

export interface TimelineCategoryGroup {
  category: TimelineCategory;
  label: string;
  subtitle: string;
  entries: TimelineEntry[];
}

const TIMELINE_CATEGORY_META: Record<
  TimelineCategory,
  { label: string; subtitle: string }
> = {
  Experience: {
    label: 'Experience',
    subtitle: 'Academic engineering track, application builds, and hardware systems',
  },
  Internship: {
    label: 'Internships',
    subtitle: 'Industry roles and practical software engineering experience',
  },
  Hackathon: {
    label: 'Hackathons & Project Expos',
    subtitle: 'Team prototyping events, competitions, and live technical showcases',
  },
  Certification: {
    label: 'Certifications',
    subtitle: 'Verified technical courses and credential achievements',
  },
  Academic: {
    label: 'Academic Results',
    subtitle: 'Semester performance and cumulative academic standing',
  },
  'Open Source': {
    label: 'Open Source & Coding Practice',
    subtitle: 'Version control workflows and structured problem solving',
  },
};

export const TIMELINE_GROUP_ORDER: TimelineCategory[] = [
  'Experience',
  'Internship',
  'Hackathon',
  'Certification',
  'Academic',
  'Open Source',
];

export function groupTimelineByCategory(
  timeline: TimelineEntry[],
  filter: 'All' | TimelineCategory
): TimelineCategoryGroup[] {
  const categoriesToShow =
    filter === 'All' ? TIMELINE_GROUP_ORDER : [filter];

  return categoriesToShow.map((category) => ({
    category,
    label: TIMELINE_CATEGORY_META[category].label,
    subtitle: TIMELINE_CATEGORY_META[category].subtitle,
    entries: timeline.filter((entry) => entry.category === category),
  }));
}

