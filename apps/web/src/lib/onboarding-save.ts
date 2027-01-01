import { completeOnboarding } from "@/lib/api/learner";
import type { LearningProfile } from "@/lib/onboarding";
import type { SkillSlug } from "@/lib/skills";

/** The API stores levels on the IELTS 0–9 scale; these are the approximate CEFR equivalents. */
const BANDS: Record<string, number> = { A1: 2.5, A2: 3.5, B1: 4.5, B2: 6, C1: 7.5, C2: 8.5 };
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const saveOnboarding = (data: LearningProfile) =>
  completeOnboarding({
    ieltsType: data.test === "IELTS General Training" ? "general" : "academic",
    targetBand: Number(data.target) || null,
    currentLevel: BANDS[data.level.slice(0, 2)] ?? null,
    testDate: null,
    country: /^[A-Z]{2}$/.test(data.country) ? data.country : null,
    minutesPerDay: Math.min(480, Math.max(5, Number(data.minutes) || 30)),
    days: WEEK.slice(0, Number(data.days) || 0),
    focus: data.sections.map((s) => s.toLowerCase() as SkillSlug),
  });