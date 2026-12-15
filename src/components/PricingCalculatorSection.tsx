import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  Copy,
  Cpu,
  Globe,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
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
  type CalculatorFeatureId,
  type DesignComplexityId,
  type PricingProjectTypeId,
} from '../data/pricingData';
import {
  buildQuotationSummaryText,
  calculateProjectEstimate,
  formatINR,
  sanitizePageCount,
  type CalculatorSelectionState,
  type ProjectEstimateBreakdown,
} from '../utils/pricingCalculator';

function TierIcon({
  id,
  className = 'w-5 h-5',
}: {
  id: PricingProjectTypeId;
  className?: string;
}) {
  switch (id) {
    case 'basic-website':
      return <Globe className={className} aria-hidden="true" />;
    case 'advanced-website':
      return <Layers className={className} aria-hidden="true" />;
    case 'mobile-application':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'advanced-application':
      return <Cpu className={className} aria-hidden="true" />;
  }
}

export function PricingCalculatorSection({
  onRequestQuote,
}: {
  onRequestQuote: (breakdown: ProjectEstimateBreakdown) => void;
}) {
  const [selection, setSelection] = useState<CalculatorSelectionState>(
    () => ({ ...DEFAULT_CALCULATOR_STATE })
  );
  const [copiedQuote, setCopiedQuote] = useState(false);
  const calculatorRef = useRef<HTMLDivElement | null>(null);

  const breakdown = useMemo(
    () => calculateProjectEstimate(selection),
    [selection]
  );

  const handleSelectProjectFromCard = (projectTypeId: PricingProjectTypeId) => {
    setSelection((prev) => ({ ...prev, projectTypeId }));
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePageDelta = (delta: number) => {
    setSelection((prev) => ({
      ...prev,
      pagesCount: sanitizePageCount(prev.pagesCount + delta),
    }));
  };

  const handlePageInputChange = (rawValue: string) => {
    if (rawValue.trim() === '') {
      setSelection((prev) => ({ ...prev, pagesCount: MIN_PROJECT_PAGES }));
      return;
    }
    const parsed = Number(rawValue);
    setSelection((prev) => ({
      ...prev,
      pagesCount: sanitizePageCount(parsed),
    }));
  };

  const handleToggleFeature = (featureId: CalculatorFeatureId) => {
    setSelection((prev) => {
      const exists = prev.selectedFeatureIds.includes(featureId);
      const next = exists
        ? prev.selectedFeatureIds.filter((id) => id !== featureId)
        : [...new Set([...prev.selectedFeatureIds, featureId])];
      return { ...prev, selectedFeatureIds: next };
    });
  };

  const handleDesignChange = (designComplexityId: DesignComplexityId) => {
    setSelection((prev) => ({ ...prev, designComplexityId }));
  };

  const handleReset = () => {
    setSelection({
      ...DEFAULT_CALCULATOR_STATE,
      selectedFeatureIds: [...DEFAULT_CALCULATOR_STATE.selectedFeatureIds],
    });
    setCopiedQuote(false);
  };

  const handleCopyQuotation = () => {
    const summaryText = buildQuotationSummaryText(breakdown);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryText).catch(() => {});
    }
    setCopiedQuote(true);
    window.setTimeout(() => setCopiedQuote(false), 2400);
  };

  return (
    <section
      id="pricing"
      data-testid="pricing-section"
      className="py-20 lg:py-24 border-b border-line bg-surface theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
        {/* 1. Fixed Pricing Cards */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-brand">
                Transparent Pricing
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
                Fixed Starting Prices &amp; Cost Estimator
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Explore baseline starting tiers below, then configure your exact
                pages, features, and UI/UX requirements in the live cost
                calculator.
              </p>
            </div>
            <p className="text-xs text-ink-muted max-w-xs leading-relaxed">
              Starting figures represent baseline project scopes — final quotes
              depend on specific requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRICING_TIERS.map((tier) => {
              const isSelectedInCalc = selection.projectTypeId === tier.id;
              return (
                <article
                  key={tier.id}
                  data-testid={`pricing-card-${tier.id}`}
                  className={`surface-card-elevated surface-card-interactive rounded-2xl p-6 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-0.5 ${
                    isSelectedInCalc ? 'border-brand' : ''
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] flex items-center justify-center text-brand shrink-0">
                        <TierIcon id={tier.id} className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-ink-muted">
                        {tier.idealFor}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg font-bold text-ink leading-snug">
                        {tier.name}
                      </h3>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {tier.shortDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-line space-y-1">
                      <p className="font-display text-xl font-bold text-brand tabular-nums">
                        Starting at {formatINR(tier.basePrice)}
                      </p>
                      <p className="text-[11px] text-ink-muted leading-relaxed">
                        {tier.scopeHighlight}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectProjectFromCard(tier.id)}
                    className="btn-secondary w-full min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Calculate Project Cost</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>

          <p className="text-xs text-ink-muted">
            Note: Listed starting amounts are baseline estimates, not guaranteed
            final quotations. {ESTIMATE_DISCLAIMER}
          </p>
        </div>

        {/* 2. Dynamic Project Cost Calculator */}
        <div
          id="cost-calculator"
          ref={calculatorRef}
          data-testid="cost-calculator"
          className="scroll-mt-24 surface-card-elevated rounded-2xl p-5 sm:p-8 lg:p-10 space-y-8"
        >
          <div className="space-y-1.5 pb-6 border-b border-line">
            <div className="inline-flex items-center gap-2 text-brand">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wider">
                Interactive Cost Estimator
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Dynamic Project Cost Calculator
            </h3>
            <p className="text-sm text-ink-muted">
              Adjust project category, page count, features, and design scope to
              preview an itemized estimate in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Configurator Controls */}
            <div className="lg:col-span-7 space-y-8">
              {/* A. Project Type */}
              <fieldset className="space-y-3">
                <legend className="text-sm font-bold text-ink">
                  1. Project Type
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRICING_TIERS.map((tier) => {
                    const checked = selection.projectTypeId === tier.id;
                    return (
                      <label
                        key={tier.id}
                        data-testid={`project-type-${tier.id}`}
                        className={`relative cursor-pointer rounded-xl border p-4 flex items-center justify-between gap-3 transition-all duration-150 focus-within:ring-2 focus-within:ring-brand ${
                          checked
                            ? 'border-brand bg-[var(--accent-soft)]'
                            : 'border-line bg-surface hover:border-brand/60'
                        }`}
                      >
                        <input
                          type="radio"
                          name="calculator-project-type"
                          value={tier.id}
                          checked={checked}
                          onChange={() =>
                            setSelection((prev) => ({
                              ...prev,
                              projectTypeId: tier.id,
                            }))
                          }
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">
                            {tier.name}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {tier.idealFor}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-bold text-brand tabular-nums shrink-0">
                          {formatINR(tier.basePrice)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* B. Number of Pages / Screens */}
              <div className="space-y-3 pt-2 border-t border-line">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor="calculator-pages-input"
                    className="text-sm font-bold text-ink"
                  >
                    2. Number of Pages / Screens
                  </label>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {INCLUDED_BASE_PAGES} included · +{formatINR(ADDITIONAL_PAGE_RATE)}{' '}
                    per extra page beyond {INCLUDED_BASE_PAGES}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      data-testid="pages-decrement"
                      onClick={() => handlePageDelta(-1)}
                      disabled={selection.pagesCount <= MIN_PROJECT_PAGES}
                      aria-label="Decrease number of pages or screens"
                      className="w-11 h-11 rounded-[10px] border border-line bg-canvas dark:bg-card flex items-center justify-center text-ink hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <input
                      id="calculator-pages-input"
                      data-testid="pages-input"
                      type="number"
                      min={MIN_PROJECT_PAGES}
                      max={MAX_PROJECT_PAGES}
                      value={selection.pagesCount}
                      onChange={(e) => handlePageInputChange(e.target.value)}
                      aria-label="Number of pages or screens"
                      className="input-token w-20 h-11 rounded-[10px] text-center font-mono text-base font-bold tabular-nums"
                    />

                    <button
                      type="button"
                      data-testid="pages-increment"
                      onClick={() => handlePageDelta(1)}
                      disabled={selection.pagesCount >= MAX_PROJECT_PAGES}
                      aria-label="Increase number of pages or screens"
                      className="w-11 h-11 rounded-[10px] border border-line bg-canvas dark:bg-card flex items-center justify-center text-ink hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-ink-muted">
                      Additional Page Cost
                    </p>
                    <p
                      data-testid="pages-extra-cost"
                      className="font-mono text-sm font-bold text-ink tabular-nums"
                    >
                      {breakdown.extraPages > 0
                        ? `${breakdown.extraPages} extra × ${formatINR(ADDITIONAL_PAGE_RATE)} = ${formatINR(breakdown.additionalPageCost)}`
                        : '₹0 (within 5 included)'}
                    </p>
                  </div>
                </div>
              </div>

              {/* C. Additional Features */}
              <fieldset className="space-y-3 pt-2 border-t border-line">
                <legend className="text-sm font-bold text-ink">
                  3. Additional Features (Select multiple)
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CALCULATOR_FEATURES.map((feature) => {
                    const checked = selection.selectedFeatureIds.includes(
                      feature.id
                    );
                    return (
                      <label
                        key={feature.id}
                        data-testid={`feature-option-${feature.id}`}
                        className={`relative cursor-pointer rounded-xl border p-3.5 flex items-start gap-2.5 transition-all duration-150 focus-within:ring-2 focus-within:ring-brand ${
                          checked
                            ? 'border-brand bg-[var(--accent-soft)]'
                            : 'border-line bg-surface hover:border-brand/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleFeature(feature.id)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-brand border-brand text-white'
                              : 'border-line bg-canvas dark:bg-card text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="text-[13px] font-semibold text-ink">
                              {feature.label}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-brand tabular-nums shrink-0 whitespace-nowrap">
                              {feature.includedLabel ??
                                `+${formatINR(feature.cost)}`}
                            </span>
                          </div>
                          <p className="text-xs text-ink-muted mt-0.5 leading-snug">
                            {feature.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* D. Design Complexity */}
              <fieldset className="space-y-3 pt-2 border-t border-line">
                <legend className="text-sm font-bold text-ink">
                  4. Design Complexity
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DESIGN_COMPLEXITY_OPTIONS.map((option) => {
                    const checked = selection.designComplexityId === option.id;
                    return (
                      <label
                        key={option.id}
                        data-testid={`design-option-${option.id}`}
                        className={`relative cursor-pointer rounded-xl border p-4 flex items-start justify-between gap-3 transition-all duration-150 focus-within:ring-2 focus-within:ring-brand ${
                          checked
                            ? 'border-brand bg-[var(--accent-soft)]'
                            : 'border-line bg-surface hover:border-brand/60'
                        }`}
                      >
                        <input
                          type="radio"
                          name="calculator-design-complexity"
                          value={option.id}
                          checked={checked}
                          onChange={() => handleDesignChange(option.id)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">
                            {option.label}
                          </p>
                          <p className="text-xs text-ink-muted mt-0.5 leading-snug">
                            {option.description}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-bold text-brand tabular-nums shrink-0">
                          {option.cost === 0
                            ? '₹0'
                            : `+${formatINR(option.cost)}`}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* Right Column: Live Itemized Price Summary */}
            <aside
              aria-label="Estimated quotation breakdown"
              data-testid="calculator-summary"
              className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-line bg-surface p-6 sm:p-7 space-y-6"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wider text-brand">
                  Live Quotation Breakdown
                </p>
                <h4 className="font-display text-lg font-bold text-ink">
                  Your Estimated Project Scope
                </h4>
              </div>

              <dl
                data-testid="calculator-breakdown"
                className="space-y-3 text-sm border-y border-line py-4"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-muted">
                    Project Type:{' '}
                    <span className="font-medium text-ink">
                      {breakdown.projectType.name}
                    </span>
                  </dt>
                  <dd className="font-mono font-semibold text-ink tabular-nums shrink-0">
                    {formatINR(breakdown.basePrice)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-muted">
                    Pages / Screens:{' '}
                    <span className="font-medium text-ink tabular-nums">
                      {breakdown.pagesCount}
                    </span>
                    {breakdown.extraPages > 0 && (
                      <span className="block text-xs text-ink-muted tabular-nums">
                        {breakdown.includedPages} included +{' '}
                        {breakdown.extraPages} extra ×{' '}
                        {formatINR(ADDITIONAL_PAGE_RATE)}
                      </span>
                    )}
                  </dt>
                  <dd className="font-mono font-semibold text-ink tabular-nums shrink-0">
                    {formatINR(breakdown.additionalPageCost)}
                  </dd>
                </div>

                {breakdown.selectedFeatures.length > 0 ? (
                  breakdown.selectedFeatures.map((feat) => (
                    <div
                      key={feat.id}
                      className="flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-ink-muted">{feat.label}</dt>
                      <dd className="font-mono font-semibold text-ink tabular-nums shrink-0">
                        {feat.includedLabel ?? formatINR(feat.cost)}
                      </dd>
                    </div>
                  ))
                ) : (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-ink-muted">Additional Features</dt>
                    <dd className="font-mono font-semibold text-ink tabular-nums shrink-0">
                      ₹0
                    </dd>
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-muted">
                    {breakdown.designComplexity.label}
                  </dt>
                  <dd className="font-mono font-semibold text-ink tabular-nums shrink-0">
                    {formatINR(breakdown.designCost)}
                  </dd>
                </div>
              </dl>

              {/* Prominent Total */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-ink">
                    Estimated Total
                  </span>
                  <span
                    data-testid="calculator-total"
                    className="font-display text-3xl sm:text-4xl font-bold text-brand tabular-nums"
                  >
                    {breakdown.formattedTotal}
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {ESTIMATE_DISCLAIMER}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  data-testid="request-quote-button"
                  onClick={() => onRequestQuote(breakdown)}
                  className="btn-primary w-full min-h-[46px] px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    data-testid="copy-quotation-button"
                    onClick={handleCopyQuotation}
                    className="btn-secondary min-h-[42px] px-4 py-2 text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                  >
                    {copiedQuote ? (
                      <>
                        <Check
                          className="w-3.5 h-3.5 text-[#15803D] dark:text-[#22C55E]"
                          aria-hidden="true"
                        />
                        <span className="text-[#15803D] dark:text-[#22C55E]">
                          Copied Quotation
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Quotation Details</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid="calculator-reset"
                    onClick={handleReset}
                    className="btn-secondary min-h-[42px] px-4 py-2 text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Calculator</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
