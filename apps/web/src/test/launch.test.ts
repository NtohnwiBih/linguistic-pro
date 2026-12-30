import { describe, expect, it } from "vitest";
import { launchDestination, parseSession } from "@/lib/launch";

describe("where the app goes after the splash", () => {
  it("sends a signed-out visitor on a phone to the welcome screen", () => {
    expect(launchDestination({ path: "/", signedIn: false, mobile: true })).toBe("/welcome");
    expect(launchDestination({ path: "/welcome", signedIn: false, mobile: true })).toBeNull();
  });
  it("sends a signed-in learner to the home screen", () => {
    expect(launchDestination({ path: "/welcome", signedIn: true, mobile: true })).toBe("/");
    expect(launchDestination({ path: "/welcome", signedIn: true, mobile: false })).toBe("/");
    expect(launchDestination({ path: "/", signedIn: true, mobile: true })).toBeNull();
  });
  it("leaves a signed-out visitor on a large screen where they are", () => {
    expect(launchDestination({ path: "/", signedIn: false, mobile: false })).toBeNull();
  });
  it("does not move anyone who opened another screen directly", () => {
    expect(launchDestination({ path: "/sign-in", signedIn: false, mobile: true })).toBeNull();
    expect(launchDestination({ path: "/practice", signedIn: true, mobile: true })).toBeNull();
  });
});

describe("the saved demo session", () => {
  it("is read back only when it is well formed", () => {
    const saved = JSON.stringify({ name: "Jamie", email: "jamie@example.com", completed: true });
    expect(parseSession(saved)).toEqual({
      name: "Jamie",
      email: "jamie@example.com",
      completed: true,
    });
    expect(parseSession(null)).toBeNull();
    expect(parseSession("not json")).toBeNull();
    expect(parseSession(JSON.stringify({ name: "Jamie" }))).toBeNull();
  });
});
