import type { BrainInput, BrainSuggestion } from '@/types';

export interface BrainLlmProvider {
  readonly name: string;
  generate(input: BrainInput): Promise<BrainSuggestion>;
}
