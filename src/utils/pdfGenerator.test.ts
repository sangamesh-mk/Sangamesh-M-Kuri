import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import { buildResumePdfBytes } from './pdfGenerator';

test('buildResumePdfBytes emits a valid PDF 1.4 document containing profile details', () => {
  const bytes = buildResumePdfBytes(DEFAULT_PORTFOLIO_DATA);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('%%EOF'));
  assert.ok(text.includes('SANGAMESH M KURI'));
  assert.ok(text.includes('sangameshmkuri94@gmail.com'));
  assert.ok(text.includes('Connect Campus'));
  assert.ok(text.includes('AURA'));
});
