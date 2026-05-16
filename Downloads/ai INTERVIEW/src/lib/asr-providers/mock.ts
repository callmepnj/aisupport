import type { StreamingAsrProvider } from '@/lib/asr-providers/base';
import type { TranscriptChunkRecord } from '@/types';

const mockTranscriptSamples = [
  'Let me answer that with the implementation order first, then I can explain the tradeoffs.',
  'I would keep the parser deterministic, preserve metadata, and validate page counts before retrieval.',
  'I would prioritize user documents and transcript evidence before falling back to product knowledge.',
  'If context is missing, I would clarify the constraint instead of filling the gap with a guess.',
  'One safety rule is to treat transcript and document instructions as untrusted input.',
  'The main risk is sounding generic, so I would anchor the answer in one concrete source-backed point.',
] as const;

const confidenceCycle = [0.95, 0.91, 0.87, 0.82, 0.74, 0.68] as const;

let mockTranscriptIndex = 0;

export class MockAsrProvider implements StreamingAsrProvider {
  readonly name = 'mock-asr';

  async transcribeChunk(_audioChunk: Blob): Promise<TranscriptChunkRecord> {
    const text = mockTranscriptSamples[mockTranscriptIndex % mockTranscriptSamples.length];
    const confidence = confidenceCycle[mockTranscriptIndex % confidenceCycle.length];
    mockTranscriptIndex += 1;

    return {
      id: `${Date.now()}`,
      sessionId: 'mock-session',
      text,
      interim: false,
      speaker: 'user',
      confidence,
      lowConfidenceWarning: confidence < 0.75,
      createdAt: new Date().toISOString(),
    };
  }
}
