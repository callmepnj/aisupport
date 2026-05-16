import { NextResponse } from 'next/server';

import { ingestRagKnowledgeBase, persistRagArtifacts } from '@/lib/rag';

export async function POST() {
  const corpus = await ingestRagKnowledgeBase();
  await persistRagArtifacts(corpus);
  return NextResponse.json({
    success: true,
    data: corpus.report,
  });
}
