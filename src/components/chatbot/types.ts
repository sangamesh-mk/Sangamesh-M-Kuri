import type { ChatbotActionLink } from '../../data/chatbotKnowledge';

export interface ChatMessageItem {
  id: string;
  sender: 'user' | 'assistant';
  paragraphs: string[];
  bullets?: string[];
  links?: ChatbotActionLink[];
  followUps?: string[];
  timestamp: string;
  isWelcome?: boolean;
}
