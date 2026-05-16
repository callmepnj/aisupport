import crypto from 'node:crypto';

import { getEmbeddingsModel, getEmbeddingsProvider } from '@/lib/env';
import type { EmbeddingVector } from '@/types';

const DEFAULT_DIMENSIONS = 128;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function normalize(vector: number[]): number[] {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  if (!magnitude) {
    return vector;
  }
  return vector.map((value) => value / magnitude);
}

function bucketForToken(token: string, dimensions: number): number {
  const hash = crypto.createHash('sha256').update(token).digest();
  return hash.readUInt32BE(0) % dimensions;
}

export function createLocalEmbedding(text: string, dimensions = DEFAULT_DIMENSIONS): EmbeddingVector {
  const vector = new Array<number>(dimensions).fill(0);

  for (const token of tokenize(text)) {
    const bucket = bucketForToken(token, dimensions);
    vector[bucket] += 1;
  }

  return {
    provider: getEmbeddingsProvider(),
    model: getEmbeddingsModel(),
    dimensions,
    vector: normalize(vector),
  };
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) {
    return 0;
  }

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index];
    magA += a[index] * a[index];
    magB += b[index] * b[index];
  }

  if (!magA || !magB) {
    return 0;
  }

  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}
