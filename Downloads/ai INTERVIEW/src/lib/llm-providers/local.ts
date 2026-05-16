import { generateBrainSuggestion } from '@/lib/brain/suggestion-engine';
import type { BrainLlmProvider } from '@/lib/llm-providers/base';
import type { BrainInput, BrainSuggestion } from '@/types';

export class LocalBrainProvider implements BrainLlmProvider {
  readonly name = 'local-brain';

  async generate(input: BrainInput): Promise<BrainSuggestion> {
    return generateBrainSuggestion(input).suggestion;
  }
}
