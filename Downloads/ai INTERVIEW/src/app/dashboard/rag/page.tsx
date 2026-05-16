import { ingestRagKnowledgeBase } from '@/lib/rag';
import { hybridRetrieve } from '@/lib/rag/retrieval';

export default async function RagDashboardPage() {
  const corpus = await ingestRagKnowledgeBase();
  const sampleQuery = 'How should AuraMeet AI implement the RAG ingestion pipeline?';
  const retrieval = hybridRetrieve({
    query: sampleQuery,
    ragPages: corpus.pages,
    limit: 5,
  });

  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">RAG Accuracy Dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">Corpus validation and retrieval smoke test</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-muted p-4">
            <p className="text-sm text-muted-foreground">Files processed</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{corpus.report.totalFilesProcessed}</p>
          </div>
          <div className="rounded-2xl bg-muted p-4">
            <p className="text-sm text-muted-foreground">Pages found</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{corpus.report.totalPagesFound}</p>
          </div>
          <div className="rounded-2xl bg-muted p-4">
            <p className="text-sm text-muted-foreground">Generated test cases</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{corpus.testCases.length}</p>
          </div>
          <div className="rounded-2xl bg-muted p-4">
            <p className="text-sm text-muted-foreground">Embedding status</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{corpus.report.embeddingStatus}</p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-border p-5">
          <p className="text-sm font-semibold text-foreground">Sample query</p>
          <p className="mt-2 text-sm text-muted-foreground">{sampleQuery}</p>
          <div className="mt-4 space-y-3">
            {retrieval.items.map((item) => (
              <div key={item.id} className="rounded-2xl bg-muted p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-foreground">{item.title}</p>
                  <span className="text-xs text-muted-foreground">{(item.relevanceScore * 100).toFixed(0)}%</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.pageId} • {item.sourceFile}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
