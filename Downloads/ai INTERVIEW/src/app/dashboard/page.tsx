import Link from 'next/link';
import { ArrowRight, BrainCircuit, FileArchive, ShieldCheck, TimerReset } from 'lucide-react';

import { DASHBOARD_ROUTES } from '@/lib/constants';
import { demoDocuments, demoMeetingSummary } from '@/lib/demo-data';
import { ingestRagKnowledgeBase } from '@/lib/rag';
import { Button } from '@/components/ui/button';

const dashboardStats = [
  { value: '360 pages', label: 'RAG knowledge indexed', Icon: BrainCircuit },
  { value: `${demoDocuments.length} docs`, label: 'User context ready', Icon: FileArchive },
  { value: 'Source aware', label: 'Suggestion safety active', Icon: ShieldCheck },
] as const;

export default async function Dashboard() {
  const corpus = await ingestRagKnowledgeBase();

  return (
    <div className="container-base py-10">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Dashboard</p>
          <h1 className="mt-3 text-4xl font-semibold text-foreground">One assistant for the entire conversation lifecycle.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Start live sessions, prepare before a call, review grounded summaries, and pressure-test
            the 360-page RAG corpus without exposing visible conversation categories.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={DASHBOARD_ROUTES.live}>
              <Button size="lg">Start Live Session</Button>
            </Link>
            <Link href={DASHBOARD_ROUTES.prep}>
              <Button size="lg" variant="outline">
                Before-Call Prep
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {dashboardStats.map(({ value, label, Icon }) => (
              <div key={value} className="rounded-2xl bg-muted p-5">
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-semibold text-foreground">{value}</p>
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[32px] border border-border bg-card p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">RAG status</p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Ingestion health</h2>
            </div>
            <TimerReset className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Files processed</p>
              <p className="mt-1 text-3xl font-semibold text-foreground">{corpus.report.totalFilesProcessed}</p>
            </div>
            <div className="rounded-2xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Pages found</p>
              <p className="mt-1 text-3xl font-semibold text-foreground">{corpus.report.totalPagesFound}</p>
            </div>
            <div className="rounded-2xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Embedded chunks</p>
              <p className="mt-1 text-3xl font-semibold text-foreground">{corpus.report.totalChunksEmbedded}</p>
            </div>
          </div>

          <Link href={DASHBOARD_ROUTES.rag} className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground">
            Open accuracy dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-foreground">Recent summary snapshot</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{demoMeetingSummary.summary}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-muted p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Strong moments</p>
              <ul className="mt-3 space-y-2 text-sm text-foreground">
                {demoMeetingSummary.strongMoments.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Action items</p>
              <ul className="mt-3 space-y-2 text-sm text-foreground">
                {demoMeetingSummary.actionItems.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-foreground">Universal workflows</h2>
          <div className="mt-6 grid gap-3">
            {[
              ['Live session', DASHBOARD_ROUTES.live],
              ['Document upload and indexing', DASHBOARD_ROUTES.documents],
              ['Saved answers and rehearsal', DASHBOARD_ROUTES.answers],
              ['After-call reports and tasks', DASHBOARD_ROUTES.taskBoard],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="flex items-center justify-between rounded-2xl border border-border px-4 py-4 text-sm text-foreground transition hover:bg-muted"
              >
                {label}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
