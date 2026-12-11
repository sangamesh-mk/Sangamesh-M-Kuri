import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_PORTFOLIO_DATA } from './data/portfolioData';
import {
  auth,
  fetchPublishedPortfolio,
  savePublishedPortfolio,
  signInPortfolioOwner,
  signOutPortfolioOwner,
} from './firebase';
import type {
  BlogPost,
  PaidServiceId,
  PortfolioConfig,
  ServiceOffering,
  ThemeMode,
} from './types/portfolio';
import {
  OWNER_EMAIL,
  isVerifiedOwnerUser,
  mergePublishedPortfolioConfig,
} from './utils/ownerAuth';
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
import { ServicesSection } from './components/ServicesSection';
import {
  FreeConsultationModal,
  ProjectInquiryModal,
  ServiceDetailsModal,
} from './components/ServiceModals';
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

const THEME_STORAGE_KEY = 'smk_portfolio_theme';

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

  const [config, setConfig] = useState<PortfolioConfig>(DEFAULT_PORTFOLIO_DATA);
  const [isOwner, setIsOwner] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [saveError, setSaveError] = useState('');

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
  const [activeServiceDetails, setActiveServiceDetails] =
    useState<ServiceOffering | null>(null);
  const [projectInquiryModal, setProjectInquiryModal] = useState<{
    open: boolean;
    serviceId: PaidServiceId;
  }>({ open: false, serviceId: 'website-design-development' });
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);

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

  // Load published portfolio configuration from Firestore so visitors see owner-published updates
  useEffect(() => {
    let active = true;
    fetchPublishedPortfolio()
      .then((remote) => {
        if (!active || !remote) return;
        setConfig(mergePublishedPortfolioConfig(DEFAULT_PORTFOLIO_DATA, remote));
      })
      .catch(() => {
        // Keep bundled defaults if cloud fetch fails
      });
    return () => {
      active = false;
    };
  }, []);

  // Track owner Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setIsOwner(false);
        setEditorState({ open: false });
        setArticleManagerState({ open: false });
        setPreviewArticle(null);
        return;
      }
      if (isVerifiedOwnerUser(user)) {
        setIsOwner(true);
        setAuthError('');
      } else {
        setIsOwner(false);
        setEditorState({ open: false });
        setArticleManagerState({ open: false });
        setPreviewArticle(null);
        setAuthError(
          `Editing access is restricted to ${OWNER_EMAIL}. Signed out other account.`
        );
        void signOutPortfolioOwner();
      }
    });
    return () => unsubscribe();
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

  const handleOwnerSignIn = useCallback(async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const result = await signInPortfolioOwner();
      if (!result.ok) {
        setAuthError(result.error);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleOwnerSignOut = useCallback(async () => {
    setEditorState({ open: false });
    setArticleManagerState({ open: false });
    setPreviewArticle(null);
    setSaveError('');
    await signOutPortfolioOwner();
    setIsOwner(false);
  }, []);

  const handleOpenEditor = useCallback(
    (options?: EditorOpenOptions) => {
      if (!isOwner) return;
      setEditorState({ open: true, options });
    },
    [isOwner]
  );

  const handleOpenArticleManager = useCallback(
    (editPostId?: string | null) => {
      if (!isOwner) return;
      setArticleManagerState({ open: true, editPostId });
    },
    [isOwner]
  );

  const handleSaveConfig = useCallback(
    (updated: PortfolioConfig) => {
      if (!isOwner) return;
      const merged = mergePublishedPortfolioConfig(
        DEFAULT_PORTFOLIO_DATA,
        updated
      );
      setConfig(merged);
      setSaveError('');
      void savePublishedPortfolio(merged).catch((error: unknown) => {
        setSaveError(
          error instanceof Error && error.message
            ? error.message
            : 'Could not save portfolio updates to cloud storage.'
        );
      });
    },
    [isOwner]
  );

  const handleResetConfig = useCallback(() => {
    if (!isOwner) return;
    setConfig(DEFAULT_PORTFOLIO_DATA);
    setSaveError('');
    void savePublishedPortfolio(DEFAULT_PORTFOLIO_DATA).catch(
      (error: unknown) => {
        setSaveError(
          error instanceof Error && error.message
            ? error.message
            : 'Could not reset cloud portfolio data.'
        );
      }
    );
  }, [isOwner]);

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
    ? config.blogPosts.find(
        (p) =>
          p.slug === routeState.articleSlug &&
          (isOwner || p.status !== 'draft')
      ) ?? null
    : null;

  const activeArticle = (isOwner ? previewArticle : null) ?? matchedArticle;
  const effectiveNotFound =
    routeState.isNotFound ||
    Boolean(routeState.articleSlug && !matchedArticle && !(isOwner && previewArticle));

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
        onOpenHireMe={() =>
          setProjectInquiryModal({
            open: true,
            serviceId: 'website-design-development',
          })
        }
        isNotFound={effectiveNotFound || Boolean(activeArticle)}
      />

      {saveError && isOwner && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-xl border border-rose-500/30 bg-white dark:bg-zinc-900 shadow-lg px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start justify-between gap-3"
        >
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => setSaveError('')}
            className="font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {effectiveNotFound ? (
        <NotFoundPage onBackHome={navigateHome} />
      ) : activeArticle ? (
        <main>
          <ArticlePage
            article={activeArticle}
            allArticles={config.blogPosts}
            isOwner={isOwner}
            isPreviewMode={Boolean(isOwner && previewArticle)}
            onBackToWriting={backToWritingSection}
            onSelectArticle={openArticlePage}
            onOpenManager={() => handleOpenArticleManager(activeArticle.id)}
            onBackToEditor={() => {
              if (!isOwner) return;
              const editId = previewArticle?.id ?? null;
              setPreviewArticle(null);
              handleOpenArticleManager(editId);
            }}
            onPublishPreview={(draftPost) => {
              if (!isOwner) return;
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
          <ServicesSection
            onViewDetails={(service) => setActiveServiceDetails(service)}
            onSelectPaidService={(serviceId) =>
              setProjectInquiryModal({ open: true, serviceId })
            }
            onOpenFreeConsultation={() => setConsultationModalOpen(true)}
            onStartProject={() =>
              setProjectInquiryModal({
                open: true,
                serviceId: 'website-design-development',
              })
            }
          />
          <ExperienceAndEducation
            timeline={config.timeline}
            education={config.education}
            isOwner={isOwner}
            onOpenEditor={handleOpenEditor}
          />
          <BlogAndSocialSection
            posts={config.blogPosts}
            socialLinks={config.socialLinks}
            email={config.profile.email}
            isOwner={isOwner}
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
            onOpenArticle={openArticlePage}
            onOpenArticleManager={() => handleOpenArticleManager()}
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
        isOwner={isOwner}
        authLoading={authLoading}
        authError={authError}
        onOwnerSignIn={() => void handleOwnerSignIn()}
        onOwnerSignOut={() => void handleOwnerSignOut()}
        onClearAuthError={() => setAuthError('')}
        onOpenEditor={() => handleOpenEditor()}
        onDownloadResume={handleDownloadResume}
      />

      <FloatingUtilityDock theme={theme} onToggleTheme={toggleTheme} />

      {isOwner && editorState.open && (
        <PortfolioEditorModal
          config={config}
          initialTab={editorState.options?.tab}
          initialAddCategory={editorState.options?.addCategory}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => setEditorState({ open: false })}
        />
      )}

      {isOwner && articleManagerState.open && (
        <ArticleManagerModal
          posts={config.blogPosts}
          initialEditPostId={articleManagerState.editPostId}
          onSavePosts={(updatedPosts) =>
            handleSaveConfig({ ...config, blogPosts: updatedPosts })
          }
          onPreviewArticle={(draftPost) => {
            if (!isOwner) return;
            setArticleManagerState({ open: false });
            setPreviewArticle(draftPost);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => setArticleManagerState({ open: false })}
        />
      )}

      {activeServiceDetails && (
        <ServiceDetailsModal
          service={activeServiceDetails}
          onClose={() => setActiveServiceDetails(null)}
          onHireService={(serviceId) => {
            setActiveServiceDetails(null);
            setProjectInquiryModal({ open: true, serviceId });
          }}
          onOpenConsultation={() => {
            setActiveServiceDetails(null);
            setConsultationModalOpen(true);
          }}
        />
      )}

      {projectInquiryModal.open && (
        <ProjectInquiryModal
          initialServiceId={projectInquiryModal.serviceId}
          recipientEmail={config.profile.email}
          socialLinks={config.socialLinks}
          onClose={() =>
            setProjectInquiryModal((prev) => ({ ...prev, open: false }))
          }
          onSwitchToFreeConsultation={() => {
            setProjectInquiryModal((prev) => ({ ...prev, open: false }));
            setConsultationModalOpen(true);
          }}
        />
      )}

      {consultationModalOpen && (
        <FreeConsultationModal
          recipientEmail={config.profile.email}
          socialLinks={config.socialLinks}
          onClose={() => setConsultationModalOpen(false)}
        />
      )}
    </div>
  );
}
