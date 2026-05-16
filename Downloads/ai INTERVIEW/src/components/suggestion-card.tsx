import { AlertTriangle, BadgeCheck, MessageSquareQuote } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { BrainSuggestion } from '@/types';

const feedbackLabels = ['Useful', 'Not useful', 'Too long', 'Too generic', 'Wrong context', 'Save answer'];

export function SuggestionCard({ suggestion }: { suggestion: BrainSuggestion }) {
  return (
    <div className="rounded-[28px] border border-border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Live suggestion</p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">Current Moment</h2>
        </div>
        <div className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
          Confidence {suggestion.confidence}
        </div>
      </div>

      <p className="mt-4 text-base leading-7 text-foreground">{suggestion.currentMoment}</p>

      <div className="mt-6 rounded-2xl bg-muted/50 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Suggested Direction</p>
        <p className="mt-2 text-base font-medium text-foreground">{suggestion.suggestedDirection}</p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BadgeCheck className="h-4 w-4" />
            Talking Points
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
            {suggestion.talkingPoints.map((point) => (
              <li key={point}>• {point}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MessageSquareQuote className="h-4 w-4" />
            Example Phrase
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            &quot;{suggestion.examplePhrase}&quot;
          </p>
          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Smart Follow-up</p>
            <p className="mt-2 text-sm leading-6 text-foreground">{suggestion.smartFollowUp}</p>
          </div>
        </div>
      </div>

      {suggestion.careful ? (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="h-4 w-4" />
            Careful
          </div>
          <p className="mt-2 text-sm leading-6">{suggestion.careful}</p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {feedbackLabels.map((label) => (
          <Button key={label} variant="outline" size="sm">
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
