import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_PORTFOLIO_DATA } from './data/portfolioData';
import {
  auth,
  fetchPublishedPortfolio,
  fetchVisitorStatsFromFirestore,
  recordProfileVisitInFirestore,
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
import {
  RESUME_DOWNLOAD_FILENAME,
  UPDATED_RESUME_PDF_PATH,
  createVerifiedPdfBlob,
} from './utils/pdfGenerator';
import {
  applyThemeToDocument,
  getNextTheme,
  readStoredTheme,
  readSystemPrefersDark,
  resolveInitialTheme,
} from './utils/theme';
import {
  getOrCreateAnonymousVisitorId,
  isLikelyBotUserAgent,
  markVisitRecordedInSession,
  shouldRecordVisitInSession,
} from './utils/visitorTracking';
import type { ProfileVisitsState } from './components/ProfileVisitsBadge';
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
import { PricingCalculatorSection } from './components/PricingCalculatorSection';
import { QuoteInquiryModal } from './components/QuoteInquiryModal';
import type { ProjectEstimateBreakdown } from './utils/pricingCalculator';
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
import { Chatbot } from './components/chatbot/Chatbot';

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

let hasTriggeredVisitCheckThisLoad = false;

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    resolveInitialTheme({
      savedTheme: readStoredTheme(),
      prefersDark: readSystemPrefersDark(),
    })
  );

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
  const [quoteModalEstimate, setQuoteModalEstimate] =
    useState<ProjectEstimateBreakdown | null>(null);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [visitorStats, setVisitorStats] = useState<ProfileVisitsState>({
    status: 'loading',
    totalVisits: 0,
    uniqueVisitors: 0,
  });

  // Sync theme class on <html> without forcing localStorage before user explicitly chooses
  useEffect(() => {
    applyThemeToDocument(theme, false);
  }, [theme]);

  // Follow OS theme changes live when no manual theme preference has been saved
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme() === null) {
        setTheme(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', onSystemChange);
    return () => mediaQuery.removeEventListener('change', onSystemChange);
  }, []);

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

  // Live database-backed Profile Visits & Unique Visitors tracking (non-blocking, bot-filtered, refresh-deduped)
  useEffect(() => {
    let active = true;

    async function loadAndTrackVisit() {
      // 1. Fetch existing counts immediately so the UI updates promptly
      const initialStats = await fetchVisitorStatsFromFirestore();
      if (active && initialStats) {
        setVisitorStats({
          status: 'ready',
          totalVisits: initialStats.totalVisits,
          uniqueVisitors: initialStats.uniqueVisitors,
        });
      }

      const isBot =
        typeof navigator !== 'undefined' &&
        isLikelyBotUserAgent(navigator.userAgent);

      const sessionStore =
        typeof window !== 'undefined' ? window.sessionStorage : null;
      const localStore =
        typeof window !== 'undefined' ? window.localStorage : null;

      const shouldRecord =
        !isBot &&
        shouldRecordVisitInSession(sessionStore, hasTriggeredVisitCheckThisLoad);

      if (!shouldRecord) {
        if (!initialStats) {
          try {
            const res = await fetch('/api/visitors', { method: 'GET' });
            const json = (await res.json()) as {
              ok?: boolean;
              totalVisits?: number;
              uniqueVisitors?: number;
            };
            if (active && res.ok && json.ok && typeof json.totalVisits === 'number') {
              setVisitorStats({
                status: 'ready',
                totalVisits: json.totalVisits,
                uniqueVisitors: json.uniqueVisitors ?? 0,
              });
              return;
            }
          } catch {
            // Fall through
          }
          if (active) {
            setVisitorStats({
              status: 'error',
              totalVisits: 0,
              uniqueVisitors: 0,
            });
          }
        }
        return;
      }

      hasTriggeredVisitCheckThisLoad = true;
      const { visitorId } = getOrCreateAnonymousVisitorId(localStore);

      // 2. Validate against server-side bot/rate-limit gate before incrementing
      let serverAllowed = true;
      try {
        const gateRes = await fetch('/api/visitors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, mode: 'gate' }),
        });
        if (gateRes.ok) {
          const gateJson = (await gateRes.json()) as { allowed?: boolean };
          if (gateJson.allowed === false) {
            serverAllowed = false;
          }
        } else if (gateRes.status === 429) {
          serverAllowed = false;
        }
      } catch {
        // Proceed with Firestore if local/preview server gate is momentarily unreachable
      }

      if (!serverAllowed) {
        if (active && !initialStats) {
          setVisitorStats({ status: 'error', totalVisits: 0, uniqueVisitors: 0 });
        }
        return;
      }

      // 3. Record atomically in Firestore (`analytics/profile_visits` + `analytics_visitors/{visitorId}`)
      try {
        const recorded = await recordProfileVisitInFirestore(visitorId);
        markVisitRecordedInSession(sessionStore);
        if (active) {
          setVisitorStats({
            status: 'ready',
            totalVisits: recorded.totalVisits,
            uniqueVisitors: recorded.uniqueVisitors,
          });
        }
        fetch('/api/analytics/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'pageview' }),
        }).catch(() => {});
        return;
      } catch {
        // Fall through to persistent server fallback if Firestore client write fails
      }

      // 4. Server fallback persistence if Firestore is unavailable
      try {
        const fbRes = await fetch('/api/visitors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, mode: 'fallback' }),
        });
        const fbJson = (await fbRes.json()) as {
          ok?: boolean;
          totalVisits?: number;
          uniqueVisitors?: number;
        };
        if (fbRes.ok && fbJson.ok && typeof fbJson.totalVisits === 'number') {
          markVisitRecordedInSession(sessionStore);
          if (active) {
            setVisitorStats({
              status: 'ready',
              totalVisits: fbJson.totalVisits,
              uniqueVisitors: fbJson.uniqueVisitors ?? 0,
            });
          }
          return;
        }
      } catch {
        // Handled cleanly below
      }

      if (active && !initialStats) {
        setVisitorStats({ status: 'error', totalVisits: 0, uniqueVisitors: 0 });
      }
    }

    void loadAndTrackVisit();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = getNextTheme(prev);
      applyThemeToDocument(next, true);
      return next;
    });
  }, []);

  const handleCopyEmail = useCallback(() => {
    const email = config.profile.email;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2400);
  }, [config.profile.email]);

  const handleDownloadResume = useCallback(async () => {
    try {
      const response = await fetch(UPDATED_RESUME_PDF_PATH, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const buffer = await response.arrayBuffer();
      const blob = createVerifiedPdfBlob(buffer);
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = RESUME_DOWNLOAD_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      // Fallback: open direct PDF URL in a new tab so browser handles auth/viewing natively
      const link = document.createElement('a');
      link.href = UPDATED_RESUME_PDF_PATH;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'resumeDownloads' }),
    }).catch(() => {});
  }, []);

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

  const navigateToPortfolioSection = useCallback(
    (sectionSelector: string) => {
      if (effectiveNotFound || Boolean(activeArticle)) {
        setPreviewArticle(null);
        window.history.pushState({}, '', '/');
        setRouteState({ isNotFound: false, articleSlug: null });
        window.setTimeout(() => {
          document
            .querySelector(sectionSelector)
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 70);
      } else {
        document
          .querySelector(sectionSelector)
          ?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [activeArticle, effectiveNotFound]
  );

  return (
    <div className="min-h-screen bg-canvas text-ink theme-transition">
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
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-xl border border-danger/35 bg-card shadow-lg px-4 py-3 text-xs text-[#DC2626] dark:text-[#EF4444] flex items-start justify-between gap-3"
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
            visitorStats={visitorStats}
          />
          <AboutSection profile={config.profile} />
          <SkillsSection categories={config.skillCategories} />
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
          <PricingCalculatorSection
            onRequestQuote={(breakdown) => setQuoteModalEstimate(breakdown)}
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
            onDownloadResume={() => void handleDownloadResume()}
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
        onDownloadResume={() => void handleDownloadResume()}
      />

      <FloatingUtilityDock
        theme={theme}
        onToggleTheme={toggleTheme}
        isChatOpen={chatbotOpen}
      />

      <Chatbot
        config={config}
        isOpen={chatbotOpen}
        onToggleOpen={() => setChatbotOpen((prev) => !prev)}
        onClose={() => setChatbotOpen(false)}
        onOpenHireMe={() =>
          setProjectInquiryModal({
            open: true,
            serviceId: 'website-design-development',
          })
        }
        onOpenConsultation={() => setConsultationModalOpen(true)}
        onDownloadResume={() => void handleDownloadResume()}
        onNavigateToSection={navigateToPortfolioSection}
      />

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

      {quoteModalEstimate && (
        <QuoteInquiryModal
          estimate={quoteModalEstimate}
          recipientEmail={config.profile.email}
          socialLinks={config.socialLinks}
          onClose={() => setQuoteModalEstimate(null)}
        />
      )}
    </div>
  );
}
