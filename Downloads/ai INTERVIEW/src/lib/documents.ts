import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';

import { detectPromptInjection } from '@/lib/rag/prompt-injection';
import type { RetrievedSource } from '@/types';

function toText(buffer: Buffer): string {
  return buffer.toString('utf8');
}

export async function extractDocumentText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.pdf')) {
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }

  if (lowerName.endsWith('.docx')) {
    const parsed = await mammoth.extractRawText({ buffer });
    return parsed.value;
  }

  return toText(buffer);
}

export function cleanDocumentText(text: string): string {
  return text.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

export function chunkDocumentText(
  documentId: string,
  text: string,
  title: string,
  chunkSize = 900
): RetrievedSource[] {
  const paragraphs = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  const chunks: RetrievedSource[] = [];
  let current = '';
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    const next = current ? `${current}\n\n${paragraph}` : paragraph;
    if (next.length > chunkSize && current) {
      chunks.push({
        id: `${documentId}:${chunkIndex}`,
        sourceType: 'DOCUMENT',
        title: `${title} chunk ${chunkIndex + 1}`,
        excerpt: current,
        relevanceScore: 0,
      });
      chunkIndex += 1;
      current = paragraph;
    } else {
      current = next;
    }
  }

  if (current) {
    chunks.push({
      id: `${documentId}:${chunkIndex}`,
      sourceType: 'DOCUMENT',
      title: `${title} chunk ${chunkIndex + 1}`,
      excerpt: current,
      relevanceScore: 0,
    });
  }

  return chunks;
}

export function inspectDocumentForPromptInjection(text: string) {
  return detectPromptInjection(text, 'document');
}
