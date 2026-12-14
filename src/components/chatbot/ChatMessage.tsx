import React, { useState } from 'react';
import { ArrowUpRight, Bot, Check, Copy, ExternalLink } from 'lucide-react';
import type { ChatbotActionLink } from '../../data/chatbotKnowledge';
import { sanitizeExternalUrl } from '../../utils/contactValidation';
import type { ChatMessageItem } from './types';

interface ChatMessageProps {
  message: ChatMessageItem;
  onTriggerAction: (link: ChatbotActionLink) => void;
}

function getValidatedHref(link: ChatbotActionLink): string | null {
  if (link.kind === 'external') {
    const safe = sanitizeExternalUrl(link.target);
    return safe === '#' ? null : safe;
  }
  if (link.kind === 'local') {
    return link.target.startsWith('/assets/') && !link.target.includes('..')
      ? link.target
      : null;
  }
  return null;
}

export function ChatMessage({ message, onTriggerAction }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.sender === 'user';

  const handleCopy = () => {
    const parts = [
      ...message.paragraphs,
      ...(message.bullets?.map((b) => `• ${b}`) ?? []),
    ];
    const plainText = parts.join('\n\n');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(plainText).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (isUser) {
    return (
      <div
        className="flex flex-col items-end gap-1"
        data-testid="chatbot-message-user"
      >
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand text-white px-4 py-2.5 text-sm leading-relaxed shadow-xs">
          {message.paragraphs.map((line, i) => (
            <p key={i} className="break-words">
              {line}
            </p>
          ))}
        </div>
        <span className="text-[11px] text-ink-muted tabular-nums px-1">
          {message.timestamp}
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex items-start gap-2.5"
      data-testid={message.isWelcome ? 'chatbot-welcome-message' : 'chatbot-message-assistant'}
    >
      <div
        className="w-7 h-7 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] flex items-center justify-center text-brand shrink-0 mt-0.5"
        aria-hidden="true"
      >
        <Bot className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="rounded-2xl rounded-tl-sm border border-line bg-surface px-4 py-3 text-sm text-ink space-y-2.5">
          {message.paragraphs.map((paragraph, idx) => (
            <p key={idx} className="leading-relaxed break-words text-ink">
              {paragraph}
            </p>
          ))}

          {message.bullets && message.bullets.length > 0 && (
            <ul className="space-y-1.5 pt-0.5 text-xs sm:text-[13px] text-ink-muted">
              {message.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-brand font-bold select-none" aria-hidden="true">
                    ·
                  </span>
                  <span className="break-words">{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {message.links && message.links.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line">
              {message.links.map((link) => {
                const externalHref = getValidatedHref(link);
                if (externalHref) {
                  return (
                    <a
                      key={`${link.label}-${link.target}`}
                      href={externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-canvas hover:border-brand hover:text-brand text-xs font-medium text-ink transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  );
                }

                return (
                  <button
                    key={`${link.label}-${link.target}`}
                    type="button"
                    onClick={() => onTriggerAction(link)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-canvas hover:border-brand hover:text-brand text-xs font-medium text-ink transition-colors cursor-pointer"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 text-brand" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] text-ink-muted tabular-nums">
            {message.timestamp}
          </span>
          {!message.isWelcome && (
            <button
              type="button"
              onClick={handleCopy}
              data-testid="chatbot-copy-response"
              aria-label="Copy assistant response"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-brand transition-colors py-0.5 px-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-success" aria-hidden="true" />
                  <span className="text-[#15803D] dark:text-[#22C55E]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
