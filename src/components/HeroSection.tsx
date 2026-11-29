import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProfileData, SocialLinkItem, ThemeMode } from '../types/portfolio';
import {
  isAvailableSocialLink,
  sanitizeExternalUrl,
} from '../utils/contactValidation';
import { SocialPlatformIcon } from './SocialIcons';

interface HeroSectionProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onDownloadResume: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

export function HeroSection({
  profile,
  socialLinks,
  theme,
  onToggleTheme,
  onDownloadResume,
  onCopyEmail,
  emailCopied,
}: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [profile.avatarUrl]);


  useEffect(() => {
    if (profile.roles.length <= 1) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % profile.roles.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, [profile.roles.length]);

  const availableSocials = socialLinks.filter(isAvailableSocialLink);
  const prioritySocials = availableSocials.filter((s) =>
    ['github', 'linkedin', 'leetcode', 'twitter', 'youtube', 'email'].includes(
      s.id
    )
  );

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200/80 dark:border-zinc-800/80 bg-architectural-grid"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-14 lg:pt-20 lg:pb-20">
        {/* Top utility row inside hero (keeps top header bar clean 3-zone) */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-5 border-b border-slate-200/70 dark:border-zinc-800/70">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{profile.location}</span>
            <span aria-hidden="true">·</span>
            <span>B.Tech Computer Science &amp; Engineering</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-1 px-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {emailCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Copied {profile.email}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{profile.email}</span>
                </>
              )}
            </button>

            <span className="text-slate-300 dark:text-zinc-700" aria-hidden="true">
              |
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors py-1 px-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Split-screen Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Typographic Hierarchy & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="h-7 flex items-center overflow-hidden">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mr-2">
                  Currently focused as
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={profile.roles[roleIndex]}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="text-sm font-semibold text-blue-600 dark:text-blue-400"
                  >
                    {profile.roles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-950 dark:text-white text-balance leading-[1.06]">
                {profile.name}
              </h1>

              <p className="text-base sm:text-lg font-medium text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
                {profile.headline}
              </p>

              <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                {profile.heroSummary}
              </p>
            </div>

            <div className="space-y-6">
              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050507]"
                >
                  <span>Explore My Projects</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onDownloadResume}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#11131B] hover:border-blue-500 dark:hover:border-blue-500 text-slate-900 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Download className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>Download My Resume</span>
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Contact Me</span>
                </a>
              </div>

              {/* Social Links Row */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-2">
                  Profiles
                </span>
                {prioritySocials.map((item) => {
                  const safeHref = sanitizeExternalUrl(item.url);
                  const isMail = safeHref.startsWith('mailto:');
                  return (
                    <a
                      key={item.id}
                      href={safeHref}
                      target={isMail ? undefined : '_blank'}
                      rel={isMail ? undefined : 'noopener noreferrer'}
                      aria-label={`${item.name} profile`}
                      title={`${item.name} (${item.handle})`}
                      className="w-10 h-10 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white/90 dark:bg-[#0E1017] hover:border-blue-500 dark:hover:border-blue-500 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <SocialPlatformIcon id={item.id} className="w-4 h-4" />
                    </a>
                  );
                })}
                <a
                  href="#social-hub"
                  className="ml-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline py-2 px-1"
                >
                  All {availableSocials.length} links
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Portrait Image Frame */}
          <div className="lg:col-span-5 flex items-stretch">
            <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-[#0E1017] relative min-h-[340px] lg:min-h-[420px]">
              {!avatarError && profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.name} portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#10131C] dark:to-[#07080D]">
                  <div className="w-20 h-20 rounded-2xl border border-slate-300 dark:border-zinc-700 flex items-center justify-center mb-4 text-slate-500 dark:text-slate-300">
                    <User className="w-10 h-10" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    {profile.name}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Software Developer &amp; AI Builder
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                <p className="text-sm font-semibold text-white">
                  {profile.name}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Software Engineering · Applied AI · Entrepreneurship
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Focus Strip below Hero Split */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {profile.focusHighlights.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
