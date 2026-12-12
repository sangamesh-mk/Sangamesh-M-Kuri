import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  deliverContactInquiry,
  validateContactPayload,
} from './server/contactDelivery.ts';
import {
  fetchVisitorStatsFromServerOrFirestore,
  recordFallbackVisit,
  validateVisitGateRequest,
} from './server/visitorStore.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
}

const submissions: ContactSubmission[] = [];
const rateLimitMap = new Map<string, number[]>();
const visitRateLimitMap = new Map<string, number[]>();
const analyticsCounts: Record<string, number> = {
  pageviews: 0,
  resumeDownloads: 0,
  projectViews: 0,
};

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_VISITS_PER_WINDOW = 30;

function persistSubmissionLocally(entry: ContactSubmission) {
  try {
    const dataDir = path.resolve(__dirname, '.data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const logFile = path.resolve(dataDir, 'contact-inquiries.json');
    if (!logFile.startsWith(dataDir + path.sep)) return;
    let existing: ContactSubmission[] = [];
    if (fs.existsSync(logFile)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(logFile, 'utf8'));
        if (Array.isArray(parsed)) {
          existing = parsed as ContactSubmission[];
        }
      } catch {
        existing = [];
      }
    }
    existing.push(entry);
    if (existing.length > 200) {
      existing = existing.slice(-200);
    }
    fs.writeFileSync(logFile, JSON.stringify(existing, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(
  ip: string,
  bucket = rateLimitMap,
  maxRequests = MAX_REQUESTS_PER_WINDOW
): boolean {
  const now = Date.now();
  const timestamps = (bucket.get(ip) || []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= maxRequests) {
    bucket.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  bucket.set(ip, timestamps);
  return false;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many messages sent recently. Please try again in 15 minutes.',
      });
      return;
    }

    const validation = validateContactPayload(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({
        error: validation.error || 'Please review the highlighted form fields.',
        fieldErrors: validation.fieldErrors,
      });
      return;
    }

    const entry: ContactSubmission = {
      id: `msg_${Date.now().toString(36)}`,
      name: validation.data.name,
      email: validation.data.email,
      subject: validation.data.subject,
      message: validation.data.message,
      receivedAt: new Date().toISOString(),
    };

    submissions.push(entry);
    if (submissions.length > 100) {
      submissions.shift();
    }
    persistSubmissionLocally(entry);

    const requestOrigin =
      typeof req.headers.origin === 'string'
        ? req.headers.origin
        : typeof req.headers.referer === 'string'
          ? req.headers.referer
          : process.env.APP_URL || '';

    const delivery = await deliverContactInquiry(validation.data, {
      requestOrigin,
    });

    if (!delivery.delivered) {
      res.status(delivery.statusCode).json({
        ok: false,
        delivered: false,
        id: entry.id,
        provider: delivery.provider,
        activationRequired: delivery.activationRequired ?? false,
        error: delivery.error,
      });
      return;
    }

    res.status(201).json({
      ok: true,
      delivered: true,
      id: entry.id,
      provider: delivery.provider,
      receivedAt: entry.receivedAt,
      message: delivery.message,
    });
  });

  app.get('/api/visitors', async (_req, res) => {
    try {
      const stats = await fetchVisitorStatsFromServerOrFirestore();
      res.json({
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
  });

  app.post('/api/visitors', (req, res) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(clientIp, visitRateLimitMap, MAX_VISITS_PER_WINDOW)) {
      res.status(429).json({
        ok: true,
        allowed: false,
        reason: 'rate_limited',
      });
      return;
    }

    const userAgent =
      typeof req.headers['user-agent'] === 'string'
        ? req.headers['user-agent']
        : '';
    const check = validateVisitGateRequest({
      userAgent,
      body: req.body,
    });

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
  });

  app.post('/api/analytics/event', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const event = typeof body?.event === 'string' ? body.event : '';
    if (event === 'pageview' || event === 'resumeDownloads' || event === 'projectViews') {
      analyticsCounts[event] = (analyticsCounts[event] || 0) + 1;
    }
    res.json({ ok: true, counts: analyticsCounts });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
