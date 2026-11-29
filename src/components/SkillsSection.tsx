import React, { useEffect, useRef, useState } from 'react';
import {
  BrainCircuit,
  Code2,
  Compass,
  Cpu,
  GitBranch,
  Globe,
  Smartphone,
} from 'lucide-react';
import { motion, useInView } from 'motion/react';
import type {
  PlannedSkillItem,
  SkillCategory,
} from '../types/portfolio';

function CategoryIcon({ id }: { id: string }) {
  const cls = 'w-5 h-5 text-blue-600 dark:text-blue-400';
  switch (id) {
    case 'programming':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'mobile':
      return <Smartphone className={cls} aria-hidden="true" />;
    case 'ai':
      return <BrainCircuit className={cls} aria-hidden="true" />;
    case 'embedded':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'web':
      return <Globe className={cls} aria-hidden="true" />;
    case 'tools':
      return <GitBranch className={cls} aria-hidden="true" />;
    default:
      return <Code2 className={cls} aria-hidden="true" />;
  }
}

function SkillProgressBar({
  name,
  percentage,
  delay = 0,
}: {
  name: string;
  percentage: number;
  delay?: number;
}) {
  const pct = Math.max(0, Math.min(100, percentage));
  const trackRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(trackRef, { once: true, amount: 'some' });
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    if (inView) {
      setFilled(true);
    }
  }, [inView]);

  // Fallback check for nested scroll containers or immediate viewport visibility
  useEffect(() => {
    const checkVisibility = () => {
      if (filled || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        setFilled(true);
      }
    };
    checkVisibility();
    window.addEventListener('scroll', checkVisibility, { passive: true });
    return () => window.removeEventListener('scroll', checkVisibility);
  }, [filled]);

  return (
    <div
      ref={trackRef}
      role="progressbar"
      aria-label={`${name} learning progress`}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full rounded-full bg-[#E5E7EB] dark:bg-zinc-700 overflow-hidden"
    >
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: filled ? 1 : 0 }}
        transition={{
          duration: 0.7,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          width: `${pct}%`,
          backgroundColor: '#22C55E',
          transformOrigin: 'left',
        }}
        className="h-full rounded-full bg-[#22C55E]"
      />
    </div>
  );
}

export function SkillsSection({
  categories,
  plannedSkills,
}: {
  categories: SkillCategory[];
  plannedSkills: PlannedSkillItem[];
}) {
  const activeCategories = categories.filter(
    (category) => category.skills.length > 0
  );

  return (
    <section
      id="skills"
      className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-100/50 dark:bg-[#08090E]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              Technical Skills
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Practical engineering skills and learning roadmap
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            Percentages reflect current learning progress and hands-on
            implementation across Connect Campus, AlertXBand, AURA AI Agent,
            and this portfolio.
          </p>
        </div>

        {/* Part 1: Currently Using */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-zinc-800/80">
            <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Currently Using
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Technologies verified in completed projects · Measured as learning progress
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCategories.map((category) => (
              <div
                key={category.id}
                data-testid={`skill-category-${category.id}`}
                className="rounded-xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] p-6 flex flex-col gap-5"
              >
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center shrink-0">
                      <CategoryIcon id={category.id} />
                    </div>
                    <h4 className="font-display text-lg font-semibold text-slate-950 dark:text-white leading-snug">
                      {category.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <ul className="space-y-4">
                  {category.skills.map((skill, skillIdx) => {
                    const pct = Math.max(0, Math.min(100, skill.progressPct));

                    return (
                      <li key={skill.name} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {skill.name}
                          </span>
                          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                            {pct}%
                          </span>
                        </div>

                        <SkillProgressBar
                          name={skill.name}
                          percentage={pct}
                          delay={skillIdx * 0.05}
                        />

                        {skill.projectContext && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {skill.projectContext}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Part 2: Planned to Learn (Strictly Separated) */}
        {plannedSkills.length > 0 && (
          <div className="mt-14 pt-12 border-t border-slate-200/80 dark:border-zinc-800/80 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Compass
                  className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  Planned to Learn
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Future roadmap technologies — not yet implemented in completed projects
              </p>
            </div>

            <div
              data-testid="planned-skills-card"
              className="rounded-xl border border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-[#0D1017] p-6"
            >
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
                {plannedSkills.map((item, idx) => {
                  const hasPct = typeof item.progressPct === 'number';
                  return (
                    <li key={item.name} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {item.name}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                          {hasPct ? `${item.progressPct}%` : item.statusLabel}
                        </span>
                      </div>

                      {hasPct ? (
                        <SkillProgressBar
                          name={item.name}
                          percentage={item.progressPct!}
                          delay={idx * 0.05}
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="h-2 w-full rounded-full border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-100/70 dark:bg-zinc-900/70"
                        />
                      )}

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {item.roadmapArea}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
