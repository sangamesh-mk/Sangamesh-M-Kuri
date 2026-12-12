import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Code2,
  Copy,
  FileEdit,
  Lightbulb,
  Send,
  User,
} from 'lucide-react';
import type { BlogPost } from '../types/portfolio';
import { sanitizeArticleCoverUrl } from '../utils/contactValidation';
import { getRelatedArticles } from '../utils/portfolioFilters';

export function ArticlePage({
  article,
  allArticles,
  isOwner = false,
  isPreviewMode = false,
  onBackToWriting,
  onSelectArticle,
  onOpenManager,
  onBackToEditor,
  onPublishPreview,
}: {
  article: BlogPost;
  allArticles: BlogPost[];
  isOwner?: boolean;
  isPreviewMode?: boolean;
  onBackToWriting: () => void;
  onSelectArticle: (post: BlogPost) => void;
  onOpenManager: () => void;
  onBackToEditor?: () => void;
  onPublishPreview?: (post: BlogPost) => void;
}) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const related = useMemo(
    () => getRelatedArticles(article, allArticles, 2),
    [article, allArticles]
  );

  const safeCoverUrl = sanitizeArticleCoverUrl(article.coverImageUrl);
  const isDraft = article.status === 'draft';

  const handleCopyCode = (code: string, idx: number) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <article className="py-12 lg:py-16 min-h-[75vh] bg-canvas theme-transition">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Top Navigation & Draft Preview Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-line">
          <button
            type="button"
            onClick={isPreviewMode && onBackToEditor ? onBackToEditor : onBackToWriting}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brand-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-brand" aria-hidden="true" />
            <span>
              {isPreviewMode
                ? 'Back to Article Editor'
                : 'Back to Technical Writing'}
            </span>
          </button>

          {isOwner && (
            <div className="flex flex-wrap items-center gap-2.5">
              {isPreviewMode && onPublishPreview && (
                <button
                  type="button"
                  onClick={() => onPublishPreview(article)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[11px] bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Publish Article</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenManager}
                className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
              >
                <FileEdit className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                <span>Manage Articles</span>
              </button>
            </div>
          )}
        </div>

        {isPreviewMode && (
          <div className="rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm text-ink flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">
              Preview Mode — Review your article layout and formatting before
              publishing.
            </span>
          </div>
        )}

        {/* Article Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-[var(--accent-soft)] text-brand border border-[var(--accent-soft-border)]">
              {article.category}
            </span>
            {isDraft && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#3B82F6]/12 text-[#1D4ED8] dark:text-[#60A5FA] border border-[#3B82F6]/30">
                Draft
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-tight text-balance">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <User className="w-4 h-4 text-brand" aria-hidden="true" />
              <span>{article.author || 'Sangamesh M Kuri'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-4 h-4 text-ink-muted" aria-hidden="true" />
              <span>{isDraft ? 'Draft (Unpublished)' : article.publishedAt}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-ink-muted" aria-hidden="true" />
              <span>{article.readTime}</span>
            </span>
          </div>

          {article.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono border border-line bg-surface text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Optional Cover Image */}
        {safeCoverUrl && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-line bg-card">
            <img
              src={safeCoverUrl}
              alt={`${article.title} cover`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Introduction */}
        <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-sm font-semibold tracking-wider text-brand">
            Introduction
          </h2>
          <p className="text-base sm:text-lg text-ink leading-relaxed">
            {article.introduction || article.excerpt}
          </p>
        </section>

        {/* Main Article Content */}
        {article.content.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-ink">
              Deep Dive &amp; Implementation
            </h2>
            <div className="space-y-4">
              {article.content.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base text-ink-muted leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Technical Explanations */}
        {article.technicalExplanations.length > 0 && (
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">
              Technical Explanations
            </h2>
            <ul className="space-y-3">
              {article.technicalExplanations.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm sm:text-base text-ink-muted leading-relaxed flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-brand mt-1 shrink-0 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Code Snippets */}
        {article.codeSnippets && article.codeSnippets.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-brand" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-ink">
                Code Snippet{article.codeSnippets.length > 1 ? 's' : ''}
              </h2>
            </div>

            <div className="space-y-4">
              {article.codeSnippets.map((snippet, idx) => (
                <div
                  key={`${snippet.title}-${idx}`}
                  className="rounded-xl border border-line overflow-hidden bg-[#141414] text-white"
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#303030] bg-[#1C1C1C]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-medium text-white truncate">
                        {snippet.title}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#202020] text-[#FB923C]">
                        {snippet.language}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCode(snippet.code, idx)}
                      className="inline-flex items-center gap-1 text-xs text-[#A3A3A3] hover:text-white shrink-0"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-white">
                    <code>{snippet.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Lessons Learned */}
        {article.lessonsLearned.length > 0 && (
          <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-brand" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-ink">
                Lessons Learned
              </h2>
            </div>
            <ul className="space-y-2.5">
              {article.lessonsLearned.map((lesson, idx) => (
                <li
                  key={idx}
                  className="text-sm sm:text-base text-ink-muted flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="text-brand font-mono mt-0.5">—</span>
                  <span>{lesson}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Conclusion */}
        {article.conclusion && (
          <section className="space-y-3 border-t border-line pt-8">
            <h2 className="font-display text-2xl font-bold text-ink">
              Conclusion
            </h2>
            <p className="text-base text-ink-muted leading-relaxed">
              {article.conclusion}
            </p>
          </section>
        )}

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="space-y-5 border-t border-line pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-ink">
                Related Articles
              </h2>
              <button
                type="button"
                onClick={onBackToWriting}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover hover:underline"
              >
                <span>View all articles</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="surface-card surface-card-interactive rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-ink-muted tabular-nums">
                      {item.category} · {item.publishedAt} · {item.readTime}
                    </p>
                    <h3 className="font-display text-lg font-bold text-ink leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-ink-muted line-clamp-2">
                      {item.excerpt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover hover:underline self-start"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Read Article</span>
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
