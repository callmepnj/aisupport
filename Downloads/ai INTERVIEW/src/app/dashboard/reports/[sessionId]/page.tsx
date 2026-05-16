import { demoMeetingSummary } from '@/lib/demo-data';

export default function ReportPage() {
  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Session Report</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">After-call summary</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{demoMeetingSummary.summary}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            ['Strong moments', demoMeetingSummary.strongMoments],
            ['Weak moments', demoMeetingSummary.weakMoments],
            ['Missed opportunities', demoMeetingSummary.missedOpportunities],
            ['Decisions', demoMeetingSummary.decisions],
          ].map(([title, items]) => (
            <div key={String(title)} className="rounded-2xl bg-muted p-5">
              <p className="text-sm font-semibold text-foreground">{title}</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {(items as string[]).map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
