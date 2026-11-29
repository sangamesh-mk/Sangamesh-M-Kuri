import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Send,
} from 'lucide-react';
import type { ProfileData, SocialLinkItem } from '../types/portfolio';
import {
  isAvailableSocialLink,
  isValidEmail,
  sanitizeExternalUrl,
  validateContactForm,
  type ContactFormPayload,
} from '../utils/contactValidation';
import { SocialPlatformIcon } from './SocialIcons';

export function ContactSection({
  profile,
  socialLinks,
  onDownloadResume,
  onCopyEmail,
  emailCopied,
}: {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  onDownloadResume: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}) {
  const [form, setForm] = useState<ContactFormPayload>({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormPayload, string>>
  >({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle'
  );
  const [serverMessage, setServerMessage] = useState('');

  const [fallbackMailtoUrl, setFallbackMailtoUrl] = useState('');

  const quickLinks = socialLinks.filter(
    (l) =>
      isAvailableSocialLink(l) &&
      ['linkedin', 'github', 'whatsapp'].includes(l.id)
  );

  const buildPrefilledMailto = (payload: ContactFormPayload): string => {
    const safeRecipient = isValidEmail(profile.email)
      ? profile.email.trim()
      : 'sangameshmkuri94@gmail.com';
    const mailSubject = encodeURIComponent(`[Portfolio] ${payload.subject.trim()}`);
    const mailBody = encodeURIComponent(
      `Name: ${payload.name.trim()}\nEmail: ${payload.email.trim()}\n\n${payload.message.trim()}`
    );
    return `mailto:${safeRecipient}?subject=${mailSubject}&body=${mailBody}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerMessage('');
    setFallbackMailtoUrl('');

    const validation = validateContactForm(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setStatus('error');
      setServerMessage('Please correct the highlighted fields below.');
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        delivered?: boolean;
        activationRequired?: boolean;
        error?: string;
        message?: string;
        fieldErrors?: Partial<Record<keyof ContactFormPayload, string>>;
      };

      if (response.ok && data.ok && data.delivered) {
        setStatus('success');
        setServerMessage(
          data.message ||
            `Your message has been delivered to ${profile.email}.`
        );
        setForm({
          name: '',
          email: '',
          subject: '',
          message: '',
          website: '',
        });
        return;
      }

      if (response.status === 400 || response.status === 429) {
        setStatus('error');
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setServerMessage(
          data.error || 'Unable to submit your message. Please check the fields.'
        );
        return;
      }

      // If no server email provider is configured yet (503) or static 404,
      // try direct browser FormSubmit AJAX relay on public HTTPS hosts.
      const isPublicOrigin =
        typeof window !== 'undefined' &&
        window.location.protocol === 'https:' &&
        !window.location.hostname.includes('localhost');

      if (isPublicOrigin && isValidEmail(profile.email)) {
        try {
          const fsRes = await fetch(
            `https://formsubmit.co/ajax/${encodeURIComponent(profile.email.trim())}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify({
                name: form.name.trim(),
                email: form.email.trim(),
                _replyto: form.email.trim(),
                _subject: `[Portfolio Inquiry] ${form.subject.trim()}`,
                message: form.message.trim(),
                _template: 'table',
              }),
            }
          );
          const fsData = (await fsRes.json().catch(() => ({}))) as {
            success?: boolean | string;
            message?: string;
          };
          if (
            fsRes.ok &&
            (fsData.success === true || fsData.success === 'true')
          ) {
            setStatus('success');
            setServerMessage(
              `Your message has been sent to ${profile.email}.`
            );
            setForm({
              name: '',
              email: '',
              subject: '',
              message: '',
              website: '',
            });
            return;
          }
          if ((fsData.message || '').toLowerCase().includes('activation')) {
            setStatus('error');
            setFallbackMailtoUrl(buildPrefilledMailto(form));
            setServerMessage(
              `One-time FormSubmit activation is pending for ${profile.email} (check Gmail inbox/spam for the confirmation link), or send directly using the Email App button below.`
            );
            return;
          }
        } catch {
          // Fall through to mailto fallback message below
        }
      }

      setStatus('error');
      setFallbackMailtoUrl(buildPrefilledMailto(form));
      setServerMessage(
        data.error ||
          `Direct inbox forwarding is not active yet. Use the button below to send your message straight to ${profile.email} from your email app.`
      );
    } catch {
      setStatus('error');
      setFallbackMailtoUrl(buildPrefilledMailto(form));
      setServerMessage(
        `Network error while sending message. Use the button below to send straight to ${profile.email} from your email app.`
      );
    }
  };

  return (
    <section
      id="contact"
      className="py-20 lg:py-24 bg-slate-100/50 dark:bg-[#08090E]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Column: Resume & Direct Contact */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
                Resume &amp; Contact
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Let&apos;s build something meaningful together
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Open to software engineering internships, AI builder collaborations,
                and product discussions.
              </p>
            </div>

            {/* Downloadable PDF Resume Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Curriculum Vitae (PDF)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Structured overview covering B.Tech CSE coursework, technical
                  skills, and flagship software &amp; AI projects.
                </p>
              </div>
              <button
                type="button"
                onClick={onDownloadResume}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download PDF Resume</span>
              </button>
            </div>

            {/* Direct Contact Links */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block"
                  >
                    {profile.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={onCopyEmail}
                  aria-label={`Copy ${profile.email} to clipboard`}
                  className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 inline-flex items-center gap-1.5 shrink-0"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                {quickLinks.map((item) => (
                  <a
                    key={item.id}
                    href={sanitizeExternalUrl(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5 font-medium">
                      <SocialPlatformIcon id={item.id} className="w-4 h-4" />
                      <span>{item.name}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.handle}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 sm:p-8 space-y-5"
            >
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Send a Message
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All fields are validated before submission. Protected against automated spam.
                </p>
              </div>

              {/* Honeypot Spam Trap (hidden from real users) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field blank</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, website: e.target.value }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Alex Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="alex@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder="Software Engineering Internship / Project Collaboration"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                {fieldErrors.subject && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Share details about your role, project idea, or inquiry..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 resize-y"
                />
                {fieldErrors.message && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {status === 'success' && (
                <div
                  role="status"
                  className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 flex items-center gap-2.5 text-sm text-emerald-800 dark:text-emerald-300"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{serverMessage}</span>
                </div>
              )}

              {status === 'error' && serverMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3.5 space-y-2.5 text-sm text-rose-800 dark:text-rose-300"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{serverMessage}</span>
                  </div>
                  {fallbackMailtoUrl && (
                    <div>
                      <a
                        href={fallbackMailtoUrl}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open in Email App ({profile.email})</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
