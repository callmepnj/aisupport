import { NextResponse } from 'next/server';

import { ingestRagKnowledgeBase } from '@/lib/rag';
import { hybridRetrieve } from '@/lib/rag/retrieval';
import type { RagAccuracyTestResult } from '@/types';

export async function GET() {
  const corpus = await ingestRagKnowledgeBase();
  const results: RagAccuracyTestResult[] = corpus.testCases.map((testCase) => {
    const retrieval = hybridRetrieve({
      query: testCase.query,
      ragPages: corpus.pages,
      limit: 4,
    });

    const retrievedPageKeys = retrieval.items.map((item) => item.id);
    const passed = retrievedPageKeys[0] === testCase.expectedPageKey;

    return {
      id: `result:${testCase.id}`,
      testCaseId: testCase.id,
      passed,
      score: passed ? 1 : 0.5,
      expectedPageKey: testCase.expectedPageKey,
      retrievedPageKeys,
      failureReason: passed ? undefined : 'Expected page was not the top retrieved result.',
      suggestedFix: passed ? undefined : 'Tighten retrieval tags or improve keyword weighting for this page.',
    };
  });

  return NextResponse.json({
    success: true,
    data: {
      total: results.length,
      passed: results.filter((result) => result.passed).length,
      failed: results.filter((result) => !result.passed).length,
      results,
    },
  });
}
