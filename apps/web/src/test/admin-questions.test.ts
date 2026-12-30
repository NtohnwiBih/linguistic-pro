import { describe, expect, it } from "vitest";
import { TEMPLATE_CSV, parseCsv, parseQuestions, seedQuestionSets } from "@/lib/admin/questions";

describe("uploading practice test questions", () => {
  it("reads quoted cells with commas and quotes", () => {
    expect(parseCsv('a,"b, c","say ""hi"""\n\n1,2,3')).toEqual([
      ["a", "b, c", 'say "hi"'],
      ["1", "2", "3"],
    ]);
  });
  it("accepts the template it offers for download", () => {
    const { questions, errors } = parseQuestions(TEMPLATE_CSV);
    expect(errors).toEqual([]);
    expect(questions.map((q) => [q.n, q.type, q.answer])).toEqual([
      [1, "choice", "B"],
      [2, "gap", "four|4"],
    ]);
    expect(questions[0]?.options).toHaveLength(3);
  });
  it("leaves out rows with problems and says which row and why", () => {
    const sheet = [
      "type,prompt,option_a,option_b,answer,explanation",
      "choice,Pick one,Yes,No,a,Because.",
      "choice,Pick one,Yes,No,C,Because.",
      "gap,Fill ____,,,,Because.",
      "essay,Write,,,x,Because.",
      "gap,Fill ____,,,word,",
    ].join("\n");
    const { questions, errors } = parseQuestions(sheet);
    expect(questions).toHaveLength(1);
    expect(questions[0]?.answer).toBe("A");
    expect(errors.map((e) => e.row)).toEqual([3, 4, 5, 6]);
    expect(errors[0]?.message).toContain("letter of one of the options");
    expect(errors[3]?.message).toContain("explanation");
  });
  it("asks for the column names when the first row lacks them", () => {
    expect(parseQuestions("hello,world\n1,2").errors[0]?.message).toContain(
      "Missing: type, prompt, answer, explanation",
    );
  });
  it("starts with published sets and one draft", () => {
    expect(seedQuestionSets.filter((s) => s.status === "Published").length).toBeGreaterThan(0);
    expect(seedQuestionSets.some((s) => s.status === "Draft")).toBe(true);
  });
});
