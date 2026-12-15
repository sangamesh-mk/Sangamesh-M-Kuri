import {
  ADDITIONAL_PAGE_RATE,
  CALCULATOR_FEATURES,
  DEFAULT_CALCULATOR_STATE,
  DESIGN_COMPLEXITY_OPTIONS,
  ESTIMATE_DISCLAIMER,
  INCLUDED_BASE_PAGES,
  MAX_PROJECT_PAGES,
  MIN_PROJECT_PAGES,
  PRICING_TIERS,
  type CalculatorFeatureConfig,
  type CalculatorFeatureId,
  type DesignComplexityConfig,
  type DesignComplexityId,
  type PricingProjectTypeId,
  type PricingTierConfig,
} from '../data/pricingData';
import { isValidEmail } from './contactValidation';

export interface CalculatorSelectionState {
  projectTypeId: PricingProjectTypeId;
  pagesCount: number;
  selectedFeatureIds: CalculatorFeatureId[];
  designComplexityId: DesignComplexityId;
}

export interface ProjectEstimateBreakdown {
  projectType: PricingTierConfig;
  pagesCount: number;
  includedPages: number;
  extraPages: number;
  basePrice: number;
  additionalPageCost: number;
  selectedFeatures: CalculatorFeatureConfig[];
  featuresCost: number;
  designComplexity: DesignComplexityConfig;
  designCost: number;
  totalPrice: number;
  formattedTotal: string;
}

export interface QuoteInquiryPayload {
  fullName: string;
  email: string;
  selectedServiceName: string;
  estimatedBudget: string;
  projectDescription: string;
  quotationSummary: string;
  website?: string;
}

export interface QuoteInquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof QuoteInquiryPayload, string>>;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${inrFormatter.format(safeAmount)}`;
}

export function sanitizePageCount(rawPages: number): number {
  if (!Number.isFinite(rawPages)) {
    return INCLUDED_BASE_PAGES;
  }
  const rounded = Math.floor(rawPages);
  if (rounded < MIN_PROJECT_PAGES) return MIN_PROJECT_PAGES;
  if (rounded > MAX_PROJECT_PAGES) return MAX_PROJECT_PAGES;
  return rounded;
}

export function getPricingTierById(id: PricingProjectTypeId): PricingTierConfig {
  return PRICING_TIERS.find((tier) => tier.id === id) ?? PRICING_TIERS[0];
}

export function getDesignComplexityById(
  id: DesignComplexityId
): DesignComplexityConfig {
  return (
    DESIGN_COMPLEXITY_OPTIONS.find((opt) => opt.id === id) ??
    DESIGN_COMPLEXITY_OPTIONS[0]
  );
}

/**
 * Pure dynamic pricing engine:
 * Total Price = Base Price + Additional Page Cost + Selected Feature Costs + Design Cost
 * Additional Page Cost = max(0, Number of Pages - 5) * ₹500
 * Prevents duplicate feature charges via Set deduplication.
 */
export function calculateProjectEstimate(
  selection: CalculatorSelectionState = DEFAULT_CALCULATOR_STATE
): ProjectEstimateBreakdown {
  const projectType = getPricingTierById(selection.projectTypeId);
  const pagesCount = sanitizePageCount(selection.pagesCount);
  const extraPages = Math.max(0, pagesCount - INCLUDED_BASE_PAGES);
  const additionalPageCost = extraPages * ADDITIONAL_PAGE_RATE;

  const uniqueFeatureIds = new Set<CalculatorFeatureId>(selection.selectedFeatureIds);
  const selectedFeatures = CALCULATOR_FEATURES.filter((feature) =>
    uniqueFeatureIds.has(feature.id)
  );
  const featuresCost = selectedFeatures.reduce((sum, feat) => sum + feat.cost, 0);

  const designComplexity = getDesignComplexityById(selection.designComplexityId);
  const designCost = designComplexity.cost;

  const totalPrice =
    projectType.basePrice + additionalPageCost + featuresCost + designCost;

  return {
    projectType,
    pagesCount,
    includedPages: INCLUDED_BASE_PAGES,
    extraPages,
    basePrice: projectType.basePrice,
    additionalPageCost,
    selectedFeatures,
    featuresCost,
    designComplexity,
    designCost,
    totalPrice,
    formattedTotal: formatINR(totalPrice),
  };
}

export function buildQuotationSummaryText(
  breakdown: ProjectEstimateBreakdown
): string {
  const lines: string[] = [
    'Project Cost Quotation Estimate — Sangamesh M Kuri',
    '--------------------------------------------------',
    `Project Type: ${breakdown.projectType.name} (${formatINR(breakdown.basePrice)})`,
    breakdown.extraPages > 0
      ? `Pages / Screens: ${breakdown.pagesCount} (${breakdown.includedPages} included + ${breakdown.extraPages} extra × ${formatINR(ADDITIONAL_PAGE_RATE)} = ${formatINR(breakdown.additionalPageCost)})`
      : `Pages / Screens: ${breakdown.pagesCount} (Included · ₹0)`,
  ];

  if (breakdown.selectedFeatures.length > 0) {
    lines.push('Selected Features:');
    for (const feat of breakdown.selectedFeatures) {
      const costText = feat.includedLabel ?? formatINR(feat.cost);
      lines.push(`- ${feat.label}: ${costText}`);
    }
  } else {
    lines.push('Selected Features: None selected (₹0)');
  }

  lines.push(
    `Design Complexity: ${breakdown.designComplexity.label} (${formatINR(breakdown.designCost)})`,
    '--------------------------------------------------',
    `Estimated Total: ${breakdown.formattedTotal}`,
    '',
    `Note: ${ESTIMATE_DISCLAIMER}`
  );

  return lines.join('\n');
}

export function validateQuoteInquiry(
  payload: QuoteInquiryPayload
): QuoteInquiryValidationResult {
  const errors: Partial<Record<keyof QuoteInquiryPayload, string>> = {};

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

  if (!payload.selectedServiceName.trim()) {
    errors.selectedServiceName = 'Please select a project service.';
  }

  if (!payload.estimatedBudget.trim()) {
    errors.estimatedBudget = 'Please provide an estimated budget.';
  }

  const description = payload.projectDescription.trim();
  if (description.length < 10 || description.length > 2500) {
    errors.projectDescription =
      'Please describe your project requirements (10–2500 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatQuoteInquiryEmailRequest(payload: QuoteInquiryPayload): {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
} {
  return {
    name: payload.fullName.trim(),
    email: payload.email.trim(),
    subject: `Quote Request: ${payload.selectedServiceName.trim()} (${payload.estimatedBudget.trim()})`.slice(
      0,
      148
    ),
    message: [
      `Selected Service: ${payload.selectedServiceName.trim()}`,
      `Estimated Budget: ${payload.estimatedBudget.trim()}`,
      '',
      'Project Description:',
      payload.projectDescription.trim(),
      payload.quotationSummary.trim()
        ? `\n${payload.quotationSummary.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
    website: payload.website ?? '',
  };
}

export function buildQuoteWhatsAppMessage(payload: QuoteInquiryPayload): string {
  return [
    'Hello Sangamesh,',
    'I would like to request a quote based on the project cost calculator.',
    '',
    `Name: ${payload.fullName.trim()}`,
    `Email: ${payload.email.trim()}`,
    `Selected Service: ${payload.selectedServiceName.trim()}`,
    `Estimated Budget: ${payload.estimatedBudget.trim()}`,
    '',
    'Project Description:',
    payload.projectDescription.trim(),
    payload.quotationSummary.trim() ? `\n${payload.quotationSummary.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
