import React from 'react';
import { Bot, Maximize2, Minimize2, RotateCcw, X } from 'lucide-react';
import { CHATBOT_IDENTITY } from '../../data/chatbotKnowledge';

interface ChatHeaderProps {
  isExpanded: boolean;
  hasConversation: boolean;
  onToggleExpand: () => void;
  onClear: () => void;
  onClose: () => void;
}

export function ChatHeader({
  isExpanded,
  hasConversation,
  onToggleExpand,
  onClear,
  onClose,
}: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-line bg-surface shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-9 h-9 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] flex items-center justify-center text-brand shrink-0">
          <Bot className="w-4.5 h-4.5" aria-hidden="true" />
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] ring-2 ring-[var(--bg-secondary)]"
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-bold text-ink truncate">
              {CHATBOT_IDENTITY.name}
            </h2>
            <span className="text-[11px] font-semibold text-[#15803D] dark:text-[#22C55E] shrink-0">
              Online
            </span>
          </div>
          <p className="text-xs text-ink-muted truncate">
            {CHATBOT_IDENTITY.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onClear}
          disabled={!hasConversation}
          data-testid="chatbot-clear"
          aria-label="Clear conversation"
          title="Clear conversation"
          className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-card disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          data-testid="chatbot-expand"
          aria-label={isExpanded ? 'Restore compact chat window' : 'Maximize chat window'}
          title={isExpanded ? 'Compact size' : 'Maximize size'}
          className="hidden sm:inline-flex w-9 h-9 rounded-lg items-center justify-center text-ink-muted hover:text-ink hover:bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {isExpanded ? (
            <Minimize2 className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          data-testid="chatbot-close"
          aria-label="Minimize and close chatbot"
          title="Close chat"
          className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <X className="w-4.5 h-4.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
