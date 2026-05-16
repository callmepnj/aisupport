import fs from 'node:fs/promises';
import path from 'node:path';

import { createLocalEmbedding } from '@/lib/embedding';
import { parseRagMarkdownFile } from '@/lib/rag/parser';
import { loadRagMarkdownSources } from '@/lib/rag/source-loader';
import type {
  RagAccuracyTestCase,
  RagIngestionPageResult,
  RagIngestionReport,
  RagPageRecord,
} from '@/types';

export interface IngestedRagCorpus {
  pages: RagPageRecord[];
  report: RagIngestionReport;
  testCases: RagAccuracyTestCase[];
}

function missingMetadataForPage(page: RagPageRecord): string[] {
  const missing: string[] = [];
  if (!page.metadata.domain) missing.push('domain');
  if (!page.metadata.intent) missing.push('intent');
  if (!page.metadata.product) missing.push('product');
  if (!page.metadata.freshnessDate) missing.push('freshnessDate');
  if (page.metadata.retrievalTags.length === 0) missing.push('retrievalTags');
  if (!page.canonicalKnowledge) missing.push('canonicalKnowledge');
  return missing;
}

function buildSyntheticAccuracyTests(pages: RagPageRecord[]): RagAccuracyTestCase[] {
  return pages.slice(0, 100).map((page) => ({
    id: `test:${page.pageKey}`,
    title: page.title,
    query: page.retrievalExamples[0] || `Explain ${page.title} for AuraMeet AI`,
    expectedPageKey: page.pageKey,
    sourceFile: page.sourceFile,
  }));
}

export async function ingestRagKnowledgeBase(): Promise<IngestedRagCorpus> {
  const sources = await loadRagMarkdownSources();
  const pages: RagPageRecord[] = [];
  const pageResults: RagIngestionPageResult[] = [];
  const files: RagIngestionReport['files'] = [];
  const seenPageIds = new Map<string, number>();

  for (const source of sources) {
    const parsed = parseRagMarkdownFile(source.fileName, source.content);
    files.push({
      fileName: parsed.source.fileName,
      title: parsed.source.title,
      totalPages: parsed.pages.length,
      processedPages: parsed.pages.length,
    });

    for (const page of parsed.pages) {
      pages.push(page);
      seenPageIds.set(page.pageId, (seenPageIds.get(page.pageId) || 0) + 1);
      const missingMetadata = missingMetadataForPage(page);
      const embedding = createLocalEmbedding(page.keywordText);

      pageResults.push({
        pageKey: page.pageKey,
        pageId: page.pageId,
        title: page.title,
        embedded: embedding.vector.length > 0,
        missingMetadata,
        keywordIndexed: Boolean(page.keywordText),
        vectorIndexed: embedding.vector.length > 0,
      });
    }
  }

  const duplicatePageIds = [...seenPageIds.entries()]
    .filter(([, count]) => count > 1)
    .map(([pageId]) => pageId);

  const missingMetadata = Object.fromEntries(
    pageResults.filter((page) => page.missingMetadata.length > 0).map((page) => [page.pageKey, page.missingMetadata])
  );

  const report: RagIngestionReport = {
    totalFilesProcessed: files.length,
    totalPagesFound: pageResults.length,
    totalChunksEmbedded: pageResults.filter((page) => page.embedded).length,
    failedPages: pageResults.filter((page) => page.error).map((page) => page.pageKey),
    duplicatePageIds,
    missingMetadata,
    embeddingStatus: pageResults.every((page) => page.embedded) ? 'ready' : 'partial',
    keywordIndexStatus: pageResults.every((page) => page.keywordIndexed) ? 'ready' : 'partial',
    vectorIndexStatus: pageResults.every((page) => page.vectorIndexed) ? 'ready' : 'partial',
    files,
    pages: pageResults,
  };

  return {
    pages,
    report,
    testCases: buildSyntheticAccuracyTests(pages),
  };
}

export async function persistRagArtifacts(corpus: IngestedRagCorpus): Promise<void> {
  const outputDir = path.join(process.cwd(), 'data', 'generated');
  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(path.join(outputDir, 'rag-report.json'), JSON.stringify(corpus.report, null, 2));
  await fs.writeFile(path.join(outputDir, 'rag-pages.json'), JSON.stringify(corpus.pages, null, 2));
  await fs.writeFile(path.join(outputDir, 'rag-test-cases.json'), JSON.stringify(corpus.testCases, null, 2));
}
