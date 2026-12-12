import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Mail,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProfileData, SocialLinkItem, ThemeMode } from '../types/portfolio';
import {
  isAvailableSocialLink,
  sanitizeExternalUrl,
} from '../utils/contactValidation';
import { SocialPlatformIcon } from './SocialIcons';
import {
  ProfileVisitsBadge,
  type ProfileVisitsState,
} from './ProfileVisitsBadge';

interface HeroSectionProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onDownloadResume: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
  visitorStats: ProfileVisitsState;
}

export function HeroSection({
  profile,
  socialLinks,
  onDownloadResume,
  onCopyEmail,
  emailCopied,
  visitorStats,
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

  const nameParts = profile.name.trim().split(' ');
  const nameLead =
    nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : profile.name;
  const nameHighlight =
    nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line bg-canvas bg-architectural-grid theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        {/* Top Metadata, Live Visitor Counter & Quick Email Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-10 pb-5 border-b border-line">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
            <span>{profile.location}</span>
            <span aria-hidden="true">·</span>
            <span>B.Tech Computer Science &amp; Engineering</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ProfileVisitsBadge state={visitorStats} />

            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-brand-hover transition-colors py-1 px-2 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {emailCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                  <span className="text-ink">Copied {profile.email}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                  <span>{profile.email}</span>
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
                <span className="text-sm font-medium text-ink-muted mr-2">
                  Currently focused as
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={profile.roles[roleIndex]}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="text-sm font-semibold text-brand"
                  >
                    {profile.roles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink text-balance leading-[1.06]">
                {nameLead}{' '}
                {nameHighlight && (
                  <span className="text-brand">{nameHighlight}</span>
                )}
              </h1>

              <p className="text-base sm:text-lg font-medium text-ink/90 leading-relaxed max-w-2xl">
                {profile.headline}
              </p>

              <p className="text-base text-ink-muted leading-relaxed max-w-xl">
                {profile.heroSummary}
              </p>
            </div>

            <div className="space-y-6">
              {/* Primary Orange CTA & Secondary Outlined Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  <span>Explore My Projects</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onDownloadResume}
                  className="btn-secondary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Download className="w-4 h-4 text-brand" aria-hidden="true" />
                  <span>Download My Resume</span>
                </button>

                <a
                  href="#contact"
                  className="btn-secondary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Mail className="w-4 h-4 text-brand" aria-hidden="true" />
                  <span>Contact Me</span>
                </a>
              </div>

              {/* Social Links Row */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs font-medium text-ink-muted mr-2">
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
                      className="w-10 h-10 rounded-[11px] border border-line bg-surface hover:border-brand text-ink-muted hover:text-brand-hover flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <SocialPlatformIcon id={item.id} className="w-4 h-4" />
                    </a>
                  );
                })}
                <a
                  href="#social-hub"
                  className="ml-1 text-xs font-semibold text-brand hover:text-brand-hover hover:underline py-2 px-1 transition-colors"
                >
                  All {availableSocials.length} links
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Portrait Image Frame */}
          <div className="lg:col-span-5 flex items-stretch">
            <div className="w-full rounded-2xl overflow-hidden border border-line bg-card relative min-h-[340px] lg:min-h-[420px] shadow-sm theme-transition">
              {!avatarError && profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.name} portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-surface">
                  <div className="w-20 h-20 rounded-2xl border border-line bg-card flex items-center justify-center mb-4 text-brand">
                    <User className="w-10 h-10" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl font-semibold text-ink">
                    {profile.name}
                  </p>
                  <p className="text-sm text-ink-muted mt-1">
                    Software Developer &amp; AI Builder
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                <p className="text-sm font-semibold text-white">
                  {profile.name}
                </p>
                <p className="text-xs text-[#FB923C] font-medium mt-0.5">
                  Software Engineering · Applied AI · Entrepreneurship
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Focus Strip below Hero Split */}
        <div className="mt-12 pt-8 border-t border-line grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {profile.focusHighlights.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs font-medium text-ink-muted">{item.label}</p>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
