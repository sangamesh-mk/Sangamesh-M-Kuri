import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderGit2,
  Github,
  Lock,
  Search,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectItem, ProjectStatus } from '../types/portfolio';
import { sanitizeExternalUrl } from '../utils/contactValidation';
import {
  extractUniqueTechnologies,
  filterProjects,
} from '../utils/portfolioFilters';

function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const isCompleted = status === 'Completed';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 ${
        isCompleted
          ? 'bg-[#22C55E]/12 text-[#15803D] dark:text-[#22C55E] border-[#22C55E]/30'
          : 'bg-[var(--accent-soft)] text-[#EA580C] dark:text-[#FB923C] border-[var(--accent-soft-border)]'
      }`}
    >
      {isCompleted ? (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{status}</span>
    </span>
  );
}

function ProjectPreviewImage({
  project,
  className = 'w-full h-full object-cover',
}: {
  project: ProjectItem;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [project.imageUrl]);

  if (failed || !project.imageUrl) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-surface">
        <FolderGit2 className="w-8 h-8 text-brand mb-2" aria-hidden="true" />
        <span className="font-display text-base font-semibold text-ink">
          {project.name}
        </span>
        <span className="text-xs text-ink-muted mt-1">{project.tagline}</span>
      </div>
    );
  }

  return (
    <img
      src={project.imageUrl}
      alt={`${project.name} project preview`}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ProjectsSection({
  projects,
  onTrackProjectView,
}: {
  projects: ProjectItem[];
  onTrackProjectView: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const availableTechs = useMemo(
    () => extractUniqueTechnologies(projects),
    [projects]
  );

  const filtered = useMemo(
    () =>
      filterProjects(projects, {
        searchQuery,
        selectedCategory: 'All',
        selectedTech,
      }),
    [projects, searchQuery, selectedTech]
  );

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  const openModal = (project: ProjectItem) => {
    setActiveProject(project);
    onTrackProjectView();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTech(null);
  };

  return (
    <section
      id="projects"
      className="py-20 lg:py-24 border-b border-line bg-surface theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand">
              Featured Projects
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
              Selected software, AI, and connected hardware builds
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <label htmlFor="project-search" className="sr-only">
              Search projects by name, description, or technology
            </label>
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or stack..."
              className="input-token w-full pl-10 pr-9 py-2.5 rounded-[11px] text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear project search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Technology Interactive Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-10">
          <div
            role="group"
            aria-label="Filter projects by technology"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setSelectedTech(null)}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 border ${
                selectedTech === null
                  ? 'border-brand text-white bg-brand shadow-xs'
                  : 'border-line bg-canvas text-ink-muted hover:border-brand hover:text-ink'
              }`}
            >
              All Technologies
            </button>
            {availableTechs.map((tech) => {
              const active = selectedTech === tech;
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() =>
                    setSelectedTech((prev) => (prev === tech ? null : tech))
                  }
                  className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 border ${
                    active
                      ? 'border-brand text-white bg-brand shadow-xs'
                      : 'border-line bg-canvas text-ink-muted hover:border-brand hover:text-ink'
                  }`}
                >
                  {tech}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-ink-muted tabular-nums whitespace-nowrap shrink-0 pt-1">
            Showing {filtered.length} of {projects.length} projects
          </span>
        </div>

        {/* Symmetrical 2-Column Project Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="surface-card-elevated rounded-2xl p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-ink">
              No projects match your current filter
            </p>
            <p className="text-sm text-ink-muted">
              Try clearing the search query or switching back to all technologies.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-primary mt-2 inline-flex items-center px-4 py-2 text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filtered.map((project) => {
              const isPrivate = project.visibility === 'private';
              const safeRepoUrl =
                !isPrivate && project.githubUrl
                  ? sanitizeExternalUrl(project.githubUrl)
                  : '';
              const hasPublicRepo = Boolean(
                !isPrivate && safeRepoUrl && safeRepoUrl !== '#'
              );
              const safeDemoUrl = project.liveDemoUrl
                ? sanitizeExternalUrl(project.liveDemoUrl)
                : '';
              const hasDemo = Boolean(safeDemoUrl && safeDemoUrl !== '#');

              return (
                <article
                  key={project.id}
                  data-testid={`project-card-${project.id}`}
                  className="surface-card-elevated surface-card-interactive h-full group rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5"
                >
                  {/* 16:9 Media Frame */}
                  <div className="aspect-video w-full overflow-hidden bg-muted border-b border-line shrink-0">
                    <ProjectPreviewImage
                      project={project}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-ink-muted tabular-nums truncate">
                          {project.year} · {project.role}
                        </span>
                        <ProjectStatusBadge status={project.status} />
                      </div>

                      <div>
                        <h3 className="font-display text-xl font-bold text-ink line-clamp-1">
                          {project.name}
                        </h3>
                        <p className="text-xs font-semibold text-brand mt-0.5 line-clamp-1">
                          {project.tagline}
                        </p>
                      </div>

                      <p className="text-sm text-ink-muted leading-relaxed line-clamp-3 min-h-[4.25rem]">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
                      <p
                        title={project.technologies.join(' · ')}
                        className="text-xs font-mono text-ink-muted truncate"
                      >
                        <span className="text-brand font-semibold">
                          {project.technologies[0]}
                        </span>
                        {project.technologies.length > 1
                          ? ` · ${project.technologies.slice(1).join(' · ')}`
                          : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Symmetrical Action Buttons Footer */}
                  <div className="px-6 py-4 border-t border-line bg-surface dark:bg-muted/60 grid grid-cols-2 gap-2.5 min-h-[104px] content-start">
                    {hasDemo ? (
                      <a
                        href={safeDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[11px] border border-line bg-muted text-ink-muted opacity-70 text-xs font-medium cursor-not-allowed whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        <span>Demo Coming Soon</span>
                      </button>
                    )}

                    {isPrivate ? (
                      <span
                        data-testid={`private-badge-${project.id}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[11px] border border-line bg-muted text-ink-muted text-xs font-medium whitespace-nowrap"
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                        <span>Private Repository</span>
                      </span>
                    ) : hasPublicRepo ? (
                      <>
                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.name} GitHub repository`}
                          className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>GitHub Repository</span>
                        </a>

                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Star ${project.name} repository on GitHub`}
                          className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Star className="w-3.5 h-3.5 shrink-0 text-brand" aria-hidden="true" />
                          <span>Star Repository</span>
                        </a>

                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.name} source code`}
                          className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Github className="w-3.5 h-3.5 shrink-0 text-brand" aria-hidden="true" />
                          <span>View Code</span>
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-brand" aria-hidden="true" />
                        <span>Project Details</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={{ opacity: 0, y: 8, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-2xl border border-line bg-canvas dark:bg-card overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-line">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-xs text-ink-muted tabular-nums">
                      {activeProject.year} · {activeProject.role}
                    </p>
                    <ProjectStatusBadge status={activeProject.status} />
                  </div>
                  <h3
                    id="project-modal-title"
                    className="font-display text-xl font-bold text-ink"
                  >
                    {activeProject.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="w-10 h-10 rounded-[11px] border border-line flex items-center justify-center text-ink-muted hover:text-ink hover:border-brand transition-colors shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-y-auto p-6 space-y-6">
                <div className="aspect-video w-full rounded-xl overflow-hidden border border-line bg-muted">
                  <ProjectPreviewImage project={activeProject} />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-brand">
                    {activeProject.tagline}
                  </p>
                  <p className="text-base text-ink/90 leading-relaxed">
                    {activeProject.fullDescription}
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-line">
                  <h4 className="font-display text-sm font-semibold text-ink">
                    Engineering &amp; Architecture Highlights
                  </h4>
                  <ul className="space-y-2">
                    {activeProject.architectureNotes.map((note) => (
                      <li
                        key={note}
                        className="text-sm text-ink-muted flex items-start gap-2.5"
                      >
                        <span className="text-brand font-mono text-xs mt-1">
                          —
                        </span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-4 border-t border-line">
                  <h4 className="font-display text-sm font-semibold text-ink">
                    Technologies Used
                  </h4>
                  <p className="text-sm font-mono text-ink-muted">
                    {activeProject.technologies.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-line flex flex-wrap items-center justify-end gap-3 bg-surface">
                {activeProject.visibility === 'private' ? (
                  <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] border border-line bg-muted text-ink-muted text-sm font-medium">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Private Repository</span>
                  </span>
                ) : (
                  activeProject.githubUrl && (
                    <>
                      <a
                        href={sanitizeExternalUrl(activeProject.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
                      >
                        <Star className="w-4 h-4 text-brand" aria-hidden="true" />
                        <span>Star Repository</span>
                      </a>
                      <a
                        href={sanitizeExternalUrl(activeProject.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
                      >
                        <Github className="w-4 h-4" aria-hidden="true" />
                        <span>GitHub Repository</span>
                      </a>
                    </>
                  )
                )}
                {activeProject.liveDemoUrl ? (
                  <a
                    href={sanitizeExternalUrl(activeProject.liveDemoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] border border-line bg-muted text-ink-muted opacity-70 text-sm font-medium cursor-not-allowed"
                  >
                    <ExternalLink className="w-4 h-4 opacity-60" aria-hidden="true" />
                    <span>Demo Coming Soon</span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
