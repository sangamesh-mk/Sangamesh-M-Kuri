import React from 'react';
import type { ProfileData } from '../types/portfolio';

export function AboutSection({ profile }: { profile: ProfileData }) {
  const pillars = [
    {
      index: '01.',
      title: 'Technical Interests',
      body: profile.aboutDetails.interests,
    },
    {
      index: '02.',
      title: 'Learning Philosophy',
      body: profile.aboutDetails.philosophy,
    },
    {
      index: '03.',
      title: 'Career Goals',
      body: profile.aboutDetails.goals,
    },
    {
      index: '04.',
      title: 'Building Real-World Solutions',
      body: profile.aboutDetails.passion,
    },
  ];

  return (
    <section
      id="about"
      className="py-20 lg:py-24 border-b border-line bg-surface theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-wider text-brand">
              About Me
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
              Engineering systems from first principles to shipped products
            </h2>
            <p className="text-base text-ink-muted leading-relaxed pt-2">
              {profile.aboutIntro}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="surface-card-elevated rounded-xl p-6 space-y-2.5"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {pillar.title}
                  </h3>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
