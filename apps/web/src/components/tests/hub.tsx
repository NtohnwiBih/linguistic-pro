"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCheck,
  Clock3,
  Coins,
  GraduationCap,
  Headphones,
  Mic,
  PenLine,
  type LucideIcon,
} from "lucide-react";
import { useExperience } from "@/components/experience-context";
import { testCost } from "@/lib/pricing";
import { tests } from "@/lib/tests/ielts";
import { isObjective, questionsOf } from "@/lib/tests/marking";
import type { TestDef } from "@/lib/tests/types";

const icons: Record<string, [LucideIcon, string]> = {
  listening: [Headphones, "bg-mint"],
  reading: [BookOpen, "bg-blue"],
  writing: [PenLine, "bg-peach"],
  speaking: [Mic, "bg-lavender"],
};
const minutesOf = (t: TestDef) => t.sections.reduce((sum, s) => sum + s.minutes, 0);
const sizeOf = (t: TestDef) => {
  const questions = t.sections
    .filter(isObjective)
    .reduce((sum, s) => sum + questionsOf(s).length, 0);
  return t.sections.length > 1
    ? "4 sections"
    : questions
      ? `${questions} questions`
      : t.sections[0]?.kind === "Writing"
        ? "2 tasks"
        : "3 parts";
};

/** Learners are expected to sit a mock exam at least once a week; this keeps nudging until it is done. */
export function MockReminder() {
  const { mockDoneThisWeek } = useExperience();
  return (
    <section
      aria-label="Weekly mock exam"
      className="mb-5 grid gap-3 rounded-[16px] border border-border bg-card p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:p-5"
    >
      <span
        className={`grid size-11 place-items-center rounded-[12px] text-primary ${mockDoneThisWeek ? "bg-mint" : "bg-peach"}`}
      >
        {mockDoneThisWeek ? <CheckCheck size={21} /> : <CalendarCheck size={21} />}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {mockDoneThisWeek ? "This week's mock exam is done" : "Your weekly mock exam is due"}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {mockDoneThisWeek
            ? "Well done. Your next one is due next week."
            : "Sit one full mock exam every week, under exam conditions, so the real test feels familiar. This week's is due by Sunday 3 January."}
        </p>
      </div>
      {mockDoneThisWeek ? (
        <Link href="/tests/mock/results" className="outline-button">
          See your results
        </Link>
      ) : (
        <Link href="/tests/mock" className="primary-button">
          Take the mock exam <ArrowRight size={15} />
        </Link>
      )}
    </section>
  );
}

export function TestsHub() {
  const { credits, attempts, mockDoneThisWeek } = useExperience();
  const mock = tests.find((t) => t.mock);
  return (
    <section aria-label="Tests in exam format" className="mb-10">
      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">Tests in exam format</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            IELTS question types and timing, with every answer explained afterwards.
          </p>
        </div>
        <Link
          href="/subscription"
          className="flex items-center gap-1.5 justify-self-start rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-primary"
        >
          <Coins size={14} /> {credits} credits left
        </Link>
      </div>
      {mock && (
        <div className="mb-4 grid gap-5 rounded-[20px] bg-primary p-6 text-primary-foreground sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[1.65px] opacity-80">
              <GraduationCap size={15} /> Once a week · exam conditions
            </p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{mock.name}</h3>
            <p className="mt-2 max-w-xl text-sm leading-6 opacity-85">
              Listening, Reading, Writing and Speaking in exam order, each against the clock, with
              no going back. {mockDoneThisWeek ? "Done this week." : "Due by Sunday 3 January."}
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs opacity-85">
              <span className="flex items-center gap-1.5">
                <Clock3 size={13} /> {minutesOf(mock)} min
              </span>
              <span className="flex items-center gap-1.5">
                <Coins size={13} /> {testCost(true)} credits
              </span>
            </p>
          </div>
          <div className="grid gap-2">
            <Link href={`/tests/${mock.id}`} className="light-button mt-0!">
              {mockDoneThisWeek ? "Take it again" : "Start mock exam"} <ArrowRight size={15} />
            </Link>
            {attempts[mock.id] && (
              <Link
                href={`/tests/${mock.id}/results`}
                className="text-center text-xs font-medium underline underline-offset-4"
              >
                See your results
              </Link>
            )}
          </div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {tests
          .filter((t) => !t.mock)
          .map((t) => {
            const [Icon, tint] = icons[t.id] ?? [BookOpen, "bg-mint"];
            return (
              <article
                key={t.id}
                className="grid gap-3 rounded-[16px] border border-border bg-card p-5"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <span
                    className={`grid size-11 place-items-center rounded-[12px] text-primary ${tint}`}
                  >
                    <Icon size={21} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold">{t.name}</h3>
                    <p className="text-xs text-muted-foreground">{t.blurb}</p>
                  </div>
                </div>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock3 size={13} /> {minutesOf(t)} min
                  </span>
                  <span>{sizeOf(t)}</span>
                  <span className="flex items-center gap-1.5">
                    <Coins size={13} /> {testCost(false)} credits
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/tests/${t.id}`}
                    aria-label={`Start ${t.name}`}
                    className="primary-button"
                  >
                    Start test <ArrowRight size={15} />
                  </Link>
                  {attempts[t.id] && (
                    <Link
                      href={`/tests/${t.id}/results`}
                      className="text-xs font-medium text-primary underline underline-offset-4"
                    >
                      See your results
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
      </div>
    </section>
  );
}
