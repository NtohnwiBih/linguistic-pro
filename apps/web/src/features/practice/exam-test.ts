import { ROUTES } from "@/lib/routes";
import type { SkillSlug } from "@/lib/skills";

export interface ExamTest {
  skill: SkillSlug;
  title: string;
  detail: string;
  topics: string;
  href: (typeof ROUTES)[keyof typeof ROUTES];
}

/** Full-length practice papers that open in the distraction-free (exam) layout. */
export const examTests: readonly ExamTest[] = [
  {
    skill: "reading",
    title: "Academic Reading · Test 01",
    detail: "60 min · 40 questions · 3 passages",
    topics: "Urban beekeeping, dark skies and language learning",
    href: ROUTES.examReading,
  },
  {
    skill: "listening",
    title: "Listening · Test 01",
    detail: "Shortened sample audio · 40 questions",
    topics: "Form completion, map labelling and matching",
    href: ROUTES.examListening,
  },
  {
    skill: "writing",
    title: "Academic Writing · Test 01",
    detail: "60 min · 2 tasks",
    topics: "A transport chart report and an opinion essay",
    href: ROUTES.examWriting,
  },
  {
    skill: "speaking",
    title: "Speaking · Test 01",
    detail: "Self-recorded practice · 3 parts",
    topics: "Interview, a memorable journey and discussion",
    href: ROUTES.examSpeaking,
  },
];
