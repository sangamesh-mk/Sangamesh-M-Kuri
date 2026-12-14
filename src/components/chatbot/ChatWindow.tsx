import React, { useEffect, useRef } from 'react';
import { Bot } from 'lucide-react';
import {
  CHATBOT_IDENTITY,
  STARTER_SUGGESTED_QUESTIONS,
  type ChatbotActionLink,
} from '../../data/chatbotKnowledge';
import { ChatHeader } from './ChatHeader';
import { ChatInput } from './ChatInput';
import { ChatMessage } from './ChatMessage';
import { QuickQuestions } from './QuickQuestions';
import type { ChatMessageItem } from './types';

interface ChatWindowProps {
  messages: ChatMessageItem[];
  isTyping: boolean;
  isExpanded: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onToggleExpand: () => void;
  onClear: () => void;
  onClose: () => void;
  onSendQuestion: (question: string) => void;
  onTriggerAction: (link: ChatbotActionLink) => void;
}

export function ChatWindow({
  messages,
  isTyping,
  isExpanded,
  inputRef,
  onToggleExpand,
  onClear,
  onClose,
  onSendQuestion,
  onTriggerAction,
}: ChatWindowProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isTyping]);

  const hasConversation = messages.some((m) => m.sender === 'user');
  const lastAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.sender === 'assistant');

  const suggestions =
    hasConversation && lastAssistantMsg?.followUps?.length
      ? lastAssistantMsg.followUps
      : STARTER_SUGGESTED_QUESTIONS;

  const suggestionsLabel = hasConversation
    ? 'Suggested follow-ups'
    : 'Suggested questions';

  return (
    <section
      role="dialog"
      aria-label="Portfolio Assistant chat window"
      data-testid="chatbot-window"
      className={`fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas text-ink shadow-2xl theme-transition inset-x-2 bottom-2 top-16 sm:top-auto sm:inset-auto sm:bottom-22 sm:right-5 ${
        isExpanded
          ? 'sm:w-[min(560px,calc(100vw-2.5rem))] sm:h-[min(700px,calc(100vh-7rem))]'
          : 'sm:w-[390px] lg:w-[410px] sm:h-[580px] sm:max-h-[calc(100vh-7rem)]'
      }`}
    >
      <ChatHeader
        isExpanded={isExpanded}
        hasConversation={hasConversation}
        onToggleExpand={onToggleExpand}
        onClear={onClear}
        onClose={onClose}
      />

      {/* Scrollable Chat History */}
      <div
        ref={scrollContainerRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4 bg-canvas"
      >
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            onTriggerAction={onTriggerAction}
          />
        ))}

        {isTyping && (
          <div
            className="flex items-center gap-2.5"
            aria-label="Portfolio Assistant is preparing a response"
            data-testid="chatbot-typing"
          >
            <div
              className="w-7 h-7 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] flex items-center justify-center text-brand shrink-0"
              aria-hidden="true"
            >
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line bg-surface px-3.5 py-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand chatbot-typing-dot [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand chatbot-typing-dot [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand chatbot-typing-dot [animation-delay:300ms]" />
            </div>
          </div>
        )}

        {!isTyping && (
          <div className="pt-1">
            <QuickQuestions
              questions={suggestions}
              label={suggestionsLabel}
              onSelect={onSendQuestion}
              disabled={isTyping}
            />
          </div>
        )}
      </div>

      <ChatInput
        inputRef={inputRef}
        disabled={isTyping}
        onSend={onSendQuestion}
      />

      {/* Footer */}
      <div className="px-4 py-2 border-t border-line bg-surface text-center shrink-0">
        <p className="text-[11px] font-medium text-ink-muted">
          {CHATBOT_IDENTITY.footerText}
        </p>
      </div>
    </section>
  );
}
