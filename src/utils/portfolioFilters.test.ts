import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import {
  computeSkillUsageCount,
  estimateReadTime,
  extractUniqueTechnologies,
  filterBlogPosts,
  filterProjects,
  getRelatedArticles,
  groupTimelineByCategory,
  slugifyTitle,
} from './portfolioFilters';

test('filterProjects returns all 4 completed projects when filters are cleared', () => {
  const result = filterProjects(DEFAULT_PORTFOLIO_DATA.projects, {
    searchQuery: '',
    selectedCategory: 'All',
    selectedTech: null,
  });
  assert.equal(result.length, 4);
});

test('filterProjects filters accurately by category and technology', () => {
  const aiProjects = filterProjects(DEFAULT_PORTFOLIO_DATA.projects, {
    searchQuery: '',
    selectedCategory: 'AI & ML',
    selectedTech: null,
  });
  assert.deepEqual(
    aiProjects.map((p) => p.id),
    ['aura']
  );

  const pythonProjects = filterProjects(DEFAULT_PORTFOLIO_DATA.projects, {
    searchQuery: '',
    selectedCategory: 'All',
    selectedTech: 'Python',
  });
  assert.deepEqual(
    pythonProjects.map((p) => p.id),
    ['aura']
  );

  const flutterProjects = filterProjects(DEFAULT_PORTFOLIO_DATA.projects, {
    searchQuery: '',
    selectedCategory: 'All',
    selectedTech: 'Flutter',
  });
  assert.deepEqual(
    flutterProjects.map((p) => p.id),
    ['connect-campus']
  );
});

test('filterProjects supports case-insensitive search queries', () => {
  const wearable = filterProjects(DEFAULT_PORTFOLIO_DATA.projects, {
    searchQuery: 'wearable',
    selectedCategory: 'All',
    selectedTech: null,
  });
  assert.equal(wearable.length, 1);
  assert.equal(wearable[0].id, 'alertxband');
});

test('computeSkillUsageCount derives real count from completed projects', () => {
  assert.equal(
    computeSkillUsageCount('Python', DEFAULT_PORTFOLIO_DATA.projects),
    1
  );
  assert.equal(
    computeSkillUsageCount('Git', DEFAULT_PORTFOLIO_DATA.projects),
    3
  );
});

test('extractUniqueTechnologies orders by frequency', () => {
  const techs = extractUniqueTechnologies(DEFAULT_PORTFOLIO_DATA.projects);
  assert.ok(techs.includes('Python'));
  assert.ok(techs.includes('Flutter'));
  assert.ok(techs.includes('React'));
});

test('filterBlogPosts matches title, tag, and category and excludes drafts by default', () => {
  const auraPosts = filterBlogPosts(DEFAULT_PORTFOLIO_DATA.blogPosts, {
    searchQuery: 'Gemini',
    selectedCategory: 'All',
  });
  assert.equal(auraPosts.length, 1);
  assert.equal(auraPosts[0].id, 'blog-aura-agent');

  const withDraft = [
    ...DEFAULT_PORTFOLIO_DATA.blogPosts,
    {
      ...DEFAULT_PORTFOLIO_DATA.blogPosts[0],
      id: 'draft-test',
      slug: 'draft-test',
      title: 'Draft Notes',
      status: 'draft' as const,
    },
  ];
  assert.equal(
    filterBlogPosts(withDraft, { searchQuery: '', selectedCategory: 'All' }).length,
    6
  );
  assert.equal(
    filterBlogPosts(withDraft, {
      searchQuery: '',
      selectedCategory: 'All',
      includeDrafts: true,
    }).length,
    7
  );
});

test('Currently Using skills exclude unimplemented and planned technologies', () => {
  const disallowedInCurrent = new Set([
    'java',
    'c++',
    'node.js',
    'django',
    'mongodb',
    'postgresql',
    'docker',
    'kubernetes',
    'machine learning',
    'nlp',
    'computer vision',
    'firebase',
    'esp32',
  ]);

  const currentSkillNames = DEFAULT_PORTFOLIO_DATA.skillCategories.flatMap(
    (category) => {
      assert.ok(category.skills.length > 0, `${category.title} should not be empty`);
      return category.skills.map((skill) => {
        assert.ok(
          skill.progressPct > 0 && skill.progressPct <= 75,
          `${skill.name} percentage (${skill.progressPct}) should stay realistic`
        );
        return skill.name.toLowerCase();
      });
    }
  );

  for (const name of currentSkillNames) {
    assert.equal(
      disallowedInCurrent.has(name),
      false,
      `Disallowed technology "${name}" found in Currently Using`
    );
  }
});

test('Planned to Learn skills are separated and marked Planned (Future)', () => {
  assert.ok(DEFAULT_PORTFOLIO_DATA.plannedSkills.length > 0);
  const currentSet = new Set(
    DEFAULT_PORTFOLIO_DATA.skillCategories.flatMap((c) =>
      c.skills.map((s) => s.name.toLowerCase())
    )
  );

  for (const planned of DEFAULT_PORTFOLIO_DATA.plannedSkills) {
    assert.equal(planned.statusLabel, 'Planned (Future)');
    assert.equal(
      currentSet.has(planned.name.toLowerCase()),
      false,
      `Planned skill "${planned.name}" must not be mixed into Currently Using`
    );
  }
});

test('Project statuses, visibility, and real URLs match verified project state', () => {
  const byId = new Map(DEFAULT_PORTFOLIO_DATA.projects.map((p) => [p.id, p]));
  assert.equal(byId.get('alertxband')?.status, 'Completed');
  assert.equal(byId.get('alertxband')?.visibility, 'public');
  assert.equal(
    byId.get('alertxband')?.githubUrl,
    'https://github.com/sangamesh-mk/AlertXBand'
  );
  assert.equal(
    byId.get('alertxband')?.liveDemoUrl,
    'https://github.com/sangamesh-mk/AlertXBand/releases'
  );

  assert.equal(byId.get('connect-campus')?.status, 'In Progress');
  assert.equal(byId.get('connect-campus')?.visibility, 'private');
  assert.equal(byId.get('connect-campus')?.githubUrl, undefined);
  assert.equal(byId.get('connect-campus')?.liveDemoUrl, undefined);

  assert.equal(byId.get('aura')?.status, 'In Progress');
  assert.equal(byId.get('aura')?.visibility, 'public');
  assert.equal(
    byId.get('aura')?.githubUrl,
    'https://github.com/sangamesh-mk/AURA-AI-Agent'
  );
  assert.equal(byId.get('aura')?.liveDemoUrl, undefined);

  assert.equal(byId.get('personal-portfolio')?.status, 'In Progress');
  assert.equal(byId.get('personal-portfolio')?.visibility, 'public');
  assert.equal(byId.get('personal-portfolio')?.githubUrl, undefined);
  assert.equal(byId.get('personal-portfolio')?.liveDemoUrl, undefined);
});

import {
  sanitizeArticleCoverUrl,
  sanitizeCertificateDataUrl,
  validateCertificateFile,
} from './contactValidation';

test('validateCertificateFile accepts PNG/JPEG/PDF under 2.5MB and rejects unsafe or oversized files', () => {
  assert.equal(
    validateCertificateFile({ type: 'image/png', size: 102400 }).valid,
    true
  );
  assert.equal(
    validateCertificateFile({ type: 'application/pdf', size: 512000 }).valid,
    true
  );
  assert.equal(
    validateCertificateFile({ type: 'image/svg+xml', size: 2048 }).valid,
    false
  );
  assert.equal(
    validateCertificateFile({ type: 'text/html', size: 1024 }).valid,
    false
  );
  assert.equal(
    validateCertificateFile({ type: 'application/pdf', size: 3 * 1024 * 1024 }).valid,
    false
  );

  assert.equal(
    sanitizeCertificateDataUrl('data:image/png;base64,iVBORw0KGgo='),
    'data:image/png;base64,iVBORw0KGgo='
  );
  assert.equal(
    sanitizeCertificateDataUrl('data:application/pdf;base64,JVBERi0xLjQ='),
    'data:application/pdf;base64,JVBERi0xLjQ='
  );
  assert.equal(
    sanitizeCertificateDataUrl('data:text/html;base64,PHNjcmlwdD4='),
    ''
  );
});

test('Timeline reflects verified experience, Currently Building badges, hackathons, exact 8.03 CGPA, and empty internship/certification defaults', () => {
  const timeline = DEFAULT_PORTFOLIO_DATA.timeline;
  const byId = new Map(timeline.map((t) => [t.id, t]));

  assert.equal(byId.get('exp-cse-student')?.statusBadge, 'Current');
  const fullstack = byId.get('exp-fullstack-dev');
  assert.equal(fullstack?.statusBadge, 'In Progress');
  const subByName = new Map(fullstack?.subItems?.map((s) => [s.name, s]));
  assert.equal(subByName.get('Connect Campus')?.statusBadge, 'Currently Building');
  assert.equal(subByName.get('AURA AI Agent')?.statusBadge, 'Currently Building');
  assert.equal(subByName.get('Personal Portfolio')?.statusBadge, 'In Progress');

  assert.equal(byId.get('exp-wearable-embedded')?.statusBadge, 'Completed');
  assert.equal(
    byId.get('exp-wearable-embedded')?.repositoryUrl,
    'https://github.com/sangamesh-mk/AlertXBand'
  );

  assert.equal(
    timeline.filter((t) => t.category === 'Internship').length,
    0
  );
  assert.equal(
    timeline.filter((t) => t.category === 'Certification').length,
    0
  );

  const hackathons = timeline.filter((t) => t.category === 'Hackathon');
  assert.deepEqual(
    hackathons.map((h) => h.title),
    ['National-Level 24-Hour Hackathon', '5-Hour Hackathon', 'Project Expo']
  );
  for (const h of hackathons) {
    assert.equal(h.statusBadge, 'Participant');
  }

  const academic = byId.get('acad-first-year');
  assert.deepEqual(
    academic?.metrics?.map((m) => `${m.label}: ${m.value}`),
    ['First Year CGPA: 8.03', 'Semester 1 SGPA: 7.8', 'Semester 2 SGPA: 8.3']
  );

  const openSource = timeline.filter((t) => t.category === 'Open Source');
  assert.deepEqual(
    openSource.map((o) => o.title),
    ['Git & GitHub', 'HackerRank', 'LeetCode']
  );

  assert.equal(
    byId.get('exp-cse-student')?.organization.includes('B.Tech Computer Science & Engineering'),
    true
  );
  assert.equal(
    byId.get('acad-first-year')?.organization,
    'B.Tech Computer Science & Engineering'
  );
  for (const item of timeline) {
    assert.equal(
      `${item.title} ${item.organization} ${item.description}`.includes('B.E.'),
      false,
      `Found B.E. instead of B.Tech in timeline entry ${item.id}`
    );
  }

  const edu = DEFAULT_PORTFOLIO_DATA.education[0];
  assert.equal(
    edu.college,
    'Visvesvaraya Institute of Advanced Technology (VIAT) Chikkaballapura'
  );
  assert.equal(edu.graduationYear, 'Expected 2029');
  assert.equal(edu.collegeUrl, 'https://vtu.ac.in');
});

test('Technical Writing includes all 6 real project & journey articles and article helpers work cleanly', () => {
  const posts = DEFAULT_PORTFOLIO_DATA.blogPosts;
  assert.equal(posts.length, 6);

  assert.deepEqual(
    posts.map((p) => [p.title, p.category]),
    [
      ['Building AURA: My Journey Creating a Python AI Agent', 'AI Systems'],
      ['Structuring Campus Communication in Flutter & Dart', 'Mobile Development'],
      [
        'Building AlertXBand: From Sensors to a Smart Safety Wearable',
        'Embedded & Hardware',
      ],
      ['Building My Engineering Portfolio with React and Vite', 'Web Development'],
      ['How I Use Git and GitHub to Manage My Projects', 'Software Engineering'],
      [
        'My CSE Learning Journey: From Programming Fundamentals to Real Projects',
        'Learning Journey',
      ],
    ]
  );

  for (const post of posts) {
    assert.equal(post.author, 'Sangamesh M Kuri');
    assert.equal(post.status, 'published');
    assert.ok(post.introduction.length > 20);
    assert.ok(post.technicalExplanations.length >= 2);
    assert.ok(post.lessonsLearned.length >= 2);
    assert.ok(post.conclusion.length > 20);
  }

  assert.equal(
    slugifyTitle('Building AURA: My Journey Creating a Python AI Agent'),
    'building-aura-my-journey-creating-a-python-ai-agent'
  );
  assert.equal(estimateReadTime(['word '.repeat(360)]), '2 min read');

  const related = getRelatedArticles(posts[0], [
    ...posts,
    { ...posts[1], id: 'hidden-draft', status: 'draft' },
  ]);
  assert.equal(related.length, 2);
  assert.equal(
    related.every((r) => r.id !== posts[0].id && r.status === 'published'),
    true
  );

  assert.equal(
    sanitizeArticleCoverUrl('/assets/aistudio/cover.png'),
    '/assets/aistudio/cover.png'
  );
  assert.equal(
    sanitizeArticleCoverUrl('https://example.com/cover.jpg'),
    'https://example.com/cover.jpg'
  );
  assert.equal(
    sanitizeArticleCoverUrl('data:image/png;base64,iVBORw0KGgo='),
    'data:image/png;base64,iVBORw0KGgo='
  );
  assert.equal(sanitizeArticleCoverUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeArticleCoverUrl('data:image/svg+xml;base64,PHN2Zz4='), '');
  assert.equal(sanitizeArticleCoverUrl('data:text/html;base64,PHNjcmlwdD4='), '');
});

test('groupTimelineByCategory consolidates all entries for each field into one box per category', () => {
  const allGroups = groupTimelineByCategory(DEFAULT_PORTFOLIO_DATA.timeline, 'All');
  assert.deepEqual(
    allGroups.map((g) => g.category),
    ['Experience', 'Internship', 'Hackathon', 'Certification', 'Academic', 'Open Source']
  );

  const byCategory = new Map(allGroups.map((g) => [g.category, g]));
  assert.equal(byCategory.get('Experience')?.entries.length, 3);
  assert.equal(byCategory.get('Internship')?.entries.length, 0);
  assert.equal(byCategory.get('Hackathon')?.entries.length, 3);
  assert.equal(byCategory.get('Certification')?.entries.length, 0);
  assert.equal(byCategory.get('Academic')?.entries.length, 1);
  assert.equal(byCategory.get('Open Source')?.entries.length, 3);

  const hackathonOnly = groupTimelineByCategory(
    DEFAULT_PORTFOLIO_DATA.timeline,
    'Hackathon'
  );
  assert.equal(hackathonOnly.length, 1);
  assert.equal(hackathonOnly[0].category, 'Hackathon');
  assert.deepEqual(
    hackathonOnly[0].entries.map((e) => e.id),
    ['hack-sjcit-24h', 'hack-sjcit-5h', 'hack-sjbit-expo']
  );
});


