import type { IncomingMessage, ServerResponse } from 'http';
import {
  deliverContactInquiry,
  validateContactPayload,
} from '../server/contactDelivery.ts';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

const rateLimitMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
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
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      error: 'Too many messages sent recently. Please try again in 15 minutes.',
    });
    return;
  }

  const body = await readJsonBody(req);
  const validation = validateContactPayload(body);
  if (!validation.ok || !validation.data) {
    res.status(400).json({
      error: validation.error || 'Please review the highlighted form fields.',
      fieldErrors: validation.fieldErrors,
    });
    return;
  }

  const originHeader =
    typeof req.headers.origin === 'string'
      ? req.headers.origin
      : typeof req.headers.referer === 'string'
        ? req.headers.referer
        : '';

  const delivery = await deliverContactInquiry(validation.data, {
    requestOrigin: originHeader,
  });

  if (!delivery.delivered) {
    res.status(delivery.statusCode).json({
      ok: false,
      delivered: false,
      provider: delivery.provider,
      activationRequired: delivery.activationRequired ?? false,
      error: delivery.error,
    });
    return;
  }

  res.status(201).json({
    ok: true,
    delivered: true,
    provider: delivery.provider,
    receivedAt: new Date().toISOString(),
    message: delivery.message,
  });
}
