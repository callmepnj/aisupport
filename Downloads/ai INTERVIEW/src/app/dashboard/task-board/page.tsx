import { demoActionItems } from '@/lib/demo-data';

export default function TaskBoardPage() {
  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">After-Call Task Board</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">Action items converted into work.</h1>
        <div className="mt-8 space-y-4">
          {demoActionItems.map((item) => (
            <div key={item.id} className="rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-foreground">{item.title}</p>
                <span className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">{item.status}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Owner: {item.owner}</p>
              <p className="text-sm text-muted-foreground">Suggested follow-up: {item.suggestedFollowUp}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
