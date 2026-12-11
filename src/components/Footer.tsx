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
    <footer className="border-t border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#050507] py-12">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {profile.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {profile.headline}
            </p>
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
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500 transition-colors"
                >
                  <SocialPlatformIcon id={item.id} className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-col gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="tabular-nums">
              © {year} {profile.name}. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#about"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                About
              </a>
              <a
                href="#projects"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Projects
              </a>
              <a
                href="#services"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Services
              </a>
              <a
                href="#writing"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Writing
              </a>
              <button
                type="button"
                onClick={onDownloadResume}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Resume PDF
              </button>

              {isOwner ? (
                <>
                  <button
                    type="button"
                    onClick={onOpenEditor}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-semibold text-blue-600 dark:text-blue-400"
                  >
                    Customize Portfolio
                  </button>
                  <button
                    type="button"
                    onClick={onOwnerSignOut}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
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
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-60"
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
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3"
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
