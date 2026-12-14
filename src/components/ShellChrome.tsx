import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ThemeMode } from '../types/portfolio';

interface ShellChromeProps {
  brandName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onOpenHireMe: () => void;
  isNotFound: boolean;
}

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: '#experience' },
  { label: 'Writing', href: '#writing' },
];

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      setProgress(pct);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full bg-brand origin-left transition-transform duration-75"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
}

export function DesktopCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    let x = -100;
    let y = -100;
    let rafId = 0;
    let hoveringInteractive = false;

    const render = () => {
      if (ringRef.current) {
        const scale = hoveringInteractive ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${x - 14}px, ${y - 14}px, 0) scale(${scale})`;
        ringRef.current.style.opacity = '1';
      }
    };

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      const target = e.target as HTMLElement | null;
      hoveringInteractive = Boolean(
        target?.closest('a, button, input, textarea, select')
      );
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(render);
    };

    const onLeave = () => {
      if (ringRef.current) {
        ringRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-7 h-7 rounded-full border border-brand/50 pointer-events-none z-50 opacity-0 transition-opacity duration-150 will-change-transform"
    />
  );
}

export function InitialPreloader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 360);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas text-ink"
      aria-label="Loading portfolio"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="font-display text-xl font-semibold tracking-tight text-ink">
          Sangamesh M <span className="text-brand">Kuri</span>
        </span>
        <div className="w-36 h-[2px] overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            className="h-full w-1/2 bg-brand"
          />
        </div>
      </div>
    </motion.div>
  );
}

function ThemeSwitchControl({
  theme,
  onToggleTheme,
}: {
  theme: ThemeMode;
  onToggleTheme: () => void;
}) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={onToggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={!isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex items-center gap-0.5 p-1 rounded-[11px] border border-line bg-surface hover:border-brand theme-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand shrink-0"
    >
      <span
        className={`w-7 h-7 rounded-[7px] inline-flex items-center justify-center transition-all duration-200 ${
          !isDark
            ? 'bg-brand text-white shadow-xs'
            : 'text-ink-muted hover:text-ink'
        }`}
        aria-hidden="true"
      >
        <Sun className="w-3.5 h-3.5" />
      </span>
      <span
        className={`w-7 h-7 rounded-[7px] inline-flex items-center justify-center transition-all duration-200 ${
          isDark
            ? 'bg-brand text-white shadow-xs'
            : 'text-ink-muted hover:text-ink'
        }`}
        aria-hidden="true"
      >
        <Moon className="w-3.5 h-3.5" />
      </span>
    </button>
  );
}

export function TopHeader({
  brandName,
  theme,
  onToggleTheme,
  onNavigateHome,
  onOpenHireMe,
  isNotFound,
}: ShellChromeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    if (isNotFound) {
      onNavigateHome();
      window.setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--header-bg)] border-b border-line theme-transition">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            if (isNotFound) {
              e.preventDefault();
              onNavigateHome();
            }
          }}
          className="font-display text-lg font-bold tracking-tight text-ink hover:text-brand-hover transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
        >
          {brandName}
        </a>

        {/* Zone 2: Concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-ink-muted"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => handleLinkClick(item.href)}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle + Primary CTA button (+ Mobile Hamburger) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeSwitchControl theme={theme} onToggleTheme={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenHireMe}
            className="btn-primary hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Hire Me
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[11px] border border-line bg-surface text-ink hover:border-brand transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="md:hidden border-b border-line bg-canvas px-5 py-5 theme-transition"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => handleLinkClick(item.href)}
                  className="py-3 px-3 rounded-[10px] text-base font-medium text-ink hover:bg-surface hover:text-brand transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => handleLinkClick('#contact')}
                className="py-3 px-3 rounded-[10px] text-base font-medium text-ink hover:bg-surface hover:text-brand transition-colors"
              >
                Contact
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenHireMe();
                }}
                className="btn-primary mt-2 py-3 px-4 text-center text-base font-semibold"
              >
                Hire Me
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function FloatingUtilityDock({
  theme: _theme,
  onToggleTheme: _onToggleTheme,
  isChatOpen = false,
}: {
  theme: ThemeMode;
  onToggleTheme: () => void;
  isChatOpen?: boolean;
}) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!showTop || isChatOpen) return null;

  return (
    <div className="fixed bottom-5 right-22 z-40">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        title="Back to top"
        className="w-11 h-11 rounded-[11px] border border-line bg-canvas/95 backdrop-blur-md text-ink hover:border-brand hover:text-brand shadow-sm flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <ArrowUp className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
