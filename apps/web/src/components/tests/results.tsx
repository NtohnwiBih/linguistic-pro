"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CircleSlash, Lightbulb, X } from "lucide-react";
import { useExperience } from "@/components/experience-context";
import { findTest } from "@/lib/tests/ielts";
import {
  correctText,
  isCorrect,
  isObjective,
  markObjective,
  overallBand,
  whyCorrect,
  whyWrong,
  wordCount,
} from "@/lib/tests/marking";
import type {
  Attempt,
  ObjectiveSection,
  Question,
  SpeakingSection,
  WritingSection,
} from "@/lib/tests/types";
import { cn } from "@/lib/utils";
import { MissingTest, clock } from "./runner";

const card = "rounded-[18px] border border-border bg-card p-5 sm:p-6";
const eyebrow = "text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground";
const shown = (q: Question, given: string | undefined) => {
  if (!given?.trim()) return "No answer";
  const option = q.kind === "choice" ? q.options.find((o) => o.key === given) : undefined;
  return option && option.text !== option.key ? `${option.key} · ${option.text}` : given;
};

function Review({ q, given }: { q: Question; given: string | undefined }) {
  const right = isCorrect(q, given);
  const blank = !given?.trim();
  return (
    <li
      className="rounded-[14px] border border-border bg-background p-4"
      data-testid={`review-${q.n}`}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
        <span className="grid size-7 place-items-center rounded-full bg-secondary text-xs font-semibold text-primary">
          {q.n}
        </span>
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">{q.skill}</p>
          <p className="text-sm font-medium">{q.prompt}</p>
        </div>
        <span
          className={cn(
            "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
            right
              ? "bg-mint text-ink-mint"
              : blank
                ? "bg-muted text-muted-foreground"
                : "bg-rose text-ink-rose",
          )}
        >
          {right ? (
            <Check className="size-3.5" />
          ) : blank ? (
            <CircleSlash className="size-3.5" />
          ) : (
            <X className="size-3.5" />
          )}
          {right ? "Correct" : blank ? "Not answered" : "Incorrect"}
        </span>
      </div>
      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <div className={cn("rounded-[10px] p-3", right ? "bg-mint/50" : "bg-rose/60")}>
          <dt className={eyebrow}>Your answer</dt>
          <dd className="mt-1 font-medium">{shown(q, given)}</dd>
        </div>
        <div className="rounded-[10px] bg-mint/50 p-3">
          <dt className={eyebrow}>Correct answer</dt>
          <dd className="mt-1 font-medium">{correctText(q)}</dd>
        </div>
      </dl>
      {!right && (
        <div className="mt-3 text-sm leading-6">
          <p className="font-semibold text-ink-rose">Why your answer is wrong</p>
          <p className="text-muted-foreground">{whyWrong(q, given)}</p>
        </div>
      )}
      <div className="mt-3 text-sm leading-6">
        <p className="font-semibold text-ink-mint">Why the correct answer is correct</p>
        <p className="text-muted-foreground">{whyCorrect(q)}</p>
      </div>
      <p className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-[10px] bg-peach/40 p-3 text-sm leading-6">
        <Lightbulb className="mt-1 size-4 text-ink-peach" />
        <span>
          <strong className="font-semibold">Next time:</strong> {q.tip}
        </span>
      </p>
    </li>
  );
}

function ObjectiveResult({ section, attempt }: { section: ObjectiveSection; attempt: Attempt }) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const result = markObjective(section, attempt);
  const wrong = result.items.filter((i) => !i.correct);
  const types = [...new Set(result.items.map((i) => i.question.skill))].map((skill) => {
    const group = result.items.filter((i) => i.question.skill === skill);
    return { skill, right: group.filter((i) => i.correct).length, total: group.length };
  });
  const tips = [...new Set(wrong.map((i) => i.question.tip))].slice(0, 5);
  const weakest = [...types].sort((a, b) => a.right / a.total - b.right / b.total)[0];
  return (
    <section className={card} aria-label={`${section.kind} results`}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <p className={eyebrow}>{section.kind}</p>
          <h2 className="mt-2 text-xl font-semibold">
            {result.correct} of {result.total} correct
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The exam has 40 questions. Your score equals {result.scaled} out of 40, which is about
            band {result.band.toFixed(1)}.
          </p>
        </div>
        <p className="rounded-[14px] bg-secondary px-5 py-3 text-center text-primary">
          <span className="block text-3xl font-bold">{result.band.toFixed(1)}</span>
          <span className="text-[11px] font-medium">estimated band</span>
        </p>
      </div>
      <h3 className="mt-6 text-sm font-semibold">By question type</h3>
      <ul className="mt-3 grid gap-2.5">
        {types.map((t) => (
          <li
            key={t.skill}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-sm"
          >
            <span>{t.skill}</span>
            <span className="font-medium">
              {t.right} / {t.total}
            </span>
            <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${(t.right / t.total) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h3 className="text-sm font-semibold">Your answers, one by one</h3>
        <button
          type="button"
          aria-pressed={onlyWrong}
          disabled={!wrong.length}
          onClick={() => setOnlyWrong(!onlyWrong)}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-medium",
            onlyWrong
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground",
          )}
        >
          Only my mistakes ({wrong.length})
        </button>
      </div>
      <ul className="mt-3 grid gap-3">
        {(onlyWrong ? wrong : result.items).map((i) => (
          <Review key={i.question.n} q={i.question} given={i.given} />
        ))}
      </ul>
      <div className="mt-6 rounded-[14px] bg-secondary p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-primary">Tips to answer better next time</h3>
        {wrong.length ? (
          <>
            {weakest && weakest.right < weakest.total && (
              <p className="mt-2 text-sm">
                Practise <strong className="font-semibold">{weakest.skill}</strong> first: you got{" "}
                {weakest.right} of {weakest.total} right.
              </p>
            )}
            <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-sm leading-6">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-sm">
            Every answer was right. Try the mock exam next to practise the full length under time
            pressure.
          </p>
        )}
      </div>
    </section>
  );
}

function Tips({ tips }: { tips: string[] }) {
  return (
    <div className="mt-3 rounded-[10px] bg-peach/40 p-3">
      <p className="text-sm font-semibold">Tips to answer better next time</p>
      <ul className="mt-1 grid list-disc gap-1 pl-5 text-sm leading-6">
        {tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
const pending =
  "Writing and Speaking are marked by an examiner. Marking isn't connected in this preview, so no band is shown here.";

function WritingResult({ section, attempt }: { section: WritingSection; attempt: Attempt }) {
  return (
    <section className={card} aria-label="Writing results">
      <p className={eyebrow}>Writing</p>
      <h2 className="mt-2 text-xl font-semibold">Awaiting marking</h2>
      <p className="mt-1 text-sm text-muted-foreground">{pending}</p>
      <div className="mt-5 grid gap-5">
        {section.tasks.map((task) => {
          const essay = attempt.essays[task.id] ?? "";
          const words = wordCount(essay);
          return (
            <div key={task.id} className="rounded-[14px] border border-border bg-background p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <h3 className="text-sm font-semibold">{task.title}</h3>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    words >= task.minWords ? "bg-mint text-ink-mint" : "bg-rose text-ink-rose",
                  )}
                >
                  {words} of {task.minWords} words
                </span>
              </div>
              {words < task.minWords && (
                <p className="mt-2 text-sm text-ink-rose">
                  {words
                    ? `Answers under ${task.minWords} words lose marks, because the task is not fully covered.`
                    : "You did not write an answer for this task."}
                </p>
              )}
              {essay.trim() && (
                <p className="mt-3 whitespace-pre-wrap rounded-[10px] bg-card p-3 text-sm leading-7">
                  {essay}
                </p>
              )}
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-semibold text-primary">
                  Read a model answer
                </summary>
                <div className="mt-2 grid gap-2 leading-7 text-muted-foreground">
                  {task.model.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </details>
              <Tips tips={task.tips} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SpeakingResult({ section, attempt }: { section: SpeakingSection; attempt: Attempt }) {
  return (
    <section className={card} aria-label="Speaking results">
      <p className={eyebrow}>Speaking</p>
      <h2 className="mt-2 text-xl font-semibold">Awaiting marking</h2>
      <p className="mt-1 text-sm text-muted-foreground">{pending}</p>
      <div className="mt-5 grid gap-5">
        {section.parts.map((part) => (
          <div key={part.id} className="rounded-[14px] border border-border bg-background p-4">
            <h3 className="text-sm font-semibold">{part.title}</h3>
            <ul className="mt-2 grid gap-2">
              {part.questions.map((question, i) => {
                const seconds = attempt.spoken[`${part.id}:${i}`] ?? 0;
                const video = attempt.videos?.[`${part.id}:${i}`];
                const enough = seconds >= (part.cue ? part.seconds / 2 : part.seconds * 0.6);
                return (
                  <li
                    key={question}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 text-sm"
                  >
                    <span>{question}</span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        enough ? "bg-mint text-ink-mint" : "bg-rose text-ink-rose",
                      )}
                    >
                      {seconds ? `${clock(seconds)} spoken` : "Not answered"}
                    </span>
                    {video && (
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        src={video}
                        aria-label={`Your recorded answer: ${question}`}
                        className="col-span-2 aspect-video w-full max-w-md rounded-[12px] bg-secondary"
                      />
                    )}
                  </li>
                );
              })}
            </ul>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-primary">
                Read a sample answer
              </summary>
              <p className="mt-2 leading-7 text-muted-foreground">{part.sample}</p>
            </details>
            <Tips tips={part.tips} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function TestResults({ testId }: { testId: string }) {
  const test = findTest(testId);
  const { attempts } = useExperience();
  if (!test) return <MissingTest />;
  const attempt = attempts[test.id];
  const objective = test.sections.filter(isObjective);
  const bands = attempt ? objective.map((s) => markObjective(s, attempt).band) : [];
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <Link href="/" className="wordmark">
            linguistic<span>Pro</span>
            <span className="wordmark-dot">.</span>
          </Link>
          <Link href="/practice" className="outline-button">
            <ArrowLeft size={15} /> Back to practice
          </Link>
        </div>
      </header>
      <main className="mx-auto grid max-w-4xl gap-5 px-4 py-8">
        {!attempt ? (
          <section className={cn(card, "text-center")}>
            <h1 className="text-2xl!">No results yet</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Finish the {test.name.toLowerCase()} to see your results and the answer-by-answer
              analysis.
            </p>
            <Link href={`/tests/${test.id}`} className="primary-button mt-5">
              Go to the test
            </Link>
          </section>
        ) : (
          <>
            <section className={cn(card, "bg-secondary")}>
              <p className={eyebrow}>Your results</p>
              <h1 className="mt-2 text-2xl!">{test.name}</h1>
              {bands.length > 0 ? (
                <p className="mt-3 text-sm">
                  <span className="mr-2 font-heading text-4xl font-bold text-primary">
                    {overallBand(bands).toFixed(1)}
                  </span>
                  estimated band
                  {objective.length > 1 || test.sections.length > objective.length
                    ? ` across ${objective.map((s) => s.kind).join(" and ")}`
                    : ""}
                </p>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{pending}</p>
              )}
              <ul className="mt-4 flex flex-wrap gap-2">
                {test.sections.map((s) => (
                  <li key={s.kind} className="rounded-full bg-card px-3 py-1.5 text-xs font-medium">
                    {s.kind} ·{" "}
                    {isObjective(s)
                      ? `band ${markObjective(s, attempt).band.toFixed(1)}`
                      : "awaiting marking"}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                Below: every answer you gave, why wrong answers are wrong, why the correct answer is
                correct, and tips for next time. Estimates come from sample tests, not an official
                score.
              </p>
            </section>
            {test.sections.map((s) =>
              isObjective(s) ? (
                <ObjectiveResult key={s.kind} section={s} attempt={attempt} />
              ) : s.kind === "Writing" ? (
                <WritingResult key={s.kind} section={s} attempt={attempt} />
              ) : (
                <SpeakingResult key={s.kind} section={s} attempt={attempt} />
              ),
            )}
            <section
              className={cn(card, "grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center")}
            >
              <p className="text-sm">
                {test.mock
                  ? "That's this week's mock exam done. Take the next one within seven days to keep your exam rhythm."
                  : "Ready for exam conditions? Take a mock exam at least once a week."}
              </p>
              <Link href={test.mock ? "/practice" : "/tests/mock"} className="primary-button">
                {test.mock ? "Back to practice" : "Go to the mock exam"}
              </Link>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
