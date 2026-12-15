import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChatbotKnowledge,
  CHATBOT_FALLBACK_MESSAGE,
  STARTER_SUGGESTED_QUESTIONS,
} from '../data/chatbotKnowledge';
import {
  matchChatbotQuestion,
  normalizeChatbotInput,
} from './chatbotEngine';
import { sanitizeExternalUrl } from './contactValidation';

const knowledge = buildChatbotKnowledge();

test('normalizeChatbotInput lowercases, cleans punctuation, and preserves technical terms', () => {
  assert.equal(normalizeChatbotInput('  Who is   Sangamesh?! '), 'who is sangamesh');
  assert.equal(normalizeChatbotInput('Does he know C++ & UI/UX?'), 'does he know cpp ui ux');
  assert.equal(normalizeChatbotInput('Starting price ₹2,999?'), 'starting price 2999');
});

test('all 6 starter suggested questions match distinct verified intents with follow-ups', () => {
  const expectedIds = [
    'personal-intro',
    'skills-overview',
    'projects-overview',
    'services-overview',
    'freelance-availability-hire',
    'contact-info',
  ];

  STARTER_SUGGESTED_QUESTIONS.forEach((question, index) => {
    const res = matchChatbotQuestion(question, knowledge);
    assert.equal(res.matched, true, `Expected match for "${question}"`);
    assert.equal(res.matchedEntryId, expectedIds[index]);
    assert.ok(res.followUps.length >= 2);
  });
});

test('natural variations map accurately to intro, projects, education, and pricing intents', () => {
  const intro1 = matchChatbotQuestion('Introduce him', knowledge);
  const intro2 = matchChatbotQuestion('Can you explain his background?', knowledge);
  assert.equal(intro1.matchedEntryId, 'personal-intro');
  assert.equal(intro2.matchedEntryId, 'personal-intro');

  const proj1 = matchChatbotQuestion('What has he built?', knowledge);
  const proj2 = matchChatbotQuestion('Tell me about his work.', knowledge);
  assert.equal(proj1.matchedEntryId, 'projects-overview');
  assert.equal(proj2.matchedEntryId, 'projects-overview');

  const edu = matchChatbotQuestion('Which college does he attend and what is his CGPA?', knowledge);
  assert.equal(edu.matchedEntryId, 'education-overview');
  assert.ok(edu.paragraphs.join(' ').includes('8.03'));
  assert.ok(edu.paragraphs.join(' ').includes('VIAT'));

  const pricing = matchChatbotQuestion('How much does a website cost?', knowledge);
  assert.equal(pricing.matchedEntryId, 'pricing-overview');
  assert.ok(pricing.bullets?.some((b) => b.includes('Website Design & Development: Starting at ₹4,999')));
  assert.ok(pricing.bullets?.some((b) => b.includes('Android App Development: Starting at ₹9,999')));
  assert.ok(pricing.bullets?.some((b) => b.includes('AI Tools & AI Agents: Starting at ₹4,999')));
});

test('project queries return verified URLs and refuse to fabricate unpublished details', () => {
  const aura = matchChatbotQuestion('Tell me about AURA', knowledge);
  assert.equal(aura.matchedEntryId, 'project-aura');
  assert.ok(
    aura.links?.some(
      (l) => l.kind === 'external' && l.target === 'https://github.com/sangamesh-mk/AURA-AI-Agent'
    )
  );

  const alertx = matchChatbotQuestion('What is AlertXBand?', knowledge);
  assert.equal(alertx.matchedEntryId, 'project-alertxband');
  assert.ok(
    alertx.links?.some(
      (l) => l.kind === 'external' && l.target === 'https://github.com/sangamesh-mk/AlertXBand'
    )
  );

  const connectCampus = matchChatbotQuestion('Tell me about Connect Campus', knowledge);
  assert.equal(connectCampus.matchedEntryId, 'project-connect-campus');
  assert.ok(connectCampus.paragraphs.join(' ').toLowerCase().includes('private repository'));

  const fruitiq = matchChatbotQuestion('Show FRUITIQ', knowledge);
  assert.equal(fruitiq.matchedEntryId, 'project-fruitiq');
  assert.ok(fruitiq.paragraphs.join(' ').toLowerCase().includes('not currently listed'));

  const clazio = matchChatbotQuestion('Tell me about CLAZIO', knowledge);
  assert.equal(clazio.matchedEntryId, 'project-clazio');
  assert.ok(clazio.paragraphs.join(' ').toLowerCase().includes('not currently published'));
});

test('unknown, noisy, or unrelated queries trigger the exact safe fallback message', () => {
  for (const query of [
    '',
    '   ',
    '???',
    'What is the weather in Tokyo?',
    'Who won the world cup?',
    'sangamesh',
    'tell me something random about planets',
  ]) {
    const res = matchChatbotQuestion(query, knowledge);
    assert.equal(res.matched, false, `Expected fallback for "${query}"`);
    assert.deepEqual(res.paragraphs, [CHATBOT_FALLBACK_MESSAGE]);
  }
});

test('multi-intent questions detect ambiguity and suggest both topics cleanly', () => {
  const res = matchChatbotQuestion('pricing and hackathons', knowledge);
  assert.equal(res.matched, true);
  assert.equal(res.isAmbiguous, true);
  assert.ok(res.secondaryEntryId);
  assert.ok(res.followUps.length >= 2);
});

test('all knowledge links pass URL sanitization without unsafe protocols', () => {
  for (const entry of knowledge) {
    for (const link of entry.links ?? []) {
      if (link.kind === 'external') {
        assert.notEqual(
          sanitizeExternalUrl(link.target),
          '#',
          `Unsafe external link detected in ${entry.id}: ${link.target}`
        );
      } else if (link.kind === 'local') {
        assert.ok(link.target.startsWith('/assets/') && !link.target.includes('..'));
      }
    }
  }
});
