import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFreeConsultationWhatsAppMessage,
  buildProjectWhatsAppMessage,
  buildWhatsAppChatUrl,
  extractConfiguredWhatsAppNumber,
  formatFreeConsultationEmailRequest,
  formatProjectInquiryEmailRequest,
  validateFreeConsultation,
  validateProjectInquiry,
} from './serviceInquiry';
import { CENTRALIZED_SOCIAL_LINKS } from '../data/socialLinks';
import { PAID_SERVICES, SERVICES_CATALOG } from '../data/servicesData';
import { validateContactPayload } from '../../server/contactDelivery';

test('services catalog includes all 3 paid services with exact starting prices plus 4th Free Consultation', () => {
  assert.equal(SERVICES_CATALOG.length, 4);
  assert.equal(PAID_SERVICES.length, 3);

  const web = SERVICES_CATALOG.find((s) => s.id === 'website-design-development');
  const android = SERVICES_CATALOG.find((s) => s.id === 'android-app-development');
  const ai = SERVICES_CATALOG.find((s) => s.id === 'ai-tools-agents');
  const free = SERVICES_CATALOG.find((s) => s.id === 'free-consultation-guidance');

  assert.equal(web?.startingPrice, '₹4,999');
  assert.equal(android?.startingPrice, '₹9,999');
  assert.equal(ai?.startingPrice, '₹4,999');
  assert.equal(free?.startingPrice, 'FREE — ₹0');
  assert.equal(free?.isFree, true);
});

test('validateProjectInquiry enforces required fields and blocks honeypot spam', () => {
  const invalid = validateProjectInquiry({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    serviceId: 'website-design-development',
    projectTitle: 'Hi',
    requirements: 'short',
    budget: '',
    timeline: '',
    additionalInfo: '',
    website: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.projectTitle);
  assert.ok(invalid.errors.requirements);
  assert.ok(invalid.errors.budget);
  assert.ok(invalid.errors.timeline);

  const spam = validateProjectInquiry({
    fullName: 'Rohan Mehta',
    email: 'rohan@example.com',
    phone: '+91 98765 43210',
    serviceId: 'android-app-development',
    projectTitle: 'Campus Utility Android App',
    requirements: 'Need an Android app with timetable, reminders, and notifications.',
    budget: '₹8,000 – ₹14,999',
    timeline: '2 – 4 Weeks',
    additionalInfo: '',
    website: 'https://spam.invalid',
  });
  assert.equal(spam.valid, false);
  assert.ok(spam.errors.website);
});

test('buildWhatsAppChatUrl uses configured WhatsApp number, encodes details, and returns null when unconfigured', () => {
  const payload = {
    fullName: 'Ananya Kulkarni',
    email: 'ananya@example.com',
    phone: '+91 98450 12345',
    serviceId: 'android-app-development' as const,
    projectTitle: 'Student Attendance Tracker',
    requirements: 'Need offline-first attendance tracking and export to CSV.',
    budget: '₹8,000 – ₹14,999',
    timeline: '2 – 4 Weeks',
    additionalInfo: 'Material 3 UI preferred',
    website: '',
  };

  assert.equal(extractConfiguredWhatsAppNumber(CENTRALIZED_SOCIAL_LINKS), '917019880436');

  const message = buildProjectWhatsAppMessage(payload);
  assert.ok(message.includes('Android App Development'));
  assert.ok(message.includes('₹9,999'));
  assert.ok(message.includes('Ananya Kulkarni'));
  assert.ok(message.includes('Need offline-first attendance tracking'));

  const url = buildWhatsAppChatUrl(CENTRALIZED_SOCIAL_LINKS, message);
  assert.ok(url?.startsWith('https://wa.me/917019880436?text='));

  // When WhatsApp is not configured, return null instead of inventing a fake number
  const withoutWa = CENTRALIZED_SOCIAL_LINKS.filter((l) => l.id !== 'whatsapp');
  assert.equal(buildWhatsAppChatUrl(withoutWa, message), null);
});

test('Free Consultation accepts either Email or WhatsApp number and formats WhatsApp & server payloads cleanly', () => {
  const validWithPhone = validateFreeConsultation({
    fullName: 'Karthik Rao',
    contact: '+91 99001 11223',
    ideaQuestion: 'Not sure whether to launch a mobile web app or Flutter Android app first.',
    guidanceType: 'General Technology Guidance',
    website: '',
  });
  assert.equal(validWithPhone.valid, true);

  const validWithEmail = validateFreeConsultation({
    fullName: 'Meera Nair',
    contact: 'meera@startup.in',
    ideaQuestion: 'Want advice on adding a Gemini AI assistant to our student portal.',
    guidanceType: 'AI Tools & AI Agents',
    website: '',
  });
  assert.equal(validWithEmail.valid, true);

  const waMsg = buildFreeConsultationWhatsAppMessage({
    fullName: 'Karthik Rao',
    contact: '+91 99001 11223',
    ideaQuestion: 'Need stack suggestions for a campus club portal.',
    guidanceType: 'Website Development',
  });
  assert.ok(waMsg.includes('Free Consultation & Project Guidance'));
  assert.ok(waMsg.includes('Website Development'));
  assert.ok(waMsg.includes('Karthik Rao'));

  // Server payload validation supports WhatsApp-only consultation requests when allowPhoneReply is true
  const formattedConsult = formatFreeConsultationEmailRequest({
    fullName: 'Karthik Rao',
    contact: '+91 99001 11223',
    ideaQuestion: 'Need stack suggestions for a campus club portal.',
    guidanceType: 'Website Development',
  });
  const serverValidation = validateContactPayload(formattedConsult);
  assert.equal(serverValidation.ok, true);

  const formattedProject = formatProjectInquiryEmailRequest({
    fullName: 'Ananya Kulkarni',
    email: 'ananya@example.com',
    phone: '+91 98450 12345',
    serviceId: 'ai-tools-agents',
    projectTitle: 'Support Assistant Bot',
    requirements: 'Custom AI assistant for answering student admission FAQs.',
    budget: '₹4,999 – ₹7,999',
    timeline: '1 – 2 Weeks',
    additionalInfo: '',
  });
  const serverProjectValidation = validateContactPayload(formattedProject);
  assert.equal(serverProjectValidation.ok, true);
});
