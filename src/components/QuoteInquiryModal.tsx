import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { ESTIMATE_DISCLAIMER, PRICING_TIERS } from '../data/pricingData';
import type { SocialLinkItem } from '../types/portfolio';
import { isValidEmail } from '../utils/contactValidation';
import {
  buildQuoteWhatsAppMessage,
  buildQuotationSummaryText,
  type ProjectEstimateBreakdown,
  type QuoteInquiryPayload,
  validateQuoteInquiry,
  formatQuoteInquiryEmailRequest,
} from '../utils/pricingCalculator';
import {
  buildInquiryMailtoUrl,
  buildWhatsAppChatUrl,
} from '../utils/serviceInquiry';

async function submitQuoteInquiry(options: {
  payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    website: string;
  };
  recipientEmail: string;
}): Promise<{
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  mailtoUrl: string;
}> {
  const { payload, recipientEmail } = options;
  const mailtoUrl = buildInquiryMailtoUrl(
    recipientEmail,
    payload.subject,
    `Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`
  );

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      delivered?: boolean;
      error?: string;
      message?: string;
      fieldErrors?: Record<string, string>;
    };

    if (response.ok && data.ok && data.delivered) {
      return {
        ok: true,
        mailtoUrl,
        message:
          data.message ||
          `Your quote request has been delivered to ${recipientEmail}.`,
      };
    }

    if (response.status === 400 || response.status === 429) {
      return {
        ok: false,
        mailtoUrl,
        fieldErrors: data.fieldErrors,
        message:
          data.error || 'Please review the highlighted fields and try again.',
      };
    }

    const isPublicOrigin =
      typeof window !== 'undefined' &&
      window.location.protocol === 'https:' &&
      !window.location.hostname.includes('localhost');

    if (isPublicOrigin && isValidEmail(recipientEmail)) {
      try {
        const fsRes = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail.trim())}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              name: payload.name,
              email: payload.email,
              _replyto: payload.email,
              _subject: `[Portfolio Quote Request] ${payload.subject}`,
              message: payload.message,
              _template: 'table',
            }),
          }
        );
        const fsData = (await fsRes.json().catch(() => ({}))) as {
          success?: boolean | string;
          message?: string;
        };
        if (fsRes.ok && (fsData.success === true || fsData.success === 'true')) {
          return {
            ok: true,
            mailtoUrl,
            message: `Your quote request has been delivered to ${recipientEmail}.`,
          };
        }
      } catch {
        // Fall through to honest direct alternatives
      }
    }

    return {
      ok: false,
      mailtoUrl,
      message:
        data.error ||
        `Automated email delivery is not configured on the server yet. Please send your quote directly using your Email App (${recipientEmail}), WhatsApp, or by copying your quotation details below.`,
    };
  } catch {
    return {
      ok: false,
      mailtoUrl,
      message: `Unable to reach the submission server right now. Use your Email App (${recipientEmail}) or WhatsApp below to send your quote directly.`,
    };
  }
}

export function QuoteInquiryModal({
  estimate,
  recipientEmail,
  socialLinks,
  onClose,
}: {
  estimate: ProjectEstimateBreakdown;
  recipientEmail: string;
  socialLinks: SocialLinkItem[];
  onClose: () => void;
}) {
  const initialSummary = buildQuotationSummaryText(estimate);

  const [form, setForm] = useState<QuoteInquiryPayload>({
    fullName: '',
    email: '',
    selectedServiceName: estimate.projectType.name,
    estimatedBudget: estimate.formattedTotal,
    projectDescription: '',
    quotationSummary: initialSummary,
    website: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof QuoteInquiryPayload, string>>
  >({});
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopySummary = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(form.quotationSummary).catch(() => {});
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2400);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMessage('');
    setMailtoUrl('');
    setWhatsappUrl('');

    const validation = validateQuoteInquiry(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitState('error');
      setFeedbackMessage('Please review and complete the highlighted fields.');
      return;
    }

    setErrors({});
    setSubmitState('submitting');

    const requestBody = formatQuoteInquiryEmailRequest(form);
    const result = await submitQuoteInquiry({
      payload: requestBody,
      recipientEmail,
    });

    const waReady = buildWhatsAppChatUrl(
      socialLinks,
      buildQuoteWhatsAppMessage(form)
    );
    if (waReady) setWhatsappUrl(waReady);

    if (result.ok) {
      setSubmitState('success');
      setFeedbackMessage(result.message);
      setForm((prev) => ({
        ...prev,
        fullName: '',
        email: '',
        projectDescription: '',
        website: '',
      }));
      return;
    }

    setSubmitState('error');
    setFeedbackMessage(result.message);
    setMailtoUrl(result.mailtoUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-inquiry-title"
      data-testid="quote-inquiry-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col rounded-2xl border border-line bg-canvas dark:bg-card shadow-2xl theme-transition"
      >
        <div className="px-6 py-5 border-b border-line flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-brand">
              Request a Quote
            </p>
            <h3
              id="quote-inquiry-title"
              className="font-display text-xl sm:text-2xl font-bold text-ink"
            >
              Project Quotation Request
            </h3>
            <p className="text-xs text-ink-muted tabular-nums">
              Selected: {form.selectedServiceName} · Estimated Budget:{' '}
              <span className="font-semibold text-brand">
                {form.estimatedBudget}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote request form"
            className="w-10 h-10 rounded-[10px] border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-brand hover:border-brand transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="quote-website">Website</label>
            <input
              id="quote-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, website: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="quote-full-name"
                className="block text-xs font-semibold text-ink"
              >
                Full Name *
              </label>
              <input
                id="quote-full-name"
                data-testid="quote-name-input"
                type="text"
                required
                value={form.fullName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullName: e.target.value }))
                }
                placeholder="Your full name"
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
              {errors.fullName && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="quote-email"
                className="block text-xs font-semibold text-ink"
              >
                Email Address *
              </label>
              <input
                id="quote-email"
                data-testid="quote-email-input"
                type="email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="you@example.com"
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
              {errors.email && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="quote-service"
                className="block text-xs font-semibold text-ink"
              >
                Selected Service *
              </label>
              <select
                id="quote-service"
                data-testid="quote-service-select"
                value={form.selectedServiceName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    selectedServiceName: e.target.value,
                  }))
                }
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              >
                {PRICING_TIERS.map((tier) => (
                  <option key={tier.id} value={tier.name}>
                    {tier.name}
                  </option>
                ))}
              </select>
              {errors.selectedServiceName && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.selectedServiceName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="quote-budget"
                className="block text-xs font-semibold text-ink"
              >
                Estimated Budget *
              </label>
              <input
                id="quote-budget"
                data-testid="quote-budget-input"
                type="text"
                required
                value={form.estimatedBudget}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    estimatedBudget: e.target.value,
                  }))
                }
                placeholder="₹10,500"
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm font-mono tabular-nums"
              />
              {errors.estimatedBudget && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.estimatedBudget}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="quote-description"
              className="block text-xs font-semibold text-ink"
            >
              Project Description *
            </label>
            <textarea
              id="quote-description"
              data-testid="quote-description-input"
              rows={4}
              required
              value={form.projectDescription}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  projectDescription: e.target.value,
                }))
              }
              placeholder="Describe your project goals, key features, timeline expectations, or reference links..."
              className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm resize-y"
            />
            {errors.projectDescription && (
              <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                {errors.projectDescription}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-ink">
                Attached Calculator Estimate
              </p>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Details</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-ink-muted whitespace-pre-wrap font-mono leading-relaxed">
              {form.quotationSummary}
            </pre>
            <p className="text-[11px] text-ink-muted pt-1 border-t border-line">
              {ESTIMATE_DISCLAIMER}
            </p>
          </div>

          {submitState === 'success' && (
            <div
              role="status"
              data-testid="quote-success-status"
              className="rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 flex items-center gap-2.5 text-sm text-[#15803D] dark:text-[#22C55E]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedbackMessage}</span>
            </div>
          )}

          {submitState === 'error' && feedbackMessage && (
            <div
              role="alert"
              data-testid="quote-error-status"
              className="rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 p-3.5 space-y-3 text-sm text-[#DC2626] dark:text-[#EF4444]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{feedbackMessage}</span>
              </div>
              {(mailtoUrl || whatsappUrl) && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {mailtoUrl && (
                    <a
                      href={mailtoUrl}
                      data-testid="quote-mailto-fallback"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-semibold transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open in Email App</span>
                    </a>
                  )}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="quote-whatsapp-fallback"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                    >
                      <MessageCircle
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                      <span>Send via WhatsApp</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-line bg-surface flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-4 py-2.5 text-xs font-semibold"
          >
            Cancel
          </button>

          <button
            type="submit"
            data-testid="quote-submit-button"
            disabled={submitState === 'submitting'}
            className="btn-primary min-h-[42px] px-5 py-2.5 disabled:opacity-60 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            {submitState === 'submitting' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Submit Quote Request</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
