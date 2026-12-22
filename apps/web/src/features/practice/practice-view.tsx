"use client";
import { useLearnerStore } from "@/stores/learner-store";
import { type SkillSlug } from "@/lib/skills";
import { Link } from "@/i18n/navigation";
import { useState } from "react";
import { Clock, Check } from "lucide-react";
import { toast } from "sonner";
import { skillMeta, SKILLS } from "@/lib/skills";
import { Button } from "@/components/ui/button";
import { practiceSets } from "@/features/practice/data";
import { cn } from "@/lib/utils";
import { examTests } from "./exam-test";

export function PracticeView() {
  const profile = useLearnerStore((s) => s.profile);
  const [filter, setFilter] = useState<SkillSlug | "all">(profile.focus[0] ?? "all");
  const [started, setStarted] = useState<string[]>([]);
  const list = practiceSets.filter((s) => filter === "all" || s.skill === filter);
  const papers = examTests.filter((t) => filter === "all" || t.skill === filter);
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Practice</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Make room for a little progress, every day.
      </p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by skill">
        {(["all", ...SKILLS] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={cn(
              "min-h-10 rounded-full border px-4 text-sm font-semibold",
              filter === s
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {s === "all" ? "All skills" : skillMeta[s].label}
          </button>
        ))}
      </div>
      {(filter === "all" || filter === "listening") && (
        <Link
          href="/listening"
          className="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card p-5 hover:border-primary"
        >
          <span>
            <span className="block text-xs font-semibold uppercase tracking-widest text-skill-listening">
              Listening analysis
            </span>
            <span className="mt-1 block font-semibold">
              3 practice tests reviewed — see what you missed
            </span>
          </span>
          <span className="text-sm font-semibold text-primary">Open →</span>
        </Link>
      )}
      {papers.length > 0 && (
        <section className="mt-8" aria-labelledby="full-tests-heading">
          <h2 id="full-tests-heading" className="text-sm font-semibold">
            Full practice tests
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Independent IELTS-style practice with original material, not official tests. Practice
            marks are not official band scores.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {papers.map((t) => {
              const m = skillMeta[t.skill];
              const I = m.icon;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className="flex flex-col rounded-2xl border border-border bg-card p-5 hover:border-primary"
                >
                  <span className={cn("grid size-10 place-items-center rounded-xl", m.soft, m.tone)}>
                    <I className="size-5" />
                  </span>
                  <span className={cn("mt-4 text-xs font-semibold uppercase tracking-widest", m.tone)}>
                    {m.label}
                  </span>
                  <span className="mt-1 font-display text-lg font-semibold">{t.title}</span>
                  <span className="mt-2 text-xs text-muted-foreground">{t.detail}</span>
                  <span className="mt-2 mb-4 text-xs leading-5 text-muted-foreground">
                    {t.topics}
                  </span>
                  <span className="mt-auto text-sm font-semibold text-primary">Start test →</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      <h2 className="mt-10 text-sm font-semibold">Skill drills</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {list.map((p) => {
          const m = skillMeta[p.skill];
          const I = m.icon;
          const id = p.skill + p.title;
          const on = started.includes(id);
          return (
            <article
              key={id}
              className="flex flex-col rounded-2xl border border-border bg-card p-5"
            >
              <span className={cn("grid size-10 place-items-center rounded-xl", m.soft, m.tone)}>
                <I className="size-5" />
              </span>
              <p className={cn("mt-4 text-xs font-semibold uppercase tracking-widest", m.tone)}>
                {m.label}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold">{p.title}</h2>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="size-3.5" />
                {p.minutes} min · {p.questions} {p.questions === 1 ? "task" : "questions"} ·{" "}
                {p.level}
              </p>
              <Button
                variant={on ? "soft" : "default"}
                className="mt-5"
                onClick={() => {
                  setStarted((x) => [...x, id]);
                  toast.success(`${p.title} started — good luck!`);
                }}
                disabled={on}
              >
                {on ? (
                  <>
                    <Check />
                    In progress
                  </>
                ) : (
                  "Start"
                )}
              </Button>
            </article>
          );
        })}
      </div>
    </>
  );
}
