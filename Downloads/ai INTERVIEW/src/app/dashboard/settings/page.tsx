export default function SettingsPage() {
  return (
    <div className="container-base py-8">
      <div className="rounded-[32px] border border-border bg-background p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Settings</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">Privacy-aware controls</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            'ASR provider',
            'LLM provider',
            'Memory toggle',
            'Recording toggle',
            'Theme',
            'Tone preference',
            'Export data',
            'Delete all data',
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
