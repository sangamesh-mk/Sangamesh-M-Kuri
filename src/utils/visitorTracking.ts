export const VISITOR_ID_STORAGE_KEY = 'smk_visitor_id';
export const SESSION_VISIT_STORAGE_KEY = 'smk_session_visit_recorded';

export interface VisitorStatsSnapshot {
  totalVisits: number;
  uniqueVisitors: number;
  source: 'firestore' | 'server' | 'fallback';
}

const VISITOR_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;

const BOT_UA_PATTERN =
  /\b(googlebot|bingbot|yandexbot|baiduspider|duckduckbot|slurp|facebookexternalhit|facebot|twitterbot|linkedinbot|applebot|semrushbot|ahrefsbot|mj12bot|petalbot|dotbot|uptimerobot|pingdom|statuscake|curl|wget|python-requests|scrapy|httpclient|axios|node-fetch|go-http-client|java\/|postmanruntime|insomnia|crawler|spider)\b/i;

export function isValidVisitorId(value: unknown): value is string {
  return typeof value === 'string' && VISITOR_ID_PATTERN.test(value);
}

export function isLikelyBotUserAgent(userAgent?: string | null): boolean {
  if (!userAgent || typeof userAgent !== 'string') return false;
  const trimmed = userAgent.trim();
  if (!trimmed) return false;
  return BOT_UA_PATTERN.test(trimmed);
}

export function generateAnonymousVisitorId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return `v_${globalThis.crypto.randomUUID().replace(/-/g, '')}`;
  }
  const randomPart = Array.from({ length: 4 }, () =>
    Math.floor(Math.random() * 0xffffffff)
      .toString(16)
      .padStart(8, '0')
  ).join('');
  return `v_${randomPart}`;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getOrCreateAnonymousVisitorId(storage?: StorageLike | null): {
  visitorId: string;
  isNewLocalVisitor: boolean;
} {
  if (!storage) {
    return {
      visitorId: generateAnonymousVisitorId(),
      isNewLocalVisitor: true,
    };
  }

  try {
    const existing = storage.getItem(VISITOR_ID_STORAGE_KEY);
    if (isValidVisitorId(existing)) {
      return { visitorId: existing, isNewLocalVisitor: false };
    }
    const created = generateAnonymousVisitorId();
    storage.setItem(VISITOR_ID_STORAGE_KEY, created);
    return { visitorId: created, isNewLocalVisitor: true };
  } catch {
    return {
      visitorId: generateAnonymousVisitorId(),
      isNewLocalVisitor: true,
    };
  }
}

export function shouldRecordVisitInSession(
  sessionStorageRef: StorageLike | null | undefined,
  alreadyTriggeredInPageLoad: boolean
): boolean {
  if (alreadyTriggeredInPageLoad) return false;
  if (!sessionStorageRef) return true;
  try {
    return !sessionStorageRef.getItem(SESSION_VISIT_STORAGE_KEY);
  } catch {
    return true;
  }
}

export function markVisitRecordedInSession(
  sessionStorageRef?: StorageLike | null,
  timestampIso = new Date().toISOString()
): void {
  if (!sessionStorageRef) return;
  try {
    sessionStorageRef.setItem(SESSION_VISIT_STORAGE_KEY, timestampIso);
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function formatVisitorCount(count: number): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return new Intl.NumberFormat('en-US').format(safe);
}
