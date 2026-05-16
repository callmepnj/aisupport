import { NextResponse } from 'next/server';

import { ingestRagKnowledgeBase } from '@/lib/rag';

export async function GET() {
  const corpus = await ingestRagKnowledgeBase();
  return NextResponse.json({
    success: true,
    data: corpus.report,
  });
}
