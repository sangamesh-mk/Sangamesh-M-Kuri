import {
  CHATBOT_FALLBACK_MESSAGE,
  FALLBACK_SUGGESTIONS,
  type ChatbotActionLink,
  type KnowledgeEntry,
} from '../data/chatbotKnowledge';

export interface ChatbotMatchResult {
  matched: boolean;
  isAmbiguous: boolean;
  confidence: number;
  matchedEntryId: string | null;
  secondaryEntryId?: string | null;
  paragraphs: string[];
  bullets?: string[];
  followUps: string[];
  links?: ChatbotActionLink[];
}

const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'any',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'currently',
  'detail',
  'details',
  'do',
  'does',
  'explain',
  'for',
  'from',
  'give',
  'has',
  'have',
  'he',
  'her',
  'him',
  'his',
  'how',
  'i',
  'if',
  'in',
  'info',
  'information',
  'into',
  'is',
  'it',
  'its',
  'know',
  'kuri',
  'list',
  'm',
  'me',
  'more',
  'my',
  'of',
  'on',
  'or',
  'please',
  'sangamesh',
  'say',
  'share',
  'show',
  'some',
  'tell',
  'that',
  'the',
  'their',
  'them',
  'this',
  'to',
  'us',
  'what',
  'where',
  'which',
  'who',
  'will',
  'with',
  'would',
  'you',
  'your',
]);

const HIGH_SIGNAL_ENTITIES = new Set([
  'aura',
  'alertxband',
  'fruitiq',
  'clazio',
  'campus',
  'resume',
  'cv',
  'pricing',
  'price',
  'certifications',
  'certification',
  'certificates',
  'certificate',
  'internships',
  'internship',
  'hackathons',
  'hackathon',
  'education',
  'college',
  'university',
  'github',
  'linkedin',
  'instagram',
  'whatsapp',
  'leetcode',
  'hackerrank',
  'android',
  'consultation',
  'cgpa',
  'sgpa',
  'viat',
  'vtu',
]);

const SYNONYM_MAP: Record<string, string[]> = {
  bio: ['introduce', 'background', 'profile'],
  intro: ['introduce', 'background', 'profile'],
  himself: ['introduce', 'background'],
  stacks: ['stack', 'skills'],
  technologies: ['technology', 'skills'],
  coding: ['programming', 'skills', 'hackerrank', 'leetcode'],
  built: ['projects', 'builds'],
  created: ['projects', 'builds'],
  made: ['projects', 'builds'],
  repos: ['github', 'projects'],
  repository: ['github', 'projects'],
  repositories: ['github', 'projects'],
  cost: ['pricing', 'price'],
  costs: ['pricing', 'price'],
  fee: ['pricing', 'price'],
  fees: ['pricing', 'price'],
  charge: ['pricing', 'price'],
  charges: ['pricing', 'price'],
  rate: ['pricing', 'price'],
  rates: ['pricing', 'price'],
  quotation: ['pricing', 'quote'],
  freelancing: ['freelance', 'hire', 'available'],
  hire: ['available', 'freelance'],
  reach: ['contact', 'email'],
  mail: ['email', 'contact'],
  gmail: ['email', 'contact'],
  insta: ['instagram', 'contact'],
  wa: ['whatsapp', 'contact'],
  uni: ['university', 'education'],
  college: ['education'],
  degree: ['education'],
  studying: ['education'],
  study: ['education'],
  marks: ['cgpa', 'education'],
  grades: ['cgpa', 'education'],
  gpa: ['cgpa', 'education'],
  cv: ['resume'],
  certs: ['certifications'],
  blogs: ['blog', 'articles', 'writing'],
  articles: ['writing', 'blog'],
  mobile: ['android', 'flutter'],
};

const MIN_CONFIDENCE_THRESHOLD = 14;

export function normalizeChatbotInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/c\+\+/g, ' cpp ')
    .replace(/ui\/ux/g, ' ui ux ')
    .replace(/b\.tech/g, ' btech ')
    .replace(/b\s+tech/g, ' btech ')
    .replace(/₹\s*/g, '')
    .replace(/(\d),(\d)/g, '$1$2')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractSearchTokens(normalizedInput: string): string[] {
  if (!normalizedInput) return [];
  const rawTokens = normalizedInput.split(' ').filter(Boolean);
  const meaningfulTokens = rawTokens.filter((t) => !STOPWORDS.has(t));
  const expanded = new Set<string>(meaningfulTokens);

  for (const token of meaningfulTokens) {
    const synonyms = SYNONYM_MAP[token];
    if (synonyms) {
      for (const syn of synonyms) {
        expanded.add(syn);
      }
    }
  }

  return Array.from(expanded);
}

interface ScoredCandidate {
  entry: KnowledgeEntry;
  score: number;
  phraseMatched: boolean;
  directKeywordHits: number;
}

function scoreEntry(
  normalizedQuery: string,
  tokens: string[],
  entry: KnowledgeEntry
): ScoredCandidate {
  let score = 0;
  let phraseMatched = false;
  let directKeywordHits = 0;

  // 1. Exact phrase match
  for (const exact of entry.exactPhrases) {
    const normExact = normalizeChatbotInput(exact);
    if (!normExact) continue;
    if (normalizedQuery === normExact) {
      score += 120;
      phraseMatched = true;
      break;
    }
    if (normalizedQuery.includes(normExact) && normExact.length >= 6) {
      score += 60;
      phraseMatched = true;
    }
  }

  // 2. Multi-word phrase containment
  for (const phrase of entry.phrases) {
    const normPhrase = normalizeChatbotInput(phrase);
    if (!normPhrase) continue;
    if (normalizedQuery.includes(normPhrase)) {
      const bonus = Math.min(20, normPhrase.split(' ').length * 5);
      score += 36 + bonus;
      phraseMatched = true;
    }
  }

  // 3. Token keyword & synonym scoring
  const keywordSet = new Set(entry.keywords.map((k) => normalizeChatbotInput(k)));
  const matchedKeywords = new Set<string>();

  for (const token of tokens) {
    if (keywordSet.has(token) && !matchedKeywords.has(token)) {
      matchedKeywords.add(token);
      directKeywordHits += 1;
      score += HIGH_SIGNAL_ENTITIES.has(token) ? 24 : 16;
      continue;
    }

    if (token.length >= 5) {
      for (const kw of keywordSet) {
        if (
          kw.length >= 5 &&
          !matchedKeywords.has(kw) &&
          (token.startsWith(kw) || kw.startsWith(token))
        ) {
          matchedKeywords.add(kw);
          directKeywordHits += 1;
          score += HIGH_SIGNAL_ENTITIES.has(kw) ? 14 : 9;
          break;
        }
      }
    }
  }

  // Slightly reward direct multi-keyword synergy without letting noisy single words dominate
  if (directKeywordHits >= 2) {
    score += directKeywordHits * 3;
  }

  return { entry, score, phraseMatched, directKeywordHits };
}

function pickUniqueFollowUps(primary: string[], secondary: string[] = []): string[] {
  const seen = new Set<string>();
  const combined: string[] = [];
  for (const q of [...primary, ...secondary]) {
    if (!seen.has(q)) {
      seen.add(q);
      combined.push(q);
    }
    if (combined.length >= 4) break;
  }
  return combined;
}

export function matchChatbotQuestion(
  rawInput: string,
  knowledgeBase: KnowledgeEntry[]
): ChatbotMatchResult {
  const normalized = normalizeChatbotInput(rawInput);
  if (!normalized) {
    return {
      matched: false,
      isAmbiguous: false,
      confidence: 0,
      matchedEntryId: null,
      paragraphs: [CHATBOT_FALLBACK_MESSAGE],
      followUps: FALLBACK_SUGGESTIONS,
    };
  }

  const tokens = extractSearchTokens(normalized);

  // Guard: if the user only typed stopwords (and not an exact greeting/question phrase), fail fast unless an exact phrase exists
  const scored: ScoredCandidate[] = knowledgeBase
    .map((entry) => scoreEntry(normalized, tokens, entry))
    .filter((candidate) => candidate.score >= MIN_CONFIDENCE_THRESHOLD)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      matched: false,
      isAmbiguous: false,
      confidence: 0,
      matchedEntryId: null,
      paragraphs: [CHATBOT_FALLBACK_MESSAGE],
      followUps: FALLBACK_SUGGESTIONS,
    };
  }

  const best = scored[0];
  const second = scored[1];

  // Detect genuine multi-intent queries (e.g., "What are his skills and projects?")
  const isMultiIntent =
    Boolean(second) &&
    !best.phraseMatched &&
    best.score < 90 &&
    second.score >= 20 &&
    best.score - second.score <= 8 &&
    best.entry.category !== second.entry.category &&
    best.entry.category !== 'meta' &&
    second.entry.category !== 'meta';

  if (isMultiIntent && second) {
    const primaryFollowUp = best.entry.followUps[0] ?? `Tell me more about ${best.entry.title}.`;
    const secondaryLead =
      second.entry.exactPhrases[0]
        ? `${second.entry.exactPhrases[0].charAt(0).toUpperCase()}${second.entry.exactPhrases[0].slice(1)}?`
        : second.entry.followUps[0] ?? `Tell me about ${second.entry.title}.`;

    return {
      matched: true,
      isAmbiguous: true,
      confidence: best.score,
      matchedEntryId: best.entry.id,
      secondaryEntryId: second.entry.id,
      paragraphs: [
        `It looks like you asked about both "${best.entry.title}" and "${second.entry.title}". Here is what I have on ${best.entry.title} first:`,
        ...best.entry.answerParagraphs,
        `Would you also like to explore ${second.entry.title}? Select a quick suggestion below!`,
      ],
      bullets: best.entry.bullets,
      followUps: pickUniqueFollowUps(
        [secondaryLead, primaryFollowUp],
        second.entry.followUps
      ),
      links: best.entry.links,
    };
  }

  return {
    matched: true,
    isAmbiguous: false,
    confidence: best.score,
    matchedEntryId: best.entry.id,
    paragraphs: best.entry.answerParagraphs,
    bullets: best.entry.bullets,
    followUps: pickUniqueFollowUps(best.entry.followUps),
    links: best.entry.links,
  };
}
