"use client";
import { Clock, ClipboardList, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { mockTests } from "@/features/mock-tests/data";

export function MockTestsView() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Mock tests</h1>
      <p className="mt-2 text-sm text-muted-foreground">Get ready for the real test day.</p>
      <ul className="mt-6 space-y-3">
        {mockTests.map((t) => (
          <li
            key={t.id}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
              {t.score ? <CheckCircle2 className="size-5" /> : <ClipboardList className="size-5" />}
            </span>
            <div className="flex-1">
              <h2 className="font-semibold">{t.title}</h2>
              <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="size-3.5" />
                {t.type} · {t.minutes} min{t.date && ` · Taken ${t.date}`}
              </p>
            </div>
            {t.score ? (
              <div className="flex items-center gap-3">
                <span className="font-display text-2xl font-semibold text-primary">
                  {t.score.toFixed(1)}
                </span>
                <Button
                  variant="soft"
                  onClick={() => toast("Retake scheduled for your next study day.")}
                >
                  Retake
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => toast.success(`${t.title} will open in a quiet, timed space.`)}
              >
                Start test
              </Button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
