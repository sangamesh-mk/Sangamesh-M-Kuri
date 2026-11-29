import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAvailableSocialLink,
  sanitizeExternalUrl,
  validateContactForm,
} from './contactValidation';
import {
  CENTRALIZED_SOCIAL_LINKS,
  SOCIAL_LINKS_CONFIG,
} from '../data/socialLinks';
import {
  deliverContactInquiry,
  isSafeWebhookUrl,
  validateContactPayload,
} from '../../server/contactDelivery';

test('validateContactForm rejects empty or invalid fields', () => {
  const res = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'Short',
    website: '',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.email);
  assert.ok(res.errors.subject);
  assert.ok(res.errors.message);
});

test('validateContactForm blocks non-empty honeypot submissions', () => {
  const res = validateContactForm({
    name: 'Recruiter Name',
    email: 'recruiter@company.com',
    subject: 'Software Engineer Opportunity',
    message: 'We would love to discuss an engineering internship with you.',
    website: 'http://spam.example.com',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.website);
});

test('validateContactForm accepts valid input', () => {
  const res = validateContactForm({
    name: 'Aditi Rao',
    email: 'aditi@example.com',
    subject: 'Internship Discussion',
    message: 'Hello Sangamesh, reaching out regarding an AI engineering role.',
    website: '',
  });
  assert.equal(res.valid, true);
  assert.deepEqual(res.errors, {});
});

test('sanitizeExternalUrl blocks javascript and data URLs', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), '#');
  assert.equal(
    sanitizeExternalUrl('https://github.com/sangamesh-mk'),
    'https://github.com/sangamesh-mk'
  );
  assert.equal(
    sanitizeExternalUrl('t.me/sangameshmkuri'),
    'https://t.me/sangameshmkuri'
  );
  assert.equal(
    sanitizeExternalUrl('mailto:sangameshmkuri94@gmail.com'),
    'mailto:sangameshmkuri94@gmail.com'
  );
});

test('SOCIAL_LINKS_CONFIG stores verified profile URLs and hides unavailable accounts like Codeforces', () => {
  assert.equal(SOCIAL_LINKS_CONFIG.github.url, 'https://github.com/sangamesh-mk');
  assert.equal(
    SOCIAL_LINKS_CONFIG.linkedin.url,
    'https://www.linkedin.com/in/sangamesh-m-kuri'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.blog.url,
    'https://maturedmindinfo.blogspot.com'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.leetcode.url,
    'https://leetcode.com/u/Sangamesh-MK'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.hackerrank.url,
    'https://www.hackerrank.com/profile/sangameshmkuri'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.geeksforgeeks.url,
    'https://www.geeksforgeeks.org/user/sangameshhuq'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.twitter.url,
    'https://x.com/Sangameshkuri94'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.instagram.url,
    'https://www.instagram.com/sangamesh_mk.c0m'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.youtube.url,
    'https://youtube.com/@sangameshmkuri'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.facebook.url,
    'https://www.facebook.com/share/1MMwPKoQmx'
  );
  assert.equal(
    SOCIAL_LINKS_CONFIG.discord.url,
    'https://discord.com/users/sangamesh.mk_94'
  );
  assert.equal(SOCIAL_LINKS_CONFIG.telegram.url, 'https://t.me/sangameshmkuri');
  assert.equal(SOCIAL_LINKS_CONFIG.whatsapp.url, 'https://wa.me/917019880436');
  assert.equal(
    SOCIAL_LINKS_CONFIG.email.url,
    'mailto:sangameshmkuri94@gmail.com'
  );

  // Codeforces has no account and must remain hidden
  assert.equal(isAvailableSocialLink(SOCIAL_LINKS_CONFIG.codeforces), false);
  assert.equal(
    isAvailableSocialLink({ url: 'no account', available: true }),
    false
  );
  assert.equal(isAvailableSocialLink({ url: '' }), false);

  const visible = CENTRALIZED_SOCIAL_LINKS.filter(isAvailableSocialLink);
  assert.equal(visible.length, 14);
  assert.equal(visible.some((l) => l.id === 'codeforces'), false);
  assert.deepEqual(
    Array.from(new Set(visible.map((l) => l.category))),
    ['Code & Build', 'Competitive Programming', 'Social & Direct']
  );
});

test('server contactDelivery validates payloads, strips header line breaks, blocks unsafe webhooks, and avoids fake delivery success', async () => {
  const valid = validateContactPayload({
    name: 'Alex\r\nSharma',
    email: 'alex@company.com',
    subject: 'Internship\nInquiry',
    message: 'Interested in collaborating on your Python AI agent project.',
    website: '',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.name, 'Alex Sharma');
  assert.equal(valid.data?.subject, 'Internship Inquiry');

  assert.equal(isSafeWebhookUrl('https://hooks.example.com/abc'), true);
  assert.equal(isSafeWebhookUrl('http://hooks.example.com/abc'), false);
  assert.equal(isSafeWebhookUrl('https://127.0.0.1/hook'), false);
  assert.equal(isSafeWebhookUrl('https://169.254.169.254/latest'), false);
  assert.equal(isSafeWebhookUrl('https://10.0.0.5/hook'), false);

  const prevResend = process.env.RESEND_API_KEY;
  const prevWeb3 = process.env.WEB3FORMS_ACCESS_KEY;
  const prevHook = process.env.CONTACT_WEBHOOK_URL;
  delete process.env.RESEND_API_KEY;
  delete process.env.WEB3FORMS_ACCESS_KEY;
  delete process.env.CONTACT_WEBHOOK_URL;

  try {
    const res = await deliverContactInquiry(valid.data!, {
      requestOrigin: 'http://localhost:3000',
    });
    assert.equal(res.delivered, false);
    assert.equal(res.statusCode, 503);
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevWeb3 !== undefined) process.env.WEB3FORMS_ACCESS_KEY = prevWeb3;
    if (prevHook !== undefined) process.env.CONTACT_WEBHOOK_URL = prevHook;
  }
});


