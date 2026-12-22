"use client";
import { useState } from "react";
import { Check, X, Lightbulb, PartyPopper } from "lucide-react";
import { skillMeta } from "@/lib/skills";
import { Button } from "@/components/ui/button";
import { reviewItems } from "@/features/review/data";
import { cn } from "@/lib/utils";

export function ReviewView() {
  const [mastered, setMastered] = useState<string[]>([]);
  const left = reviewItems.filter((r) => !mastered.includes(r.id));
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Review</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Turn yesterday’s mistakes into tomorrow’s strengths.
      </p>
      <div className="mt-6 rounded-2xl border border-border bg-card p-5">
        <div className="flex justify-between text-sm">
          <span className="font-semibold">
            {mastered.length} of {reviewItems.length} reviewed
          </span>
          <span className="text-muted-foreground">{left.length} left</span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${(mastered.length / reviewItems.length) * 100}%` }}
          />
        </div>
      </div>
      {left.length === 0 ? (
        <div className="mt-8 flex flex-col items-center py-12 text-center">
          <PartyPopper className="size-10 text-accent" />
          <h2 className="mt-4 font-display text-2xl font-semibold">All caught up</h2>
          <p className="mt-2 text-sm text-muted-foreground">Every mistake turned into a lesson.</p>
          <Button variant="soft" className="mt-5" onClick={() => setMastered([])}>
            Review again
          </Button>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {left.map((r) => {
            const m = skillMeta[r.skill];
            return (
              <li key={r.id} className="rounded-2xl border border-border bg-card p-5">
                <p className={cn("text-xs font-semibold uppercase tracking-widest", m.tone)}>
                  {m.label}
                </p>
                <h2 className="mt-1 font-semibold">{r.prompt}</h2>
                <p className="mt-3 flex items-start gap-2 text-sm text-destructive">
                  <X className="mt-0.5 size-4 shrink-0" />
                  Your answer: {r.yours}
                </p>
                <p className="mt-1 flex items-start gap-2 text-sm text-primary">
                  <Check className="mt-0.5 size-4 shrink-0" />
                  Correct: {r.correct}
                </p>
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                  <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
                  {r.tip}
                </p>
                <Button
                  variant="soft"
                  className="mt-4 w-full sm:w-auto"
                  onClick={() => setMastered((x) => [...x, r.id])}
                >
                  <Check />
                  Got it
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
