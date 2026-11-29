import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Hammer,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  EducationEntry,
  TimelineCategory,
  TimelineEntry,
  TimelineStatus,
} from '../types/portfolio';
import {
  sanitizeCertificateDataUrl,
  sanitizeExternalUrl,
} from '../utils/contactValidation';

const TIMELINE_FILTERS: ('All' | TimelineCategory)[] = [
  'All',
  'Experience',
  'Internship',
  'Hackathon',
  'Certification',
  'Academic',
  'Open Source',
];

export interface EditorOpenOptions {
  tab?: 'profile' | 'education' | 'timeline' | 'links';
  addCategory?: TimelineCategory;
}

function TimelineStatusBadge({ status }: { status: TimelineStatus }) {
  const styles: Record<TimelineStatus, string> = {
    Completed:
      'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    Current:
      'bg-blue-500/12 text-blue-700 dark:text-blue-400 border-blue-500/25',
    'Currently Building':
      'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25',
    'In Progress':
      'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25',
    Participant:
      'bg-violet-500/12 text-violet-700 dark:text-violet-400 border-violet-500/25',
  };

  const renderIcon = () => {
    if (status === 'Completed') {
      return <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />;
    }
    if (status === 'Currently Building') {
      return <Hammer className="w-3 h-3 shrink-0" aria-hidden="true" />;
    }
    if (status === 'Current') {
      return <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />;
    }
    if (status === 'Participant') {
      return <Award className="w-3 h-3 shrink-0" aria-hidden="true" />;
    }
    return <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />;
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 ${styles[status]}`}
    >
      {renderIcon()}
      <span>{status}</span>
    </span>
  );
}

export function ExperienceAndEducation({
  timeline,
  education,
  onOpenEditor,
}: {
  timeline: TimelineEntry[];
  education: EducationEntry[];
  onOpenEditor: (options?: EditorOpenOptions) => void;
}) {
  const [filter, setFilter] = useState<'All' | TimelineCategory>('All');
  const [previewCert, setPreviewCert] = useState<TimelineEntry | null>(null);

  useEffect(() => {
    if (!previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewCert]);

  const visibleTimeline =
    filter === 'All'
      ? timeline
      : timeline.filter((entry) => entry.category === filter);

  const hasInternships = timeline.some((e) => e.category === 'Internship');
  const hasCertifications = timeline.some((e) => e.category === 'Certification');

  const renderEmptyStateCard = (
    category: 'Internship' | 'Certification',
    keyPrefix: string
  ) => {
    const isInternship = category === 'Internship';
    const message = isInternship
      ? 'No internships yet — currently focused on academic learning and project development. Open to future internship opportunities.'
      : 'Certifications coming soon.';

    return (
      <div
        key={`${keyPrefix}-${category}`}
        data-testid={`timeline-empty-${category.toLowerCase()}`}
        className="relative rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-white/80 dark:bg-[#0D1017]/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isInternship ? 'Internships' : 'Certifications'}
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {message}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onOpenEditor({ tab: 'timeline', addCategory: category })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#090B10] hover:border-blue-500 text-xs font-semibold text-blue-600 dark:text-blue-400 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add {category}</span>
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Experience & Achievements Timeline */}
      <section
        id="experience"
        className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-100/50 dark:bg-[#08090E]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
                Experience &amp; Milestones
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Engineering journey, open source, and academic milestones
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenEditor({ tab: 'timeline' })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
            >
              <Pencil
                className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <span>Edit Timeline &amp; Details</span>
            </button>
          </div>

          {/* Interactive Timeline Category Tabs */}
          <div
            role="group"
            aria-label="Filter timeline entries"
            className="flex flex-wrap items-center gap-1.5 mb-10"
          >
            {TIMELINE_FILTERS.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-[#0D1017] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-zinc-600'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {visibleTimeline.length === 0 ? (
            filter === 'Internship' || filter === 'Certification' ? (
              renderEmptyStateCard(filter, 'filtered-empty')
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-8 text-center space-y-3">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  No entries recorded under {filter} yet.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onOpenEditor({
                      tab: 'timeline',
                      addCategory: filter === 'All' ? 'Experience' : filter,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Add {filter === 'All' ? 'Timeline' : filter} entry
                </button>
              </div>
            )
          ) : (
            <div className="relative pl-6 sm:pl-8 border-l border-slate-200 dark:border-zinc-800 space-y-6">
              {visibleTimeline.map((item) => {
                const safeRepoUrl = item.repositoryUrl
                  ? sanitizeExternalUrl(item.repositoryUrl)
                  : '';
                const hasRepoUrl = Boolean(safeRepoUrl && safeRepoUrl !== '#');

                const safeVerifyUrl = item.verificationUrl
                  ? sanitizeExternalUrl(item.verificationUrl)
                  : '';
                const hasVerifyUrl = Boolean(
                  safeVerifyUrl && safeVerifyUrl !== '#'
                );

                const safeCertDataUrl = sanitizeCertificateDataUrl(
                  item.certificateFile?.dataUrl
                );
                const hasCertFile = Boolean(safeCertDataUrl);
                const isCertImage =
                  hasCertFile &&
                  item.certificateFile?.mimeType.startsWith('image/');

                return (
                  <article
                    key={item.id}
                    data-testid={`timeline-entry-${item.id}`}
                    className="relative rounded-xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[31px] sm:-left-[39px] top-7 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-slate-100 dark:ring-[#08090E]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2 tabular-nums">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {item.category}
                        </span>
                        {item.statusBadge && (
                          <TimelineStatusBadge status={item.statusBadge} />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.location && (
                          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                            <span>{item.location}</span>
                          </span>
                        )}
                        {item.period && <span>{item.period}</span>}
                      </div>
                    </div>

                    <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                      {item.organization}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                      {item.description}
                    </p>

                    {/* Sub-items (e.g. Currently Building projects) */}
                    {item.subItems && item.subItems.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 dark:border-zinc-800/80 pt-4">
                        {item.subItems.map((sub) => (
                          <div
                            key={sub.name}
                            className="rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#090B10] p-3.5 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                                {sub.name}
                              </span>
                              {sub.statusBadge && (
                                <TimelineStatusBadge status={sub.statusBadge} />
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {sub.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Prominent Academic Metrics (SGPA / CGPA) */}
                    {item.metrics && item.metrics.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 dark:border-zinc-800/80 pt-4">
                        {item.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className={`rounded-lg border p-3.5 ${
                              metric.prominent
                                ? 'border-blue-500/40 bg-blue-50/70 dark:bg-blue-950/25'
                                : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#090B10]'
                            }`}
                          >
                            <p
                              className={`text-xs font-medium ${
                                metric.prominent
                                  ? 'text-blue-700 dark:text-blue-300'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {metric.label}
                            </p>
                            <p
                              className={`font-display font-bold tabular-nums mt-1 ${
                                metric.prominent
                                  ? 'text-2xl text-blue-700 dark:text-blue-300'
                                  : 'text-xl text-slate-900 dark:text-white'
                              }`}
                            >
                              {metric.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Repository Link (e.g. AlertXBand) */}
                    {hasRepoUrl && (
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-3">
                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View Repository on GitHub</span>
                          <ExternalLink
                            className="w-3 h-3 text-slate-400"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    )}

                    {/* Certification Metadata, Preview & View Certificate */}
                    {(item.credentialId || hasVerifyUrl || hasCertFile) && (
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          {hasCertFile &&
                            (isCertImage ? (
                              <img
                                src={safeCertDataUrl}
                                alt={`${item.title} certificate preview`}
                                className="w-20 h-14 object-cover rounded-lg border border-slate-200 dark:border-zinc-700 shrink-0"
                              />
                            ) : (
                              <div className="w-20 h-14 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-[#090B10] flex flex-col items-center justify-center px-2 text-center shrink-0">
                                <FileText
                                  className="w-4 h-4 text-blue-600 dark:text-blue-400"
                                  aria-hidden="true"
                                />
                                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                                  PDF
                                </span>
                              </div>
                            ))}

                          <div className="space-y-0.5 text-xs">
                            {item.credentialId && (
                              <p className="text-slate-600 dark:text-slate-300 font-mono">
                                Credential ID: {item.credentialId}
                              </p>
                            )}
                            {item.certificateFile?.fileName && (
                              <p className="text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                                File: {item.certificateFile.fileName}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {hasCertFile ? (
                            <button
                              type="button"
                              onClick={() => setPreviewCert(item)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                            >
                              <FileText
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>View Certificate</span>
                            </button>
                          ) : (
                            hasVerifyUrl && (
                              <a
                                href={safeVerifyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                              >
                                <ExternalLink
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>View Certificate</span>
                              </a>
                            )
                          )}

                          {hasCertFile && hasVerifyUrl && (
                            <a
                              href={safeVerifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                            >
                              <ExternalLink
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>Verify</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Standard Highlights (omitted when metrics grid already displays them) */}
                    {item.highlights.length > 0 && !item.metrics?.length && (
                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 dark:border-zinc-800/80 pt-3">
                        {item.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2"
                          >
                            <span className="text-blue-600 dark:text-blue-400 font-mono mt-0.5">
                              —
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })}

              {filter === 'All' &&
                !hasInternships &&
                renderEmptyStateCard('Internship', 'all-empty')}

              {filter === 'All' &&
                !hasCertifications &&
                renderEmptyStateCard('Certification', 'all-empty')}
            </div>
          )}
        </div>
      </section>

      {/* Certificate File Preview Modal */}
      {previewCert && (
        <div
          onClick={() => setPreviewCert(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-preview-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <h3
                  id="cert-preview-title"
                  className="font-display text-lg font-bold text-slate-950 dark:text-white"
                >
                  {previewCert.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {previewCert.organization}
                  {previewCert.period ? ` · ${previewCert.period}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-auto flex-1 bg-slate-50 dark:bg-[#090B10] flex items-center justify-center">
              {(() => {
                const safeDataUrl = sanitizeCertificateDataUrl(
                  previewCert.certificateFile?.dataUrl
                );
                if (!safeDataUrl) {
                  return (
                    <p className="text-sm text-slate-500">
                      Certificate file preview is unavailable.
                    </p>
                  );
                }
                if (previewCert.certificateFile?.mimeType.startsWith('image/')) {
                  return (
                    <img
                      src={safeDataUrl}
                      alt={`${previewCert.title} certificate`}
                      className="max-w-full max-h-[65vh] rounded-lg border border-slate-200 dark:border-zinc-800 object-contain"
                    />
                  );
                }
                return (
                  <iframe
                    title={`${previewCert.title} PDF preview`}
                    src={safeDataUrl}
                    className="w-full h-[65vh] rounded-lg border border-slate-200 dark:border-zinc-800 bg-white"
                  />
                );
              })()}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {previewCert.credentialId
                  ? `Credential ID: ${previewCert.credentialId}`
                  : previewCert.certificateFile?.fileName}
              </span>
              <div className="flex items-center gap-2.5">
                {previewCert.verificationUrl &&
                  sanitizeExternalUrl(previewCert.verificationUrl) !== '#' && (
                    <a
                      href={sanitizeExternalUrl(previewCert.verificationUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verify Credential</span>
                    </a>
                  )}
                {sanitizeCertificateDataUrl(
                  previewCert.certificateFile?.dataUrl
                ) && (
                  <a
                    href={sanitizeCertificateDataUrl(
                      previewCert.certificateFile?.dataUrl
                    )}
                    download={
                      previewCert.certificateFile?.fileName || 'certificate'
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    <span>Download File</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Education Section */}
      <section
        id="education"
        className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="space-y-3 mb-10 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              Education
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Academic foundation in Computer Science
            </h2>
          </div>

          <div className="space-y-6">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] p-6 sm:p-8"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-zinc-800/80">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center shrink-0">
                      <GraduationCap
                        className="w-5 h-5 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                        {edu.degree} in {edu.field}
                      </h3>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        {edu.collegeUrl &&
                        sanitizeExternalUrl(edu.collegeUrl) !== '#' ? (
                          <a
                            href={sanitizeExternalUrl(edu.collegeUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                          >
                            <span>{edu.college}</span>
                            <ExternalLink
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <span>{edu.college}</span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{edu.university}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-left md:text-right text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {edu.graduationYear}
                    </p>
                    <p className="mt-0.5">{edu.location}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Relevant Coursework
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {edu.coursework.join(' · ')}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Academic Highlights
                    </h4>
                    <ul className="space-y-1.5">
                      {edu.achievements.map((item) => (
                        <li
                          key={item}
                          className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2"
                        >
                          <span className="text-blue-600 dark:text-blue-400 font-mono">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
