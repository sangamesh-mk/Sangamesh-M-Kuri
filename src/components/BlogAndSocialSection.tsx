import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileEdit,
  Search,
  X,
} from 'lucide-react';
import type { BlogPost, SocialLinkItem } from '../types/portfolio';
import {
  isAvailableSocialLink,
  sanitizeArticleCoverUrl,
  sanitizeExternalUrl,
} from '../utils/contactValidation';
import { filterBlogPosts } from '../utils/portfolioFilters';
import { SocialPlatformIcon } from './SocialIcons';

export function BlogAndSocialSection({
  posts,
  socialLinks,
  email,
  isOwner = false,
  onCopyEmail,
  emailCopied,
  onOpenArticle,
  onOpenArticleManager,
}: {
  posts: BlogPost[];
  socialLinks: SocialLinkItem[];
  email: string;
  isOwner?: boolean;
  onCopyEmail: () => void;
  emailCopied: boolean;
  onOpenArticle: (post: BlogPost) => void;
  onOpenArticleManager: () => void;
}) {
  const [blogSearch, setBlogSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showDrafts, setShowDrafts] = useState(false);
  const effectiveShowDrafts = isOwner && showDrafts;

  const draftCount = useMemo(
    () => posts.filter((p) => p.status === 'draft').length,
    [posts]
  );

  const categories = useMemo(() => {
    const relevant = effectiveShowDrafts
      ? posts
      : posts.filter((p) => p.status !== 'draft');
    return ['All', ...Array.from(new Set(relevant.map((p) => p.category)))];
  }, [posts, effectiveShowDrafts]);

  const filteredPosts = useMemo(
    () =>
      filterBlogPosts(posts, {
        searchQuery: blogSearch,
        selectedCategory,
        includeDrafts: effectiveShowDrafts,
      }),
    [posts, blogSearch, selectedCategory, effectiveShowDrafts]
  );

  const socialGroups: SocialLinkItem['category'][] = [
    'Code & Build',
    'Competitive Programming',
    'Social & Direct',
  ];

  const availableSocialLinks = useMemo(
    () => socialLinks.filter(isAvailableSocialLink),
    [socialLinks]
  );

  return (
    <>
      {/* Technical Blog Section */}
      <section
        id="writing"
        className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-100/50 dark:bg-[#08090E]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
                Technical Writing
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Engineering notes on AI agents, mobile apps, and software design
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-72">
                <label htmlFor="blog-search" className="sr-only">
                  Search technical articles
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="blog-search"
                  type="search"
                  value={blogSearch}
                  onChange={(e) => setBlogSearch(e.target.value)}
                  placeholder="Search articles or topics..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                {blogSearch && (
                  <button
                    type="button"
                    onClick={() => setBlogSearch('')}
                    aria-label="Clear article search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {isOwner && (
                <button
                  type="button"
                  onClick={onOpenArticleManager}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <FileEdit
                    className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>Manage Articles</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <div
              role="group"
              aria-label="Filter articles by topic"
              className="flex flex-wrap items-center gap-1.5"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-[#0D1017] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-zinc-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {isOwner && draftCount > 0 && (
              <button
                type="button"
                onClick={() => setShowDrafts((prev) => !prev)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  showDrafts
                    ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] text-slate-600 dark:text-slate-300 hover:border-amber-500/60'
                }`}
              >
                {showDrafts
                  ? `Showing Drafts (${draftCount})`
                  : `Show Drafts (${draftCount})`}
              </button>
            )}
          </div>

          {filteredPosts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No articles match your search
              </p>
              <button
                type="button"
                onClick={() => {
                  setBlogSearch('');
                  setSelectedCategory('All');
                }}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                Show All Articles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {filteredPosts.map((post) => {
                const safeCover = sanitizeArticleCoverUrl(post.coverImageUrl);
                const isDraft = post.status === 'draft';

                return (
                  <article
                    key={post.id}
                    data-testid={`article-card-${post.id}`}
                    className="h-full rounded-xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] overflow-hidden flex flex-col justify-between hover:border-blue-500/60 transition-colors"
                  >
                    {safeCover && (
                      <div className="aspect-video w-full overflow-hidden border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-100 dark:bg-[#090B10] shrink-0">
                        <img
                          src={safeCover}
                          alt={`${post.title} cover`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            {post.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          {isDraft ? (
                            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/12 text-amber-700 dark:text-amber-400 border border-amber-500/25">
                              Draft
                            </span>
                          ) : (
                            <span>{post.publishedAt}</span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white leading-snug line-clamp-2 min-h-[3.25rem]">
                          {post.title}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 min-h-[4.25rem]">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
                        <span
                          title={post.tags.join(' · ')}
                          className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate"
                        >
                          {post.tags.join(' · ')}
                        </span>

                        <button
                          type="button"
                          onClick={() => onOpenArticle(post)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                          <span>Read Article</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Social Media & Professional Links Hub */}
      <section
        id="social-hub"
        className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
                Network &amp; Profiles
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Connect across code, competitive programming, and social channels
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onCopyEmail}
                aria-label={`Copy email address ${email} to clipboard`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#0D1017] hover:border-blue-500 text-xs font-semibold text-slate-900 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {emailCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>Copy Email Address</span>
                  </>
                )}
              </button>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('contact')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }}
                aria-label="Scroll smoothly to the Contact section"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Contact Me</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {socialGroups.map((group) => {
              const items = availableSocialLinks.filter(
                (l) => l.category === group
              );
              if (items.length === 0) return null;
              return (
                <div key={group} className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-zinc-800">
                    {group}
                  </h3>
                  <div className="space-y-2.5">
                    {items.map((link) => {
                      const safeHref = sanitizeExternalUrl(link.url);
                      const displayHandle =
                        link.id === 'email' ? email : link.handle;
                      return (
                        <a
                          key={link.id}
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${link.name} (${displayHandle}) — opens in a new tab`}
                          className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] hover:border-blue-500 dark:hover:border-blue-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0">
                              <SocialPlatformIcon id={link.id} className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                {link.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {displayHandle}
                              </p>
                            </div>
                          </div>
                          <ExternalLink
                            className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
