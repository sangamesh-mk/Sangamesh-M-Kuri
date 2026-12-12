import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  isLikelyBotUserAgent,
  isValidVisitorId,
} from '../src/utils/visitorTracking.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.resolve(PROJECT_ROOT, '.data');
const VISITOR_STATS_FILE = path.resolve(DATA_DIR, 'visitor-stats.json');

interface PersistedVisitorStats {
  totalVisits: number;
  uniqueVisitors: number;
  knownVisitorIds: string[];
  updatedAt: string;
}

const DEFAULT_STATS: PersistedVisitorStats = {
  totalVisits: 0,
  uniqueVisitors: 0,
  knownVisitorIds: [],
  updatedAt: new Date().toISOString(),
};

function readFirebaseWebConfig(): {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
} | null {
  try {
    const configPath = path.resolve(PROJECT_ROOT, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as Record<
      string,
      unknown
    >;
    if (
      typeof parsed.projectId === 'string' &&
      typeof parsed.apiKey === 'string' &&
      typeof parsed.firestoreDatabaseId === 'string' &&
      parsed.projectId &&
      parsed.apiKey &&
      parsed.firestoreDatabaseId
    ) {
      return {
        projectId: parsed.projectId,
        apiKey: parsed.apiKey,
        firestoreDatabaseId: parsed.firestoreDatabaseId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function readFallbackVisitorStats(): PersistedVisitorStats {
  try {
    if (!VISITOR_STATS_FILE.startsWith(DATA_DIR + path.sep)) {
      return { ...DEFAULT_STATS };
    }
    if (!fs.existsSync(VISITOR_STATS_FILE)) {
      return { ...DEFAULT_STATS };
    }
    const raw = JSON.parse(fs.readFileSync(VISITOR_STATS_FILE, 'utf8')) as Partial<PersistedVisitorStats>;
    const totalVisits =
      typeof raw.totalVisits === 'number' && Number.isFinite(raw.totalVisits)
        ? Math.max(0, Math.floor(raw.totalVisits))
        : 0;
    const uniqueVisitors =
      typeof raw.uniqueVisitors === 'number' && Number.isFinite(raw.uniqueVisitors)
        ? Math.max(0, Math.floor(raw.uniqueVisitors))
        : 0;
    const knownVisitorIds = Array.isArray(raw.knownVisitorIds)
      ? raw.knownVisitorIds.filter(isValidVisitorId).slice(-2000)
      : [];
    return {
      totalVisits,
      uniqueVisitors,
      knownVisitorIds,
      updatedAt:
        typeof raw.updatedAt === 'string'
          ? raw.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

function writeFallbackVisitorStats(stats: PersistedVisitorStats): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!VISITOR_STATS_FILE.startsWith(DATA_DIR + path.sep)) return;
    fs.writeFileSync(
      VISITOR_STATS_FILE,
      JSON.stringify(stats, null, 2),
      'utf8'
    );
  } catch {
    // Ignore read-only serverless filesystems cleanly
  }
}

function parseFirestoreIntField(
  fields: Record<string, unknown> | undefined,
  key: string
): number | null {
  const field = fields?.[key] as { integerValue?: string; doubleValue?: number } | undefined;
  if (!field) return null;
  if (typeof field.integerValue === 'string') {
    const parsed = Number.parseInt(field.integerValue, 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : null;
  }
  if (typeof field.doubleValue === 'number' && Number.isFinite(field.doubleValue)) {
    return Math.max(0, Math.floor(field.doubleValue));
  }
  return null;
}

export async function fetchVisitorStatsFromServerOrFirestore(): Promise<{
  totalVisits: number;
  uniqueVisitors: number;
  source: 'firestore' | 'server';
}> {
  const fb = readFirebaseWebConfig();
  if (fb) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        fb.projectId
      )}/databases/${encodeURIComponent(
        fb.firestoreDatabaseId
      )}/documents/analytics/profile_visits?key=${encodeURIComponent(fb.apiKey)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const doc = (await response.json()) as {
          fields?: Record<string, unknown>;
        };
        const totalVisits = parseFirestoreIntField(doc.fields, 'totalVisits');
        const uniqueVisitors = parseFirestoreIntField(doc.fields, 'uniqueVisitors');
        if (totalVisits !== null && uniqueVisitors !== null) {
          const fallback = readFallbackVisitorStats();
          writeFallbackVisitorStats({
            ...fallback,
            totalVisits: Math.max(fallback.totalVisits, totalVisits),
            uniqueVisitors: Math.max(fallback.uniqueVisitors, uniqueVisitors),
            updatedAt: new Date().toISOString(),
          });
          return { totalVisits, uniqueVisitors, source: 'firestore' };
        }
      }
    } catch {
      // Fall through to local persisted server stats
    }
  }

  const localStats = readFallbackVisitorStats();
  return {
    totalVisits: localStats.totalVisits,
    uniqueVisitors: localStats.uniqueVisitors,
    source: 'server',
  };
}

export function validateVisitGateRequest(options: {
  userAgent?: string | null;
  body: unknown;
}):
  | { ok: true; visitorId: string; mode: 'gate' | 'fallback'; isBot: false }
  | { ok: false; isBot: boolean; error: string } {
  if (isLikelyBotUserAgent(options.userAgent)) {
    return {
      ok: false,
      isBot: true,
      error: 'Automated crawler traffic is excluded from visitor counts.',
    };
  }
  const bodyObj =
    typeof options.body === 'object' && options.body !== null
      ? (options.body as Record<string, unknown>)
      : {};
  const visitorId = bodyObj.visitorId;
  if (!isValidVisitorId(visitorId)) {
    return {
      ok: false,
      isBot: false,
      error: 'Invalid anonymous visitor identifier.',
    };
  }
  const mode = bodyObj.mode === 'fallback' ? 'fallback' : 'gate';
  return { ok: true, visitorId, mode, isBot: false };
}

export function recordFallbackVisit(visitorId: string): {
  totalVisits: number;
  uniqueVisitors: number;
  isNewUnique: boolean;
} {
  const current = readFallbackVisitorStats();
  const isNewUnique = !current.knownVisitorIds.includes(visitorId);
  const nextKnown = isNewUnique
    ? [...current.knownVisitorIds.slice(-1999), visitorId]
    : current.knownVisitorIds;
  const nextStats: PersistedVisitorStats = {
    totalVisits: current.totalVisits + 1,
    uniqueVisitors: current.uniqueVisitors + (isNewUnique ? 1 : 0),
    knownVisitorIds: nextKnown,
    updatedAt: new Date().toISOString(),
  };
  writeFallbackVisitorStats(nextStats);
  return {
    totalVisits: nextStats.totalVisits,
    uniqueVisitors: nextStats.uniqueVisitors,
    isNewUnique,
  };
}
