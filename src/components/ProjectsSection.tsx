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
          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
          : 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25'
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
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#101420] dark:to-[#080A10]">
        <FolderGit2
          className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2"
          aria-hidden="true"
        />
        <span className="font-display text-base font-semibold text-slate-900 dark:text-white">
          {project.name}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {project.tagline}
        </span>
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
      className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              Featured Projects
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Selected software, AI, and connected hardware builds
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <label htmlFor="project-search" className="sr-only">
              Search projects by name, description, or technology
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or stack..."
              className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear project search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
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
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                selectedTech === null
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tech}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0 pt-1">
            Showing {filtered.length} of {projects.length} projects
          </span>
        </div>

        {/* Symmetrical 2-Column Project Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#0D1017] p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              No projects match your current filter
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Try clearing the search query or switching back to all technologies.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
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
                  className="h-full group rounded-2xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] overflow-hidden flex flex-col transition-colors hover:border-blue-500/60 dark:hover:border-blue-500/50"
                >
                  {/* 16:9 Media Frame */}
                  <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-[#090B10] border-b border-slate-200/80 dark:border-zinc-800/80 shrink-0">
                    <ProjectPreviewImage
                      project={project}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {project.year} · {project.role}
                        </span>
                        <ProjectStatusBadge status={project.status} />
                      </div>

                      <div>
                        <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white line-clamp-1">
                          {project.name}
                        </h3>
                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-0.5 line-clamp-1">
                          {project.tagline}
                        </p>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 min-h-[4.25rem]">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                      <p
                        title={project.technologies.join(' · ')}
                        className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate"
                      >
                        {project.technologies.join(' · ')}
                      </p>
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Symmetrical Action Buttons Footer */}
                  <div className="px-6 py-4 border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/70 dark:bg-[#090B10] grid grid-cols-2 gap-2.5 min-h-[104px] content-start">
                    {hasDemo ? (
                      <a
                        href={safeDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900/70 text-slate-400 dark:text-slate-500 text-xs font-medium cursor-not-allowed whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        <span>Demo Coming Soon</span>
                      </button>
                    )}

                    {isPrivate ? (
                      <span
                        data-testid={`private-badge-${project.id}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900/60 text-slate-600 dark:text-slate-300 text-xs font-medium whitespace-nowrap"
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        <span>Private Repository</span>
                      </span>
                    ) : hasPublicRepo ? (
                      <>
                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.name} GitHub repository`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] hover:border-blue-500 dark:hover:border-blue-500 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>GitHub Repository</span>
                        </a>

                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Star ${project.name} repository on GitHub`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] hover:border-amber-500/70 dark:hover:border-amber-500/70 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <Star className="w-3.5 h-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                          <span>Star Repository</span>
                        </a>

                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.name} source code`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] hover:border-blue-500 dark:hover:border-blue-500 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>View Code</span>
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] hover:border-blue-500 dark:hover:border-blue-500 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
              className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-zinc-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {activeProject.year} · {activeProject.role}
                    </p>
                    <ProjectStatusBadge status={activeProject.status} />
                  </div>
                  <h3
                    id="project-modal-title"
                    className="font-display text-xl font-bold text-slate-950 dark:text-white"
                  >
                    {activeProject.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="w-10 h-10 rounded-lg border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-y-auto p-6 space-y-6">
                <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-[#080A0F]">
                  <ProjectPreviewImage project={activeProject} />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {activeProject.tagline}
                  </p>
                  <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeProject.fullDescription}
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-zinc-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Engineering &amp; Architecture Highlights
                  </h4>
                  <ul className="space-y-2">
                    {activeProject.architectureNotes.map((note) => (
                      <li
                        key={note}
                        className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2.5"
                      >
                        <span className="text-blue-600 dark:text-blue-400 font-mono text-xs mt-1">
                          —
                        </span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-4 border-t border-slate-200 dark:border-zinc-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Technologies Used
                  </h4>
                  <p className="text-sm font-mono text-slate-600 dark:text-slate-300">
                    {activeProject.technologies.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-end gap-3 bg-slate-50 dark:bg-[#090B10]">
                {activeProject.visibility === 'private' ? (
                  <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900/60 text-slate-600 dark:text-slate-300 text-sm font-medium">
                    <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    <span>Private Repository</span>
                  </span>
                ) : (
                  activeProject.githubUrl && (
                    <>
                      <a
                        href={sanitizeExternalUrl(activeProject.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:border-amber-500 transition-colors"
                      >
                        <Star className="w-4 h-4 text-amber-500" aria-hidden="true" />
                        <span>Star Repository</span>
                      </a>
                      <a
                        href={sanitizeExternalUrl(activeProject.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:border-blue-500 transition-colors"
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
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900/70 text-slate-400 dark:text-slate-500 text-sm font-medium cursor-not-allowed"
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
