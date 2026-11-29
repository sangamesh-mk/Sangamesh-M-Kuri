import type { SocialLinkItem, SocialPlatformId } from '../types/portfolio';

/**
 * Centralized social & professional profile configuration.
 * Edit URLs, handles, or availability flags here — all sections read from this single source.
 * Leave `url` empty or set `available: false` to hide an unavailable profile cleanly.
 */
export const SOCIAL_LINKS_CONFIG: Record<SocialPlatformId, SocialLinkItem> = {
  github: {
    id: 'github',
    name: 'GitHub',
    handle: '@sangamesh-mk',
    url: 'https://github.com/sangamesh-mk',
    category: 'Code & Build',
    available: true,
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'in/sangamesh-m-kuri',
    url: 'https://www.linkedin.com/in/sangamesh-m-kuri',
    category: 'Code & Build',
    available: true,
  },
  blog: {
    id: 'blog',
    name: 'Personal Blog',
    handle: 'maturedmindinfo.blogspot.com',
    url: 'https://maturedmindinfo.blogspot.com',
    category: 'Code & Build',
    available: true,
  },
  leetcode: {
    id: 'leetcode',
    name: 'LeetCode',
    handle: 'u/Sangamesh-MK',
    url: 'https://leetcode.com/u/Sangamesh-MK',
    category: 'Competitive Programming',
    available: true,
  },
  hackerrank: {
    id: 'hackerrank',
    name: 'HackerRank',
    handle: 'sangameshmkuri',
    url: 'https://www.hackerrank.com/profile/sangameshmkuri',
    category: 'Competitive Programming',
    available: true,
  },
  codeforces: {
    id: 'codeforces',
    name: 'Codeforces',
    handle: 'No account',
    url: '',
    category: 'Competitive Programming',
    available: false,
  },
  geeksforgeeks: {
    id: 'geeksforgeeks',
    name: 'GeeksforGeeks',
    handle: 'sangameshhuq',
    url: 'https://www.geeksforgeeks.org/user/sangameshhuq',
    category: 'Competitive Programming',
    available: true,
  },
  twitter: {
    id: 'twitter',
    name: 'X (Twitter)',
    handle: '@Sangameshkuri94',
    url: 'https://x.com/Sangameshkuri94',
    category: 'Social & Direct',
    available: true,
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    handle: '@sangamesh_mk.c0m',
    url: 'https://www.instagram.com/sangamesh_mk.c0m',
    category: 'Social & Direct',
    available: true,
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    handle: '@sangameshmkuri',
    url: 'https://youtube.com/@sangameshmkuri',
    category: 'Social & Direct',
    available: true,
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    handle: 'share/1MMwPKoQmx',
    url: 'https://www.facebook.com/share/1MMwPKoQmx',
    category: 'Social & Direct',
    available: true,
  },
  discord: {
    id: 'discord',
    name: 'Discord',
    handle: 'sangamesh.mk_94',
    url: 'https://discord.com/users/sangamesh.mk_94',
    category: 'Social & Direct',
    available: true,
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    handle: 't.me/sangameshmkuri',
    url: 'https://t.me/sangameshmkuri',
    category: 'Social & Direct',
    available: true,
  },
  whatsapp: {
    id: 'whatsapp',
    name: 'WhatsApp',
    handle: '+91 70198 80436',
    url: 'https://wa.me/917019880436',
    category: 'Social & Direct',
    available: true,
  },
  email: {
    id: 'email',
    name: 'Email',
    handle: 'sangameshmkuri94@gmail.com',
    url: 'mailto:sangameshmkuri94@gmail.com',
    category: 'Social & Direct',
    available: true,
  },
};

export const CENTRALIZED_SOCIAL_LINKS: SocialLinkItem[] =
  Object.values(SOCIAL_LINKS_CONFIG);
