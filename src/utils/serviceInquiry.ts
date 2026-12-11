import type {
  FreeConsultationPayload,
  PaidServiceId,
  ProjectInquiryPayload,
  SocialLinkItem,
} from '../types/portfolio';
import { PAID_SERVICES } from '../data/servicesData';
import { isAvailableSocialLink, isValidEmail } from './contactValidation';

export interface ServiceInquiryValidationResult<T extends string> {
  valid: boolean;
  errors: Partial<Record<T, string>>;
}

export function isValidPhoneNumber(value: string): boolean {
  const cleaned = value.trim();
  if (!/^[+\d\s()-]{7,20}$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidEmailOrPhone(value: string): boolean {
  const trimmed = value.trim();
  return isValidEmail(trimmed) || isValidPhoneNumber(trimmed);
}

export function getPaidServiceById(serviceId: PaidServiceId) {
  return (
    PAID_SERVICES.find((service) => service.id === serviceId) ?? PAID_SERVICES[0]
  );
}

export function validateProjectInquiry(
  payload: ProjectInquiryPayload
): ServiceInquiryValidationResult<keyof ProjectInquiryPayload> {
  const errors: Partial<Record<keyof ProjectInquiryPayload, string>> = {};

  if (payload.website && payload.website.trim().length > 0) {
    errors.website = 'Spam protection triggered.';
  }

  const fullName = payload.fullName.trim();
  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'Please enter your full name (2–100 characters).';
  }

  if (!isValidEmail(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!isValidPhoneNumber(payload.phone)) {
    errors.phone = 'Please enter a valid phone or WhatsApp number (7–15 digits).';
  }

  if (!PAID_SERVICES.some((s) => s.id === payload.serviceId)) {
    errors.serviceId = 'Please select a valid service.';
  }

  const projectTitle = payload.projectTitle.trim();
  if (projectTitle.length < 3 || projectTitle.length > 120) {
    errors.projectTitle = 'Please provide a brief project title (3–120 characters).';
  }

  const requirements = payload.requirements.trim();
  if (requirements.length < 10 || requirements.length > 2500) {
    errors.requirements =
      'Please describe your requirements (10–2500 characters).';
  }

  if (!payload.budget.trim()) {
    errors.budget = 'Please select or enter an estimated budget.';
  }

  if (!payload.timeline.trim()) {
    errors.timeline = 'Please choose a preferred delivery timeline.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateFreeConsultation(
  payload: FreeConsultationPayload
): ServiceInquiryValidationResult<keyof FreeConsultationPayload> {
  const errors: Partial<Record<keyof FreeConsultationPayload, string>> = {};

  if (payload.website && payload.website.trim().length > 0) {
    errors.website = 'Spam protection triggered.';
  }

  const fullName = payload.fullName.trim();
  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'Please enter your full name (2–100 characters).';
  }

  if (!isValidEmailOrPhone(payload.contact)) {
    errors.contact =
      'Please enter a valid email address or WhatsApp/phone number.';
  }

  const ideaQuestion = payload.ideaQuestion.trim();
  if (ideaQuestion.length < 10 || ideaQuestion.length > 2000) {
    errors.ideaQuestion =
      'Please share a brief overview of your idea or question (at least 10 characters).';
  }

  if (!payload.guidanceType.trim()) {
    errors.guidanceType = 'Please select the type of guidance needed.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Extracts a clean WhatsApp digit string from the centralized portfolio social links.
 * Returns null if WhatsApp is unconfigured or disabled so callers render a clear placeholder
 * instead of inventing a fake phone number.
 */
export function extractConfiguredWhatsAppNumber(
  socialLinks: SocialLinkItem[]
): string | null {
  const waItem = socialLinks.find((item) => item.id === 'whatsapp');
  if (!waItem || !isAvailableSocialLink(waItem)) {
    return null;
  }
  const url = waItem.url.trim();
  const waMeMatch = /wa\.me\/(\d{7,15})/i.exec(url);
  if (waMeMatch) {
    return waMeMatch[1];
  }
  const digits = url.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 ? digits : null;
}

export function buildProjectWhatsAppMessage(
  payload: ProjectInquiryPayload
): string {
  const service = getPaidServiceById(payload.serviceId);
  const lines = [
    `Hello Sangamesh,`,
    `I would like to discuss a project inquiry.`,
    ``,
    `Selected Service: ${service.title}`,
    `Starting Price: ${service.startingPrice} (project-dependent)`,
    `Client Name: ${payload.fullName.trim()}`,
    `Email: ${payload.email.trim()}`,
    `Phone / WhatsApp: ${payload.phone.trim()}`,
    `Project Title: ${payload.projectTitle.trim()}`,
    `Estimated Budget: ${payload.budget.trim()}`,
    `Preferred Timeline: ${payload.timeline.trim()}`,
    ``,
    `Requirements:`,
    payload.requirements.trim(),
  ];

  if (payload.additionalInfo.trim()) {
    lines.push('', `Additional Info:`, payload.additionalInfo.trim());
  }

  return lines.join('\n');
}

export function buildFreeConsultationWhatsAppMessage(
  payload: FreeConsultationPayload
): string {
  return [
    `Hello Sangamesh,`,
    `I'd like to schedule a Free Consultation & Project Guidance discussion (FREE — ₹0).`,
    ``,
    `Name: ${payload.fullName.trim()}`,
    `Contact: ${payload.contact.trim()}`,
    `Guidance Needed: ${payload.guidanceType}`,
    ``,
    `Idea / Question:`,
    payload.ideaQuestion.trim(),
  ].join('\n');
}

export function buildWhatsAppChatUrl(
  socialLinks: SocialLinkItem[],
  message: string
): string | null {
  const phoneDigits = extractConfiguredWhatsAppNumber(socialLinks);
  if (!phoneDigits) {
    return null;
  }
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}

export function formatProjectInquiryEmailRequest(payload: ProjectInquiryPayload): {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
} {
  const service = getPaidServiceById(payload.serviceId);
  return {
    name: payload.fullName.trim(),
    email: payload.email.trim(),
    subject: `Project Inquiry: ${service.title} — ${payload.projectTitle.trim()}`.slice(
      0,
      148
    ),
    message: [
      `Service Selected: ${service.title} (Starting at ${service.startingPrice})`,
      `Phone / WhatsApp: ${payload.phone.trim()}`,
      `Project Title: ${payload.projectTitle.trim()}`,
      `Estimated Budget: ${payload.budget.trim()}`,
      `Preferred Delivery Timeline: ${payload.timeline.trim()}`,
      ``,
      `Project Description / Requirements:`,
      payload.requirements.trim(),
      payload.additionalInfo.trim()
        ? `\nAdditional Information:\n${payload.additionalInfo.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
    website: payload.website ?? '',
  };
}

export function formatFreeConsultationEmailRequest(
  payload: FreeConsultationPayload
): {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
  allowPhoneReply: boolean;
} {
  return {
    name: payload.fullName.trim(),
    email: payload.contact.trim(),
    subject: `Free Consultation: ${payload.guidanceType} — ${payload.fullName.trim()}`.slice(
      0,
      148
    ),
    message: [
      `Consultation Tier: Free Consultation & Project Guidance (FREE — ₹0)`,
      `Guidance Topic: ${payload.guidanceType}`,
      `Email or WhatsApp: ${payload.contact.trim()}`,
      ``,
      `Idea / Question:`,
      payload.ideaQuestion.trim(),
    ].join('\n'),
    website: payload.website ?? '',
    allowPhoneReply: true,
  };
}

export function buildInquiryMailtoUrl(
  recipientEmail: string,
  subject: string,
  body: string
): string {
  const safeRecipient = isValidEmail(recipientEmail)
    ? recipientEmail.trim()
    : 'sangameshmkuri94@gmail.com';
  return `mailto:${safeRecipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
