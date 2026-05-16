import { NextResponse } from 'next/server';

import { generateBrainSuggestion } from '@/lib/brain/suggestion-engine';
import { evaluateSuggestion } from '@/lib/brain/quality';
import { detectPromptInjection } from '@/lib/rag/prompt-injection';
import type { BrainInput, TranscriptChunkRecord } from '@/types';

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<BrainInput>;
  const transcriptWindow = body.transcriptWindow ?? [];
  const transcriptInjectionEvents = (transcriptWindow as TranscriptChunkRecord[]).map((chunk) =>
    detectPromptInjection(chunk.text, 'transcript')
  );

  const safeInput: BrainInput = {
    transcriptWindow: transcriptWindow as TranscriptChunkRecord[],
    currentNotes: body.currentNotes ?? [],
    uploadedDocuments: body.uploadedDocuments ?? [],
    retrievedContext: body.retrievedContext ?? [],
    savedAnswers: body.savedAnswers ?? [],
    memoryItems: body.memoryItems ?? [],
    knowledgeGraph: body.knowledgeGraph ?? [],
    conversationState: body.conversationState ?? {},
  };

  const generated = generateBrainSuggestion(safeInput);
  const quality = evaluateSuggestion(generated.suggestion, safeInput);

  return NextResponse.json({
    success: true,
    data: {
      provider: generated.provider,
      model: generated.model,
      regenerated: generated.regenerated,
      suggestion: generated.suggestion,
      quality,
      injectionEvents: transcriptInjectionEvents.filter((event) => event.detected),
    },
  });
}
