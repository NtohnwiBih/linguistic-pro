"use client";
import Image from "next/image";
import { useLearnerStore } from "@/stores/learner-store";
import { daysUntil } from "@/lib/dates";
import { skillMeta } from "@/lib/skills";
import { Link } from "@/i18n/navigation";
import {
  Flame,
  Play,
  ArrowUpRight,
  ArrowRight,
  RotateCcw,
  Compass,
  ClipboardList,
  Check,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressRing as Ring } from "@/components/shared/progress-ring";
import { ProgressBar as Bar } from "@/components/shared/progress-bar";
import { demoLearning, recommendation } from "@/features/dashboard/data";
import studyImage from "@/assets/study-session.jpg";

export function HomeView() {
  const profile = useLearnerStore((s) => s.profile);
  const user = useLearnerStore((s) => s.user);
  const p = profile;
  const d = daysUntil(p.testDate);
  const next = recommendation(p.focus);
  const dailyPercent = Math.min(
    100,
    (demoLearning.minutesToday / Math.max(1, p.minutesPerDay)) * 100,
  );
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
            Your learning journey
          </p>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">
            Good to see you, {user?.name.split(" ")[0]}
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Small steps today. A more confident you tomorrow.
          </p>
        </div>
        <div className="flex items-center gap-3 border-l-2 border-primary pl-4">
          <div>
            <p className="text-xs text-muted-foreground">
              IELTS {p.ieltsType === "general" ? "General Training" : "Academic"}
            </p>
            <p className="mt-1 text-sm font-semibold">
              Target band{" "}
              <span className="ml-2 font-display text-2xl text-primary">
                {p.targetBand?.toFixed(1) ?? "7.0"}
              </span>
            </p>
            {d !== null && <p className="mt-1 text-xs text-accent">{d} days to test day</p>}
          </div>
        </div>
      </div>
      <div className="mt-7 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-accent" />
        Sample learning activity
      </div>
      <section className="mt-4 grid gap-7 border-y border-border py-7 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-5">
            <Ring value={dailyPercent} size={96} stroke={7}>
              <div className="text-center">
                <span className="font-display text-3xl font-semibold">
                  {demoLearning.minutesToday}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  of {p.minutesPerDay} min
                </span>
              </div>
            </Ring>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                <Flame className="size-4" />
                {demoLearning.streak}-day streak
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold">Keep your rhythm</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {Math.max(0, p.minutesPerDay - demoLearning.minutesToday)} minutes left in today’s
                goal.
              </p>
            </div>
          </div>
          <Button asChild variant="brand" className="mt-6 h-12 w-full sm:w-fit sm:min-w-56">
            <Link href="/practice">
              <Play className="fill-current" />
              Continue learning
              <ArrowRight className="ml-3" />
            </Link>
          </Button>
        </div>
        <Link
          href="/practice"
          className="group relative min-h-52 overflow-hidden rounded-2xl bg-card"
        >
          <div className="relative h-52">
            <Image
              src={studyImage}
              alt="Notebook and headphones ready for a study session"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-card/95 px-5 py-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                Recommended for you
              </p>
              <h3 className="mt-1 text-base font-semibold">{next.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {next.topic} · {next.minutes} min
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1">
              <ArrowUpRight className="size-5" />
            </span>
          </div>
        </Link>
      </section>
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">Build your skills</h2>
          <Button asChild variant="quiet" size="sm">
            <Link href="/practice">
              View all
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {demoLearning.skills.map((skill) => {
            const { icon: Icon, label, soft, tone, cssVar } = skillMeta[skill.id];
            return (
              <Link
                key={skill.id}
                href="/practice"
                className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className={`grid size-10 place-items-center rounded-xl ${soft} ${tone}`}>
                    <Icon className="size-5" />
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
                <h3 className="mt-4 font-semibold">{label}</h3>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-semibold">
                    {skill.band.toFixed(1)}
                  </span>
                  <span className="text-xs text-muted-foreground">est. band</span>
                </div>
                <div className="mt-3">
                  <Bar value={skill.progress} colorVar={cssVar} />
                </div>
                <p className="mt-3 text-[11px] text-muted-foreground">{skill.detail}</p>
              </Link>
            );
          })}
        </div>
      </section>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">This week</h2>
            <Button asChild variant="quiet" size="sm">
              <Link href="/progress" aria-label="View progress">
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-display text-3xl font-semibold">
              {demoLearning.weeklyMinutes}
            </span>
            <span className="text-sm text-muted-foreground">minutes learned</span>
            <span className="ml-auto text-xs text-muted-foreground">
              {demoLearning.sessions} sessions
            </span>
          </div>
          <div
            className="mt-6 grid h-28 grid-cols-7 items-end gap-3"
            aria-label="Weekly study minutes"
          >
            {demoLearning.week.map((minutes, i) => (
              <div key={i} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex w-full max-w-8 flex-1 items-end rounded-t-md bg-muted">
                  <div
                    title={`${minutes} minutes`}
                    className="w-full rounded-t-md bg-primary/60"
                    style={{ height: `${(minutes / 30) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {["M", "T", "W", "T", "F", "S", "S"][i]}
                </span>
              </div>
            ))}
          </div>
          <h3 className="mt-7 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Recent activity
          </h3>
          <div className="mt-3 divide-y divide-border">
            {demoLearning.recent.map((a) => (
              <div key={a.title} className="flex items-center gap-3 py-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                  <Check className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">{a.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{a.time}</p>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{a.result}</span>
              </div>
            ))}
          </div>
        </section>
        <div className="space-y-7">
          <section className="flex items-start gap-4 border-b border-border pb-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
              <RotateCcw className="size-5" />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-xl font-semibold">A second look, a stronger you</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {demoLearning.reviewDue} questions
                </span>{" "}
                are ready to revisit.
              </p>
              <Button asChild variant="quiet" className="mt-3 px-0 text-primary">
                <Link href="/review">
                  Review mistakes
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold">Make it your session</h2>
            <div className="mt-4 space-y-3">
              <Link
                href="/practice"
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary/40"
              >
                <Compass className="size-5 text-primary" />
                <span className="flex-1 text-sm font-semibold">Quick practice</span>
                <Clock className="size-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">10 min</span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/mock-tests"
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary/40"
              >
                <ClipboardList className="size-5 text-skill-speaking" />
                <span className="flex-1 text-sm font-semibold">Take a mock test</span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
