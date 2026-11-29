import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ArticleCodeSnippet, BlogPost } from '../types/portfolio';
import {
  sanitizeArticleCoverUrl,
  validateCertificateFile,
} from '../utils/contactValidation';
import { estimateReadTime, slugifyTitle } from '../utils/portfolioFilters';

const SUGGESTED_CATEGORIES = [
  'AI Systems',
  'Mobile Development',
  'Embedded & Hardware',
  'Web Development',
  'Software Engineering',
  'Learning Journey',
];

function createBlankArticle(): BlogPost {
  return {
    id: `article_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    slug: '',
    title: '',
    excerpt: '',
    category: 'Software Engineering',
    status: 'draft',
    author: 'Sangamesh M Kuri',
    publishedAt: new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
    readTime: '3 min read',
    coverImageUrl: '',
    tags: [],
    introduction: '',
    content: [''],
    technicalExplanations: [''],
    codeSnippets: [],
    lessonsLearned: [''],
    conclusion: '',
  };
}

export function ArticleManagerModal({
  posts,
  initialEditPostId,
  onSavePosts,
  onPreviewArticle,
  onClose,
}: {
  posts: BlogPost[];
  initialEditPostId?: string | null;
  onSavePosts: (updatedPosts: BlogPost[]) => void;
  onPreviewArticle: (draftArticle: BlogPost) => void;
  onClose: () => void;
}) {
  const [listFilter, setListFilter] = useState<'all' | 'published' | 'draft'>(
    'all'
  );
  const [editingPost, setEditingPost] = useState<BlogPost | null>(() => {
    if (!initialEditPostId) return null;
    const found = posts.find((p) => p.id === initialEditPostId);
    return found ? (JSON.parse(JSON.stringify(found)) as BlogPost) : null;
  });
  const [tagsText, setTagsText] = useState(() =>
    editingPost ? editingPost.tags.join(', ') : ''
  );
  const [contentText, setContentText] = useState(() =>
    editingPost ? editingPost.content.join('\n\n') : ''
  );
  const [techText, setTechText] = useState(() =>
    editingPost ? editingPost.technicalExplanations.join('\n') : ''
  );
  const [lessonsText, setLessonsText] = useState(() =>
    editingPost ? editingPost.lessonsLearned.join('\n') : ''
  );
  const [coverError, setCoverError] = useState('');
  const [formError, setFormError] = useState('');

  const counts = useMemo(
    () => ({
      all: posts.length,
      published: posts.filter((p) => p.status === 'published').length,
      draft: posts.filter((p) => p.status === 'draft').length,
    }),
    [posts]
  );

  const visibleList = useMemo(() => {
    if (listFilter === 'all') return posts;
    return posts.filter((p) => p.status === listFilter);
  }, [posts, listFilter]);

  const startEditing = (post: BlogPost) => {
    const cloned = JSON.parse(JSON.stringify(post)) as BlogPost;
    setEditingPost(cloned);
    setTagsText(cloned.tags.join(', '));
    setContentText(cloned.content.join('\n\n'));
    setTechText(cloned.technicalExplanations.join('\n'));
    setLessonsText(cloned.lessonsLearned.join('\n'));
    setCoverError('');
    setFormError('');
  };

  const startCreateNew = () => {
    const blank = createBlankArticle();
    setEditingPost(blank);
    setTagsText('');
    setContentText('');
    setTechText('');
    setLessonsText('');
    setCoverError('');
    setFormError('');
  };

  const buildArticleFromForm = (overrideStatus?: 'published' | 'draft'): BlogPost | null => {
    if (!editingPost) return null;
    const title = editingPost.title.trim();
    if (title.length < 3) {
      setFormError('Please enter an article title (at least 3 characters).');
      return null;
    }

    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedContent = contentText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const parsedTech = techText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const parsedLessons = lessonsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const status = overrideStatus ?? editingPost.status;
    const slug = editingPost.slug.trim() || slugifyTitle(title);
    const introduction = editingPost.introduction.trim();
    const excerpt =
      editingPost.excerpt.trim() ||
      introduction ||
      parsedContent[0] ||
      'Draft engineering note.';
    const conclusion = editingPost.conclusion.trim();

    const calculatedReadTime =
      editingPost.readTime.trim() ||
      estimateReadTime([
        introduction,
        ...parsedContent,
        ...parsedTech,
        ...parsedLessons,
        conclusion,
      ]);

    const cleanSnippets: ArticleCodeSnippet[] = (
      editingPost.codeSnippets ?? []
    ).filter((s) => s.code.trim().length > 0);

    return {
      ...editingPost,
      title,
      slug,
      status,
      author: editingPost.author.trim() || 'Sangamesh M Kuri',
      publishedAt:
        editingPost.publishedAt.trim() ||
        new Date().toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        }),
      readTime: calculatedReadTime,
      coverImageUrl: sanitizeArticleCoverUrl(editingPost.coverImageUrl),
      excerpt,
      tags: parsedTags,
      introduction,
      content: parsedContent,
      technicalExplanations: parsedTech,
      codeSnippets: cleanSnippets,
      lessonsLearned: parsedLessons,
      conclusion,
    };
  };

  const saveEditedArticle = (overrideStatus?: 'published' | 'draft') => {
    const built = buildArticleFromForm(overrideStatus);
    if (!built) return;

    const exists = posts.some((p) => p.id === built.id);
    const nextPosts = exists
      ? posts.map((p) => (p.id === built.id ? built : p))
      : [built, ...posts];

    onSavePosts(nextPosts);
    setEditingPost(null);
    setFormError('');
  };

  const handleTogglePublish = (id: string) => {
    const next = posts.map((p) => {
      if (p.id !== id) return p;
      const nextStatus: BlogPost['status'] =
        p.status === 'published' ? 'draft' : 'published';
      return {
        ...p,
        status: nextStatus,
        publishedAt:
          nextStatus === 'published' && !p.publishedAt
            ? new Date().toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })
            : p.publishedAt,
      };
    });
    onSavePosts(next);
  };

  const handleDeleteArticle = (id: string) => {
    onSavePosts(posts.filter((p) => p.id !== id));
    if (editingPost?.id === id) {
      setEditingPost(null);
    }
  };

  const handleCoverFileUpload = (file: File | undefined) => {
    if (!file || !editingPost) return;
    if (!file.type.startsWith('image/')) {
      setCoverError('Please choose a PNG, JPG, WEBP, or GIF cover image.');
      return;
    }
    const validation = validateCertificateFile({
      type: file.type,
      size: file.size,
    });
    if (!validation.valid) {
      setCoverError(validation.error || 'Unsupported cover image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const safe = sanitizeArticleCoverUrl(
        typeof reader.result === 'string' ? reader.result : ''
      );
      if (!safe) {
        setCoverError('Could not load cover image safely.');
        return;
      }
      setCoverError('');
      setEditingPost((prev) => (prev ? { ...prev, coverImageUrl: safe } : prev));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-manager-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <h3
              id="article-manager-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              {editingPost ? 'Article Editor' : 'Manage Technical Articles'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Create drafts, edit content, attach cover images, preview layouts,
              and publish or unpublish anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article manager"
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {!editingPost ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', `All (${counts.all})`],
                      ['published', `Published (${counts.published})`],
                      ['draft', `Drafts (${counts.draft})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setListFilter(key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                        listFilter === key
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={startCreateNew}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Article</span>
                </button>
              </div>

              {visibleList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center space-y-2">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    No {listFilter === 'all' ? '' : listFilter} articles yet.
                  </p>
                  <button
                    type="button"
                    onClick={startCreateNew}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Create your first article
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleList.map((post) => {
                    const isPublished = post.status === 'published';
                    return (
                      <div
                        key={post.id}
                        data-testid={`manager-row-${post.id}`}
                        className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#090B10] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                isPublished
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                                  : 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25'
                              }`}
                            >
                              {isPublished ? 'Published' : 'Draft'}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {post.category} · {post.publishedAt} ·{' '}
                              {post.readTime}
                            </span>
                          </div>
                          <h4 className="font-display text-sm sm:text-base font-semibold text-slate-950 dark:text-white truncate">
                            {post.title}
                          </h4>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPreviewArticle(post)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-700 dark:text-slate-200"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Preview</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditing(post)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-700 dark:text-slate-200"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePublish(post.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-700 dark:text-slate-200"
                          >
                            {isPublished ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Unpublish</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-emerald-500"
                                  aria-hidden="true"
                                />
                                <span>Publish</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(post.id)}
                            aria-label={`Delete ${post.title}`}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-400 hover:text-rose-500 hover:border-rose-500/40"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {formError && (
                <p className="px-3.5 py-2.5 rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="sm:col-span-2 space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Article Title</span>
                  <input
                    type="text"
                    value={editingPost.title}
                    onChange={(e) =>
                      setEditingPost((prev) =>
                        prev ? { ...prev, title: e.target.value } : prev
                      )
                    }
                    placeholder="e.g. Building AURA Tool Routing in Python"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                  />
                </label>

                <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Category</span>
                  <input
                    type="text"
                    list="article-categories-list"
                    value={editingPost.category}
                    onChange={(e) =>
                      setEditingPost((prev) =>
                        prev ? { ...prev, category: e.target.value } : prev
                      )
                    }
                    placeholder="AI Systems"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                  />
                  <datalist id="article-categories-list">
                    {SUGGESTED_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </label>

                <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Technology Tags (comma-separated)</span>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="Python, Gemini API, Git"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                  />
                </label>

                <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Publication Date</span>
                  <input
                    type="text"
                    value={editingPost.publishedAt}
                    onChange={(e) =>
                      setEditingPost((prev) =>
                        prev ? { ...prev, publishedAt: e.target.value } : prev
                      )
                    }
                    placeholder="November 2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                  />
                </label>

                <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Estimated Reading Time</span>
                  <input
                    type="text"
                    value={editingPost.readTime}
                    onChange={(e) =>
                      setEditingPost((prev) =>
                        prev ? { ...prev, readTime: e.target.value } : prev
                      )
                    }
                    placeholder="4 min read"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                  />
                </label>
              </div>

              {/* Cover Image URL or Upload */}
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#090B10] p-4 space-y-3">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Article Cover Image (Optional URL or Upload)
                </span>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={editingPost.coverImageUrl ?? ''}
                    onChange={(e) =>
                      setEditingPost((prev) =>
                        prev
                          ? { ...prev, coverImageUrl: e.target.value }
                          : prev
                      )
                    }
                    placeholder="https://... or /assets/..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] text-sm"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) =>
                        handleCoverFileUpload(e.target.files?.[0])
                      }
                      className="sr-only"
                    />
                  </label>
                </div>
                {coverError && (
                  <p className="text-xs text-rose-500">{coverError}</p>
                )}
                {sanitizeArticleCoverUrl(editingPost.coverImageUrl) && (
                  <div className="flex items-center gap-3">
                    <img
                      src={sanitizeArticleCoverUrl(editingPost.coverImageUrl)}
                      alt="Cover preview"
                      className="w-28 h-16 object-cover rounded-lg border border-slate-200 dark:border-zinc-700"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPost((prev) =>
                          prev ? { ...prev, coverImageUrl: '' } : prev
                        )
                      }
                      className="text-xs text-rose-500 hover:underline font-medium"
                    >
                      Remove Cover Image
                    </button>
                  </div>
                )}
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Short Description (Card Summary)</span>
                <textarea
                  rows={2}
                  value={editingPost.excerpt}
                  onChange={(e) =>
                    setEditingPost((prev) =>
                      prev ? { ...prev, excerpt: e.target.value } : prev
                    )
                  }
                  placeholder="Concise summary shown on the article card..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Introduction</span>
                <textarea
                  rows={3}
                  value={editingPost.introduction}
                  onChange={(e) =>
                    setEditingPost((prev) =>
                      prev ? { ...prev, introduction: e.target.value } : prev
                    )
                  }
                  placeholder="Introduce the project context and problem statement..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Main Article Content (separate paragraphs with a blank line)</span>
                <textarea
                  rows={5}
                  value={contentText}
                  onChange={(e) => setContentText(e.target.value)}
                  placeholder="Write your main technical story or draft outline..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Technical Explanations (one point per line)</span>
                <textarea
                  rows={3}
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  placeholder="Component or concept breakdown..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                />
              </label>

              {/* Code Snippets Editor */}
              <div className="space-y-3 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Code Snippets (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPost((prev) =>
                        prev
                          ? {
                              ...prev,
                              codeSnippets: [
                                ...(prev.codeSnippets ?? []),
                                { title: 'Example Snippet', language: 'python', code: '' },
                              ],
                            }
                          : prev
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Snippet</span>
                  </button>
                </div>

                {(editingPost.codeSnippets ?? []).map((snippet, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={snippet.title}
                        onChange={(e) =>
                          setEditingPost((prev) => {
                            if (!prev) return prev;
                            const next = [...(prev.codeSnippets ?? [])];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...prev, codeSnippets: next };
                          })
                        }
                        placeholder="Snippet title"
                        className="flex-1 px-2.5 py-1 rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#0D1017] text-xs"
                      />
                      <input
                        type="text"
                        value={snippet.language}
                        onChange={(e) =>
                          setEditingPost((prev) => {
                            if (!prev) return prev;
                            const next = [...(prev.codeSnippets ?? [])];
                            next[idx] = { ...next[idx], language: e.target.value };
                            return { ...prev, codeSnippets: next };
                          })
                        }
                        placeholder="python"
                        className="w-24 px-2.5 py-1 rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#0D1017] text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPost((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  codeSnippets: (prev.codeSnippets ?? []).filter(
                                    (_, i) => i !== idx
                                  ),
                                }
                              : prev
                          )
                        }
                        aria-label="Remove snippet"
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={snippet.code}
                      onChange={(e) =>
                        setEditingPost((prev) => {
                          if (!prev) return prev;
                          const next = [...(prev.codeSnippets ?? [])];
                          next[idx] = { ...next[idx], code: e.target.value };
                          return { ...prev, codeSnippets: next };
                        })
                      }
                      placeholder="Paste code snippet..."
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#0D1017] text-xs font-mono"
                    />
                  </div>
                ))}
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Lessons Learned (one per line)</span>
                <textarea
                  rows={3}
                  value={lessonsText}
                  onChange={(e) => setLessonsText(e.target.value)}
                  placeholder="Key takeaways from building this..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Conclusion</span>
                <textarea
                  rows={2}
                  value={editingPost.conclusion}
                  onChange={(e) =>
                    setEditingPost((prev) =>
                      prev ? { ...prev, conclusion: e.target.value } : prev
                    )
                  }
                  placeholder="Wrap up with current status or next steps..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm font-normal"
                />
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-[#090B10]">
          {editingPost ? (
            <>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Back to List
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const built = buildArticleFromForm();
                    if (built) onPreviewArticle(built);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#0D1017] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-500"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => saveEditedArticle('draft')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-semibold"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save as Draft</span>
                </button>

                <button
                  type="button"
                  onClick={() => saveEditedArticle('published')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Publish Article</span>
                </button>
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Done</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
