import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage({ onBackHome }: { onBackHome: () => void }) {
  return (
    <main className="min-h-[75vh] flex items-center justify-center px-5 py-24">
      <div className="max-w-md text-center space-y-5">
        <p className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
          404 · Page Not Found
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
          This route does not exist
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          The page you requested may have moved or is not part of this portfolio.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Portfolio</span>
        </button>
      </div>
    </main>
  );
}
