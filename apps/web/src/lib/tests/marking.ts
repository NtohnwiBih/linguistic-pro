import {
  answerKey,
  type Attempt,
  type ObjectiveSection,
  type Question,
  type Section,
} from "./types";

const clean = (value: string) =>
  value
    .toLowerCase()
    .replace(/[£$]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "");
export const questionsOf = (section: ObjectiveSection) =>
  section.parts.flatMap((p) => p.groups.flatMap((g) => g.questions));
export const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export function isCorrect(question: Question, given: string | undefined) {
  if (!given?.trim()) return false;
  return question.kind === "choice"
    ? given === question.answer
    : question.accept.some((a) => clean(a) === clean(given));
}
export const correctText = (q: Question) =>
  q.kind === "choice"
    ? `${q.answer}${q.answer === q.options.find((o) => o.key === q.answer)?.text ? "" : ` · ${q.options.find((o) => o.key === q.answer)?.text ?? ""}`}`
    : (q.accept[0] ?? "");
export const whyCorrect = (q: Question) =>
  q.kind === "choice" ? (q.options.find((o) => o.key === q.answer)?.why ?? "") : q.why;
/** Why the learner's own answer does not earn the mark; empty when it was right. */
export function whyWrong(q: Question, given: string | undefined) {
  if (isCorrect(q, given)) return "";
  if (!given?.trim())
    return "You left this blank. There is no penalty for a wrong answer in IELTS, so always write something.";
  return q.kind === "choice" ? (q.options.find((o) => o.key === given)?.why ?? "") : q.trap;
}

// Raw score out of 40 → band, from the published approximate conversion tables.
const TABLES: Record<"Listening" | "Reading", [number, number][]> = {
  Listening: [
    [39, 9],
    [37, 8.5],
    [35, 8],
    [32, 7.5],
    [30, 7],
    [26, 6.5],
    [23, 6],
    [18, 5.5],
    [16, 5],
    [13, 4.5],
    [10, 4],
    [8, 3.5],
    [6, 3],
    [4, 2.5],
    [2, 2],
    [1, 1],
  ],
  Reading: [
    [39, 9],
    [37, 8.5],
    [35, 8],
    [33, 7.5],
    [30, 7],
    [27, 6.5],
    [23, 6],
    [19, 5.5],
    [15, 5],
    [13, 4.5],
    [10, 4],
    [8, 3.5],
    [6, 3],
    [4, 2.5],
    [2, 2],
    [1, 1],
  ],
};
export const bandFromRaw = (kind: "Listening" | "Reading", outOf40: number) =>
  TABLES[kind].find(([min]) => outOf40 >= min)?.[1] ?? 0;
/** IELTS rounds the average to the nearest half band, with .25 and .75 rounding up. */
export const overallBand = (bands: number[]) =>
  bands.length ? Math.floor((bands.reduce((a, b) => a + b, 0) / bands.length) * 2 + 0.5) / 2 : 0;

export function markObjective(section: ObjectiveSection, attempt: Attempt) {
  const items = questionsOf(section).map((question) => {
    const given = attempt.answers[answerKey(section.kind, question.n)];
    return { question, given, correct: isCorrect(question, given) };
  });
  const correct = items.filter((i) => i.correct).length;
  const scaled = items.length ? Math.round((correct / items.length) * 40) : 0;
  return { items, correct, total: items.length, scaled, band: bandFromRaw(section.kind, scaled) };
}
export const isObjective = (s: Section): s is ObjectiveSection =>
  s.kind === "Listening" || s.kind === "Reading";
