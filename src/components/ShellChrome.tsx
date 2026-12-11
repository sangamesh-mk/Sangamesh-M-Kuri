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
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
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
        className="h-full bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 origin-left transition-transform duration-75"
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
      className="fixed top-0 left-0 w-7 h-7 rounded-full border border-blue-500/45 dark:border-blue-400/45 pointer-events-none z-50 opacity-0 transition-opacity duration-150 will-change-transform"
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#050507]"
      aria-label="Loading portfolio"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Sangamesh M Kuri
        </span>
        <div className="w-36 h-[2px] overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            className="h-full w-1/2 bg-blue-600"
          />
        </div>
      </div>
    </motion.div>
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
    <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-50/85 dark:bg-[#050507]/85 border-b border-slate-200/80 dark:border-zinc-800/80">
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
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
        >
          {brandName}
        </a>

        {/* Zone 2: Concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => handleLinkClick(item.href)}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary CTA button (+ Mobile Hamburger on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenHireMe}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050507]"
          >
            Hire Me
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors"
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
            className="md:hidden border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0B0D13] px-5 py-5"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => handleLinkClick(item.href)}
                  className="py-3 px-3 rounded-lg text-base font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70 transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => handleLinkClick('#contact')}
                className="py-3 px-3 rounded-lg text-base font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70 transition-colors"
              >
                Contact
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenHireMe();
                }}
                className="mt-2 py-3 px-4 rounded-lg text-center text-base font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                Hire Me
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="mt-2 py-3 px-4 rounded-lg border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                <span>Appearance</span>
                <span className="inline-flex items-center gap-2">
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-4 h-4" /> Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4" /> Dark Mode
                    </>
                  )}
                </span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function FloatingUtilityDock({
  theme,
  onToggleTheme,
}: {
  theme: ThemeMode;
  onToggleTheme: () => void;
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

  if (!showTop) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={
          theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        }
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="w-11 h-11 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-[#11131B]/95 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        title="Back to top"
        className="w-11 h-11 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-[#11131B]/95 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <ArrowUp className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
