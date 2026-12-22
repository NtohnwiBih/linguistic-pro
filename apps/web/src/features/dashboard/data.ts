import type { SkillSlug } from "@/lib/skills";

export const demoLearning = {
  minutesToday: 12,
  streak: 4,
  reviewDue: 8,
  weeklyMinutes: 146,
  sessions: 9,
  week: [18, 25, 30, 12, 26, 20, 15],
  skills: [
    { id: "reading", band: 6.5, progress: 65, detail: "Finding the main idea" },
    { id: "listening", band: 6, progress: 52, detail: "Listening for details" },
    { id: "writing", band: 5.5, progress: 42, detail: "Building an argument" },
    { id: "speaking", band: 6, progress: 56, detail: "Fluency & confidence" },
  ] as const,
  recent: [
    { title: "Reading · Matching headings", time: "Yesterday", result: "8 / 10 correct" },
    { title: "Listening · Everyday conversations", time: "Yesterday", result: "18 min" },
    { title: "Writing · Opinion essay", time: "Monday", result: "25 min" },
  ],
};

export function recommendation(focus: SkillSlug[]) {
  const skill = focus[0] ?? "reading";
  const activities = {
    reading: { title: "Find the main idea", topic: "Reading · Matching headings", minutes: 15 },
    listening: { title: "Catch every detail", topic: "Listening · Note completion", minutes: 12 },
    writing: {
      title: "Make your argument clear",
      topic: "Writing · Task 2 structure",
      minutes: 20,
    },
    speaking: {
      title: "Speak with more confidence",
      topic: "Speaking · Part 2 fluency",
      minutes: 10,
    },
  };
  return { skill, ...activities[skill] };
}
