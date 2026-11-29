import type { PortfolioConfig } from '../types/portfolio';

export const OWNER_EMAIL = 'sangameshmkuri94@gmail.com';

export interface AuthUserLike {
  email?: string | null;
  emailVerified?: boolean;
}

/**
 * Returns true strictly when the authenticated user matches the verified
 * portfolio owner account.
 */
export function isVerifiedOwnerUser(
  user: AuthUserLike | null | undefined
): boolean {
  if (!user || user.emailVerified !== true) {
    return false;
  }
  const normalized =
    typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
  return normalized === OWNER_EMAIL;
}

/**
 * Recursively strips `undefined` object properties so Firestore writes
 * never fail on optional TypeScript fields.
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Safely merges a remote Firestore PortfolioConfig document with defaults
 * so required nested profile fields are always guaranteed.
 */
export function mergePublishedPortfolioConfig(
  defaults: PortfolioConfig,
  remote: Partial<PortfolioConfig> | null | undefined
): PortfolioConfig {
  if (!remote) {
    return defaults;
  }
  return {
    ...defaults,
    ...remote,
    profile: {
      ...defaults.profile,
      ...(remote.profile ?? {}),
      aboutDetails: {
        ...defaults.profile.aboutDetails,
        ...(remote.profile?.aboutDetails ?? {}),
      },
      roles: remote.profile?.roles ?? defaults.profile.roles,
      focusHighlights:
        remote.profile?.focusHighlights ?? defaults.profile.focusHighlights,
    },
    skillCategories: remote.skillCategories ?? defaults.skillCategories,
    plannedSkills: remote.plannedSkills ?? defaults.plannedSkills,
    projects: remote.projects ?? defaults.projects,
    timeline: remote.timeline ?? defaults.timeline,
    education: remote.education ?? defaults.education,
    socialLinks: remote.socialLinks ?? defaults.socialLinks,
    blogPosts: remote.blogPosts ?? defaults.blogPosts,
  };
}
