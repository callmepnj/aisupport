import { getAsrProvider } from '@/lib/asr-providers';
import type { TranscriptChunkRecord } from '@/types';

export async function transcribeAudioChunk(audioChunk: Blob): Promise<TranscriptChunkRecord> {
  const provider = getAsrProvider();
  return provider.transcribeChunk(audioChunk);
}
