export default function RehearsalPage() {
  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Rehearsal Mode</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">Practice a saved answer before the real conversation.</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            'Select saved answer',
            'Speak answer',
            'Transcribe response',
            'Compare with ideal answer',
            'Clarity score',
            'Completeness score',
            'Filler word detection',
            'Save improved answer',
          ].map((item) => (
            <div key={item} className="rounded-2xl bg-muted p-4 text-sm text-foreground">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
