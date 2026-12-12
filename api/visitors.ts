import type { IncomingMessage, ServerResponse } from 'http';
import {
  fetchVisitorStatsFromServerOrFirestore,
  recordFallbackVisit,
  validateVisitGateRequest,
} from '../server/visitorStore.ts';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

const visitRateLimitMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_VISITS_PER_WINDOW = 30;

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isVisitRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (visitRateLimitMap.get(ip) || []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= MAX_VISITS_PER_WINDOW) {
    visitRateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  visitRateLimitMap.set(ip, timestamps);
  return false;
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return null;
      }
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    try {
      const stats = await fetchVisitorStatsFromServerOrFirestore();
      res.status(200).json({
        ok: true,
        totalVisits: stats.totalVisits,
        uniqueVisitors: stats.uniqueVisitors,
        source: stats.source,
      });
    } catch {
      res.status(503).json({
        ok: false,
        error: 'Visitor analytics temporarily unavailable.',
      });
    }
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isVisitRateLimited(clientIp)) {
    res.status(200).json({
      ok: true,
      allowed: false,
      reason: 'rate_limited',
    });
    return;
  }

  const body = await readJsonBody(req);
  const userAgent =
    typeof req.headers['user-agent'] === 'string'
      ? req.headers['user-agent']
      : '';
  const check = validateVisitGateRequest({ userAgent, body });

  if (!check.ok) {
    res.status(check.isBot ? 200 : 400).json({
      ok: check.isBot,
      allowed: false,
      reason: check.isBot ? 'bot' : 'invalid_visitor_id',
      error: check.isBot ? undefined : check.error,
    });
    return;
  }

  if (check.mode === 'fallback') {
    const recorded = recordFallbackVisit(check.visitorId);
    res.status(200).json({
      ok: true,
      allowed: true,
      totalVisits: recorded.totalVisits,
      uniqueVisitors: recorded.uniqueVisitors,
      isNewUnique: recorded.isNewUnique,
      source: 'server',
    });
    return;
  }

  res.status(200).json({
    ok: true,
    allowed: true,
  });
}
