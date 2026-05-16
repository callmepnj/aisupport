import { getLlmModel, getLlmProvider } from '@/lib/env';
import { evaluateSuggestion, shouldRegenerateSuggestion } from '@/lib/brain/quality';
import type { BrainInput, BrainSuggestion } from '@/types';

function summarizeCurrentMoment(input: BrainInput): string {
  const latestTranscript = input.transcriptWindow.slice(-3).map((chunk) => chunk.text).join(' ');
  if (!latestTranscript) {
    return 'The conversation context is still forming and needs one more concrete detail.';
  }

  return latestTranscript.length > 180
    ? `${latestTranscript.slice(0, 177).trim()}...`
    : latestTranscript;
}

function topContextFact(input: BrainInput): string | undefined {
  return input.retrievedContext[0]?.excerpt || input.uploadedDocuments[0]?.excerpt;
}

function calculateConfidence(input: BrainInput, hasCareful: boolean): number {
  let confidence = 55;
  if (input.transcriptWindow.length >= 2) confidence += 10;
  if (input.retrievedContext.length >= 2) confidence += 15;
  if (input.savedAnswers.length > 0) confidence += 5;
  if (input.memoryItems.length > 0) confidence += 5;
  if (input.knowledgeGraph.length > 0) confidence += 5;
  if (hasCareful) confidence -= 15;
  return Math.max(25, Math.min(98, confidence));
}

function buildHeuristicSuggestion(input: BrainInput): BrainSuggestion {
  const moment = summarizeCurrentMoment(input);
  const contextFact = topContextFact(input);
  const careful = contextFact
    ? undefined
    : 'Confidence is low. Clarify before answering.';
  const confidence = calculateConfidence(input, Boolean(careful));

  return {
    currentMoment: moment,
    suggestedDirection: contextFact
      ? 'Answer directly, anchor one point in confirmed context, and avoid adding anything you cannot support.'
      : 'Slow down, confirm the missing detail, and answer only the part you can support with certainty.',
    talkingPoints: contextFact
      ? [
          `Lead with the clearest verified point: ${contextFact.slice(0, 100)}.`,
          'Keep the answer short enough to say naturally in one breath.',
          'Close with one clarifying question if the request is still ambiguous.',
        ]
      : [
          'Name the part you do understand.',
          'Ask for the missing requirement, timeline, or success metric.',
          'Avoid claiming experience or facts that are not grounded in your documents.',
        ],
    examplePhrase: contextFact
      ? 'Based on what we have so far, the clearest answer is this, and I can expand on the exact detail you need.'
      : 'I want to answer that accurately, so let me confirm one detail before I go further.',
    smartFollowUp: contextFact
      ? 'Which part matters most for you right now so I can answer it precisely?'
      : 'Could you clarify the exact requirement or constraint you want me to address?',
    careful,
    confidence,
  };
}

export function generateBrainSuggestion(input: BrainInput): {
  provider: string;
  model: string;
  suggestion: BrainSuggestion;
  regenerated: boolean;
} {
  const provider = getLlmProvider();
  const model = getLlmModel();
  let suggestion = buildHeuristicSuggestion(input);
  const quality = evaluateSuggestion(suggestion, input);
  let regenerated = false;

  if (shouldRegenerateSuggestion(suggestion, quality)) {
    regenerated = true;
    suggestion = {
      ...suggestion,
      suggestedDirection:
        'Give a shorter grounded answer, then ask one clarifying question if any factual gap remains.',
      talkingPoints: suggestion.talkingPoints.map((point) => point.replace(/^Lead with /, 'Use ')),
      confidence: Math.max(30, suggestion.confidence - 8),
      careful: suggestion.careful || 'Confidence is low. Clarify before answering.',
    };
  }

  return {
    provider,
    model,
    suggestion,
    regenerated,
  };
}
