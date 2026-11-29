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
    <article className="py-12 lg:py-16 min-h-[75vh]">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Top Navigation & Draft Preview Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={isPreviewMode && onBackToEditor ? onBackToEditor : onBackToWriting}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Publish Article</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenManager}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <FileEdit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Manage Articles</span>
              </button>
            </div>
          )}
        </div>

        {isPreviewMode && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">
              Preview Mode — Review your article layout and formatting before
              publishing.
            </span>
          </div>
        )}

        {/* Article Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-blue-500/12 text-blue-700 dark:text-blue-400 border border-blue-500/25">
              {article.category}
            </span>
            {isDraft && (
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/12 text-amber-700 dark:text-amber-400 border border-amber-500/25">
                Draft
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight text-balance">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-200">
              <User className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{article.author || 'Sangamesh M Kuri'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>{isDraft ? 'Draft (Unpublished)' : article.publishedAt}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>{article.readTime}</span>
            </span>
          </div>

          {article.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md text-xs font-mono border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] text-slate-600 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Optional Cover Image */}
        {safeCoverUrl && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-[#0D1017]">
            <img
              src={safeCoverUrl}
              alt={`${article.title} cover`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Introduction */}
        <section className="space-y-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 sm:p-8">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Introduction
          </h2>
          <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
            {article.introduction || article.excerpt}
          </p>
        </section>

        {/* Main Article Content */}
        {article.content.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Deep Dive &amp; Implementation
            </h2>
            <div className="space-y-4">
              {article.content.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Technical Explanations */}
        {article.technicalExplanations.length > 0 && (
          <section className="space-y-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-100/70 dark:bg-[#090B10] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Technical Explanations
            </h2>
            <ul className="space-y-3">
              {article.technicalExplanations.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mt-1 shrink-0">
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
              <Code2 className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Code Snippet{article.codeSnippets.length > 1 ? 's' : ''}
              </h2>
            </div>

            <div className="space-y-4">
              {article.codeSnippets.map((snippet, idx) => (
                <div
                  key={`${snippet.title}-${idx}`}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 overflow-hidden bg-[#0D1017] text-slate-100"
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-zinc-800 bg-[#090B10]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-medium text-slate-200 truncate">
                        {snippet.title}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-800 text-blue-300">
                        {snippet.language}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCode(snippet.code, idx)}
                      className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white shrink-0"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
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
                  <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-slate-100">
                    <code>{snippet.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Lessons Learned */}
        {article.lessonsLearned.length > 0 && (
          <section className="space-y-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Lessons Learned
              </h2>
            </div>
            <ul className="space-y-2.5">
              {article.lessonsLearned.map((lesson, idx) => (
                <li
                  key={idx}
                  className="text-sm sm:text-base text-slate-700 dark:text-slate-300 flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="text-blue-600 dark:text-blue-400 font-mono mt-0.5">
                    —
                  </span>
                  <span>{lesson}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Conclusion */}
        {article.conclusion && (
          <section className="space-y-3 border-t border-slate-200 dark:border-zinc-800 pt-8">
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Conclusion
            </h2>
            <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {article.conclusion}
            </p>
          </section>
        )}

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="space-y-5 border-t border-slate-200 dark:border-zinc-800 pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Related Articles
              </h2>
              <button
                type="button"
                onClick={onBackToWriting}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>View all articles</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-5 flex flex-col justify-between gap-4 hover:border-blue-500/60 transition-colors"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.category} · {item.publishedAt} · {item.readTime}
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {item.excerpt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline self-start"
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
