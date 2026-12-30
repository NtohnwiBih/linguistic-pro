import { tests } from "@/lib/tests/ielts";
import { isObjective, questionsOf } from "@/lib/tests/marking";
import { DAY, NOW } from "./data";

/** Practice test questions that staff upload as a spreadsheet (CSV) and then publish to learners. */
export type UploadedQuestion = {
  n: number;
  type: "choice" | "gap";
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  tip: string;
};
export type RowError = { row: number; message: string };
export type QuestionSet = {
  id: string;
  title: string;
  section: string;
  status: "Draft" | "Published";
  questions: UploadedQuestion[];
  by: string;
  updated: number;
};
export const SECTIONS = ["Listening", "Reading", "Writing", "Speaking"] as const;

export const TEMPLATE_HEADERS = [
  "type",
  "prompt",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "answer",
  "explanation",
  "tip",
] as const;
export const TEMPLATE_CSV = [
  TEMPLATE_HEADERS.join(","),
  'choice,"The east wing was built mainly to",display more ships.,give school groups a place for workshops.,replace the main hall.,,B,"The guide says the wing was designed for school workshops.","Listen for \'in fact\': it corrects the first idea."',
  'gap,"The last guided tour begins at ____ o\'clock.",,,,,four|4,"The guide says the last one starts at four o\'clock.","Read the sentence first so you know a time is missing."',
].join("\n");

/** Splits CSV text into rows of cells; quoted cells may hold commas, line breaks and "" for a quote. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

const LETTERS = ["A", "B", "C", "D"] as const;
/** Reads an uploaded sheet. Rows with a problem are reported with their sheet row number and left out. */
export function parseQuestions(text: string): {
  questions: UploadedQuestion[];
  errors: RowError[];
} {
  const rows = parseCsv(text);
  const head = (rows[0] ?? []).map((h) => h.trim().toLowerCase());
  const missing = ["type", "prompt", "answer", "explanation"].filter((h) => !head.includes(h));
  if (!rows.length) return { questions: [], errors: [] };
  if (missing.length)
    return {
      questions: [],
      errors: [
        { row: 1, message: `The first row must name the columns. Missing: ${missing.join(", ")}.` },
      ],
    };
  const questions: UploadedQuestion[] = [];
  const errors: RowError[] = [];
  rows.slice(1).forEach((cells, index) => {
    const get = (name: string) => (cells[head.indexOf(name)] ?? "").trim();
    const row = index + 2;
    const type = get("type").toLowerCase();
    const prompt = get("prompt");
    const answer = get("answer");
    const options = LETTERS.map((l) => get(`option_${l.toLowerCase()}`));
    const filled = options.filter(Boolean);
    const fail = (message: string) => void errors.push({ row, message });
    if (type !== "choice" && type !== "gap")
      return fail(`Type must be "choice" or "gap", not "${get("type") || "blank"}".`);
    if (!prompt) return fail("The question text is missing.");
    if (!answer) return fail("The correct answer is missing.");
    if (!get("explanation"))
      return fail("Add an explanation: learners see why the correct answer is correct.");
    if (type === "choice") {
      if (filled.length < 2) return fail("A multiple-choice question needs at least two options.");
      const at = LETTERS.findIndex((l) => l === answer.toUpperCase());
      if (at < 0 || !options[at])
        return fail(`The answer must be the letter of one of the options, not "${answer}".`);
    }
    return void questions.push({
      n: questions.length + 1,
      type,
      prompt,
      options: type === "choice" ? filled : [],
      answer: type === "choice" ? answer.toUpperCase() : answer,
      explanation: get("explanation"),
      tip: get("tip"),
    });
  });
  return { questions, errors };
}

/** Sets already in the library for a launched test; other tests start empty. */
export const seedQuestionSets: QuestionSet[] = tests
  .filter((t) => !t.mock)
  .flatMap((t) => t.sections.filter(isObjective))
  .map((section, i): QuestionSet => ({
    id: `set-${section.kind.toLowerCase()}`,
    title: `${section.kind} practice test 1`,
    section: section.kind,
    status: "Published",
    by: "Sofia Marin",
    updated: NOW - (9 + i * 6) * DAY,
    questions: questionsOf(section).map((q) => ({
      n: q.n,
      type: q.kind,
      prompt: q.prompt,
      options: q.kind === "choice" ? q.options.map((o) => o.text) : [],
      answer: q.kind === "choice" ? q.answer : q.accept.join("|"),
      explanation:
        q.kind === "choice" ? (q.options.find((o) => o.key === q.answer)?.why ?? "") : q.why,
      tip: q.tip,
    })),
  }))
  .concat([
    {
      id: "set-draft",
      title: "Listening practice test 2",
      section: "Listening",
      status: "Draft",
      by: "Amara Okafor",
      updated: NOW - 2 * DAY,
      questions: parseQuestions(TEMPLATE_CSV).questions,
    },
  ]);
