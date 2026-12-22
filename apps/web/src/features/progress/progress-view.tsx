"use client";
import { useLearnerStore } from "@/stores/learner-store";
import { skillMeta } from "@/lib/skills";
import { Flame, Clock, Target, TrendingUp } from "lucide-react";
import { demoLearning } from "@/features/dashboard/data";
import { cn } from "@/lib/utils";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function ProgressView() {
  const profile = useLearnerStore((s) => s.profile);
  const d = demoLearning;
  const overall = Math.round((d.skills.reduce((a, s) => a + s.band, 0) / d.skills.length) * 2) / 2;
  const max = Math.max(...d.week);
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Progress</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your IELTS journey, one step at a time.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: TrendingUp, label: "Estimated band", value: overall.toFixed(1) },
          {
            icon: Target,
            label: "Target",
            value: profile.targetBand ? profile.targetBand.toFixed(1) : "—",
          },
          { icon: Flame, label: "Streak", value: `${d.streak} days` },
          { icon: Clock, label: "This week", value: `${d.weeklyMinutes} min` },
        ].map(({ icon: I, label, value }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <I className="size-4 text-primary" />
            <p className="mt-2 text-xs text-muted-foreground">{label}</p>
            <p className="font-display text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-xl font-semibold">Minutes this week</h2>
          <div className="mt-6 flex h-40 items-end gap-3">
            {d.week.map((m, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] text-muted-foreground">{m}</span>
                <div
                  className="w-full rounded-t-lg bg-primary"
                  style={{ height: `${(m / max) * 100}%` }}
                />
                <span className="text-xs font-semibold text-muted-foreground">{DAYS[i]}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-xl font-semibold">By skill</h2>
          <ul className="mt-5 space-y-5">
            {d.skills.map((s) => (
              <li key={s.id}>
                <div className="flex justify-between text-sm">
                  <span className={cn("font-semibold", skillMeta[s.id].tone)}>
                    {skillMeta[s.id].label}
                  </span>
                  <span className="font-semibold">Band {s.band.toFixed(1)}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${s.progress}%`,
                      background: `var(${skillMeta[s.id].cssVar})`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">Working on: {s.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
