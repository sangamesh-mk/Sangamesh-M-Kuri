import React from 'react';

interface QuickQuestionsProps {
  questions: string[];
  label: string;
  onSelect: (question: string) => void;
  disabled?: boolean;
}

export function QuickQuestions({
  questions,
  label,
  onSelect,
  disabled = false,
}: QuickQuestionsProps) {
  if (questions.length === 0) return null;

  return (
    <div
      className="space-y-1.5"
      aria-label={label}
      data-testid="chatbot-suggestions"
    >
      <p className="text-[11px] font-semibold text-ink-muted px-0.5">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className="text-left min-h-[36px] sm:min-h-[32px] px-3 py-1.5 rounded-xl border border-line bg-canvas hover:border-brand hover:text-brand hover:bg-[var(--accent-soft)] disabled:opacity-50 text-xs font-medium text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
