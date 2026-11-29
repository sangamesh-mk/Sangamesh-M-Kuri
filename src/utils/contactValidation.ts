export interface ContactFormPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string; // Honeypot field
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormPayload, string>>;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function validateContactForm(
  payload: ContactFormPayload
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormPayload, string>> = {};

  if (payload.website && payload.website.trim().length > 0) {
    errors.website = 'Spam protection triggered.';
  }

  const name = payload.name.trim();
  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  const email = payload.email.trim();
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const subject = payload.subject.trim();
  if (subject.length < 3) {
    errors.subject = 'Please add a brief subject (at least 3 characters).';
  } else if (subject.length > 150) {
    errors.subject = 'Subject must be 150 characters or fewer.';
  }

  const message = payload.message.trim();
  if (message.length < 10) {
    errors.message = 'Please include a message of at least 10 characters.';
  } else if (message.length > 3000) {
    errors.message = 'Message must be 3000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('mailto:')) return trimmed;
  const normalized = trimmed.startsWith('t.me/') ? `https://${trimmed}` : trimmed;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

export function isAvailableSocialLink(link: {
  url?: string;
  available?: boolean;
}): boolean {
  if (link.available === false) return false;
  const trimmed = (link.url ?? '').trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower === '#' ||
    lower === 'no account' ||
    lower === 'unavailable' ||
    lower === 'none' ||
    lower === 'n/a'
  ) {
    return false;
  }
  return sanitizeExternalUrl(trimmed) !== '#';
}

export const ALLOWED_CERTIFICATE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
] as const;

export const MAX_CERTIFICATE_BYTES = 2.5 * 1024 * 1024;

export function validateCertificateFile(file: {
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  const mime = file.type.trim().toLowerCase();
  if (
    !ALLOWED_CERTIFICATE_MIME_TYPES.includes(
      mime as (typeof ALLOWED_CERTIFICATE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: 'Please upload a PNG, JPG, WEBP, GIF image, or PDF document.',
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'Selected certificate file is empty.' };
  }
  if (file.size > MAX_CERTIFICATE_BYTES) {
    return {
      valid: false,
      error: 'Certificate file must be 2.5 MB or smaller for local storage.',
    };
  }
  return { valid: true };
}

export function sanitizeCertificateDataUrl(dataUrl?: string): string {
  if (!dataUrl) return '';
  const trimmed = dataUrl.trim();
  const allowedPrefix =
    /^data:(image\/(png|jpeg|jpg|webp|gif)|application\/pdf);base64,[A-Za-z0-9+/=]+$/i;
  return allowedPrefix.test(trimmed) ? trimmed : '';
}

export function sanitizeArticleCoverUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  const safeImageData =
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
  if (safeImageData.test(trimmed)) {
    return trimmed;
  }
  const safeExternal = sanitizeExternalUrl(trimmed);
  return safeExternal !== '#' ? safeExternal : '';
}
