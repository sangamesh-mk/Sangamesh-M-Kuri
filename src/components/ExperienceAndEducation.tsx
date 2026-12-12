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
import { groupTimelineByCategory } from '../utils/portfolioFilters';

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
      'bg-[#22C55E]/12 text-[#15803D] dark:text-[#22C55E] border-[#22C55E]/30',
    Current:
      'bg-[var(--accent-soft)] text-[#EA580C] dark:text-[#FB923C] border-[var(--accent-soft-border)]',
    'Currently Building':
      'bg-[var(--accent-soft)] text-[#EA580C] dark:text-[#FB923C] border-[var(--accent-soft-border)]',
    'In Progress':
      'bg-[var(--accent-soft)] text-[#EA580C] dark:text-[#FB923C] border-[var(--accent-soft-border)]',
    Participant:
      'bg-[#3B82F6]/12 text-[#1D4ED8] dark:text-[#60A5FA] border-[#3B82F6]/30',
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
  isOwner = false,
  onOpenEditor,
}: {
  timeline: TimelineEntry[];
  education: EducationEntry[];
  isOwner?: boolean;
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

  const groupedTimeline = groupTimelineByCategory(timeline, filter);

  const getEmptyMessage = (category: TimelineCategory): string => {
    if (category === 'Internship') {
      return 'No internships yet — currently focused on academic learning and project development. Open to future internship opportunities.';
    }
    if (category === 'Certification') {
      return 'Certifications coming soon.';
    }
    return `No entries recorded under ${category} yet.`;
  };

  const renderEntryDetails = (item: TimelineEntry) => {
    const safeRepoUrl = item.repositoryUrl
      ? sanitizeExternalUrl(item.repositoryUrl)
      : '';
    const hasRepoUrl = Boolean(safeRepoUrl && safeRepoUrl !== '#');

    const safeVerifyUrl = item.verificationUrl
      ? sanitizeExternalUrl(item.verificationUrl)
      : '';
    const hasVerifyUrl = Boolean(safeVerifyUrl && safeVerifyUrl !== '#');

    const safeCertDataUrl = sanitizeCertificateDataUrl(
      item.certificateFile?.dataUrl
    );
    const hasCertFile = Boolean(safeCertDataUrl);
    const isCertImage =
      hasCertFile && item.certificateFile?.mimeType.startsWith('image/');

    return (
      <div
        key={item.id}
        data-testid={`timeline-entry-${item.id}`}
        className="px-6 py-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-base sm:text-lg font-semibold text-ink">
                {item.title}
              </h4>
              {item.statusBadge && (
                <TimelineStatusBadge status={item.statusBadge} />
              )}
            </div>
            <p className="text-sm font-medium text-brand">{item.organization}</p>
          </div>

          {(item.location || item.period) && (
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-muted tabular-nums shrink-0 sm:pt-0.5">
              {item.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                  <span>{item.location}</span>
                </span>
              )}
              {item.location && item.period && <span aria-hidden="true">·</span>}
              {item.period && <span>{item.period}</span>}
            </div>
          )}
        </div>

        <p className="text-sm text-ink-muted leading-relaxed">
          {item.description}
        </p>

        {/* Sub-items */}
        {item.subItems && item.subItems.length > 0 && (
          <ul className="pt-2 space-y-2.5">
            {item.subItems.map((sub) => (
              <li
                key={sub.name}
                className="flex flex-col gap-1 pl-3 pt-2 border-t border-line"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-ink flex items-center gap-2">
                    <span aria-hidden="true" className="text-brand font-mono">
                      —
                    </span>
                    <span>{sub.name}</span>
                  </span>
                  {sub.statusBadge && (
                    <TimelineStatusBadge status={sub.statusBadge} />
                  )}
                </div>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pl-5">
                  {sub.description}
                </p>
              </li>
            ))}
          </ul>
        )}

        {/* Prominent Academic Metrics (SGPA / CGPA) */}
        {item.metrics && item.metrics.length > 0 && (
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {item.metrics.map((metric) => (
              <div
                key={metric.label}
                className={`rounded-lg border p-3.5 ${
                  metric.prominent
                    ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft)]'
                    : 'border-line bg-surface'
                }`}
              >
                <p
                  className={`text-xs font-medium ${
                    metric.prominent
                      ? 'text-[#EA580C] dark:text-[#FB923C]'
                      : 'text-ink-muted'
                  }`}
                >
                  {metric.label}
                </p>
                <p
                  className={`font-display font-bold tabular-nums mt-1 ${
                    metric.prominent ? 'text-2xl text-brand' : 'text-xl text-ink'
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
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <a
              href={safeRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold"
            >
              <Github className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Repository on GitHub</span>
              <ExternalLink
                className="w-3 h-3 text-ink-muted"
                aria-hidden="true"
              />
            </a>
          </div>
        )}

        {/* Certification Metadata, Preview & View Certificate */}
        {(item.credentialId || hasVerifyUrl || hasCertFile) && (
          <div className="pt-3 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {hasCertFile &&
                (isCertImage ? (
                  <img
                    src={safeCertDataUrl}
                    alt={`${item.title} certificate preview`}
                    className="w-20 h-14 object-cover rounded-lg border border-line shrink-0"
                  />
                ) : (
                  <div className="w-20 h-14 rounded-lg border border-line bg-surface flex flex-col items-center justify-center px-2 text-center shrink-0">
                    <FileText
                      className="w-4 h-4 text-brand"
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-mono text-ink-muted mt-0.5">
                      PDF
                    </span>
                  </div>
                ))}

              <div className="space-y-0.5 text-xs min-w-0 flex-1">
                {item.credentialId && (
                  <p className="text-ink font-mono truncate">
                    Credential ID: {item.credentialId}
                  </p>
                )}
                {item.certificateFile?.fileName && (
                  <p className="text-ink-muted truncate max-w-full">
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
                  className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View Certificate</span>
                </button>
              ) : (
                hasVerifyUrl && (
                  <a
                    href={safeVerifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Certificate</span>
                  </a>
                )
              )}

              {hasCertFile && hasVerifyUrl && (
                <a
                  href={safeVerifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verify</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Standard Highlights */}
        {item.highlights.length > 0 && !item.metrics?.length && (
          <ul className="pt-1 space-y-1">
            {item.highlights.map((bullet) => (
              <li
                key={bullet}
                className="text-xs sm:text-sm text-ink-muted flex items-start gap-2"
              >
                <span className="text-brand font-mono mt-0.5">—</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Experience & Achievements Timeline (One Unified Box per Field) */}
      <section
        id="experience"
        className="py-20 lg:py-24 border-b border-line bg-surface theme-transition"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-brand">
                Experience &amp; Milestones
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
                Engineering journey, open source, and academic milestones
              </h2>
            </div>

            {isOwner && (
              <button
                type="button"
                onClick={() => onOpenEditor({ tab: 'timeline' })}
                className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold self-start md:self-auto whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                <span>Edit Timeline &amp; Details</span>
              </button>
            )}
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
                  className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-brand text-white border-brand shadow-xs'
                      : 'bg-canvas text-ink-muted border-line hover:border-brand hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative pl-6 sm:pl-8 border-l border-line space-y-6">
            {groupedTimeline.map((group) => {
              const groupSlug = group.category.toLowerCase().replace(/\s+/g, '-');
              const countLabel =
                group.entries.length === 0
                  ? 'No entries yet'
                  : group.entries.length === 1
                    ? '1 entry'
                    : `${group.entries.length} entries`;

              return (
                <article
                  key={group.category}
                  data-testid={`timeline-group-${groupSlug}`}
                  className="surface-card-elevated relative rounded-2xl"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[31px] sm:-left-[39px] top-6 w-3 h-3 rounded-full bg-brand ring-4 ring-surface"
                  />

                  {/* Single Category Box Header */}
                  <div className="px-6 py-4 rounded-t-2xl border-b border-line bg-surface dark:bg-muted/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-ink">
                        {group.label}
                      </h3>
                      <p className="text-xs text-ink-muted tabular-nums">
                        <span className="font-semibold text-ink">
                          {countLabel}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{group.subtitle}</span>
                      </p>
                    </div>

                    {isOwner && group.entries.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenEditor({
                            tab: 'timeline',
                            addCategory: group.category,
                          })
                        }
                        className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add {group.category}</span>
                      </button>
                    )}
                  </div>

                  {/* All Details / Entries Inside This Single Box */}
                  {group.entries.length === 0 ? (
                    <div
                      data-testid={`timeline-empty-${group.category.toLowerCase().replace(/\s+/g, '-')}`}
                      className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <p className="text-sm text-ink-muted leading-relaxed">
                        {getEmptyMessage(group.category)}
                      </p>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenEditor({
                              tab: 'timeline',
                              addCategory: group.category,
                            })
                          }
                          className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-brand whitespace-nowrap shrink-0 self-start sm:self-center"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add {group.category}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="divide-y divide-line">
                      {group.entries.map((item) => renderEntryDetails(item))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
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
            className="w-full max-w-3xl rounded-2xl border border-line bg-canvas dark:bg-card overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-line">
              <div>
                <h3
                  id="cert-preview-title"
                  className="font-display text-lg font-bold text-ink"
                >
                  {previewCert.title}
                </h3>
                <p className="text-xs text-ink-muted">
                  {previewCert.organization}
                  {previewCert.period ? ` · ${previewCert.period}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
                className="w-9 h-9 rounded-[10px] border border-line flex items-center justify-center text-ink-muted hover:text-ink hover:border-brand transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-auto flex-1 bg-surface flex items-center justify-center">
              {(() => {
                const safeDataUrl = sanitizeCertificateDataUrl(
                  previewCert.certificateFile?.dataUrl
                );
                if (!safeDataUrl) {
                  return (
                    <p className="text-sm text-ink-muted">
                      Certificate file preview is unavailable.
                    </p>
                  );
                }
                if (previewCert.certificateFile?.mimeType.startsWith('image/')) {
                  return (
                    <img
                      src={safeDataUrl}
                      alt={`${previewCert.title} certificate`}
                      className="max-w-full max-h-[65vh] rounded-lg border border-line object-contain"
                    />
                  );
                }
                return (
                  <iframe
                    title={`${previewCert.title} PDF preview`}
                    src={safeDataUrl}
                    className="w-full h-[65vh] rounded-lg border border-line bg-white"
                  />
                );
              })()}
            </div>

            <div className="px-6 py-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-ink-muted">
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
                      className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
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
                    className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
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
        className="py-20 lg:py-24 border-b border-line bg-canvas theme-transition"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="space-y-3 mb-10 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand">
              Education
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Academic foundation in Computer Science
            </h2>
          </div>

          <div className="space-y-6">
            {education.map((edu) => (
              <div key={edu.id} className="surface-card rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-line">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-soft-border)] flex items-center justify-center shrink-0">
                      <GraduationCap
                        className="w-5 h-5 text-brand"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">
                        {edu.degree} in {edu.field}
                      </h3>
                      <p className="text-sm font-medium text-ink-muted mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        {edu.collegeUrl &&
                        sanitizeExternalUrl(edu.collegeUrl) !== '#' ? (
                          <a
                            href={sanitizeExternalUrl(edu.collegeUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand hover:text-brand-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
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
                  <div className="text-left md:text-right text-xs text-ink-muted tabular-nums shrink-0">
                    <p className="font-semibold text-ink">
                      {edu.graduationYear}
                    </p>
                    <p className="mt-0.5">{edu.location}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-semibold text-ink">
                      Relevant Coursework
                    </h4>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {edu.coursework.join(' · ')}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-semibold text-ink">
                      Academic Highlights
                    </h4>
                    <ul className="space-y-1.5">
                      {edu.achievements.map((item) => (
                        <li
                          key={item}
                          className="text-sm text-ink-muted flex items-start gap-2"
                        >
                          <span className="text-brand font-mono">—</span>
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
