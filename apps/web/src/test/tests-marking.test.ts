import { describe, expect, it } from "vitest";
import { tests } from "@/lib/tests/ielts";
import {
  bandFromRaw,
  isObjective,
  markObjective,
  overallBand,
  questionsOf,
  whyCorrect,
  whyWrong,
} from "@/lib/tests/marking";
import type { Attempt } from "@/lib/tests/types";

const objective = tests.flatMap((t) => (t.mock ? [] : t.sections.filter(isObjective)));
const listening = objective.find((s) => s.kind === "Listening")!;
const attempt = (answers: Record<string, string>): Attempt => ({
  testId: "listening",
  answers,
  essays: {},
  spoken: {},
});

describe("IELTS marking", () => {
  it("converts raw scores to bands like the IELTS tables", () => {
    expect(bandFromRaw("Listening", 40)).toBe(9);
    expect(bandFromRaw("Listening", 30)).toBe(7);
    expect(bandFromRaw("Listening", 23)).toBe(6);
    expect(bandFromRaw("Reading", 30)).toBe(7);
    expect(bandFromRaw("Reading", 29)).toBe(6.5);
  });
  it("rounds the overall band to the nearest half, .25 and .75 upwards", () => {
    expect(overallBand([6.5, 6.5, 5, 7])).toBe(6.5);
    expect(overallBand([6.5, 6.5, 5.5, 6])).toBe(6);
    expect(overallBand([7, 7, 6.5, 6.5])).toBe(7);
  });
  it("accepts equivalent spellings in gap answers and counts the score", () => {
    const result = markObjective(
      listening,
      attempt({
        "Listening:1": " OKORO ",
        "Listening:4": "7:15",
        "Listening:5": "£84",
        "Listening:6": "A",
      }),
    );
    expect(result.correct).toBe(3);
    expect(result.total).toBe(10);
    expect(result.scaled).toBe(12);
  });
  it("explains why the right answer is right and why each wrong answer is wrong", () => {
    for (const section of objective) {
      for (const q of questionsOf(section)) {
        expect(whyCorrect(q).length, `${section.kind} ${q.n}`).toBeGreaterThan(10);
        expect(q.tip.length).toBeGreaterThan(10);
        expect(whyWrong(q, undefined)).toContain("left this blank");
        const wrong =
          q.kind === "choice"
            ? q.options.filter((o) => o.key !== q.answer).map((o) => o.key)
            : ["zzz"];
        for (const given of wrong)
          expect(whyWrong(q, given).length, `${section.kind} ${q.n} ${given}`).toBeGreaterThan(10);
        expect(whyWrong(q, q.kind === "choice" ? q.answer : q.accept[0])).toBe("");
      }
    }
  });
  it("the mock exam has the four sections in exam order", () => {
    expect(tests.find((t) => t.mock)?.sections.map((s) => s.kind)).toEqual([
      "Listening",
      "Reading",
      "Writing",
      "Speaking",
    ]);
  });
});

describe("practice tests reached from the practice view", () => {
  it("has a practice test for each of the four sections", async () => {
    const { findTest } = await import("@/lib/tests/ielts");
    for (const id of ["listening", "reading", "writing", "speaking"])
      expect(findTest(id)?.mock).toBe(false);
  });
  it("gives every Listening part a recording", async () => {
    const { findTest } = await import("@/lib/tests/ielts");
    const section = findTest("listening")?.sections[0];
    expect(section?.kind).toBe("Listening");
    if (section?.kind === "Listening")
      for (const part of section.parts) expect(part.audio).toMatch(/\.mp3$/);
  });
});
