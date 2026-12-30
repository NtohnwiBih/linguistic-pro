"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3, Coins, Headphones, Mic, Square, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useExperience } from "@/components/experience-context";
import { ConfirmDialog } from "@/components/admin/ui";
import {
  CameraView,
  DeviceCheck,
  isLive,
  openDevices,
  OwnTabLink,
} from "@/components/tests/device-check";
import { testCost } from "@/lib/pricing";
import { findTest } from "@/lib/tests/ielts";
import { isObjective, questionsOf, wordCount } from "@/lib/tests/marking";
import {
  answerKey,
  type ObjectiveSection,
  type Question,
  type Section,
  type SpeakingSection,
  type WritingSection,
} from "@/lib/tests/types";
import { cn } from "@/lib/utils";

type Dict<T> = Record<string, T>;
type SetDict<T> = Dispatch<SetStateAction<Dict<T>>>;
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const pane = "min-w-0 p-4 sm:p-6 md:min-h-0 md:overflow-y-auto";
const tab = (on: boolean) =>
  cn(
    "rounded-full border px-3.5 py-1.5 text-xs font-medium",
    on
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-card text-muted-foreground hover:bg-secondary",
  );

export function MissingTest() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6 text-center">
      <div>
        <h1 className="text-2xl!">We couldn't find that test.</h1>
        <p className="mt-2 text-sm text-muted-foreground">It may have been renamed or removed.</p>
        <Link href="/practice" className="primary-button mt-5">
          Back to practice
        </Link>
      </div>
    </main>
  );
}

function QuestionItem({
  kind,
  q,
  value,
  onChange,
}: {
  kind: Section["kind"];
  q: Question;
  value: string;
  onChange: (value: string) => void;
}) {
  const [before, after] = q.kind === "gap" ? q.prompt.split("____") : [q.prompt, ""];
  return (
    <div
      id={`q-${kind}-${q.n}`}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[14px] border border-border bg-card p-4"
    >
      <span
        className={cn(
          "grid size-7 place-items-center rounded-full text-xs font-semibold",
          value.trim() ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
        )}
      >
        {q.n}
      </span>
      {q.kind === "gap" ? (
        <p className="text-sm leading-8">
          {before}
          <input
            aria-label={`Question ${q.n}`}
            value={value}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
            className="mx-1.5 h-8 w-36 max-w-full rounded-md border border-border bg-background px-2 text-sm font-medium outline-hidden focus:border-primary"
          />
          {after}
        </p>
      ) : (
        <div className="min-w-0">
          <p className="pt-0.5 text-sm font-medium">{q.prompt}</p>
          <div role="radiogroup" aria-label={`Question ${q.n}`} className="mt-3 grid gap-2">
            {q.options.map((o) => (
              <button
                key={o.key}
                type="button"
                role="radio"
                aria-checked={value === o.key}
                onClick={() => onChange(o.key)}
                className={cn(
                  "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-[10px] border px-3 py-2 text-left text-sm",
                  value === o.key ? "border-primary bg-secondary" : "border-border hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-4 place-items-center rounded-full border",
                    value === o.key ? "border-primary" : "border-muted-foreground",
                  )}
                >
                  {value === o.key && <span className="size-2 rounded-full bg-primary" />}
                </span>
                <span>
                  {o.text === o.key ? (
                    o.text
                  ) : (
                    <>
                      <strong className="mr-1.5 font-semibold">{o.key}</strong>
                      {o.text}
                    </>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ObjectivePane({
  section,
  answers,
  setAnswers,
}: {
  section: ObjectiveSection;
  answers: Dict<string>;
  setAnswers: SetDict<string>;
}) {
  const [partIndex, setPartIndex] = useState(0);
  const part = section.parts[partIndex] ?? section.parts[0];
  const [target, setTarget] = useState<number | null>(null);
  const [showScript, setShowScript] = useState(false);
  useEffect(() => {
    if (target === null) return;
    document
      .getElementById(`q-${section.kind}-${target}`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
    setTarget(null);
  }, [target, section.kind]);
  if (!part) return null;
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:overflow-hidden">
        <article className={cn(pane, "border-border bg-card md:border-r")}>
          <p className="text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground">
            {section.kind === "Listening" ? "Recording" : "Reading passage"}
          </p>
          <h2 className="mt-2 text-lg font-semibold">{part.title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{part.context}</p>
          {section.kind === "Listening" && part.audio ? (
            <div className="mt-4 grid gap-3 rounded-[14px] bg-secondary p-4">
              <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-xs text-primary">
                <Headphones className="size-4" /> Press play and answer as you listen. In the exam
                you hear each recording once only.
              </p>
              <audio
                key={part.audio}
                controls
                preload="metadata"
                src={part.audio}
                aria-label={`${part.title} recording`}
                className="w-full min-w-0"
              />
              <button
                type="button"
                aria-expanded={showScript}
                onClick={() => setShowScript((v) => !v)}
                className="justify-self-start text-xs font-medium text-primary underline underline-offset-4"
              >
                {showScript ? "Hide the script" : "Show the script"}
              </button>
            </div>
          ) : null}
          {(section.kind !== "Listening" || !part.audio || showScript) && (
            <div className="mt-4 grid gap-3 text-sm leading-7">
              {part.text.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </article>
        <div className={cn(pane, "grid content-start gap-5")}>
          {part.groups.map((g) => (
            <section key={g.instructions} className="grid gap-3">
              <p className="text-xs font-semibold leading-5">{g.instructions}</p>
              {g.questions.map((q) => {
                const key = answerKey(section.kind, q.n);
                return (
                  <QuestionItem
                    key={q.n}
                    kind={section.kind}
                    q={q}
                    value={answers[key] ?? ""}
                    onChange={(v) => setAnswers((a) => ({ ...a, [key]: v }))}
                  />
                );
              })}
            </section>
          ))}
        </div>
      </div>
      <nav
        aria-label="Questions"
        className="flex shrink-0 items-center gap-2 border-t border-border bg-card px-3 py-2.5 sm:gap-3 sm:px-4"
      >
        {section.kind === "Listening" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={partIndex === 0}
            aria-label="Previous listening part"
            onClick={() => {
              setPartIndex((i) => Math.max(0, i - 1));
              setShowScript(false);
            }}
          >
            <ArrowLeft /> <span className="hidden sm:inline">Previous</span>
          </Button>
        )}
        <div className="flex min-w-0 flex-1 gap-4 overflow-x-auto">
          {section.parts.map((p, pi) => (
            <div key={p.title} className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPartIndex(pi);
                  setShowScript(false);
                }}
                aria-pressed={pi === partIndex}
                className={cn(
                  "mr-1 text-xs font-semibold",
                  pi === partIndex ? "text-primary" : "text-muted-foreground",
                )}
              >
                {p.title.split(" · ")[0]}
              </button>
              {p.groups
                .flatMap((g) => g.questions)
                .map((q) => (
                  <button
                    key={q.n}
                    type="button"
                    aria-label={`Go to question ${q.n}`}
                    onClick={() => {
                      setPartIndex(pi);
                      setTarget(q.n);
                    }}
                    className={cn(
                      "grid size-7 place-items-center rounded-md border text-[11px] font-medium",
                      answers[answerKey(section.kind, q.n)]?.trim()
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {q.n}
                  </button>
                ))}
            </div>
          ))}
        </div>
        {section.kind === "Listening" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={partIndex + 1 >= section.parts.length}
            aria-label="Next listening part"
            onClick={() => {
              setPartIndex((i) => Math.min(section.parts.length - 1, i + 1));
              setShowScript(false);
            }}
          >
            <span className="hidden sm:inline">Next</span> <ArrowRight />
          </Button>
        )}
      </nav>
    </>
  );
}

function WritingPane({
  section,
  essays,
  setEssays,
}: {
  section: WritingSection;
  essays: Dict<string>;
  setEssays: SetDict<string>;
}) {
  const [index, setIndex] = useState(0);
  const task = section.tasks[index] ?? section.tasks[0];
  if (!task) return null;
  const words = wordCount(essays[task.id] ?? "");
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto md:grid md:grid-cols-2 md:overflow-hidden">
        <article className={cn(pane, "border-border bg-card md:border-r")}>
          <p className="text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground">
            Writing {task.title}
          </p>
          <div className="mt-3 grid gap-3 text-sm leading-7">
            {task.prompt.map((line, i) => (
              <p key={line} className={i === 1 ? "font-semibold" : ""}>
                {line}
              </p>
            ))}
          </div>
          {task.table && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-80 border-collapse text-sm">
                <caption className="mb-2 text-left text-xs font-semibold">
                  {task.table.caption}
                </caption>
                <thead>
                  <tr>
                    {task.table.head.map((h) => (
                      <th
                        key={h}
                        className="border border-border bg-secondary px-3 py-2 text-left font-semibold"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {task.table.rows.map((r) => (
                    <tr key={r[0]}>
                      {r.map((c, i) => (
                        <td key={`${r[0]}-${i}`} className="border border-border px-3 py-2">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
        <div className={cn(pane, "flex flex-col gap-2")}>
          <Textarea
            aria-label={`Your answer to ${task.title}`}
            value={essays[task.id] ?? ""}
            onChange={(e) => setEssays((all) => ({ ...all, [task.id]: e.target.value }))}
            placeholder="Write your answer here"
            className="min-h-72 flex-1 resize-none bg-card text-sm leading-7"
          />
          <p
            className={cn(
              "text-xs",
              words >= task.minWords ? "text-positive" : "text-muted-foreground",
            )}
          >
            Words: {words} · write at least {task.minWords}
          </p>
        </div>
      </div>
      <nav
        aria-label="Writing tasks"
        className="flex shrink-0 gap-2 border-t border-border bg-card px-4 py-2.5"
      >
        {section.tasks.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={i === index}
            className={tab(i === index)}
            onClick={() => setIndex(i)}
          >
            {t.title} · {t.minutes} min
          </button>
        ))}
      </nav>
    </>
  );
}

function SpeakingPane({
  section,
  spoken,
  setSpoken,
  videos,
  setVideos,
  paused,
  stream,
  setStream,
}: {
  section: SpeakingSection;
  spoken: Dict<number>;
  setSpoken: SetDict<number>;
  videos: Dict<string>;
  setVideos: SetDict<string>;
  paused: boolean;
  stream: MediaStream | null;
  setStream: (stream: MediaStream | null) => void;
}) {
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const [prep, setPrep] = useState<number | null>(null);
  const [opening, setOpening] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const hasCamera = isLive(stream, "video");
  // Each answer is recorded as its own clip while its timer runs.
  useEffect(() => {
    if (!active || !stream || typeof MediaRecorder === "undefined") return;
    const key = active;
    const chunks: Blob[] = [];
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream);
    } catch {
      return;
    }
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => {
      if (!chunks.length) return;
      const url = URL.createObjectURL(
        new Blob(chunks, { type: recorder.mimeType || "video/webm" }),
      );
      setVideos((all) => ({ ...all, [key]: url }));
    };
    recorder.start();
    return () => {
      if (recorder.state !== "inactive") recorder.stop();
    };
  }, [active, stream, setVideos]);
  // Recording stops while the learner is asked to hand in, and just before the clock runs out, so the last clip is kept.
  useEffect(() => {
    if (paused) setActive(null);
  }, [paused]);
  const startAnswer = async (key: string) => {
    // The camera opened in the check is reused; it is opened again only if it was skipped, failed or has stopped.
    let current = stream;
    if (!isLive(current, "video")) {
      setOpening(true);
      const opened = (await openDevices()).stream;
      setOpening(false);
      if (opened) {
        current = opened;
        setStream(opened);
      }
      setBlocked(!current);
    }
    // A new recording replaces the earlier one, so its time starts again.
    if (current) setSpoken((s) => ({ ...s, [key]: 0 }));
    setActive(key);
  };
  const part = section.parts[index] ?? section.parts[0];
  useEffect(() => {
    if (!active) return;
    const id = setInterval(
      () => setSpoken((s) => ({ ...s, [active]: (s[active] ?? 0) + 1 })),
      1000,
    );
    return () => clearInterval(id);
  }, [active, setSpoken]);
  useEffect(() => {
    if (prep === null || prep <= 0) return;
    const id = setTimeout(() => setPrep((p) => (p === null ? null : p - 1)), 1000);
    return () => clearTimeout(id);
  }, [prep]);
  // In the long turn the examiner stops the candidate when the time is up.
  const limit = part?.cue ? part.seconds : null;
  const activeSeconds = active ? (spoken[active] ?? 0) : 0;
  useEffect(() => {
    if (active && limit !== null && activeSeconds >= limit) setActive(null);
  }, [active, limit, activeSeconds]);
  if (!part) return null;
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-3xl gap-4 p-4 sm:p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground">
              Speaking
            </p>
            <h2 className="mt-2 text-lg font-semibold">{part.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{part.intro}</p>
          </div>
          <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-[10px] bg-secondary p-3 text-xs text-primary">
            <Mic className="size-4" />
            {blocked
              ? "We couldn't open your camera or microphone, so this answer is only timed. Allow access in your browser, then start the answer again to record yourself."
              : stream && !hasCamera
                ? "We couldn't open your camera, so only your voice is recorded. The recordings stay on this device."
                : "When you start an answer, your camera and microphone record you until you press Stop. The videos stay on this device and are not sent anywhere."}
          </p>
          {part.cue && (
            <div className="rounded-[14px] border border-border bg-peach/40 p-5">
              <p className="text-sm font-semibold">{part.cue.topic}</p>
              <p className="mt-2 text-sm">You should say:</p>
              <ul className="mt-1 list-disc pl-5 text-sm leading-7">
                {part.cue.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={prep !== null && prep > 0}
                  onClick={() => setPrep(part.prepSeconds)}
                >
                  <Clock3 />{" "}
                  {prep === null
                    ? "Start 1 minute preparation"
                    : prep > 0
                      ? `Preparing · ${clock(prep)}`
                      : "Preparation time is over"}
                </Button>
                {prep === 0 && (
                  <span className="text-xs font-medium text-primary">Now start speaking.</span>
                )}
              </div>
            </div>
          )}
          {part.questions.map((question, i) => {
            const key = `${part.id}:${i}`;
            const on = active === key;
            return (
              <div
                key={question}
                className="grid gap-3 rounded-[14px] border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{question}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Spoken {clock(spoken[key] ?? 0)} · aim for{" "}
                    {part.cue
                      ? `${clock(part.seconds / 2)} to ${clock(part.seconds)}`
                      : `about ${part.seconds} seconds`}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={on ? "destructive" : "default"}
                  disabled={opening || paused}
                  aria-label={`${on ? "Stop" : "Start"} answer ${i + 1}`}
                  onClick={() => (on ? setActive(null) : void startAnswer(key))}
                >
                  {on ? (
                    <>
                      <Square /> Stop
                    </>
                  ) : (
                    <>
                      <Video />{" "}
                      {videos[key]
                        ? "Record again"
                        : spoken[key]
                          ? "Continue answer"
                          : "Start answer"}
                    </>
                  )}
                </Button>
                {on && stream && (
                  <div className="relative overflow-hidden rounded-[12px] bg-secondary sm:col-span-2">
                    {hasCamera ? (
                      <CameraView
                        stream={stream}
                        label="Your camera while recording"
                        className="aspect-video w-full"
                      />
                    ) : (
                      <p className="p-4 text-xs text-primary">Recording your voice.</p>
                    )}
                    <span
                      role="status"
                      className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-destructive px-2.5 py-1 text-[11px] font-semibold text-destructive-foreground"
                    >
                      <span className="size-2 animate-pulse rounded-full bg-current" /> Recording
                    </span>
                  </div>
                )}
                {!on && videos[key] && (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    src={videos[key]}
                    aria-label={`Your recorded answer ${i + 1}`}
                    className="aspect-video w-full rounded-[12px] bg-secondary sm:col-span-2"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <nav
        aria-label="Speaking parts"
        className="flex shrink-0 gap-2 overflow-x-auto border-t border-border bg-card px-4 py-2.5"
      >
        {section.parts.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={i === index}
            className={cn(tab(i === index), "shrink-0")}
            onClick={() => {
              setIndex(i);
              setActive(null);
              setPrep(null);
            }}
          >
            {p.title.split(" · ")[0]}
          </button>
        ))}
      </nav>
    </>
  );
}

export function TestRunner({ testId }: { testId: string }) {
  const test = findTest(testId);
  const { credits, addCredits, saveAttempt } = useExperience();
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(0);
  const [answers, setAnswers] = useState<Dict<string>>({});
  const [essays, setEssays] = useState<Dict<string>>({});
  const [spoken, setSpoken] = useState<Dict<number>>({});
  const [videos, setVideos] = useState<Dict<string>>({});
  const [confirm, setConfirm] = useState<"finish" | "leave" | null>(null);
  const [checking, setChecking] = useState(false);
  // One camera and microphone for the whole Speaking section: opened in the check, released when the learner leaves.
  const [stream, setStream] = useState<MediaStream | null>(null);
  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);
  const section = test?.sections[sectionIndex];
  const last = test ? sectionIndex + 1 >= test.sections.length : true;

  const finishSection = () => {
    if (!test) return;
    setConfirm(null);
    setRunning(false);
    if (!last) return setSectionIndex((i) => i + 1);
    saveAttempt({ testId: test.id, answers, essays, spoken, videos });
    router.push(`/tests/${test.id}/results`);
  };
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  // When the time runs out the section is handed in, as in the exam.
  useEffect(() => {
    if (running && left === 0) finishSection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, left]);

  if (!test || !section) return <MissingTest />;
  const cost = testCost(test.mock);
  const begin = () => {
    if (!started) addCredits(test.name, -cost);
    setStarted(true);
    setChecking(false);
    setLeft(section.minutes * 60);
    setRunning(true);
  };
  // Speaking needs a working microphone and camera, so they are tested before its clock starts.
  const start = () => (section.kind === "Speaking" ? setChecking(true) : begin());
  const unanswered = isObjective(section)
    ? questionsOf(section).filter((q) => !answers[answerKey(section.kind, q.n)]?.trim()).length
    : section.kind === "Writing"
      ? section.tasks.filter((t) => !essays[t.id]?.trim()).length
      : section.parts
          .flatMap((p) => p.questions.map((_, i) => `${p.id}:${i}`))
          .filter((key) => !spoken[key]).length;
  const unit = isObjective(section) ? "question" : section.kind === "Writing" ? "task" : "answer";

  if (!running) {
    const total = test.sections.reduce((sum, s) => sum + s.minutes, 0);
    return (
      <main className="grid min-h-dvh place-items-center bg-background p-4 sm:p-6">
        <div className="w-full max-w-xl rounded-[18px] border border-border bg-card p-6 sm:p-8">
          {checking ? (
            <DeviceCheck
              onReady={(opened) => {
                setStream(opened);
                begin();
              }}
            />
          ) : !started ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground">
                {test.mock ? "Mock exam · exam conditions" : "Practice test · IELTS format"}
              </p>
              <h1 className="mt-2 text-2xl!">{test.name}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{test.blurb}</p>
              <ul className="mt-5 grid gap-2">
                {test.sections.map((s, i) => (
                  <li
                    key={s.kind}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-[12px] border border-border bg-background px-4 py-3 text-sm"
                  >
                    <span className="min-w-0">
                      <strong className="font-semibold">
                        {test.sections.length > 1 ? `${i + 1}. ` : ""}
                        {s.kind}
                      </strong>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        In the exam: {s.standard} {s.sample}
                      </span>
                    </span>
                    <span className="text-xs font-medium text-primary">{s.minutes} min</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 grid list-disc gap-1.5 pl-5 text-xs leading-5 text-muted-foreground">
                <li>
                  Each section has its own clock. When the time is up, the section is handed in
                  automatically.
                </li>
                {test.mock && (
                  <li>
                    Sections follow the exam order and you cannot return to a section once it is
                    finished.
                  </li>
                )}
                <li>There is no penalty for a wrong answer, so answer every question.</li>
                <li>Your results and the answer-by-answer analysis open as soon as you finish.</li>
              </ul>
              <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-xs text-muted-foreground">
                  <Coins className="size-4 text-primary" />
                  <span>
                    Uses {cost} credits · you have {credits} · about {total} minutes
                  </span>
                </p>
                {credits >= cost ? (
                  <Button onClick={start}>
                    Start {test.mock ? "mock exam" : "test"} <ArrowRight />
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href="/subscription">Top up credits</Link>
                  </Button>
                )}
              </div>
              {credits < cost && (
                <p className="mt-3 text-xs text-ink-rose" role="status">
                  You need {cost - credits} more credits to start this test.
                </p>
              )}
              <Link
                href="/practice"
                className="mt-5 inline-block text-xs font-medium text-muted-foreground underline underline-offset-4"
              >
                Back to practice
              </Link>
            </>
          ) : (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground">
                Section {sectionIndex + 1} of {test.sections.length}
              </p>
              <h1 className="mt-2 text-2xl!">{section.kind}</h1>
              <p className="mt-2 text-sm text-muted-foreground">In the exam: {section.standard}</p>
              <p className="mt-1 text-sm text-muted-foreground">{section.sample}</p>
              <p className="mt-4 rounded-[12px] bg-secondary px-4 py-3 text-sm text-primary">
                The previous section is handed in. You have {section.minutes} minutes for{" "}
                {section.kind}.
              </p>
              <Button className="mt-6" onClick={start}>
                Start {section.kind} <ArrowRight />
              </Button>
            </>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-4 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{test.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {test.sections.length > 1
              ? `Section ${sectionIndex + 1} of ${test.sections.length} · `
              : ""}
            {section.kind}
          </p>
        </div>
        <p
          role="timer"
          aria-label="Time left"
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums",
            left <= 300 ? "bg-rose text-ink-rose" : "bg-secondary text-primary",
          )}
        >
          <Clock3 className="size-4" /> {clock(left)}
        </p>
        <div className="col-span-2 flex gap-2 sm:col-span-1">
          <Button variant="ghost" size="sm" onClick={() => setConfirm("leave")}>
            Leave
          </Button>
          <Button size="sm" className="flex-1 sm:flex-none" onClick={() => setConfirm("finish")}>
            {last ? "Finish test" : `Finish ${section.kind}`}
          </Button>
        </div>
      </header>
      {isObjective(section) ? (
        <ObjectivePane
          key={section.kind}
          section={section}
          answers={answers}
          setAnswers={setAnswers}
        />
      ) : section.kind === "Writing" ? (
        <WritingPane section={section} essays={essays} setEssays={setEssays} />
      ) : (
        <SpeakingPane
          section={section}
          spoken={spoken}
          setSpoken={setSpoken}
          videos={videos}
          setVideos={setVideos}
          paused={confirm !== null || left <= 1}
          stream={stream}
          setStream={setStream}
        />
      )}
      <ConfirmDialog
        open={confirm === "finish"}
        onOpenChange={(open) => !open && setConfirm(null)}
        destructive={false}
        title={last ? "Finish the test?" : `Finish ${section.kind}?`}
        description={`${unanswered ? `You still have ${unanswered} ${unit}${unanswered === 1 ? "" : "s"} without an answer. ` : ""}${last ? "Your answers are handed in and your results open." : "You can't come back to this section afterwards."} ${clock(left)} left on the clock.`}
        confirmLabel={last ? "Finish and see results" : `Hand in ${section.kind}`}
        onConfirm={finishSection}
      />
      <ConfirmDialog
        open={confirm === "leave"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Leave this test?"
        description={`Your answers are not kept and the ${cost} credits are not returned.`}
        confirmLabel="Leave test"
        onConfirm={() => router.push("/practice")}
      />
    </div>
  );
}
