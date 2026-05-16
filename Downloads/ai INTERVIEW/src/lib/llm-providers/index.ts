import { LocalBrainProvider } from '@/lib/llm-providers/local';

export function getBrainProvider() {
  return new LocalBrainProvider();
}
