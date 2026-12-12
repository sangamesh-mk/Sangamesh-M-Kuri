import React from 'react';
import { Lock, LogOut } from 'lucide-react';
import type { ProfileData, SocialLinkItem } from '../types/portfolio';
import {
  isAvailableSocialLink,
  sanitizeExternalUrl,
} from '../utils/contactValidation';
import { SocialPlatformIcon } from './SocialIcons';

export function Footer({
  profile,
  socialLinks,
  isOwner = false,
  authLoading = false,
  authError = '',
  onOwnerSignIn,
  onOwnerSignOut,
  onClearAuthError,
  onOpenEditor,
  onDownloadResume,
}: {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  isOwner?: boolean;
  authLoading?: boolean;
  authError?: string;
  onOwnerSignIn: () => void;
  onOwnerSignOut: () => void;
  onClearAuthError: () => void;
  onOpenEditor: () => void;
  onDownloadResume: () => void;
}) {
  const year = new Date().getFullYear();
  const footerSocials = socialLinks.filter(
    (l) =>
      isAvailableSocialLink(l) &&
      ['github', 'linkedin', 'twitter', 'youtube', 'leetcode', 'email'].includes(
        l.id
      )
  );

  return (
    <footer className="border-t border-line bg-canvas py-12 theme-transition">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-display text-lg font-bold text-ink">
              {profile.name}
            </p>
            <p className="text-xs text-ink-muted">{profile.headline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {footerSocials.map((item) => {
              const safeHref = sanitizeExternalUrl(item.url);
              const isMail = safeHref.startsWith('mailto:');
              return (
                <a
                  key={item.id}
                  href={safeHref}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noopener noreferrer'}
                  aria-label={`${item.name} profile`}
                  className="w-9 h-9 rounded-[10px] border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-brand-hover hover:border-brand transition-all duration-150 hover:-translate-y-0.5"
                >
                  <SocialPlatformIcon id={item.id} className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="pt-6 border-t border-line flex flex-col gap-3 text-xs text-ink-muted">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="tabular-nums">
              © {year} {profile.name}. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#about"
                className="hover:text-brand-hover transition-colors"
              >
                About
              </a>
              <a
                href="#projects"
                className="hover:text-brand-hover transition-colors"
              >
                Projects
              </a>
              <a
                href="#services"
                className="hover:text-brand-hover transition-colors"
              >
                Services
              </a>
              <a
                href="#writing"
                className="hover:text-brand-hover transition-colors"
              >
                Writing
              </a>
              <button
                type="button"
                onClick={onDownloadResume}
                className="hover:text-brand-hover transition-colors"
              >
                Resume PDF
              </button>

              {isOwner ? (
                <>
                  <button
                    type="button"
                    onClick={onOpenEditor}
                    className="text-brand hover:text-brand-hover transition-colors font-semibold"
                  >
                    Customize Portfolio
                  </button>
                  <button
                    type="button"
                    onClick={onOwnerSignOut}
                    className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                  >
                    <LogOut className="w-3 h-3" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onOwnerSignIn}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors disabled:opacity-60"
                >
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>{authLoading ? 'Signing in...' : 'Owner Sign In'}</span>
                </button>
              )}
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-3.5 py-2 text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-between gap-3"
            >
              <span>{authError}</span>
              <button
                type="button"
                onClick={onClearAuthError}
                className="text-xs font-semibold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
