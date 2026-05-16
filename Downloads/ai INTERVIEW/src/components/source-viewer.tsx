import type { RetrievedSource } from '@/types';

export function SourceViewer({ sources }: { sources: RetrievedSource[] }) {
  return (
    <div className="space-y-3">
      {sources.map((source) => (
        <div key={source.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{source.title}</p>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {source.sourceType}
                {source.pageId ? ` • ${source.pageId}` : ''}
              </p>
            </div>
            <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
              {(source.relevanceScore * 100).toFixed(0)}%
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{source.excerpt}</p>
        </div>
      ))}
    </div>
  );
}
