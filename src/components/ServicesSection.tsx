import React from 'react';
import {
  ArrowRight,
  BadgeIndianRupee,
  Bot,
  Check,
  Compass,
  Globe,
  Layout,
  Lightbulb,
  MessageSquare,
  ShieldCheck,
  Sliders,
  Smartphone,
  Target,
} from 'lucide-react';
import {
  PAID_SERVICES,
  SERVICES_CATALOG,
  WHY_CHOOSE_ME_ITEMS,
  WORKING_PROCESS_STEPS,
} from '../data/servicesData';
import type { PaidServiceId, ServiceOffering } from '../types/portfolio';

function ServiceIcon({
  serviceId,
  className = 'w-5 h-5',
}: {
  serviceId: ServiceOffering['id'];
  className?: string;
}) {
  if (serviceId === 'website-design-development') {
    return <Globe className={className} aria-hidden="true" />;
  }
  if (serviceId === 'android-app-development') {
    return <Smartphone className={className} aria-hidden="true" />;
  }
  if (serviceId === 'ai-tools-agents') {
    return <Bot className={className} aria-hidden="true" />;
  }
  return <Compass className={className} aria-hidden="true" />;
}

function ChooseMeIcon({
  id,
  className = 'w-4 h-4',
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case 'affordable':
      return <BadgeIndianRupee className={className} aria-hidden="true" />;
    case 'modern-design':
      return <Layout className={className} aria-hidden="true" />;
    case 'customized':
      return <Sliders className={className} aria-hidden="true" />;
    case 'practical-innovative':
      return <Lightbulb className={className} aria-hidden="true" />;
    case 'clear-communication':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'client-focused':
      return <Target className={className} aria-hidden="true" />;
    default:
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}

export function ServicesSection({
  onViewDetails,
  onSelectPaidService,
  onOpenFreeConsultation,
  onStartProject,
}: {
  onViewDetails: (service: ServiceOffering) => void;
  onSelectPaidService: (serviceId: PaidServiceId) => void;
  onOpenFreeConsultation: () => void;
  onStartProject: () => void;
}) {
  const freeConsultation = SERVICES_CATALOG.find((s) => s.isFree);

  return (
    <section
      id="services"
      className="py-20 lg:py-24 border-b border-line bg-canvas theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-20">
        {/* 1 & 2. Services I Provide */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-brand">
                Services
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
                Services I Provide
              </h2>
              <p className="text-base text-ink-muted">
                Turning Ideas Into Digital Experiences.
              </p>
            </div>
            <p className="text-sm text-ink-muted max-w-md leading-relaxed">
              Transparent starting pricing with tailored scopes for websites,
              Android apps, AI workflows, and free initial project guidance.
            </p>
          </div>

          {/* 3 Core Paid Service Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PAID_SERVICES.map((service) => (
              <article
                key={service.id}
                data-testid={`service-card-${service.id}`}
                className="surface-card surface-card-interactive group rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 hover:-translate-y-0.5"
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-11 h-11 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] flex items-center justify-center text-brand shrink-0">
                      <ServiceIcon serviceId={service.id} className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-ink-muted">Starting at</p>
                      <p className="font-display text-2xl font-bold text-brand tabular-nums">
                        {service.startingPrice}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs font-semibold text-brand tabular-nums">
                      Service {service.code}
                    </p>
                    <h3 className="font-display text-xl font-bold text-ink leading-snug">
                      {service.title}
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-line space-y-2.5">
                    <p className="text-xs font-semibold text-ink">
                      Key Features &amp; Deliverables
                    </p>
                    <ul className="space-y-2">
                      {service.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-muted leading-snug"
                        >
                          <Check
                            className="w-4 h-4 text-brand shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-line flex flex-wrap sm:flex-nowrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onViewDetails(service)}
                    className="btn-secondary flex-1 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPaidService(service.id)}
                    className="btn-primary flex-1 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Get This Service</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 4th Service Card: Free Consultation & Project Guidance (Clearly Distinguishable) */}
          {freeConsultation && (
            <article
              data-testid="service-card-free-consultation"
              className="rounded-2xl border-2 border-[var(--accent-soft-border)] bg-surface p-6 sm:p-8 lg:p-10 transition-all duration-200 hover:border-brand"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] flex items-center justify-center text-brand shrink-0">
                        <Compass className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-semibold text-brand tabular-nums">
                          Service {freeConsultation.code}
                        </p>
                        <p className="text-xs font-bold text-[#15803D] dark:text-[#22C55E] tabular-nums">
                          Price: {freeConsultation.startingPrice}
                        </p>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-lg bg-[#22C55E]/12 border border-[#22C55E]/30 text-xs font-bold text-[#15803D] dark:text-[#22C55E] tabular-nums">
                      FREE · ₹0
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-ink text-balance">
                      {freeConsultation.title}
                    </h3>
                    <p className="text-sm font-semibold text-brand">
                      {freeConsultation.tagline}
                    </p>
                    <p className="text-sm text-ink-muted leading-relaxed pt-1">
                      {freeConsultation.shortDescription}
                    </p>
                  </div>

                  <p className="text-sm font-medium text-ink leading-relaxed pt-3 border-t border-line">
                    &ldquo;Every great project starts with a conversation. Let&apos;s
                    discuss your idea, explore possibilities, and find the right
                    direction — completely FREE!&rdquo;
                  </p>

                  <p className="text-xs text-ink-muted leading-relaxed">
                    No payment or commitment is required. {freeConsultation.scopeNote}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onOpenFreeConsultation}
                      className="btn-primary min-h-[44px] px-5 py-2.5 text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Discuss Your Idea</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewDetails(freeConsultation)}
                      className="btn-secondary min-h-[44px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap"
                    >
                      View Details
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 pt-6 lg:pt-0 border-t lg:border-t-0 border-line space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-wider text-ink">
                      What I Offer
                    </p>
                    <p className="text-xs text-ink-muted">
                      Practical advisory to help you pick the right path before
                      building.
                    </p>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    {freeConsultation.features.map((offer) => (
                      <li
                        key={offer}
                        className="flex items-start gap-2.5 text-sm text-ink/90 leading-snug"
                      >
                        <Check
                          className="w-4 h-4 text-success shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{offer}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          )}

          {/* 5. Pricing Summary Strip */}
          <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">
                  Transparent Pricing Overview
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted mt-1">
                  Every project is unique. Share your requirements, and I&apos;ll
                  provide a suitable quotation.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartProject}
                className="btn-secondary self-start md:self-auto px-4 py-2 text-xs font-semibold whitespace-nowrap"
              >
                Request Custom Quote
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-line">
              {PAID_SERVICES.map((service) => (
                <div
                  key={service.id}
                  className="flex items-baseline justify-between gap-3 py-1.5"
                >
                  <span className="text-sm font-medium text-ink">
                    {service.title}
                  </span>
                  <span className="font-mono text-sm font-semibold text-brand tabular-nums whitespace-nowrap">
                    Starting at {service.startingPrice}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-line">
              Note: Listed amounts are starting prices, not fixed rates for every
              project. Final pricing depends on project complexity, features,
              integrations, and specific requirements.
            </p>
          </div>
        </div>

        {/* 7. How I Work — My Working Process */}
        <div id="process" className="space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand">
              How I Work
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              My Working Process
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              A clear, predictable workflow from your initial idea to final
              handover.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {WORKING_PROCESS_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="pt-5 border-t border-line space-y-2.5"
              >
                <span className="font-mono text-xs font-semibold text-brand tabular-nums block">
                  {step.stepNumber}
                </span>
                <h3 className="font-display text-base font-bold text-ink">
                  {step.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 8. Why Choose Me */}
        <div className="space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand">
              Why Work With Me
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              Why Choose Me
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              Built with practical engineering fundamentals, honest pricing, and
              attentive communication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {WHY_CHOOSE_ME_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className={`surface-card rounded-xl p-5 space-y-2 ${
                  idx < 3
                    ? 'lg:col-span-4'
                    : idx === 6
                      ? 'sm:col-span-2 lg:col-span-3'
                      : 'lg:col-span-3'
                }`}
              >
                <div className="flex items-center gap-2 text-brand">
                  <ChooseMeIcon id={item.id} className="w-4 h-4 shrink-0" />
                  <h3 className="font-display text-sm font-bold text-ink">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 9. Final Call To Action */}
        <div className="surface-card rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand">
              Start Your Build
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ink text-balance">
              Have an Idea? Let&apos;s Build It Together.
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              Whether you need a website, an Android application, or an intelligent
              AI solution, I&apos;m ready to help turn your idea into reality.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartProject}
              className="btn-primary min-h-[44px] px-6 py-3 text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="#contact"
              className="btn-secondary min-h-[44px] px-6 py-3 text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center"
            >
              Contact Me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
