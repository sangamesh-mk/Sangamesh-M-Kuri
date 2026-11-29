import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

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
const analyticsCounts: Record<string, number> = {
  pageviews: 0,
  resumeDownloads: 0,
  projectViews: 0,
};

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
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

  app.post('/api/contact', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }

    // Honeypot anti-spam field: must remain empty
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Spam check failed.' });
      return;
    }

    const clientIp = getClientIp(req);
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many messages sent recently. Please try again in 15 minutes.',
      });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2 || name.length > 100) {
      fieldErrors.name = 'Please enter your name (2–100 characters).';
    }
    if (!validateEmail(email) || email.length > 150) {
      fieldErrors.email = 'Please provide a valid email address.';
    }
    if (subject.length < 3 || subject.length > 150) {
      fieldErrors.subject = 'Please add a clear subject (3–150 characters).';
    }
    if (message.length < 10 || message.length > 3000) {
      fieldErrors.message = 'Message must be between 10 and 3000 characters.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted form fields.',
        fieldErrors,
      });
      return;
    }

    const entry: ContactSubmission = {
      id: `msg_${Date.now().toString(36)}`,
      name,
      email,
      subject,
      message,
      receivedAt: new Date().toISOString(),
    };

    submissions.push(entry);
    if (submissions.length > 100) {
      submissions.shift();
    }

    res.status(201).json({
      ok: true,
      id: entry.id,
      receivedAt: entry.receivedAt,
      message: 'Thanks for reaching out. Your inquiry has been received.',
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
