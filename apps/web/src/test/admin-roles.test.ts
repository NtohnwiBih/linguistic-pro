import { describe, expect, it } from "vitest";
import { assignRole, roleOf, seedMembers } from "@/lib/admin/roles";

const learner = { name: "Chidi Bello", email: "chidi@example.com" };

describe("assigning roles to users", () => {
  it("makes a user an admin or developer", () => {
    const asAdmin = assignRole(seedMembers, learner, "Admin");
    expect(roleOf(asAdmin, learner.email)).toBe("Admin");
    expect(asAdmin).toHaveLength(seedMembers.length + 1);
    const asDev = assignRole(asAdmin, learner, "Developer");
    expect(roleOf(asDev, "CHIDI@example.com")).toBe("Developer");
    expect(asDev).toHaveLength(seedMembers.length + 1);
  });

  it("takes a role away again", () => {
    const without = assignRole(assignRole(seedMembers, learner, "Admin"), learner, null);
    expect(roleOf(without, learner.email)).toBeNull();
    expect(without).toHaveLength(seedMembers.length);
  });
});
