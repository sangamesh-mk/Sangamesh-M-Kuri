import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  disabled?: boolean;
  onSend: (text: string) => void;
}

export function ChatInput({ inputRef, disabled = false, onSend }: ChatInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  const canSend = value.trim().length > 0 && !disabled;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 px-3.5 py-3 border-t border-line bg-canvas shrink-0"
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask about skills, projects, pricing..."
        aria-label="Ask a question about Sangamesh"
        data-testid="chatbot-input"
        maxLength={300}
        className="input-token flex-1 min-w-0 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-xl text-sm"
      />
      <button
        type="submit"
        disabled={!canSend}
        data-testid="chatbot-send"
        aria-label="Send message"
        className="btn-primary min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] px-3 inline-flex items-center justify-center disabled:opacity-45 disabled:pointer-events-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
      </button>
    </form>
  );
}
