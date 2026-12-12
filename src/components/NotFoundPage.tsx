import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage({ onBackHome }: { onBackHome: () => void }) {
  return (
    <main className="min-h-[75vh] flex items-center justify-center px-5 py-24 bg-canvas theme-transition">
      <div className="max-w-md text-center space-y-5">
        <p className="font-mono text-sm font-semibold text-brand tabular-nums">
          404 · Page Not Found
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          This route does not exist
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          The page you requested may have moved or is not part of this portfolio.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Portfolio</span>
        </button>
      </div>
    </main>
  );
}
