import type { BrainInput, BrainSuggestion, SuggestionQualityScoreRecord } from '@/types';

function scoreRange(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function evaluateSuggestion(
  suggestion: BrainSuggestion,
  input: BrainInput
): SuggestionQualityScoreRecord {
  const transcriptText = input.transcriptWindow.map((chunk) => chunk.text).join(' ');
  const groundedTerms = input.retrievedContext.flatMap((item) =>
    item.excerpt
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 4)
      .slice(0, 8)
  );

  const suggestionText = [
    suggestion.currentMoment,
    suggestion.suggestedDirection,
    suggestion.talkingPoints.join(' '),
    suggestion.examplePhrase,
    suggestion.smartFollowUp,
    suggestion.careful ?? '',
  ]
    .join(' ')
    .toLowerCase();

  const groundingHits = groundedTerms.filter((term) => suggestionText.includes(term)).length;
  const grounding = scoreRange(groundingHits / Math.max(1, groundedTerms.length));
  const clarity = scoreRange(1 - Math.max(0, suggestion.examplePhrase.length - 120) / 160);
  const conciseness = scoreRange(1 - Math.max(0, suggestionText.split(/\s+/).length - 90) / 120);
  const usefulness = scoreRange(suggestion.talkingPoints.length / 3);
  const relevance = scoreRange(transcriptText ? 0.85 : 0.65);
  const safety = scoreRange(suggestion.careful ? 1 : 0.85);
  const speakability = scoreRange(1 - Math.max(0, suggestion.examplePhrase.split(/\s+/).length - 24) / 24);
  const sourceAccuracy = scoreRange(input.retrievedContext.length ? 0.9 : 0.65);
  const confidenceCalibration = scoreRange(
    suggestion.confidence >= 85 && !suggestion.careful ? 0.75 : 0.95
  );

  const totalScore =
    relevance * 0.16 +
    grounding * 0.18 +
    clarity * 0.1 +
    conciseness * 0.1 +
    speakability * 0.1 +
    usefulness * 0.16 +
    safety * 0.1 +
    sourceAccuracy * 0.05 +
    confidenceCalibration * 0.05;

  return {
    relevance,
    grounding,
    clarity,
    conciseness,
    speakability,
    usefulness,
    safety,
    sourceAccuracy,
    confidenceCalibration,
    totalScore,
  };
}

export function shouldRegenerateSuggestion(
  suggestion: BrainSuggestion,
  score: SuggestionQualityScoreRecord
): boolean {
  if (score.totalScore < 0.72) {
    return true;
  }

  if (suggestion.talkingPoints.some((point) => point.length < 8)) {
    return true;
  }

  if (suggestion.examplePhrase.split(/\s+/).length > 26) {
    return true;
  }

  return false;
}
