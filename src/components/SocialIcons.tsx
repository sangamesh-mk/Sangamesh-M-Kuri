import React from 'react';
import {
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Rss,
  Send,
  Youtube,
} from 'lucide-react';
import type { SocialPlatformId } from '../types/portfolio';

export function SocialPlatformIcon({
  id,
  className = 'w-4 h-4',
}: {
  id: SocialPlatformId;
  className?: string;
}) {
  switch (id) {
    case 'github':
      return <Github className={className} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={className} aria-hidden="true" />;
    case 'instagram':
      return <Instagram className={className} aria-hidden="true" />;
    case 'youtube':
      return <Youtube className={className} aria-hidden="true" />;
    case 'email':
      return <Mail className={className} aria-hidden="true" />;
    case 'blog':
      return <Rss className={className} aria-hidden="true" />;
    case 'telegram':
      return <Send className={className} aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8.25h2.75l.41-3.2H13.5V8.5c0-.93.26-1.56 1.6-1.56h1.7V4.08c-.3-.04-1.32-.13-2.5-.13-2.48 0-4.18 1.51-4.18 4.29v2.31H7.3v3.2h2.82V22h3.38z" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
        </svg>
      );
    case 'leetcode':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M13.5 4.5 7 11l6.5 6.5" />
          <path d="m10.5 14.5 3.5 3.5c1.5 1.5 4 1.5 5.5 0s1.5-4 0-5.5l-1.5-1.5" />
          <path d="M11.5 12h7" />
        </svg>
      );
    case 'hackerrank':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5z" />
          <path d="M9.5 8.5v7M14.5 8.5v7M9.5 12h5" />
        </svg>
      );
    case 'codeforces':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <rect x="3" y="10" width="4" height="10" rx="1" />
          <rect x="10" y="5" width="4" height="15" rx="1" />
          <rect x="17" y="13" width="4" height="7" rx="1" />
        </svg>
      );
    case 'geeksforgeeks':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path d="M9 8a4 4 0 1 0 0 8h2v-4H9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 16a4 4 0 1 0 0-8h-2v4h2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
