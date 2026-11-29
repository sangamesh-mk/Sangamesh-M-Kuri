import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_PORTFOLIO_DATA } from './data/portfolioData';
import type { PortfolioConfig, ThemeMode } from './types/portfolio';
import { buildResumePdfBytes } from './utils/pdfGenerator';
import {
  DesktopCursor,
  FloatingUtilityDock,
  InitialPreloader,
  ScrollProgressBar,
  TopHeader,
} from './components/ShellChrome';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import {
  ExperienceAndEducation,
  type EditorOpenOptions,
} from './components/ExperienceAndEducation';
import { BlogAndSocialSection } from './components/BlogAndSocialSection';
import { ArticlePage } from './components/ArticlePage';
import { ArticleManagerModal } from './components/ArticleManagerModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { PortfolioEditorModal } from './components/PortfolioEditorModal';
import { NotFoundPage } from './components/NotFoundPage';
import type { BlogPost } from './types/portfolio';

const THEME_STORAGE_KEY = 'smk_portfolio_theme';
const CONFIG_STORAGE_KEY = 'smk_portfolio_config_v11';

function parseLocationRoute(): { isNotFound: boolean; articleSlug: string | null } {
  const path = window.location.pathname;
  if (path === '/' || path === '/index.html') {
    return { isNotFound: false, articleSlug: null };
  }
  const articleMatch = /^\/articles\/([^/]+)\/?$/.exec(path);
  if (articleMatch) {
    return {
      isNotFound: false,
      articleSlug: decodeURIComponent(articleMatch[1]),
    };
  }
  return { isNotFound: true, articleSlug: null };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'dark';
  });

  const [config, setConfig] = useState<PortfolioConfig>(() => {
    try {
      const saved = window.localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PortfolioConfig>;
        return {
          ...DEFAULT_PORTFOLIO_DATA,
          ...parsed,
          plannedSkills:
            parsed.plannedSkills ?? DEFAULT_PORTFOLIO_DATA.plannedSkills,
        };
      }
    } catch {
      // Fallback to default config
    }
    return DEFAULT_PORTFOLIO_DATA;
  });

  const [showPreloader, setShowPreloader] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });

  const [routeState, setRouteState] = useState(parseLocationRoute);
  const [emailCopied, setEmailCopied] = useState(false);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    options?: EditorOpenOptions;
  }>({ open: false });
  const [articleManagerState, setArticleManagerState] = useState<{
    open: boolean;
    editPostId?: string | null;
  }>({ open: false });
  const [previewArticle, setPreviewArticle] = useState<BlogPost | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  // Listen for browser back/forward route updates
  useEffect(() => {
    const onPopState = () => {
      setPreviewArticle(null);
      setRouteState(parseLocationRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Analytics placeholder event on initial visit
  useEffect(() => {
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'pageview' }),
    }).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleCopyEmail = useCallback(() => {
    const email = config.profile.email;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2400);
  }, [config.profile.email]);

  const handleDownloadResume = useCallback(() => {
    const bytes = buildResumePdfBytes(config);
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Sangamesh_M_Kuri_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'resumeDownloads' }),
    }).catch(() => {});
  }, [config]);

  const trackProjectView = useCallback(() => {
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'projectViews' }),
    }).catch(() => {});
  }, []);

  const handleSaveConfig = (updated: PortfolioConfig) => {
    setConfig(updated);
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_PORTFOLIO_DATA);
    try {
      window.localStorage.removeItem(CONFIG_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  };

  const navigateHome = () => {
    setPreviewArticle(null);
    window.history.pushState({}, '', '/');
    setRouteState({ isNotFound: false, articleSlug: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openArticlePage = (post: BlogPost) => {
    setPreviewArticle(null);
    window.history.pushState({}, '', `/articles/${encodeURIComponent(post.slug)}`);
    setRouteState({ isNotFound: false, articleSlug: post.slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToWritingSection = () => {
    setPreviewArticle(null);
    window.history.pushState({}, '', '/');
    setRouteState({ isNotFound: false, articleSlug: null });
    window.setTimeout(() => {
      document.getElementById('writing')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const matchedArticle = routeState.articleSlug
    ? config.blogPosts.find((p) => p.slug === routeState.articleSlug) ?? null
    : null;

  const activeArticle = previewArticle ?? matchedArticle;
  const effectiveNotFound =
    routeState.isNotFound ||
    Boolean(routeState.articleSlug && !matchedArticle && !previewArticle);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050507] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <ScrollProgressBar />
      <DesktopCursor />

      <AnimatePresence>
        {showPreloader && (
          <InitialPreloader onDone={() => setShowPreloader(false)} />
        )}
      </AnimatePresence>

      <TopHeader
        brandName={config.profile.name}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigateHome={navigateHome}
        isNotFound={effectiveNotFound || Boolean(activeArticle)}
      />

      {effectiveNotFound ? (
        <NotFoundPage onBackHome={navigateHome} />
      ) : activeArticle ? (
        <main>
          <ArticlePage
            article={activeArticle}
            allArticles={config.blogPosts}
            isPreviewMode={Boolean(previewArticle)}
            onBackToWriting={backToWritingSection}
            onSelectArticle={openArticlePage}
            onOpenManager={() =>
              setArticleManagerState({ open: true, editPostId: activeArticle.id })
            }
            onBackToEditor={() => {
              const editId = previewArticle?.id ?? null;
              setPreviewArticle(null);
              setArticleManagerState({ open: true, editPostId: editId });
            }}
            onPublishPreview={(draftPost) => {
              const published: BlogPost = { ...draftPost, status: 'published' };
              const exists = config.blogPosts.some((p) => p.id === published.id);
              const nextPosts = exists
                ? config.blogPosts.map((p) => (p.id === published.id ? published : p))
                : [published, ...config.blogPosts];
              handleSaveConfig({ ...config, blogPosts: nextPosts });
              openArticlePage(published);
            }}
          />
        </main>
      ) : (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <HeroSection
            profile={config.profile}
            socialLinks={config.socialLinks}
            theme={theme}
            onToggleTheme={toggleTheme}
            onDownloadResume={handleDownloadResume}
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
          />
          <AboutSection profile={config.profile} />
          <SkillsSection
            categories={config.skillCategories}
            plannedSkills={config.plannedSkills}
          />
          <ProjectsSection
            projects={config.projects}
            onTrackProjectView={trackProjectView}
          />
          <ExperienceAndEducation
            timeline={config.timeline}
            education={config.education}
            onOpenEditor={(options) =>
              setEditorState({ open: true, options })
            }
          />
          <BlogAndSocialSection
            posts={config.blogPosts}
            socialLinks={config.socialLinks}
            email={config.profile.email}
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
            onOpenArticle={openArticlePage}
            onOpenArticleManager={() => setArticleManagerState({ open: true })}
          />
          <ContactSection
            profile={config.profile}
            socialLinks={config.socialLinks}
            onDownloadResume={handleDownloadResume}
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
          />
        </motion.main>
      )}

      <Footer
        profile={config.profile}
        socialLinks={config.socialLinks}
        onOpenEditor={() => setEditorState({ open: true })}
        onDownloadResume={handleDownloadResume}
      />

      <FloatingUtilityDock theme={theme} onToggleTheme={toggleTheme} />

      {editorState.open && (
        <PortfolioEditorModal
          config={config}
          initialTab={editorState.options?.tab}
          initialAddCategory={editorState.options?.addCategory}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => setEditorState({ open: false })}
        />
      )}

      {articleManagerState.open && (
        <ArticleManagerModal
          posts={config.blogPosts}
          initialEditPostId={articleManagerState.editPostId}
          onSavePosts={(updatedPosts) =>
            handleSaveConfig({ ...config, blogPosts: updatedPosts })
          }
          onPreviewArticle={(draftPost) => {
            setArticleManagerState({ open: false });
            setPreviewArticle(draftPost);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => setArticleManagerState({ open: false })}
        />
      )}
    </div>
  );
}
