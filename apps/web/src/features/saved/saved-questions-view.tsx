"use client";
import { useState } from "react";
import { Bookmark, BookmarkX } from "lucide-react";
import { skillMeta } from "@/lib/skills";
import { Button } from "@/components/ui/button";
import { savedQuestions } from "@/features/saved/data";
import { cn } from "@/lib/utils";

export function SavedQuestionsView() {
  const [items, setItems] = useState([...savedQuestions]);
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Saved questions</h1>
      <p className="mt-2 text-sm text-muted-foreground">Keep the questions you want to revisit.</p>
      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center py-12 text-center">
          <Bookmark className="size-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-xl font-semibold">Nothing saved yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Bookmark a question during practice to find it here.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((q) => {
            const m = skillMeta[q.skill];
            return (
              <li
                key={q.id}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex-1">
                  <p className={cn("text-xs font-semibold uppercase tracking-widest", m.tone)}>
                    {m.label}
                  </p>
                  <p className="mt-1 font-medium">{q.text}</p>
                  {q.note && <p className="mt-2 text-xs text-muted-foreground">Note: {q.note}</p>}
                </div>
                <Button
                  variant="quiet"
                  size="icon"
                  aria-label="Remove from saved"
                  title="Remove from saved"
                  onClick={() => setItems((x) => x.filter((i) => i.id !== q.id))}
                >
                  <BookmarkX />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
