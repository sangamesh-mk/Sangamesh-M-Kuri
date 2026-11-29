import React from 'react';
import type { ProfileData, SocialLinkItem } from '../types/portfolio';
import {
  isAvailableSocialLink,
  sanitizeExternalUrl,
} from '../utils/contactValidation';
import { SocialPlatformIcon } from './SocialIcons';

export function Footer({
  profile,
  socialLinks,
  onOpenEditor,
  onDownloadResume,
}: {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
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

        <div className="pt-6 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="tabular-nums">
            © {year} {profile.name}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#about" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              About
            </a>
            <a href="#projects" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Projects
            </a>
            <a href="#writing" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Writing
            </a>
            <button
              type="button"
              onClick={onDownloadResume}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Resume PDF
            </button>
            <button
              type="button"
              onClick={onOpenEditor}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
            >
              Customize Portfolio
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
