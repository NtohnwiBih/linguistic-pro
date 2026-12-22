"use client";
import { useLearnerStore } from "@/stores/learner-store";
import { daysUntil } from "@/lib/dates";
import { SKILLS, skillMeta } from "@/lib/skills";
import { Link } from "@/i18n/navigation";
import { useState } from "react";
import { Clock, CalendarDays, Target, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const meta = skillMeta;

export function StudyPlanView() {
  const profile = useLearnerStore((s) => s.profile);
  const p = profile;
  const today = WEEK[(new Date().getDay() + 6) % 7] ?? "Mon";
  const [selected, setSelected] = useState(today);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const rotation = [...p.focus, ...SKILLS.filter((s) => !p.focus.includes(s))];
  const studyDays = WEEK.filter((d) => p.days.includes(d));
  const skillFor = (d: string) => rotation[studyDays.indexOf(d) % rotation.length];
  const left = daysUntil(p.testDate);
  const weekly = studyDays.length * p.minutesPerDay;
  const isStudy = p.days.includes(selected);
  const skill = isStudy ? skillFor(selected) : null;
  const blocks = skill
    ? [
        {
          id: "warm",
          title: "Vocabulary warm-up",
          min: Math.max(5, Math.round(p.minutesPerDay * 0.2)),
        },
        {
          id: "main",
          title: `${meta[skill].label} · ${meta[skill].sampleTask}`,
          min: Math.round(p.minutesPerDay * 0.6),
        },
        {
          id: "rev",
          title: "Review mistakes",
          min: Math.max(5, Math.round(p.minutesPerDay * 0.2)),
        },
      ]
    : [];

  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Study plan</h1>
      <p className="mt-2 text-sm text-muted-foreground">A rhythm that works for you.</p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { icon: Clock, label: "Per week", value: `${weekly} min` },
          {
            icon: CalendarDays,
            label: "Test in",
            value: left !== null ? `${left} days` : "Not booked",
          },
          { icon: Target, label: "Target", value: p.targetBand ? `Band ${p.targetBand}` : "—" },
        ].map(({ icon: I, label, value }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-3">
            <I className="size-4 text-primary" />
            <p className="mt-2 text-xs text-muted-foreground">{label}</p>
            <p className="font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-display text-xl font-semibold">This week</h2>
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {WEEK.map((d) => {
          const s = p.days.includes(d) ? skillFor(d) : null;
          const I = s ? meta[s].icon : null;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setSelected(d)}
              aria-pressed={selected === d}
              className={cn(
                "flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition",
                selected === d
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {d}
              {I && s ? (
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-lg",
                    meta[s].soft,
                    meta[s].tone,
                  )}
                >
                  <I className="size-4" />
                </span>
              ) : (
                <span className="text-[10px] font-normal">Rest</span>
              )}
            </button>
          );
        })}
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          {selected === today ? "Today" : selected}
        </p>
        {skill ? (
          <>
            <h3 className="mt-1 font-display text-xl font-semibold">
              {meta[skill].label} focus · {p.minutesPerDay} min
            </h3>
            <ul className="mt-4 space-y-2">
              {blocks.map((b) => {
                const k = `${selected}-${b.id}`;
                return (
                  <li key={k}>
                    <button
                      type="button"
                      onClick={() => setDone((x) => ({ ...x, [k]: !x[k] }))}
                      className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left"
                    >
                      <span
                        className={cn(
                          "grid size-6 place-items-center rounded-full border-2",
                          done[k]
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input",
                        )}
                      >
                        {done[k] && <Check className="size-3.5" />}
                      </span>
                      <span
                        className={cn(
                          "flex-1 text-sm font-medium",
                          done[k] && "text-muted-foreground line-through",
                        )}
                      >
                        {b.title}
                      </span>
                      <span className="text-xs text-muted-foreground">{b.min} min</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Button asChild className="mt-5 w-full">
              <Link href="/practice">Start session</Link>
            </Button>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Rest day. Recharging is part of the plan.
          </p>
        )}
      </section>

      <Button asChild variant="soft" className="mt-5 w-full">
        <Link href="/settings">Adjust schedule</Link>
      </Button>
    </>
  );
}
