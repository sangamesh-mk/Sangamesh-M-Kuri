import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Loader2,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  GUIDANCE_TOPICS,
  PAID_SERVICES,
  TIMELINE_OPTIONS,
} from '../data/servicesData';
import type {
  FreeConsultationPayload,
  GuidanceTopic,
  PaidServiceId,
  ProjectInquiryPayload,
  ServiceOffering,
  SocialLinkItem,
} from '../types/portfolio';
import { isValidEmail } from '../utils/contactValidation';
import {
  buildFreeConsultationWhatsAppMessage,
  buildInquiryMailtoUrl,
  buildProjectWhatsAppMessage,
  buildWhatsAppChatUrl,
  formatFreeConsultationEmailRequest,
  formatProjectInquiryEmailRequest,
  getPaidServiceById,
  validateFreeConsultation,
  validateProjectInquiry,
} from '../utils/serviceInquiry';

function openExternalViaAnchor(url: string) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function submitViaContactPipeline(options: {
  payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    website: string;
    allowPhoneReply?: boolean;
  };
  recipientEmail: string;
}): Promise<{
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  mailtoUrl?: string;
}> {
  const { payload, recipientEmail } = options;
  const mailtoUrl = buildInquiryMailtoUrl(
    recipientEmail,
    payload.subject,
    `Name: ${payload.name}\nContact: ${payload.email}\n\n${payload.message}`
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
        message:
          data.message || `Your inquiry has been delivered to ${recipientEmail}.`,
      };
    }

    if (response.status === 400 || response.status === 429) {
      return {
        ok: false,
        fieldErrors: data.fieldErrors,
        message:
          data.error || 'Please review the highlighted fields and try again.',
      };
    }

    // Try FormSubmit AJAX relay on public HTTPS deployments when server provider is unset
    const isPublicOrigin =
      typeof window !== 'undefined' &&
      window.location.protocol === 'https:' &&
      !window.location.hostname.includes('localhost');

    if (isPublicOrigin && isValidEmail(recipientEmail)) {
      try {
        const fsBody: Record<string, string> = {
          name: payload.name,
          contact: payload.email,
          _subject: `[Portfolio Inquiry] ${payload.subject}`,
          message: payload.message,
          _template: 'table',
        };
        if (isValidEmail(payload.email)) {
          fsBody.email = payload.email;
          fsBody._replyto = payload.email;
        }
        const fsRes = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail.trim())}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(fsBody),
          }
        );
        const fsData = (await fsRes.json().catch(() => ({}))) as {
          success?: boolean | string;
          message?: string;
        };
        if (fsRes.ok && (fsData.success === true || fsData.success === 'true')) {
          return {
            ok: true,
            message: `Your inquiry has been sent to ${recipientEmail}.`,
          };
        }
        if ((fsData.message || '').toLowerCase().includes('activation')) {
          return {
            ok: false,
            mailtoUrl,
            message: `One-time email forwarding activation is pending for ${recipientEmail}. Use WhatsApp or the Email App button below to send directly.`,
          };
        }
      } catch {
        // Fall through to honest server configuration message
      }
    }

    return {
      ok: false,
      mailtoUrl,
      message:
        data.error ||
        `Automated email delivery requires server configuration (RESEND_API_KEY or WEB3FORMS_ACCESS_KEY). You can send your inquiry immediately via WhatsApp or your Email App below.`,
    };
  } catch {
    return {
      ok: false,
      mailtoUrl,
      message: `Network error while submitting inquiry. Please send directly via WhatsApp or your Email App (${recipientEmail}).`,
    };
  }
}

export function ServiceDetailsModal({
  service,
  onClose,
  onHireService,
  onOpenConsultation,
}: {
  service: ServiceOffering;
  onClose: () => void;
  onHireService: (serviceId: PaidServiceId) => void;
  onOpenConsultation: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col rounded-2xl border border-line bg-canvas dark:bg-card shadow-2xl theme-transition"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 sm:px-8 pt-6 sm:pt-7 pb-5 border-b border-line flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="font-mono text-brand dark:text-brand-soft font-semibold tabular-nums">
                Service {service.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-ink tabular-nums">
                {service.isFree
                  ? `Price: ${service.startingPrice}`
                  : `Starting Price: ${service.startingPrice}`}
              </span>
            </div>
            <h3
              id="service-details-title"
              className="font-display text-2xl sm:text-3xl font-bold text-ink"
            >
              {service.title}
            </h3>
            <p className="text-sm text-brand dark:text-brand-soft font-medium">
              {service.tagline}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="w-10 h-10 rounded-[10px] border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-brand hover:border-brand transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Details Body */}
        <div className="px-6 sm:px-8 py-6 overflow-y-auto space-y-6">
          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold tracking-wider text-ink">
              Overview
            </h4>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {service.fullDescription}
            </p>
          </div>

          {/* Two Column Breakdown: What I Offer + What You Receive */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <h4 className="text-xs font-semibold tracking-wider text-ink">
                What I Offer
              </h4>
              <ul className="space-y-2">
                {service.features.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-ink-muted"
                  >
                    <Check
                      className="w-4 h-4 text-brand shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold tracking-wider text-ink">
                What You Will Receive
              </h4>
              <ul className="space-y-2">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-ink-muted"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#15803D] dark:text-[#22C55E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Technologies & Tools */}
          <div className="pt-4 border-t border-line space-y-2">
            <h4 className="text-xs font-semibold tracking-wider text-ink">
              Technologies &amp; Tools
            </h4>
            <p className="font-mono text-xs sm:text-sm text-ink-muted leading-relaxed">
              {service.technologies.join(' · ')}
            </p>
          </div>

          {/* Development Process */}
          <div className="pt-4 border-t border-line space-y-3">
            <h4 className="text-xs font-semibold tracking-wider text-ink">
              Development Process
            </h4>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.processSummary.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-baseline gap-2.5 text-sm text-ink-muted"
                >
                  <span className="font-mono text-xs font-semibold text-brand dark:text-brand-soft tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Timeline & Starting Price */}
          <div className="pt-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-ink-muted flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                <span>Estimated Delivery Timeline</span>
              </p>
              <p className="text-sm font-medium text-ink">
                {service.estimatedTimeline}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-ink-muted">
                {service.isFree ? 'Consultation Fee' : 'Starting Price'}
              </p>
              <p
                className={`font-display text-xl font-bold tabular-nums ${
                  service.isFree
                    ? 'text-[#15803D] dark:text-[#22C55E]'
                    : 'text-brand'
                }`}
              >
                {service.startingPrice}
              </p>
              <p className="text-xs text-ink-muted">
                {service.scopeNote
                  ? service.scopeNote
                  : 'Final quotation depends on features, integrations, and complexity.'}
              </p>
            </div>
          </div>
        </div>

        {/* Sticky CTA Footer */}
        <div className="px-6 sm:px-8 py-4 border-t border-line bg-surface flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-4 py-2.5 text-xs sm:text-sm font-semibold"
          >
            Close
          </button>

          {service.isFree ? (
            <button
              type="button"
              onClick={onOpenConsultation}
              className="btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Discuss Your Idea</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onHireService(service.id as PaidServiceId)}
              className="btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>Hire Me</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectInquiryModal({
  initialServiceId,
  recipientEmail,
  socialLinks,
  onClose,
  onSwitchToFreeConsultation,
}: {
  initialServiceId: PaidServiceId;
  recipientEmail: string;
  socialLinks: SocialLinkItem[];
  onClose: () => void;
  onSwitchToFreeConsultation: () => void;
}) {
  const [form, setForm] = useState<ProjectInquiryPayload>({
    fullName: '',
    email: '',
    phone: '',
    serviceId: initialServiceId,
    projectTitle: '',
    requirements: '',
    budget: BUDGET_OPTIONS[0],
    timeline: TIMELINE_OPTIONS[1],
    additionalInfo: '',
    website: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProjectInquiryPayload, string>>
  >({});
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [whatsappUrlReady, setWhatsappUrlReady] = useState('');
  const [whatsappMissingNotice, setWhatsappMissingNotice] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedService = getPaidServiceById(form.serviceId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMessage('');
    setMailtoUrl('');
    setWhatsappMissingNotice(false);

    const validation = validateProjectInquiry(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitState('error');
      setFeedbackMessage('Please review and complete the highlighted fields.');
      return;
    }

    setErrors({});
    setSubmitState('submitting');

    const emailPayload = formatProjectInquiryEmailRequest(form);
    const result = await submitViaContactPipeline({
      payload: emailPayload,
      recipientEmail,
    });

    if (result.ok) {
      setSubmitState('success');
      setFeedbackMessage(result.message);
      const waReady = buildWhatsAppChatUrl(
        socialLinks,
        buildProjectWhatsAppMessage(form)
      );
      if (waReady) setWhatsappUrlReady(waReady);
      setForm((prev) => ({
        ...prev,
        fullName: '',
        email: '',
        phone: '',
        projectTitle: '',
        requirements: '',
        additionalInfo: '',
        website: '',
      }));
      return;
    }

    setSubmitState('error');
    setFeedbackMessage(result.message);
    if (result.mailtoUrl) setMailtoUrl(result.mailtoUrl);
    const waReady = buildWhatsAppChatUrl(
      socialLinks,
      buildProjectWhatsAppMessage(form)
    );
    if (waReady) setWhatsappUrlReady(waReady);
  };

  const handleWhatsAppAction = () => {
    setFeedbackMessage('');
    setMailtoUrl('');
    setWhatsappMissingNotice(false);

    const validation = validateProjectInquiry(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitState('error');
      setFeedbackMessage(
        'Please complete the highlighted fields before starting WhatsApp chat.'
      );
      return;
    }

    setErrors({});
    setSubmitState('idle');
    const waMessage = buildProjectWhatsAppMessage(form);
    const waUrl = buildWhatsAppChatUrl(socialLinks, waMessage);

    if (!waUrl) {
      setWhatsappMissingNotice(true);
      return;
    }

    setWhatsappUrlReady(waUrl);
    openExternalViaAnchor(waUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-inquiry-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col rounded-2xl border border-line bg-canvas dark:bg-card shadow-2xl theme-transition"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-line flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-brand dark:text-brand-soft">
              Start a Project
            </p>
            <h3
              id="project-inquiry-title"
              className="font-display text-xl sm:text-2xl font-bold text-ink"
            >
              Hire Me / Project Request
            </h3>
            <p className="text-xs text-ink-muted">
              Selected: {selectedService.title} (Starting at{' '}
              <span className="font-semibold text-brand">
                {selectedService.startingPrice}
              </span>
              )
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project request form"
            className="w-10 h-10 rounded-[10px] border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-brand hover:border-brand transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="inquiry-website">Website</label>
            <input
              id="inquiry-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, website: e.target.value }))
              }
            />
          </div>

          {/* 1, 2, 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-full-name"
                className="block text-xs font-semibold text-ink"
              >
                Full Name *
              </label>
              <input
                id="inquiry-full-name"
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
                htmlFor="inquiry-email"
                className="block text-xs font-semibold text-ink"
              >
                Email Address *
              </label>
              <input
                id="inquiry-email"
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

            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-phone"
                className="block text-xs font-semibold text-ink"
              >
                Phone / WhatsApp Number *
              </label>
              <input
                id="inquiry-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+91 98765 43210"
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
              {errors.phone && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          {/* 4 & 5 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-service"
                className="block text-xs font-semibold text-ink"
              >
                Select Service *
              </label>
              <select
                id="inquiry-service"
                value={form.serviceId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    serviceId: e.target.value as PaidServiceId,
                  }))
                }
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              >
                {PAID_SERVICES.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.title} (Starting at {svc.startingPrice})
                  </option>
                ))}
              </select>
              {errors.serviceId && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.serviceId}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-project-title"
                className="block text-xs font-semibold text-ink"
              >
                Project Title *
              </label>
              <input
                id="inquiry-project-title"
                type="text"
                required
                value={form.projectTitle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, projectTitle: e.target.value }))
                }
                placeholder="e.g. Portfolio Website or Campus Utility App"
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
              {errors.projectTitle && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.projectTitle}
                </p>
              )}
            </div>
          </div>

          {/* 6 */}
          <div className="space-y-1.5">
            <label
              htmlFor="inquiry-requirements"
              className="block text-xs font-semibold text-ink"
            >
              Project Description / Requirements *
            </label>
            <textarea
              id="inquiry-requirements"
              rows={4}
              required
              value={form.requirements}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, requirements: e.target.value }))
              }
              placeholder="Share key features, target users, reference ideas, or integrations you need..."
              className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm resize-y"
            />
            {errors.requirements && (
              <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                {errors.requirements}
              </p>
            )}
          </div>

          {/* 7 & 8 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-budget"
                className="block text-xs font-semibold text-ink"
              >
                Estimated Budget *
              </label>
              <select
                id="inquiry-budget"
                value={form.budget}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, budget: e.target.value }))
                }
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.budget && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.budget}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-timeline"
                className="block text-xs font-semibold text-ink"
              >
                Preferred Delivery Timeline *
              </label>
              <select
                id="inquiry-timeline"
                value={form.timeline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, timeline: e.target.value }))
                }
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              >
                {TIMELINE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.timeline && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.timeline}
                </p>
              )}
            </div>
          </div>

          {/* 9 */}
          <div className="space-y-1.5">
            <label
              htmlFor="inquiry-additional"
              className="block text-xs font-semibold text-ink"
            >
              Additional Information (Optional)
            </label>
            <textarea
              id="inquiry-additional"
              rows={2}
              value={form.additionalInfo}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, additionalInfo: e.target.value }))
              }
              placeholder="Reference links, preferred design style, or questions..."
              className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm resize-y"
            />
          </div>

          {/* Pricing Summary Before Submission */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-ink">Pricing Summary</p>
              <button
                type="button"
                onClick={onSwitchToFreeConsultation}
                className="text-xs font-medium text-brand dark:text-brand-soft hover:underline"
              >
                Not sure yet? Book Free Consultation (₹0)
              </button>
            </div>
            <ul className="space-y-1 text-xs text-ink-muted">
              {PAID_SERVICES.map((svc) => (
                <li
                  key={svc.id}
                  className={`flex items-center justify-between gap-3 ${
                    svc.id === form.serviceId
                      ? 'font-semibold text-brand dark:text-brand-soft'
                      : ''
                  }`}
                >
                  <span>{svc.title}</span>
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    Starting at {svc.startingPrice}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-ink-muted leading-relaxed pt-2 border-t border-line">
              Starting prices are not fixed for every project — final pricing
              depends on complexity, features, integrations, and requirements.{' '}
              <strong className="font-medium text-ink">
                Every project is unique. Share your requirements, and I&apos;ll
                provide a suitable quotation.
              </strong>
            </p>
          </div>

          {/* Feedback / Error / WhatsApp Ready States */}
          {submitState === 'success' && (
            <div
              role="status"
              className="rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 flex items-center gap-2.5 text-sm text-[#15803D] dark:text-[#22C55E]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedbackMessage}</span>
            </div>
          )}

          {submitState === 'error' && feedbackMessage && (
            <div
              role="alert"
              className="rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 p-3.5 space-y-2.5 text-sm text-[#DC2626] dark:text-[#EF4444]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{feedbackMessage}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {mailtoUrl && (
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-semibold transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open in Email App</span>
                  </a>
                )}
                {whatsappUrlReady && (
                  <a
                    href={whatsappUrlReady}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {whatsappUrlReady && submitState !== 'error' && (
            <div
              role="status"
              className="rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#15803D] dark:text-[#22C55E]"
            >
              <span>
                Pre-filled WhatsApp message generated with your selected service
                and project requirements.
              </span>
              <a
                href={whatsappUrlReady}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
              >
                <span>Open WhatsApp Chat</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {whatsappMissingNotice && (
            <div
              role="alert"
              className="rounded-lg border border-brand/40 bg-brand/10 p-3.5 text-xs sm:text-sm text-ink"
            >
              WhatsApp number placeholder: Configure a valid{' '}
              <code>https://wa.me/&lt;number&gt;</code> entry in{' '}
              <code>src/data/socialLinks.ts</code> to enable direct WhatsApp
              messaging.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-line bg-surface flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-4 py-2.5 text-xs font-semibold"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleWhatsAppAction}
              className="min-h-[40px] px-4 py-2 rounded-[11px] border border-[#22C55E]/40 bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#15803D] dark:text-[#22C55E] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Contact Me on WhatsApp</span>
            </button>

            <button
              type="submit"
              disabled={submitState === 'submitting'}
              className="btn-primary min-h-[40px] px-5 py-2 disabled:opacity-60 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              {submitState === 'submitting' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Submit Project Inquiry</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function FreeConsultationModal({
  recipientEmail,
  socialLinks,
  onClose,
}: {
  recipientEmail: string;
  socialLinks: SocialLinkItem[];
  onClose: () => void;
}) {
  const [form, setForm] = useState<FreeConsultationPayload>({
    fullName: '',
    contact: '',
    ideaQuestion: '',
    guidanceType: GUIDANCE_TOPICS[0],
    website: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof FreeConsultationPayload, string>>
  >({});
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [whatsappUrlReady, setWhatsappUrlReady] = useState('');
  const [whatsappMissingNotice, setWhatsappMissingNotice] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMessage('');
    setMailtoUrl('');
    setWhatsappMissingNotice(false);

    const validation = validateFreeConsultation(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitState('error');
      setFeedbackMessage('Please complete the highlighted fields below.');
      return;
    }

    setErrors({});
    setSubmitState('submitting');

    const payload = formatFreeConsultationEmailRequest(form);
    const result = await submitViaContactPipeline({
      payload,
      recipientEmail,
    });

    if (result.ok) {
      setSubmitState('success');
      setFeedbackMessage(result.message);
      const waReady = buildWhatsAppChatUrl(
        socialLinks,
        buildFreeConsultationWhatsAppMessage(form)
      );
      if (waReady) setWhatsappUrlReady(waReady);
      setForm({
        fullName: '',
        contact: '',
        ideaQuestion: '',
        guidanceType: GUIDANCE_TOPICS[0],
        website: '',
      });
      return;
    }

    setSubmitState('error');
    setFeedbackMessage(result.message);
    if (result.mailtoUrl) setMailtoUrl(result.mailtoUrl);
    const waReady = buildWhatsAppChatUrl(
      socialLinks,
      buildFreeConsultationWhatsAppMessage(form)
    );
    if (waReady) setWhatsappUrlReady(waReady);
  };

  const handleStartWhatsAppDiscussion = () => {
    setFeedbackMessage('');
    setMailtoUrl('');
    setWhatsappMissingNotice(false);

    const validation = validateFreeConsultation(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitState('error');
      setFeedbackMessage(
        'Please complete the highlighted fields before starting your free WhatsApp discussion.'
      );
      return;
    }

    setErrors({});
    setSubmitState('idle');
    const waUrl = buildWhatsAppChatUrl(
      socialLinks,
      buildFreeConsultationWhatsAppMessage(form)
    );

    if (!waUrl) {
      setWhatsappMissingNotice(true);
      return;
    }

    setWhatsappUrlReady(waUrl);
    openExternalViaAnchor(waUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="free-consultation-title"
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
            <p className="text-xs font-semibold text-[#15803D] dark:text-[#22C55E] tabular-nums">
              FREE — ₹0 · No Payment or Commitment Required
            </p>
            <h3
              id="free-consultation-title"
              className="font-display text-xl sm:text-2xl font-bold text-ink"
            >
              Free Consultation &amp; Project Guidance
            </h3>
            <p className="text-xs text-ink-muted">
              Not sure where to start? Let&apos;s discuss your idea for FREE!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close free consultation form"
            className="w-10 h-10 rounded-[10px] border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-brand hover:border-brand transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="consult-website">Website</label>
            <input
              id="consult-website"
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
                htmlFor="consult-full-name"
                className="block text-xs font-semibold text-ink"
              >
                Full Name *
              </label>
              <input
                id="consult-full-name"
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
                htmlFor="consult-contact"
                className="block text-xs font-semibold text-ink"
              >
                Email or WhatsApp Number *
              </label>
              <input
                id="consult-contact"
                type="text"
                required
                value={form.contact}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, contact: e.target.value }))
                }
                placeholder="you@example.com or +91 98765 43210"
                className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
              {errors.contact && (
                <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                  {errors.contact}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="consult-guidance-type"
              className="block text-xs font-semibold text-ink"
            >
              Type of Guidance Needed *
            </label>
            <select
              id="consult-guidance-type"
              value={form.guidanceType}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  guidanceType: e.target.value as GuidanceTopic,
                }))
              }
              className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm"
            >
              {GUIDANCE_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
            {errors.guidanceType && (
              <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                {errors.guidanceType}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="consult-idea"
              className="block text-xs font-semibold text-ink"
            >
              Your Idea / Question *
            </label>
            <textarea
              id="consult-idea"
              rows={4}
              required
              value={form.ideaQuestion}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, ideaQuestion: e.target.value }))
              }
              placeholder="Tell me what you're thinking of building or where you'd like technical guidance..."
              className="input-token w-full px-3.5 py-2.5 rounded-[10px] text-sm resize-y"
            />
            {errors.ideaQuestion && (
              <p className="text-xs text-[#DC2626] dark:text-[#EF4444]">
                {errors.ideaQuestion}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-1.5 text-xs text-ink-muted leading-relaxed">
            <p className="font-semibold text-ink">
              &ldquo;Every great project starts with a conversation. Let&apos;s
              discuss your idea, explore possibilities, and find the right
              direction — completely FREE!&rdquo;
            </p>
            <p className="text-ink-muted">
              Free consultation covers initial discussion and basic guidance, not
              complete project development or unlimited technical support.
            </p>
          </div>

          {submitState === 'success' && (
            <div
              role="status"
              className="rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 flex items-center gap-2.5 text-sm text-[#15803D] dark:text-[#22C55E]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedbackMessage}</span>
            </div>
          )}

          {submitState === 'error' && feedbackMessage && (
            <div
              role="alert"
              className="rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 p-3.5 space-y-2.5 text-sm text-[#DC2626] dark:text-[#EF4444]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{feedbackMessage}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {mailtoUrl && (
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-semibold transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open in Email App</span>
                  </a>
                )}
                {whatsappUrlReady && (
                  <a
                    href={whatsappUrlReady}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Start Free Discussion</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {whatsappUrlReady && submitState !== 'error' && (
            <div
              role="status"
              className="rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#15803D] dark:text-[#22C55E]"
            >
              <span>
                Your free consultation message is ready for WhatsApp.
              </span>
              <a
                href={whatsappUrlReady}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
              >
                <span>Open WhatsApp Chat</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {whatsappMissingNotice && (
            <div
              role="alert"
              className="rounded-lg border border-brand/40 bg-brand/10 p-3.5 text-xs sm:text-sm text-ink"
            >
              WhatsApp number placeholder: Configure a valid{' '}
              <code>https://wa.me/&lt;number&gt;</code> entry in{' '}
              <code>src/data/socialLinks.ts</code> to enable WhatsApp launch.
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStartWhatsAppDiscussion}
              className="min-h-[40px] px-4 py-2 rounded-[11px] border border-[#22C55E]/40 bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#15803D] dark:text-[#22C55E] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Start Free Discussion</span>
            </button>

            <button
              type="submit"
              disabled={submitState === 'submitting'}
              className="btn-primary min-h-[40px] px-5 py-2 disabled:opacity-60 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              {submitState === 'submitting' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Submit Free Request</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
