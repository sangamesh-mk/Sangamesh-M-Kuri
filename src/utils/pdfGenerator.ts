import type { PortfolioConfig } from '../types/portfolio';

export const UPDATED_RESUME_PDF_PATH =
  '/assets/aistudio/SangameshMKuriResume_82ddb389.pdf';
export const RESUME_DOWNLOAD_FILENAME = 'Sangamesh_M_Kuri_Resume.pdf';

export function hasPdfMagicHeader(bytes: ArrayBuffer | Uint8Array): boolean {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (view.length < 5) return false;
  // ASCII "%PDF-"
  return (
    view[0] === 0x25 &&
    view[1] === 0x50 &&
    view[2] === 0x44 &&
    view[3] === 0x46 &&
    view[4] === 0x2d
  );
}

export function createVerifiedPdfBlob(bytes: ArrayBuffer | Uint8Array): Blob {
  if (!hasPdfMagicHeader(bytes)) {
    throw new Error('Downloaded resume file is not a valid PDF document.');
  }
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const copy = new Uint8Array(view.byteLength);
  copy.set(view);
  return new Blob([copy.buffer], { type: 'application/pdf' });
}

function escapePdfText(input: string): string {
  // Replace non-ASCII punctuation with clean ASCII equivalents for WinAnsiEncoding
  const ascii = input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ');
  return ascii
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface PdfLine {
  text: string;
  size: number;
  bold?: boolean;
  spacingAfter?: number;
}

export function buildResumePdfBytes(config: PortfolioConfig): Uint8Array {
  const lines: PdfLine[] = [];

  lines.push({ text: config.profile.name.toUpperCase(), size: 18, bold: true, spacingAfter: 4 });
  lines.push({ text: config.profile.headline, size: 9.5, spacingAfter: 3 });
  lines.push({
    text: `${config.profile.email}  |  ${config.profile.location}`,
    size: 9,
    spacingAfter: 12,
  });

  lines.push({ text: 'SUMMARY', size: 11, bold: true, spacingAfter: 4 });
  for (const wrapped of wrapText(config.profile.aboutIntro, 92)) {
    lines.push({ text: wrapped, size: 9.5, spacingAfter: 2 });
  }
  lines.push({ text: '', size: 6, spacingAfter: 6 });

  lines.push({ text: 'EDUCATION', size: 11, bold: true, spacingAfter: 4 });
  for (const edu of config.education) {
    lines.push({
      text: `${edu.degree} in ${edu.field} (${edu.graduationYear})`,
      size: 10,
      bold: true,
      spacingAfter: 2,
    });
    lines.push({
      text: `${edu.college} - ${edu.university}`,
      size: 9,
      spacingAfter: 2,
    });
    for (const wrapped of wrapText(`Coursework: ${edu.coursework.join(', ')}`, 92)) {
      lines.push({ text: wrapped, size: 9, spacingAfter: 2 });
    }
  }
  lines.push({ text: '', size: 6, spacingAfter: 6 });

  lines.push({ text: 'TECHNICAL SKILLS', size: 11, bold: true, spacingAfter: 4 });
  for (const cat of config.skillCategories) {
    const line = `${cat.title}: ${cat.skills.map((s) => s.name).join(', ')}`;
    for (const wrapped of wrapText(line, 94)) {
      lines.push({ text: wrapped, size: 9, spacingAfter: 2 });
    }
  }
  lines.push({ text: '', size: 6, spacingAfter: 6 });

  lines.push({ text: 'FEATURED PROJECTS', size: 11, bold: true, spacingAfter: 4 });
  for (const proj of config.projects) {
    lines.push({
      text: `${proj.name} - ${proj.tagline} (${proj.year})`,
      size: 10,
      bold: true,
      spacingAfter: 2,
    });
    for (const wrapped of wrapText(proj.shortDescription, 92)) {
      lines.push({ text: wrapped, size: 9, spacingAfter: 1.5 });
    }
    lines.push({
      text: `Stack: ${proj.technologies.join(', ')}`,
      size: 8.5,
      spacingAfter: 5,
    });
  }

  lines.push({ text: 'EXPERIENCE & MILESTONES', size: 11, bold: true, spacingAfter: 4 });
  for (const exp of config.timeline.slice(0, 3)) {
    lines.push({
      text: `${exp.title} | ${exp.organization} (${exp.period})`,
      size: 9.5,
      bold: true,
      spacingAfter: 2,
    });
    for (const wrapped of wrapText(exp.description, 92)) {
      lines.push({ text: wrapped, size: 9, spacingAfter: 2 });
    }
  }

  // Build stream content (fit cleanly onto Letter / A4 single-page summary)
  const ops: string[] = [];
  let y = 758;
  const minY = 44;

  for (const item of lines) {
    if (y < minY) break;
    if (item.text.length > 0) {
      const fontRef = item.bold ? '/F2' : '/F1';
      ops.push('BT');
      ops.push(`${fontRef} ${item.size} Tf`);
      ops.push(`50 ${y.toFixed(1)} Td`);
      ops.push(`(${escapePdfText(item.text)}) Tj`);
      ops.push('ET');
    }
    y -= item.size * 1.25 + (item.spacingAfter ?? 2);
  }

  const streamContent = ops.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    const padded = String(offsets[i]).padStart(10, '0');
    pdf += `${padded} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  const encoder = new TextEncoder();
  return encoder.encode(pdf);
}
