import { ingestRagKnowledgeBase, persistRagArtifacts } from '@/lib/rag/ingestion';

async function main() {
  const corpus = await ingestRagKnowledgeBase();
  await persistRagArtifacts(corpus);
  console.log(JSON.stringify(corpus.report, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
