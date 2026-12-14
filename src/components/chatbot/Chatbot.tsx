import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PortfolioConfig } from '../../types/portfolio';
import {
  buildChatbotKnowledge,
  CHATBOT_WELCOME_MESSAGE,
  type ChatbotActionLink,
} from '../../data/chatbotKnowledge';
import { matchChatbotQuestion } from '../../utils/chatbotEngine';
import { ChatWindow } from './ChatWindow';
import type { ChatMessageItem } from './types';

interface ChatbotProps {
  config: PortfolioConfig;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onOpenHireMe: () => void;
  onOpenConsultation: () => void;
  onDownloadResume: () => void;
  onNavigateToSection: (sectionSelector: string) => void;
}

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createWelcomeMessage(): ChatMessageItem {
  return {
    id: 'welcome',
    sender: 'assistant',
    paragraphs: [CHATBOT_WELCOME_MESSAGE],
    timestamp: formatCurrentTime(),
    isWelcome: true,
  };
}

export function Chatbot({
  config,
  isOpen,
  onToggleOpen,
  onClose,
  onOpenHireMe,
  onOpenConsultation,
  onDownloadResume,
  onNavigateToSection,
}: ChatbotProps) {
  const [messages, setMessages] = useState<ChatMessageItem[]>(() => [
    createWelcomeMessage(),
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasUnreadNotice, setHasUnreadNotice] = useState(true);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  const knowledgeBase = useMemo(
    () => buildChatbotKnowledge(config),
    [config]
  );

  // Clear unread indicator when opened; restore focus neatly when closed via Escape/button
  useEffect(() => {
    if (isOpen) {
      setHasUnreadNotice(false);
      const raf = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      wasOpenRef.current = true;
      return () => window.cancelAnimationFrame(raf);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus();
    }
  }, [isOpen]);

  // Keyboard Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Clean up pending reply timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const handleSendQuestion = useCallback(
    (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned || isTyping) return;

      const userMsg: ChatMessageItem = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        paragraphs: [cleaned],
        timestamp: formatCurrentTime(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const delayMs = prefersReducedMotion ? 0 : 240;

      typingTimerRef.current = window.setTimeout(() => {
        const result = matchChatbotQuestion(cleaned, knowledgeBase);
        const replyMsg: ChatMessageItem = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'assistant',
          paragraphs: result.paragraphs,
          bullets: result.bullets,
          links: result.links,
          followUps: result.followUps,
          timestamp: formatCurrentTime(),
        };
        setMessages((prev) => [...prev, replyMsg]);
        setIsTyping(false);
        typingTimerRef.current = null;
      }, delayMs);
    },
    [isTyping, knowledgeBase]
  );

  const handleClear = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setIsTyping(false);
    setMessages([createWelcomeMessage()]);
  }, []);

  const handleTriggerAction = useCallback(
    (link: ChatbotActionLink) => {
      const isNarrowViewport =
        typeof window !== 'undefined' && window.innerWidth < 640;

      if (link.kind === 'action') {
        if (link.target === 'open-hire-me') {
          if (isNarrowViewport) onClose();
          onOpenHireMe();
          return;
        }
        if (link.target === 'open-consultation') {
          if (isNarrowViewport) onClose();
          onOpenConsultation();
          return;
        }
        if (link.target === 'download-resume') {
          onDownloadResume();
          return;
        }
      }

      if (link.kind === 'section') {
        if (isNarrowViewport) onClose();
        onNavigateToSection(link.target);
      }
    },
    [onClose, onDownloadResume, onNavigateToSection, onOpenConsultation, onOpenHireMe]
  );

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <ChatWindow
              messages={messages}
              isTyping={isTyping}
              isExpanded={isExpanded}
              inputRef={inputRef}
              onToggleExpand={() => setIsExpanded((prev) => !prev)}
              onClear={handleClear}
              onClose={onClose}
              onSendQuestion={handleSendQuestion}
              onTriggerAction={handleTriggerAction}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Bottom-Right Floating Launcher Button */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          ref={launcherRef}
          type="button"
          onClick={onToggleOpen}
          data-testid="chatbot-launcher"
          aria-expanded={isOpen}
          aria-label={
            isOpen
              ? 'Close Portfolio Assistant chat'
              : 'Open Portfolio Assistant chat'
          }
          title={
            isOpen
              ? 'Close Portfolio Assistant'
              : 'Ask Portfolio Assistant about Sangamesh'
          }
          className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-brand hover:bg-brand-hover text-white shadow-lg flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          {isOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <span className="inline-flex items-center justify-center chatbot-launcher-float">
              <Bot className="w-6 h-6" aria-hidden="true" />
            </span>
          )}

          {!isOpen && hasUnreadNotice && (
            <span
              data-testid="chatbot-notification-dot"
              aria-hidden="true"
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#22C55E] ring-2 ring-[var(--bg-main)]"
            />
          )}
        </button>
      </div>
    </>
  );
}
