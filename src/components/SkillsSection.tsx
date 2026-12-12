import React, { useEffect, useRef, useState } from 'react';
import {
  BrainCircuit,
  Code2,
  Cpu,
  GitBranch,
  Globe,
  Smartphone,
} from 'lucide-react';
import { motion, useInView } from 'motion/react';
import type { SkillCategory } from '../types/portfolio';

function CategoryIcon({ id }: { id: string }) {
  const cls = 'w-5 h-5 text-brand';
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
      className="h-2 w-full rounded-full bg-canvas dark:bg-muted border border-line overflow-hidden"
    >
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: filled ? 1 : 0 }}
        transition={{
          duration: 0.65,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          width: `${pct}%`,
          transformOrigin: 'left',
        }}
        className="h-full rounded-full bg-brand"
      />
    </div>
  );
}

export function SkillsSection({
  categories,
}: {
  categories: SkillCategory[];
}) {
  const activeCategories = categories.filter(
    (category) => category.skills.length > 0
  );
  const [selectedStackId, setSelectedStackId] = useState<string>('all');

  const visibleCategories =
    selectedStackId === 'all'
      ? activeCategories
      : activeCategories.filter((c) => c.id === selectedStackId);

  return (
    <section
      id="skills"
      className="py-20 lg:py-24 border-b border-line bg-canvas theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-brand">
              Technical Skills
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
              Practical engineering skills and learning roadmap
            </h2>
          </div>
          <p className="text-sm text-ink-muted max-w-md leading-relaxed">
            Percentages reflect current learning progress and hands-on
            implementation across Connect Campus, AlertXBand, AURA AI Agent,
            and this portfolio.
          </p>
        </div>

        {/* Interactive Stack Filter Chips */}
        <div
          role="group"
          aria-label="Filter skills by stack category"
          className="flex flex-wrap items-center gap-2 mb-10"
        >
          <button
            type="button"
            onClick={() => setSelectedStackId('all')}
            className={`px-3.5 py-1.5 rounded-[10px] text-xs font-semibold border transition-all duration-150 whitespace-nowrap shrink-0 ${
              selectedStackId === 'all'
                ? 'bg-brand text-white border-brand shadow-xs'
                : 'bg-surface text-ink-muted border-line hover:border-brand hover:text-ink'
            }`}
          >
            All Stacks
          </button>
          {activeCategories.map((cat) => {
            const active = selectedStackId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedStackId((prev) => (prev === cat.id ? 'all' : cat.id))
                }
                className={`px-3.5 py-1.5 rounded-[10px] text-xs font-semibold border transition-all duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-brand text-white border-brand shadow-xs'
                    : 'bg-surface text-ink-muted border-line hover:border-brand hover:text-ink'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* Part 1: Currently Using */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-line">
            <h3 className="font-display text-xl font-semibold text-ink">
              Currently Using
            </h3>
            <p className="text-xs text-ink-muted">
              Technologies verified in completed projects · Measured as learning progress
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleCategories.map((category) => (
              <div
                key={category.id}
                data-testid={`skill-category-${category.id}`}
                className="surface-card surface-card-interactive rounded-2xl p-6 flex flex-col gap-5"
              >
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-soft-border)] flex items-center justify-center shrink-0">
                      <CategoryIcon id={category.id} />
                    </div>
                    <h4 className="font-display text-lg font-semibold text-ink leading-snug">
                      {category.title}
                    </h4>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {category.description}
                  </p>
                </div>

                {/* Skill Highlight Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {category.skills.map((skill) => (
                    <span
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-line bg-canvas dark:bg-surface text-xs font-medium text-ink"
                    >
                      <span>{skill.name}</span>
                      <span className="font-mono text-[11px] font-semibold text-brand tabular-nums">
                        {Math.max(0, Math.min(100, skill.progressPct))}%
                      </span>
                    </span>
                  ))}
                </div>

                <ul className="space-y-4 pt-2 border-t border-line">
                  {category.skills.map((skill, skillIdx) => {
                    const pct = Math.max(0, Math.min(100, skill.progressPct));

                    return (
                      <li key={skill.name} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-semibold text-ink">
                            {skill.name}
                          </span>
                          <span className="text-xs font-semibold text-brand tabular-nums shrink-0">
                            {pct}%
                          </span>
                        </div>

                        <SkillProgressBar
                          name={skill.name}
                          percentage={pct}
                          delay={skillIdx * 0.05}
                        />

                        {skill.projectContext && (
                          <p className="text-[11px] text-ink-muted leading-snug">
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
      </div>
    </section>
  );
}
