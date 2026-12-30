import { describe, expect, it } from "vitest";
import { CREDITS, DURATIONS, money, nextSubscriptionDate, quote, testCost } from "@/lib/pricing";

describe("subscription pricing", () => {
  it("has one monthly price per region and no free option", () => {
    expect(quote("United Kingdom", 1)).toMatchObject({ total: 12, discount: 0, saving: 0 });
    expect(quote("India", 1).total).toBe(699);
    expect(quote("Somewhere else", 1).total).toBe(15);
    expect(DURATIONS.every((d) => quote("Nigeria", d.months).total > 0)).toBe(true);
  });
  it("gives 10% off 3 months, 20% off 6 months and 30% off 12 months", () => {
    expect(quote("United Kingdom", 3)).toMatchObject({
      discount: 10,
      total: 32.4,
      perMonth: 10.8,
      saving: 3.6,
    });
    expect(quote("United Kingdom", 6)).toMatchObject({ discount: 20, total: 57.6, perMonth: 9.6 });
    expect(quote("United Kingdom", 12)).toMatchObject({
      discount: 30,
      total: 100.8,
      perMonth: 8.4,
    });
    expect(quote("Nigeria", 12).total).toBe(75600);
  });
  it("prints prices in the region's currency", () => {
    const q = quote("Nigeria", 3);
    expect(money(q.region, q.total)).toBe("₦24,300");
    expect(money(quote("Canada", 3).region, quote("Canada", 3).total)).toBe("CA$51.30");
  });
  it("moves the next subscription date out by the months paid for", () => {
    expect(nextSubscriptionDate(1)).toBe("12 Jan 2027");
    expect(nextSubscriptionDate(3)).toBe("12 Mar 2027");
    expect(nextSubscriptionDate(12)).toBe("12 Dec 2027");
  });
  it("charges more credits for a mock exam than for a practice test", () => {
    expect(testCost(true)).toBe(CREDITS.mock);
    expect(testCost(false)).toBe(CREDITS.practice);
  });
});
