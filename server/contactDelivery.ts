export interface ValidatedContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationOutcome {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: ValidatedContactInput;
}

export interface ContactDeliveryResult {
  delivered: boolean;
  provider: 'resend' | 'web3forms' | 'webhook' | 'formsubmit' | 'none';
  activationRequired?: boolean;
  statusCode: number;
  message: string;
  error?: string;
}

const DEFAULT_RECIPIENT_EMAIL = 'sangameshmkuri94@gmail.com';

export function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhoneContact(phone: string): boolean {
  const cleaned = phone.trim();
  if (!/^[+\d\s()-]{7,20}$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function stripHeaderLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function validateContactPayload(body: unknown): ContactValidationOutcome {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body.' };
  }

  const record = body as Record<string, unknown>;

  if (typeof record.website === 'string' && record.website.trim().length > 0) {
    return { ok: false, error: 'Spam check failed.' };
  }

  const allowPhoneReply = record.allowPhoneReply === true;
  const name = typeof record.name === 'string' ? stripHeaderLineBreaks(record.name) : '';
  const email = typeof record.email === 'string' ? stripHeaderLineBreaks(record.email) : '';
  const subject =
    typeof record.subject === 'string' ? stripHeaderLineBreaks(record.subject) : '';
  const message = typeof record.message === 'string' ? record.message.trim() : '';

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 100) {
    fieldErrors.name = 'Please enter your name (2–100 characters).';
  }
  const hasValidEmail = isValidEmailAddress(email) && email.length <= 150;
  const hasValidPhone = allowPhoneReply && isValidPhoneContact(email);
  if (!hasValidEmail && !hasValidPhone) {
    fieldErrors.email = allowPhoneReply
      ? 'Please provide a valid email address or WhatsApp/phone number.'
      : 'Please provide a valid email address.';
  }
  if (subject.length < 3 || subject.length > 150) {
    fieldErrors.subject = 'Please add a clear subject (3–150 characters).';
  }
  if (message.length < 10 || message.length > 4000) {
    fieldErrors.message = 'Message must be between 10 and 4000 characters.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: 'Please review the highlighted form fields.',
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: { name, email, subject, message },
  };
}

export function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function deliverContactInquiry(
  input: ValidatedContactInput,
  options?: { requestOrigin?: string }
): Promise<ContactDeliveryResult> {
  const envTo = (process.env.CONTACT_TO_EMAIL || '').trim();
  const recipientEmail = isValidEmailAddress(envTo)
    ? envTo
    : DEFAULT_RECIPIENT_EMAIL;
  const hasEmailReply = isValidEmailAddress(input.email);

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendApiKey) {
    const fromEmail =
      (process.env.RESEND_FROM_EMAIL || '').trim() ||
      'Portfolio Contact <onboarding@resend.dev>';

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          ...(hasEmailReply ? { reply_to: input.email } : {}),
          subject: `[Portfolio Inquiry] ${input.subject}`,
          text: [
            `New message from your portfolio contact form:`,
            ``,
            `Name: ${input.name}`,
            `Reply Contact: ${input.email}`,
            `Subject: ${input.subject}`,
            ``,
            `Message:`,
            input.message,
          ].join('\n'),
        }),
      });

      if (res.ok) {
        return {
          delivered: true,
          provider: 'resend',
          statusCode: 201,
          message: `Your message has been delivered to ${recipientEmail}.`,
        };
      }
      const errBody = await res.text().catch(() => '');
      console.error('Resend contact delivery error:', res.status, errBody);
    } catch (err) {
      console.error('Resend contact request failed:', err);
    }
  }

  const web3FormsKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (web3FormsKey) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          name: input.name,
          email: input.email,
          subject: `[Portfolio Inquiry] ${input.subject}`,
          message: input.message,
          from_name: 'Sangamesh M Kuri Portfolio',
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      if (res.ok && json.success) {
        return {
          delivered: true,
          provider: 'web3forms',
          statusCode: 201,
          message: `Your message has been delivered to ${recipientEmail}.`,
        };
      }
      console.error('Web3Forms delivery error:', res.status, json.message);
    } catch (err) {
      console.error('Web3Forms request failed:', err);
    }
  }

  const webhookUrl = (process.env.CONTACT_WEBHOOK_URL || '').trim();
  if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'portfolio-contact-form',
          to: recipientEmail,
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
          receivedAt: new Date().toISOString(),
        }),
      });
      if (res.ok) {
        return {
          delivered: true,
          provider: 'webhook',
          statusCode: 201,
          message: `Your message has been forwarded to ${recipientEmail}.`,
        };
      }
    } catch (err) {
      console.error('Webhook contact delivery failed:', err);
    }
  }

  // Optional FormSubmit server relay when deployed on a public HTTPS origin
  const origin = (options?.requestOrigin || '').trim();
  const hasPublicOrigin =
    origin.startsWith('https://') &&
    !origin.includes('localhost') &&
    !origin.includes('127.0.0.1');

  if (hasPublicOrigin) {
    try {
      const res = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: origin,
            Referer: origin,
          },
          body: JSON.stringify({
            name: input.name,
            email: input.email,
            _replyto: input.email,
            _subject: `[Portfolio Inquiry] ${input.subject}`,
            message: input.message,
            _template: 'table',
          }),
        }
      );

      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean | string;
        message?: string;
      };
      const succeeded = json.success === true || json.success === 'true';
      const msgLower = (json.message || '').toLowerCase();

      if (res.ok && succeeded) {
        return {
          delivered: true,
          provider: 'formsubmit',
          statusCode: 201,
          message: `Your message has been sent to ${recipientEmail}.`,
        };
      }

      if (msgLower.includes('activation')) {
        return {
          delivered: false,
          provider: 'formsubmit',
          activationRequired: true,
          statusCode: 503,
          message: '',
          error: `Email forwarding needs one-time activation: check ${recipientEmail} for the FormSubmit confirmation link, or use the direct Email button below.`,
        };
      }
    } catch (err) {
      console.error('FormSubmit server relay failed:', err);
    }
  }

  return {
    delivered: false,
    provider: 'none',
    statusCode: 503,
    message: '',
    error: `Automated email delivery is not configured on the server yet. Please use the direct Email button below to send directly to ${recipientEmail}.`,
  };
}
