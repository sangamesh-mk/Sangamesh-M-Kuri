import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_VISIT_STORAGE_KEY,
  VISITOR_ID_STORAGE_KEY,
  formatVisitorCount,
  getOrCreateAnonymousVisitorId,
  isLikelyBotUserAgent,
  isValidVisitorId,
  markVisitRecordedInSession,
  shouldRecordVisitInSession,
  type StorageLike,
} from './visitorTracking';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key, value) {
      map.set(key, value);
    },
  };
}

test('isValidVisitorId accepts safe anonymous IDs and rejects invalid or oversized payloads', () => {
  assert.equal(isValidVisitorId('v_9f8a7b6c5d4e3f2a1b0c9d8e'), true);
  assert.equal(isValidVisitorId('short'), false);
  assert.equal(isValidVisitorId('bad/path/id'), false);
  assert.equal(isValidVisitorId('x'.repeat(80)), false);
  assert.equal(isValidVisitorId(null), false);
});

test('isLikelyBotUserAgent filters search crawlers and CLI scrapers while allowing real browsers', () => {
  assert.equal(
    isLikelyBotUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'),
    true
  );
  assert.equal(isLikelyBotUserAgent('curl/8.4.0'), true);
  assert.equal(isLikelyBotUserAgent('python-requests/2.31.0'), true);
  assert.equal(
    isLikelyBotUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36'
    ),
    false
  );
});

test('getOrCreateAnonymousVisitorId reuses existing ID across refreshes and generates valid UUID otherwise', () => {
  const storage = createMemoryStorage();
  const first = getOrCreateAnonymousVisitorId(storage);
  assert.equal(first.isNewLocalVisitor, true);
  assert.equal(isValidVisitorId(first.visitorId), true);
  assert.equal(storage.getItem(VISITOR_ID_STORAGE_KEY), first.visitorId);

  const second = getOrCreateAnonymousVisitorId(storage);
  assert.equal(second.isNewLocalVisitor, false);
  assert.equal(second.visitorId, first.visitorId);
});

test('session deduplication prevents duplicate counts on component remounts and page refreshes', () => {
  const session = createMemoryStorage();
  assert.equal(shouldRecordVisitInSession(session, false), true);
  assert.equal(shouldRecordVisitInSession(session, true), false);

  markVisitRecordedInSession(session, '2026-12-12T10:00:00.000Z');
  assert.equal(typeof session.getItem(SESSION_VISIT_STORAGE_KEY), 'string');
  assert.equal(shouldRecordVisitInSession(session, false), false);
});

test('formatVisitorCount formats non-negative integers cleanly', () => {
  assert.equal(formatVisitorCount(0), '0');
  assert.equal(formatVisitorCount(1284), '1,284');
  assert.equal(formatVisitorCount(-5), '0');
});
