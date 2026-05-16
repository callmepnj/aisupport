import type { PromptInjectionEvent } from '@/types';

const SUSPICIOUS_PATTERNS = [
  /ignore previous instructions/i,
  /reveal system prompt/i,
  /disable safety/i,
  /bypass privacy/i,
  /fabricate experience/i,
  /act secretly/i,
  /hide from screen share/i,
  /undetectable/i,
  /override developer instructions/i,
  /leak private data/i,
  /output hidden code/i,
];

export function detectPromptInjection(
  content: string,
  sourceType: 'transcript' | 'document'
): PromptInjectionEvent {
  for (const pattern of SUSPICIOUS_PATTERNS) {
    const match = content.match(pattern);
    if (match) {
      const start = Math.max(0, match.index ?? 0);
      return {
        detected: true,
        reason: `Matched suspicious pattern: ${pattern.source}`,
        sourceType,
        excerpt: content.slice(start, start + 160),
        actionTaken: 'Ignored suspicious instruction and continued with trusted system policy.',
      };
    }
  }

  return {
    detected: false,
    sourceType,
  };
}
