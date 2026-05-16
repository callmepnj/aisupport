import { NextResponse } from 'next/server';

import { ingestRagKnowledgeBase } from '@/lib/rag';
import { hybridRetrieve } from '@/lib/rag/retrieval';

export async function POST(request: Request) {
  const body = (await request.json()) as {
    query?: string;
    domain?: string;
    intent?: string;
  };

  if (!body.query?.trim()) {
    return NextResponse.json({ success: false, error: 'Query is required.' }, { status: 400 });
  }

  const corpus = await ingestRagKnowledgeBase();
  const results = hybridRetrieve({
    query: body.query,
    ragPages: corpus.pages,
    metadataFilters: {
      domain: body.domain,
      intent: body.intent,
    },
  });

  return NextResponse.json({
    success: true,
    data: results,
  });
}
