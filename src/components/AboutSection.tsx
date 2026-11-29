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
      className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              About Me
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Engineering systems from first principles to shipped products
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
              {profile.aboutIntro}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="pt-5 border-t border-slate-200 dark:border-zinc-800 space-y-2.5"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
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
