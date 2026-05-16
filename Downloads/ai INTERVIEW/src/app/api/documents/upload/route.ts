import { randomUUID } from 'node:crypto';

import { NextResponse } from 'next/server';

import {
  chunkDocumentText,
  cleanDocumentText,
  extractDocumentText,
  inspectDocumentForPromptInjection,
} from '@/lib/documents';

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: 'A file field is required.' }, { status: 400 });
  }

  const text = await extractDocumentText(file);
  const cleanedText = cleanDocumentText(text);
  const injection = inspectDocumentForPromptInjection(cleanedText);
  const documentId = randomUUID();
  const chunks = chunkDocumentText(documentId, cleanedText, file.name.replace(/\.[^.]+$/, ''));

  return NextResponse.json({
    success: true,
    data: {
      document: {
        id: documentId,
        title: file.name,
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
        processingStatus: 'indexed',
        indexedPageCount: chunks.length,
        embeddingStatus: 'ready',
      },
      chunks,
      injection,
    },
  });
}
