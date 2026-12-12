import React, { useState } from 'react';
import {
  Award,
  FileText,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  PortfolioConfig,
  TimelineCategory,
  TimelineEntry,
  TimelineStatus,
} from '../types/portfolio';
import {
  sanitizeCertificateDataUrl,
  validateCertificateFile,
} from '../utils/contactValidation';

const TIMELINE_CATEGORIES: TimelineCategory[] = [
  'Experience',
  'Internship',
  'Hackathon',
  'Certification',
  'Academic',
  'Open Source',
];

const TIMELINE_STATUSES: TimelineStatus[] = [
  'Current',
  'Completed',
  'Participant',
  'In Progress',
  'Currently Building',
];

function createBlankTimelineEntry(category: TimelineCategory): TimelineEntry {
  if (category === 'Certification') {
    return {
      id: `cert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      organization: '',
      period: '',
      category: 'Certification',
      statusBadge: 'Completed',
      description: 'Verified course or technical certification.',
      highlights: [],
      credentialId: '',
      verificationUrl: '',
    };
  }
  if (category === 'Internship') {
    return {
      id: `intern_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: 'Software Engineering Intern',
      organization: 'Company / Organization',
      period: '',
      category: 'Internship',
      statusBadge: 'Completed',
      description: 'Describe your role, responsibilities, and engineering work.',
      highlights: ['Key deliverable or technical contribution.'],
    };
  }
  if (category === 'Hackathon') {
    return {
      id: `hack_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: 'Hackathon / Technical Event',
      organization: 'Institution / Organizer',
      location: '',
      period: 'Participant',
      category: 'Hackathon',
      statusBadge: 'Participant',
      description: 'Describe your project prototype and collaboration.',
      highlights: [],
    };
  }
  return {
    id: `entry_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: `New ${category} Entry`,
    organization: 'Organization / Focus Area',
    period: 'Current',
    category,
    statusBadge: 'Current',
    description: 'Describe your work, learning milestones, or deliverables.',
    highlights: [],
  };
}

export function PortfolioEditorModal({
  config,
  initialTab = 'education',
  initialAddCategory,
  onSave,
  onReset,
  onClose,
}: {
  config: PortfolioConfig;
  initialTab?: 'profile' | 'education' | 'timeline' | 'links';
  initialAddCategory?: TimelineCategory;
  onSave: (updated: PortfolioConfig) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<PortfolioConfig>(() => {
    const cloned = JSON.parse(JSON.stringify(config)) as PortfolioConfig;
    if (initialAddCategory) {
      cloned.timeline = [
        createBlankTimelineEntry(initialAddCategory),
        ...cloned.timeline,
      ];
    }
    return cloned;
  });
  const [tab, setTab] = useState<'profile' | 'education' | 'timeline' | 'links'>(
    initialAddCategory ? 'timeline' : initialTab
  );
  const [newCategory, setNewCategory] = useState<TimelineCategory>(
    initialAddCategory ?? 'Certification'
  );
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const primaryEdu = draft.education[0];

  const addTimelineEntry = (categoryToAdd: TimelineCategory) => {
    const newEntry = createBlankTimelineEntry(categoryToAdd);
    setDraft((prev) => ({
      ...prev,
      timeline: [newEntry, ...prev.timeline],
    }));
  };

  const removeTimelineEntry = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((item) => item.id !== id),
    }));
  };

  const updateEntry = (
    index: number,
    updater: (current: TimelineEntry) => TimelineEntry
  ) => {
    setDraft((prev) => {
      const next = [...prev.timeline];
      next[index] = updater(next[index]);
      return { ...prev, timeline: next };
    });
  };

  const handleCertificateUpload = (
    index: number,
    entryId: string,
    file: File | undefined
  ) => {
    if (!file) return;
    const validation = validateCertificateFile({
      type: file.type,
      size: file.size,
    });
    if (!validation.valid) {
      setUploadErrors((prev) => ({
        ...prev,
        [entryId]: validation.error || 'Unsupported certificate file.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : '';
      const safeDataUrl = sanitizeCertificateDataUrl(rawResult);
      if (!safeDataUrl) {
        setUploadErrors((prev) => ({
          ...prev,
          [entryId]: 'Could not read certificate file safely.',
        }));
        return;
      }
      setUploadErrors((prev) => {
        const next = { ...prev };
        delete next[entryId];
        return next;
      });
      updateEntry(index, (curr) => ({
        ...curr,
        certificateFile: {
          fileName: file.name,
          mimeType: file.type,
          dataUrl: safeDataUrl,
        },
      }));
    };
    reader.onerror = () => {
      setUploadErrors((prev) => ({
        ...prev,
        [entryId]: 'Failed to read selected file.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-modal-title"
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-line bg-canvas dark:bg-card shadow-2xl max-h-[90vh] flex flex-col overflow-hidden theme-transition"
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-line">
          <div>
            <h3
              id="editor-modal-title"
              className="font-display text-lg font-bold text-ink"
            >
              Customize Portfolio Details
            </h3>
            <p className="text-xs text-ink-muted">
              Updates save locally in your browser so you can manage timeline
              entries, certifications, internships, education, and links.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="w-9 h-9 rounded-[10px] border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-brand hover:border-brand transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-line flex flex-wrap gap-2">
          {(
            [
              ['timeline', 'Experience & Timeline'],
              ['education', 'Education'],
              ['profile', 'Profile & Avatar'],
              ['links', 'Social URLs'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                tab === key
                  ? 'border-brand text-brand dark:text-brand-soft'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {tab === 'education' && primaryEdu && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 text-xs font-semibold text-ink">
                <span>College Name</span>
                <input
                  type="text"
                  value={primaryEdu.college}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      education: [
                        { ...prev.education[0], college: e.target.value },
                        ...prev.education.slice(1),
                      ],
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-ink">
                <span>University</span>
                <input
                  type="text"
                  value={primaryEdu.university}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      education: [
                        { ...prev.education[0], university: e.target.value },
                        ...prev.education.slice(1),
                      ],
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-ink">
                <span>Graduation Year</span>
                <input
                  type="text"
                  value={primaryEdu.graduationYear}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      education: [
                        { ...prev.education[0], graduationYear: e.target.value },
                        ...prev.education.slice(1),
                      ],
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-ink">
                <span>Location</span>
                <input
                  type="text"
                  value={primaryEdu.location}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      education: [
                        { ...prev.education[0], location: e.target.value },
                        ...prev.education.slice(1),
                      ],
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
              <label className="sm:col-span-2 space-y-1 text-xs font-semibold text-ink">
                <span>College Website URL</span>
                <input
                  type="url"
                  value={primaryEdu.collegeUrl ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      education: [
                        { ...prev.education[0], collegeUrl: e.target.value },
                        ...prev.education.slice(1),
                      ],
                    }))
                  }
                  placeholder="https://vtu.ac.in"
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-4">
              <label className="block space-y-1 text-xs font-semibold text-ink">
                <span>Profile Title</span>
                <input
                  type="text"
                  value={draft.profile.headline}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, headline: e.target.value },
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-ink">
                <span>Avatar Image URL</span>
                <input
                  type="text"
                  value={draft.profile.avatarUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, avatarUrl: e.target.value },
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-ink">
                <span>Location</span>
                <input
                  type="text"
                  value={draft.profile.location}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, location: e.target.value },
                    }))
                  }
                  className="input-token w-full px-3 py-2 rounded-[10px] text-sm font-normal"
                />
              </label>
            </div>
          )}

          {tab === 'timeline' && (
            <div className="space-y-4">
              {/* Category-Aware Add Controls */}
              <div className="rounded-xl border border-line bg-surface p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="new-entry-category"
                    className="text-xs font-semibold text-ink"
                  >
                    Category:
                  </label>
                  <select
                    id="new-entry-category"
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as TimelineCategory)
                    }
                    className="input-token px-2.5 py-1.5 rounded-[9px] text-xs"
                  >
                    {TIMELINE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => addTimelineEntry(newCategory)}
                    className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add {newCategory}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addTimelineEntry('Certification')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-brand/40 bg-brand/10 hover:bg-brand/18 text-brand dark:text-brand-soft text-xs font-semibold transition-colors"
                >
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Certification</span>
                </button>
              </div>

              {draft.timeline.map((entry, index) => {
                const isCert = entry.category === 'Certification';
                const safeCertDataUrl = sanitizeCertificateDataUrl(
                  entry.certificateFile?.dataUrl
                );
                const uploadError = uploadErrors[entry.id];

                return (
                  <div
                    key={entry.id}
                    data-testid={`editor-entry-${entry.id}`}
                    className="p-4 rounded-xl border border-line bg-surface space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Entry category"
                          value={entry.category}
                          onChange={(e) => {
                            const val = e.target.value as TimelineCategory;
                            updateEntry(index, (curr) => ({
                              ...curr,
                              category: val,
                            }));
                          }}
                          className="input-token px-2.5 py-1 rounded-[8px] text-xs"
                        >
                          {TIMELINE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label="Entry status badge"
                          value={entry.statusBadge ?? ''}
                          onChange={(e) => {
                            const val = e.target.value as TimelineStatus | '';
                            updateEntry(index, (curr) => ({
                              ...curr,
                              statusBadge: val || undefined,
                            }));
                          }}
                          className="input-token px-2.5 py-1 rounded-[8px] text-xs"
                        >
                          <option value="">No Status Badge</option>
                          {TIMELINE_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeTimelineEntry(entry.id)}
                        aria-label={`Remove ${entry.title || entry.category}`}
                        className="p-1.5 text-ink-muted hover:text-[#EF4444] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1 text-xs font-medium text-ink">
                        <span>
                          {isCert ? 'Certification Title' : 'Role or Title'}
                        </span>
                        <input
                          type="text"
                          value={entry.title}
                          onChange={(e) =>
                            updateEntry(index, (curr) => ({
                              ...curr,
                              title: e.target.value,
                            }))
                          }
                          placeholder={
                            isCert
                              ? 'e.g. Python & AI Foundations'
                              : 'Role or Title'
                          }
                          className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                        />
                      </label>

                      <label className="space-y-1 text-xs font-medium text-ink">
                        <span>{isCert ? 'Issue Date' : 'Status / Period'}</span>
                        <input
                          type="text"
                          value={entry.period}
                          onChange={(e) =>
                            updateEntry(index, (curr) => ({
                              ...curr,
                              period: e.target.value,
                            }))
                          }
                          placeholder={
                            isCert ? 'e.g. November 2026' : 'Period or Status'
                          }
                          className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1 text-xs font-medium text-ink">
                        <span>
                          {isCert
                            ? 'Issuing Organization'
                            : 'Institution / Organization'}
                        </span>
                        <input
                          type="text"
                          value={entry.organization}
                          onChange={(e) =>
                            updateEntry(index, (curr) => ({
                              ...curr,
                              organization: e.target.value,
                            }))
                          }
                          placeholder={
                            isCert
                              ? 'e.g. Coursera / NPTEL / Google'
                              : 'Organization'
                          }
                          className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                        />
                      </label>

                      {!isCert ? (
                        <label className="space-y-1 text-xs font-medium text-ink">
                          <span>Location (Optional)</span>
                          <input
                            type="text"
                            value={entry.location ?? ''}
                            onChange={(e) =>
                              updateEntry(index, (curr) => ({
                                ...curr,
                                location: e.target.value || undefined,
                              }))
                            }
                            placeholder="e.g. Chikkaballapura"
                            className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                          />
                        </label>
                      ) : (
                        <label className="space-y-1 text-xs font-medium text-ink">
                          <span>Credential ID</span>
                          <input
                            type="text"
                            value={entry.credentialId ?? ''}
                            onChange={(e) =>
                              updateEntry(index, (curr) => ({
                                ...curr,
                                credentialId: e.target.value,
                              }))
                            }
                            placeholder="e.g. CERT-2026-8412"
                            className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                          />
                        </label>
                      )}
                    </div>

                    {isCert && (
                      <div className="space-y-3 rounded-lg border border-line bg-canvas dark:bg-card p-3">
                        <label className="block space-y-1 text-xs font-medium text-ink">
                          <span>Verification URL</span>
                          <input
                            type="url"
                            value={entry.verificationUrl ?? ''}
                            onChange={(e) =>
                              updateEntry(index, (curr) => ({
                                ...curr,
                                verificationUrl: e.target.value,
                              }))
                            }
                            placeholder="https://verify.example.com/certificate/..."
                            className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                          />
                        </label>

                        <div className="space-y-2">
                          <span className="block text-xs font-medium text-ink">
                            Certificate File (Image or PDF, max 2.5 MB)
                          </span>
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer">
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>
                                {safeCertDataUrl
                                  ? 'Replace File'
                                  : 'Upload Image or PDF'}
                              </span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                                onChange={(e) =>
                                  handleCertificateUpload(
                                    index,
                                    entry.id,
                                    e.target.files?.[0]
                                  )
                                }
                                className="sr-only"
                              />
                            </label>

                            {safeCertDataUrl && entry.certificateFile && (
                              <div className="flex items-center gap-2 text-xs text-ink-muted">
                                {entry.certificateFile.mimeType.startsWith(
                                  'image/'
                                ) ? (
                                  <img
                                    src={safeCertDataUrl}
                                    alt="Uploaded certificate thumbnail"
                                    className="w-10 h-7 object-cover rounded border border-line"
                                  />
                                ) : (
                                  <FileText
                                    className="w-4 h-4 text-brand dark:text-brand-soft"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="truncate max-w-[180px]">
                                  {entry.certificateFile.fileName}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateEntry(index, (curr) => ({
                                      ...curr,
                                      certificateFile: undefined,
                                    }))
                                  }
                                  className="text-[#DC2626] dark:text-[#EF4444] hover:underline font-medium"
                                >
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>
                          {uploadError && (
                            <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                              {uploadError}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <label className="block space-y-1 text-xs font-medium text-ink">
                      <span>Description</span>
                      <textarea
                        rows={2}
                        value={entry.description}
                        onChange={(e) =>
                          updateEntry(index, (curr) => ({
                            ...curr,
                            description: e.target.value,
                          }))
                        }
                        className="input-token w-full px-3 py-1.5 rounded-[8px] text-sm"
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'links' && (
            <div className="space-y-3">
              <p className="text-xs text-ink-muted">
                Leave any URL empty to hide an unavailable profile rather than
                showing a placeholder destination.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {draft.socialLinks.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-line bg-surface space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {item.category}
                      </span>
                    </div>
                    <input
                      type="text"
                      aria-label={`${item.name} URL`}
                      value={item.url}
                      placeholder="Leave blank if no account"
                      onChange={(e) =>
                        setDraft((prev) => {
                          const next = [...prev.socialLinks];
                          const val = e.target.value;
                          next[index] = {
                            ...next[index],
                            url: val,
                            available: val.trim().length > 0,
                          };
                          return { ...prev, socialLinks: next };
                        })
                      }
                      className="input-token w-full px-3 py-1.5 rounded-[8px] text-xs font-normal"
                    />
                    <input
                      type="text"
                      aria-label={`${item.name} handle`}
                      value={item.handle}
                      placeholder="Username or handle"
                      onChange={(e) =>
                        setDraft((prev) => {
                          const next = [...prev.socialLinks];
                          next[index] = {
                            ...next[index],
                            handle: e.target.value,
                          };
                          return { ...prev, socialLinks: next };
                        })
                      }
                      className="input-token w-full px-3 py-1.5 rounded-[8px] text-xs font-normal"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-line flex flex-wrap items-center justify-between gap-3 bg-surface">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-[#EF4444] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
