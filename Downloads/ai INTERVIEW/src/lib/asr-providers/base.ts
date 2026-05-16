import type { TranscriptChunkRecord } from '@/types';

export interface StreamingAsrProvider {
  readonly name: string;
  transcribeChunk(audioChunk: Blob): Promise<TranscriptChunkRecord>;
}
