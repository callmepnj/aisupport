import Link from 'next/link';
import { ArrowRight, BrainCircuit, FileSearch, Shield, Sparkles } from 'lucide-react';

import { DASHBOARD_ROUTES } from '@/lib/constants';
import { Button } from '@/components/ui/button';

const capabilityCards = [
  { title: 'Grounded suggestions', detail: 'Transcript + documents + memory + RAG' },
  { title: 'Hybrid retrieval', detail: 'Vector, keyword, metadata, recency, reranking' },
  { title: 'Source viewer', detail: 'Collapsed by default, expandable when needed' },
] as const;

const assistantPills = [
  { label: 'Transcript aware', Icon: FileSearch },
  { label: 'Source aware', Icon: BrainCircuit },
  { label: 'Privacy aware', Icon: Shield },
] as const;

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(255,196,88,0.2),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(74,222,128,0.18),_transparent_32%),linear-gradient(180deg,_hsl(var(--background))_0%,_hsl(var(--muted))_100%)]">
      <section className="container-base py-8">
        <div className="flex items-center justify-between rounded-full border border-border/70 bg-background/80 px-5 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-foreground p-2 text-background">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">AuraMeet AI</p>
              <p className="text-xs text-muted-foreground">Universal conversation copilot</p>
            </div>
          </div>
          <Link href={DASHBOARD_ROUTES.home}>
            <Button>Open Dashboard</Button>
          </Link>
        </div>
      </section>

      <section className="container-base pb-12 pt-10 md:pb-20 md:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-4 py-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              Consent-friendly, source-aware, no fake claims
            </div>

            <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight text-foreground md:text-7xl">
              Speak faster with grounded help for live professional conversations.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              AuraMeet AI reads the moment, pulls the right context, and gives one short speakable
              suggestion. No modes. No visible classification. No hidden behavior.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={DASHBOARD_ROUTES.live}>
                <Button size="lg">
                  Start Live Session
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href={DASHBOARD_ROUTES.prep}>
                <Button size="lg" variant="outline">
                  Before-Call Prep
                </Button>
              </Link>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {capabilityCards.map((card) => (
                <div key={card.title} className="rounded-[24px] border border-border bg-background/70 p-5 shadow-sm">
                  <p className="text-sm font-semibold text-foreground">{card.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-border bg-background/80 p-6 shadow-xl">
            <div className="rounded-[24px] bg-muted p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-foreground p-3 text-background">
                    <BrainCircuit className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Universal assistant</p>
                    <p className="text-sm text-muted-foreground">Current Moment → Suggested Direction</p>
                  </div>
                </div>
                <span className="rounded-full bg-background px-3 py-1 text-sm text-muted-foreground">
                  Confidence 91
                </span>
              </div>

              <div className="mt-6 rounded-2xl bg-background p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Example output</p>
                <p className="mt-3 text-base font-medium text-foreground">
                  They want a practical explanation of your RAG design, not generic AI buzzwords.
                </p>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  Suggested Direction: explain the ingestion order, retrieval priority, and one safety rule.
                </p>
              </div>

              <div className="mt-5 grid gap-3">
                {assistantPills.map(({ label, Icon }) => (
                  <div key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
                    <Icon className="h-4 w-4 text-foreground" />
                    <span className="text-sm text-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
