import { ingestRagKnowledgeBase } from '@/lib/rag/ingestion';

async function main() {
  const corpus = await ingestRagKnowledgeBase();

  if (corpus.report.totalPagesFound !== 360) {
    throw new Error(`Expected 360 pages, found ${corpus.report.totalPagesFound}`);
  }

  if (corpus.report.totalFilesProcessed !== 3) {
    throw new Error(`Expected 3 files, found ${corpus.report.totalFilesProcessed}`);
  }

  console.log('RAG validation passed.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
