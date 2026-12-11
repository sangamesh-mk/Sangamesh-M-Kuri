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
      className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-100/40 dark:bg-[#07080D]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-20">
        {/* 1 & 2. Services I Provide */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
                Services
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Services I Provide
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Turning Ideas Into Digital Experiences.
              </p>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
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
                className="group rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:border-blue-500/70 hover:-translate-y-0.5"
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-11 h-11 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#090B10] flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                      <ServiceIcon serviceId={service.id} className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Starting at
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                        {service.startingPrice}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                      Service {service.code}
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white leading-snug">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Key Features &amp; Deliverables
                    </p>
                    <ul className="space-y-2">
                      {service.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-snug"
                        >
                          <Check
                            className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-wrap sm:flex-nowrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onViewDetails(service)}
                    className="flex-1 min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 hover:border-blue-500 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPaidService(service.id)}
                    className="flex-1 min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Get This Service</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 4th Service Card: Free Consultation & Project Guidance */}
          {freeConsultation && (
            <article
              data-testid="service-card-free-consultation"
              className="rounded-2xl border border-blue-500/35 dark:border-blue-500/30 bg-white dark:bg-[#0D1017] p-6 sm:p-8 lg:p-10 transition-colors hover:border-blue-500/70"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl border border-blue-500/30 bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                        <Compass className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                          Service {freeConsultation.code}
                        </p>
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          Price: {freeConsultation.startingPrice}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white text-balance">
                      {freeConsultation.title}
                    </h3>
                    <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                      {freeConsultation.tagline}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      {freeConsultation.shortDescription}
                    </p>
                  </div>

                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed pt-3 border-t border-slate-200/80 dark:border-zinc-800/80">
                    &ldquo;Every great project starts with a conversation. Let&apos;s
                    discuss your idea, explore possibilities, and find the right
                    direction — completely FREE!&rdquo;
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    No payment or commitment is required. {freeConsultation.scopeNote}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onOpenFreeConsultation}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Discuss Your Idea</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewDetails(freeConsultation)}
                      className="min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-zinc-700 hover:border-blue-500 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      View Details
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 pt-6 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-zinc-800/80 space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-wider text-slate-900 dark:text-slate-100">
                      What I Offer
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Practical advisory to help you pick the right path before
                      building.
                    </p>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    {freeConsultation.features.map((offer) => (
                      <li
                        key={offer}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-snug"
                      >
                        <Check
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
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
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Transparent Pricing Overview
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Every project is unique. Share your requirements, and I&apos;ll
                  provide a suitable quotation.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartProject}
                className="self-start md:self-auto px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                Request Custom Quote
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 dark:border-zinc-800/80">
              {PAID_SERVICES.map((service) => (
                <div
                  key={service.id}
                  className="flex items-baseline justify-between gap-3 py-1.5"
                >
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {service.title}
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-950 dark:text-white tabular-nums whitespace-nowrap">
                    Starting at {service.startingPrice}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-200/60 dark:border-zinc-800/60">
              Note: Listed amounts are starting prices, not fixed rates for every
              project. Final pricing depends on project complexity, features,
              integrations, and specific requirements.
            </p>
          </div>
        </div>

        {/* 7. How I Work — My Working Process */}
        <div id="process" className="space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              How I Work
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              My Working Process
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              A clear, predictable workflow from your initial idea to final
              handover.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {WORKING_PROCESS_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="pt-5 border-t border-slate-200 dark:border-zinc-800 space-y-2.5"
              >
                <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums block">
                  {step.stepNumber}
                </span>
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 8. Why Choose Me */}
        <div className="space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              Why Work With Me
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Why Choose Me
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Built with practical engineering fundamentals, honest pricing, and
              attentive communication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {WHY_CHOOSE_ME_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-5 space-y-2 ${
                  idx < 3
                    ? 'lg:col-span-4'
                    : idx === 6
                      ? 'sm:col-span-2 lg:col-span-3'
                      : 'lg:col-span-3'
                }`}
              >
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <ChooseMeIcon id={item.id} className="w-4 h-4 shrink-0" />
                  <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 9. Final Call To Action */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1017] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              Start Your Build
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Have an Idea? Let&apos;s Build It Together.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Whether you need a website, an Android application, or an intelligent
              AI solution, I&apos;m ready to help turn your idea into reality.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartProject}
              className="min-h-[44px] px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-2"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="#contact"
              className="min-h-[44px] px-6 py-3 rounded-lg border border-slate-300 dark:border-zinc-700 hover:border-blue-500 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap inline-flex items-center justify-center"
            >
              Contact Me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
