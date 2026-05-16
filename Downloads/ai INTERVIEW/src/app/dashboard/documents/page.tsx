import { demoDocuments } from '@/lib/demo-data';

export default function DocumentsPage() {
  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Documents</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">User RAG sources</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
          Upload resumes, briefs, notes, proposals, and other user-owned material. AuraMeet AI treats
          them as untrusted input, scans for injection attempts, extracts text, chunks semantically,
          and prefers them over generic knowledge during retrieval.
        </p>

        <div className="mt-8 grid gap-4">
          {demoDocuments.map((document) => (
            <div key={document.id} className="rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-foreground">{document.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {document.fileName} • {document.docType} • {document.indexedPageCount} indexed chunks
                  </p>
                </div>
                <div className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
                  {document.embeddingStatus}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
