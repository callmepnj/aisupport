import { demoSavedAnswers } from '@/lib/demo-data';

export default function SavedAnswersPage() {
  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Saved Answers</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">Reusable grounded responses</h1>
        <div className="mt-8 space-y-4">
          {demoSavedAnswers.map((answer) => (
            <div key={answer.id} className="rounded-2xl border border-border p-5">
              <p className="font-semibold text-foreground">{answer.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{answer.shortVersion}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">{answer.keywords}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
