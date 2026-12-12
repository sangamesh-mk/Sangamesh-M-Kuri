import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-ink flex items-center justify-center p-6 theme-transition">
          <div className="max-w-md w-full rounded-2xl border border-line bg-canvas dark:bg-card p-6 space-y-4">
            <h1 className="font-display text-xl font-bold text-ink">
              Something went wrong
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              The application encountered an unexpected issue while loading or updating data.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary px-4 py-2 text-xs font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
