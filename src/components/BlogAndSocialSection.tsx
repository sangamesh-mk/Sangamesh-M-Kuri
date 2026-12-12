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
        className="py-20 lg:py-24 border-b border-line bg-surface theme-transition"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-brand">
                Technical Writing
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
                Engineering notes on AI agents, mobile apps, and software design
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-72">
                <label htmlFor="blog-search" className="sr-only">
                  Search technical articles
                </label>
                <Search
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="blog-search"
                  type="search"
                  value={blogSearch}
                  onChange={(e) => setBlogSearch(e.target.value)}
                  placeholder="Search articles or topics..."
                  className="input-token w-full pl-10 pr-9 py-2.5 rounded-[11px] text-sm"
                />
                {blogSearch && (
                  <button
                    type="button"
                    onClick={() => setBlogSearch('')}
                    aria-label="Clear article search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {isOwner && (
                <button
                  type="button"
                  onClick={onOpenArticleManager}
                  className="btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <FileEdit className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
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
                  className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 border ${
                    selectedCategory === cat
                      ? 'bg-brand text-white border-brand shadow-xs'
                      : 'bg-canvas text-ink-muted border-line hover:border-brand hover:text-ink'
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
                className={`px-3 py-1.5 rounded-[10px] text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  showDrafts
                    ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-brand'
                    : 'border-line bg-canvas text-ink-muted hover:border-brand'
                }`}
              >
                {showDrafts
                  ? `Showing Drafts (${draftCount})`
                  : `Show Drafts (${draftCount})`}
              </button>
            )}
          </div>

          {filteredPosts.length === 0 ? (
            <div className="surface-card-elevated rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-ink">
                No articles match your search
              </p>
              <button
                type="button"
                onClick={() => {
                  setBlogSearch('');
                  setSelectedCategory('All');
                }}
                className="btn-primary inline-flex items-center px-4 py-2 text-xs font-semibold"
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
                    className="surface-card-elevated surface-card-interactive h-full rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    {safeCover && (
                      <div className="aspect-video w-full overflow-hidden border-b border-line bg-muted shrink-0">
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
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                          <span className="font-semibold text-brand">
                            {post.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          {isDraft ? (
                            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--accent-soft)] text-brand border border-[var(--accent-soft-border)]">
                              Draft
                            </span>
                          ) : (
                            <span>{post.publishedAt}</span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-ink leading-snug line-clamp-2 min-h-[3.25rem]">
                          {post.title}
                        </h3>

                        <p className="text-sm text-ink-muted leading-relaxed line-clamp-3 min-h-[4.25rem]">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-4 border-t border-line">
                        <span
                          title={post.tags.join(' · ')}
                          className="text-xs font-mono text-ink-muted truncate"
                        >
                          {post.tags.join(' · ')}
                        </span>

                        <button
                          type="button"
                          onClick={() => onOpenArticle(post)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover whitespace-nowrap shrink-0 transition-colors"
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
        className="py-20 lg:py-24 border-b border-line bg-canvas theme-transition"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-brand">
                Network &amp; Profiles
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
                Connect across code, competitive programming, and social channels
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onCopyEmail}
                aria-label={`Copy email address ${email} to clipboard`}
                className="btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {emailCopied ? (
                  <>
                    <Check className="w-4 h-4 text-success" aria-hidden="true" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-brand" aria-hidden="true" />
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
                className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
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
                  <h3 className="font-display text-sm font-semibold text-ink-muted pb-2 border-b border-line">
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
                          className="surface-card surface-card-interactive group flex items-center justify-between gap-3 p-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-canvas dark:bg-surface border border-line flex items-center justify-center text-ink group-hover:text-brand group-hover:border-[var(--accent-soft-border)] transition-colors shrink-0">
                              <SocialPlatformIcon id={link.id} className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-ink truncate">
                                {link.name}
                              </p>
                              <p className="text-xs text-ink-muted truncate">
                                {displayHandle}
                              </p>
                            </div>
                          </div>
                          <ExternalLink
                            className="w-3.5 h-3.5 text-ink-muted group-hover:text-brand shrink-0 transition-colors"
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
