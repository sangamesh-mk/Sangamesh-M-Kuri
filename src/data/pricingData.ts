export type PricingProjectTypeId =
  | 'basic-website'
  | 'advanced-website'
  | 'mobile-application'
  | 'advanced-application';

export type CalculatorFeatureId =
  | 'responsive-design'
  | 'authentication'
  | 'database-integration'
  | 'admin-dashboard'
  | 'payment-gateway'
  | 'api-integration';

export type DesignComplexityId = 'standard-design' | 'custom-ui-ux';

export interface PricingTierConfig {
  id: PricingProjectTypeId;
  name: string;
  basePrice: number;
  shortDescription: string;
  scopeHighlight: string;
  idealFor: string;
}

export interface CalculatorFeatureConfig {
  id: CalculatorFeatureId;
  label: string;
  cost: number;
  includedLabel?: string;
  description: string;
}

export interface DesignComplexityConfig {
  id: DesignComplexityId;
  label: string;
  cost: number;
  description: string;
}

export const INCLUDED_BASE_PAGES = 5;
export const ADDITIONAL_PAGE_RATE = 500;
export const MIN_PROJECT_PAGES = 1;
export const MAX_PROJECT_PAGES = 100;

export const ESTIMATE_DISCLAIMER =
  'This is an estimated price. Final pricing may vary depending on project complexity and requirements.';

export const PRICING_TIERS: readonly PricingTierConfig[] = [
  {
    id: 'basic-website',
    name: 'Basic Website',
    basePrice: 4999,
    shortDescription:
      'Clean, responsive personal portfolio, landing page, or starter business website built for speed and clarity.',
    scopeHighlight: 'Up to 5 core pages · Responsive layout · Contact setup',
    idealFor: 'Portfolios & Landing Pages',
  },
  {
    id: 'advanced-website',
    name: 'Advanced Website',
    basePrice: 7999,
    shortDescription:
      'Multi-page interactive web application with dynamic workflows, backend APIs, and structured data management.',
    scopeHighlight: 'Dynamic sections · API endpoints · Scalable UI system',
    idealFor: 'Growing Businesses & Web Apps',
  },
  {
    id: 'mobile-application',
    name: 'Mobile Application',
    basePrice: 9999,
    shortDescription:
      'Cross-platform Android mobile app with intuitive navigation, clean screen architecture, and smooth performance.',
    scopeHighlight: 'Multi-screen mobile UI · State flow · APK build ready',
    idealFor: 'Student, Utility & Startup Apps',
  },
  {
    id: 'advanced-application',
    name: 'Advanced Application',
    basePrice: 14999,
    shortDescription:
      'End-to-end full-stack or AI-enabled software platform combining custom interfaces, integrations, and automation.',
    scopeHighlight: 'Complex architecture · Cloud & AI workflows · Custom scale',
    idealFor: 'Full Systems & AI Products',
  },
] as const;

export const CALCULATOR_FEATURES: readonly CalculatorFeatureConfig[] = [
  {
    id: 'responsive-design',
    label: 'Responsive Design',
    cost: 0,
    includedLabel: '₹0 (included)',
    description: 'Adapts cleanly across mobile, tablet, and desktop viewports.',
  },
  {
    id: 'authentication',
    label: 'Authentication',
    cost: 1000,
    description: 'Secure sign-up, login, session state, and protected user access.',
  },
  {
    id: 'database-integration',
    label: 'Database Integration',
    cost: 1500,
    description: 'Structured cloud or relational data persistence and queries.',
  },
  {
    id: 'admin-dashboard',
    label: 'Admin Dashboard',
    cost: 2000,
    description: 'Dedicated management view to update content, users, or entries.',
  },
  {
    id: 'payment-gateway',
    label: 'Payment Gateway',
    cost: 2500,
    description: 'Checkout flow and payment provider webhook integration.',
  },
  {
    id: 'api-integration',
    label: 'API Integration',
    cost: 1500,
    description: 'Connect external REST services, AI models, or third-party tools.',
  },
] as const;

export const DESIGN_COMPLEXITY_OPTIONS: readonly DesignComplexityConfig[] = [
  {
    id: 'standard-design',
    label: 'Standard Design',
    cost: 0,
    description: 'Clean, structured layout system aligned with modern usability.',
  },
  {
    id: 'custom-ui-ux',
    label: 'Custom UI/UX',
    cost: 2000,
    description: 'Bespoke visual direction, tailored components, and micro-interactions.',
  },
] as const;

export const DEFAULT_CALCULATOR_STATE = {
  projectTypeId: 'basic-website' as PricingProjectTypeId,
  pagesCount: INCLUDED_BASE_PAGES,
  selectedFeatureIds: ['responsive-design'] as CalculatorFeatureId[],
  designComplexityId: 'standard-design' as DesignComplexityId,
};
