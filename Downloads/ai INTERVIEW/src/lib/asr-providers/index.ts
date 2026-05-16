import { MockAsrProvider } from '@/lib/asr-providers/mock';

export function getAsrProvider() {
  return new MockAsrProvider();
}
