export type Option = { key: string; text: string; why: string };
type Base = { n: number; prompt: string; tip: string; skill: string };
export type ChoiceQuestion = Base & { kind: "choice"; options: Option[]; answer: string };
export type GapQuestion = Base & { kind: "gap"; accept: string[]; why: string; trap: string };
export type Question = ChoiceQuestion | GapQuestion;
export type Group = { instructions: string; questions: Question[] };
export type Part = {
  title: string;
  context: string;
  text: string[];
  groups: Group[];
  /** Recording of the script, for Listening parts. */ audio?: string;
};

type SectionBase = { minutes: number; standard: string; sample: string };
export type ObjectiveSection = SectionBase & { kind: "Listening" | "Reading"; parts: Part[] };
export type WritingTask = {
  id: string;
  title: string;
  minutes: number;
  minWords: number;
  prompt: string[];
  table?: { caption: string; head: string[]; rows: string[][] };
  model: string[];
  tips: string[];
};
export type WritingSection = SectionBase & { kind: "Writing"; tasks: WritingTask[] };
export type SpeakingPart = {
  id: string;
  title: string;
  intro: string;
  questions: string[];
  cue?: { topic: string; points: string[] };
  prepSeconds: number;
  seconds: number;
  sample: string;
  tips: string[];
};
export type SpeakingSection = SectionBase & { kind: "Speaking"; parts: SpeakingPart[] };
export type Section = ObjectiveSection | WritingSection | SpeakingSection;
export type SectionKind = Section["kind"];

export type TestDef = {
  id: string;
  name: string;
  blurb: string;
  mock: boolean;
  sections: Section[];
};
/** What a learner handed in: answers keyed "Listening:3", essays by task id, seconds spoken by "part:index", and the learner's recorded Speaking answers (links to clips kept on their device) by the same key. */
export type Attempt = {
  testId: string;
  answers: Record<string, string>;
  essays: Record<string, string>;
  spoken: Record<string, number>;
  videos?: Record<string, string>;
};
export const answerKey = (kind: SectionKind, n: number) => `${kind}:${n}`;
