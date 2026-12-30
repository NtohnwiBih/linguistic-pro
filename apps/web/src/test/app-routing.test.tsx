import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("App routing", () => {
  it.each([
    "",
    "welcome",
    "sign-in",
    "sign-up",
    "onboarding",
    "practice",
    "insights",
    "plan",
    "settings",
    "subscription",
    "tests/[testId]",
    "tests/[testId]/results",
    "admin",
    "admin/users",
    "admin/users/[userId]",
    "admin/analytics",
    "admin/learning",
    "admin/sessions",
    "admin/ielts",
    "admin/revenue",
    "admin/email",
    "admin/content",
    "admin/questions",
    "admin/notifications",
    "admin/roles",
    "admin/developer",
    "admin/health",
    "admin/audit",
    "admin/settings",
  ])("has a page for /%s", (route) => {
    expect(existsSync(join(process.cwd(), "src/app", route, "page.tsx"))).toBe(true);
  });
});
