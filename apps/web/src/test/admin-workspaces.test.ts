import { describe, expect, it } from "vitest";
import { addLanguage, addTest, findWorkspace, seedLanguages } from "@/lib/admin/workspaces";

describe("choosing a language and test before the dashboard", () => {
  it("opens English IELTS, the first launched test", () => {
    const ws = findWorkspace(seedLanguages, "en", "ielts");
    expect(ws?.language.name).toBe("English");
    expect(ws?.test.launched).toBe(true);
  });
  it("needs both a language and one of its tests", () => {
    expect(findWorkspace(seedLanguages, null, null)).toBeNull();
    expect(findWorkspace(seedLanguages, "en", null)).toBeNull();
    expect(findWorkspace(seedLanguages, "fr", "ielts")).toBeNull();
  });
});

describe("adding languages and tests", () => {
  it("a new language and its test can be chosen for the dashboard", () => {
    const withItalian = addLanguage(seedLanguages, "Italian", "Italiano");
    const withCils = addTest(withItalian, "italian", "CILS");
    const ws = findWorkspace(withCils, "italian", "italian-cils");
    expect(ws?.language.name).toBe("Italian");
    expect(ws?.test).toMatchObject({ name: "CILS", launched: false });
  });
  it("ignores blank names and duplicates", () => {
    expect(addLanguage(seedLanguages, " english ")).toBe(seedLanguages);
    expect(addLanguage(seedLanguages, "  ")).toBe(seedLanguages);
    const again = addTest(seedLanguages, "en", "ielts");
    expect(again.find((l) => l.id === "en")?.tests).toHaveLength(3);
  });
});
