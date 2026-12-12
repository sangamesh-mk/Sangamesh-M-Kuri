import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import {
  RESUME_DOWNLOAD_FILENAME,
  UPDATED_RESUME_PDF_PATH,
  buildResumePdfBytes,
  createVerifiedPdfBlob,
  hasPdfMagicHeader,
} from './pdfGenerator';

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

test('UPDATED_RESUME_PDF_PATH points to the updated uploaded resume PDF asset and passes magic header check', () => {
  assert.equal(
    UPDATED_RESUME_PDF_PATH,
    '/assets/aistudio/SangameshMKuriResume_82ddb389.pdf'
  );
  assert.equal(RESUME_DOWNLOAD_FILENAME, 'Sangamesh_M_Kuri_Resume.pdf');

  const diskPath = path.resolve(
    process.cwd(),
    'public',
    UPDATED_RESUME_PDF_PATH.replace(/^\/+/, '')
  );
  assert.ok(fs.existsSync(diskPath), `Expected PDF file at ${diskPath}`);
  const bytes = fs.readFileSync(diskPath);
  assert.equal(hasPdfMagicHeader(bytes), true);
  const blob = createVerifiedPdfBlob(bytes);
  assert.equal(blob.type, 'application/pdf');
  assert.equal(blob.size, bytes.byteLength);

  const fakeHtml = new TextEncoder().encode('<!doctype html><html>Login</html>');
  assert.equal(hasPdfMagicHeader(fakeHtml), false);
  assert.throws(() => createVerifiedPdfBlob(fakeHtml), /not a valid PDF/i);
});
