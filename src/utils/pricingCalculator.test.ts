import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CALCULATOR_STATE,
  PRICING_TIERS,
} from '../data/pricingData';
import {
  buildQuoteWhatsAppMessage,
  buildQuotationSummaryText,
  calculateProjectEstimate,
  formatINR,
  formatQuoteInquiryEmailRequest,
  sanitizePageCount,
  validateQuoteInquiry,
} from './pricingCalculator';
import { validateContactPayload } from '../../server/contactDelivery';

test('PRICING_TIERS exposes all four required starting prices accurately', () => {
  assert.equal(PRICING_TIERS.length, 4);
  const byId = Object.fromEntries(PRICING_TIERS.map((t) => [t.id, t]));
  assert.equal(byId['basic-website'].basePrice, 4999);
  assert.equal(byId['advanced-website'].basePrice, 7999);
  assert.equal(byId['mobile-application'].basePrice, 9999);
  assert.equal(byId['advanced-application'].basePrice, 14999);
});

test('formatINR uses Indian numbering format with rupee symbol', () => {
  assert.equal(formatINR(0), '₹0');
  assert.equal(formatINR(4999), '₹4,999');
  assert.equal(formatINR(14999), '₹14,999');
  assert.equal(formatINR(125500), '₹1,25,500');
});

test('sanitizePageCount prevents negative, zero, NaN, and runaway page counts', () => {
  assert.equal(sanitizePageCount(-5), 1);
  assert.equal(sanitizePageCount(0), 1);
  assert.equal(sanitizePageCount(Number.NaN), 5);
  assert.equal(sanitizePageCount(7.9), 7);
  assert.equal(sanitizePageCount(999), 100);
});

test('calculateProjectEstimate computes default state and all 4 base project types correctly', () => {
  const defaultEstimate = calculateProjectEstimate(DEFAULT_CALCULATOR_STATE);
  assert.equal(defaultEstimate.basePrice, 4999);
  assert.equal(defaultEstimate.pagesCount, 5);
  assert.equal(defaultEstimate.additionalPageCost, 0);
  assert.equal(defaultEstimate.featuresCost, 0);
  assert.equal(defaultEstimate.designCost, 0);
  assert.equal(defaultEstimate.totalPrice, 4999);
  assert.equal(defaultEstimate.formattedTotal, '₹4,999');

  const advancedSite = calculateProjectEstimate({
    ...DEFAULT_CALCULATOR_STATE,
    projectTypeId: 'advanced-website',
  });
  assert.equal(advancedSite.totalPrice, 7999);

  const mobileApp = calculateProjectEstimate({
    ...DEFAULT_CALCULATOR_STATE,
    projectTypeId: 'mobile-application',
  });
  assert.equal(mobileApp.totalPrice, 9999);

  const advancedApp = calculateProjectEstimate({
    ...DEFAULT_CALCULATOR_STATE,
    projectTypeId: 'advanced-application',
  });
  assert.equal(advancedApp.totalPrice, 14999);
});

test('calculateProjectEstimate handles extra pages, multiple features, Custom UI/UX, and prevents duplicate charges', () => {
  // Pages <= 5 must not add extra charges
  const underIncludedPages = calculateProjectEstimate({
    projectTypeId: 'basic-website',
    pagesCount: 2,
    selectedFeatureIds: ['responsive-design'],
    designComplexityId: 'standard-design',
  });
  assert.equal(underIncludedPages.extraPages, 0);
  assert.equal(underIncludedPages.additionalPageCost, 0);
  assert.equal(underIncludedPages.totalPrice, 4999);

  // Basic Website (4999) + 7 pages (2 extra * 500 = 1000) + Auth (1000) + DB (1500) + Custom UI/UX (2000) = 10499
  // Even with duplicate feature IDs passed in, each feature is charged only once.
  const customized = calculateProjectEstimate({
    projectTypeId: 'basic-website',
    pagesCount: 7,
    selectedFeatureIds: [
      'responsive-design',
      'authentication',
      'authentication',
      'database-integration',
      'database-integration',
    ],
    designComplexityId: 'custom-ui-ux',
  });

  assert.equal(customized.basePrice, 4999);
  assert.equal(customized.extraPages, 2);
  assert.equal(customized.additionalPageCost, 1000);
  assert.equal(customized.featuresCost, 2500);
  assert.equal(customized.designCost, 2000);
  assert.equal(customized.totalPrice, 10499);
  assert.equal(customized.formattedTotal, '₹10,499');

  // All features combined
  const fullFeatured = calculateProjectEstimate({
    projectTypeId: 'advanced-application',
    pagesCount: 10,
    selectedFeatureIds: [
      'responsive-design',
      'authentication',
      'database-integration',
      'admin-dashboard',
      'payment-gateway',
      'api-integration',
    ],
    designComplexityId: 'custom-ui-ux',
  });
  // 14999 + (5 * 500 = 2500) + (0 + 1000 + 1500 + 2000 + 2500 + 1500 = 8500) + 2000 = 27999
  assert.equal(fullFeatured.totalPrice, 27999);
  assert.equal(fullFeatured.formattedTotal, '₹27,999');
});

test('buildQuotationSummaryText includes itemized details, estimated total, and disclaimer', () => {
  const breakdown = calculateProjectEstimate({
    projectTypeId: 'mobile-application',
    pagesCount: 8,
    selectedFeatureIds: ['responsive-design', 'authentication', 'api-integration'],
    designComplexityId: 'custom-ui-ux',
  });
  const text = buildQuotationSummaryText(breakdown);

  assert.ok(text.includes('Mobile Application'));
  assert.ok(text.includes('Pages / Screens: 8'));
  assert.ok(text.includes('Authentication: ₹1,000'));
  assert.ok(text.includes('API Integration: ₹1,500'));
  assert.ok(text.includes('Custom UI/UX (₹2,000)'));
  assert.ok(text.includes('Estimated Total: ₹15,999'));
  assert.ok(
    text.includes(
      'This is an estimated price. Final pricing may vary depending on project complexity and requirements.'
    )
  );
});

test('validateQuoteInquiry & formatQuoteInquiryEmailRequest enforce validation and emit server-compatible payloads', () => {
  const invalid = validateQuoteInquiry({
    fullName: 'A',
    email: 'invalid-email',
    selectedServiceName: '',
    estimatedBudget: '',
    projectDescription: 'Too short',
    quotationSummary: '',
    website: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.selectedServiceName);
  assert.ok(invalid.errors.estimatedBudget);
  assert.ok(invalid.errors.projectDescription);

  const validPayload = {
    fullName: 'Priya Sharma',
    email: 'priya@example.com',
    selectedServiceName: 'Advanced Website',
    estimatedBudget: '₹14,500',
    projectDescription:
      'Need an interactive booking website with login, database persistence, and custom UI/UX.',
    quotationSummary: 'Estimated Total: ₹14,500',
    website: '',
  };

  assert.equal(validateQuoteInquiry(validPayload).valid, true);

  const emailReq = formatQuoteInquiryEmailRequest(validPayload);
  const serverOutcome = validateContactPayload(emailReq);
  assert.equal(serverOutcome.ok, true);

  const waMsg = buildQuoteWhatsAppMessage(validPayload);
  assert.ok(waMsg.includes('Advanced Website'));
  assert.ok(waMsg.includes('₹14,500'));
  assert.ok(waMsg.includes('Priya Sharma'));
});
