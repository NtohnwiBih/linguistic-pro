/** One monthly price per region; longer subscriptions get a discount. There is no free plan and no tiers. */
export const DURATIONS = [
  { months: 1, discount: 0 },
  { months: 3, discount: 10 },
  { months: 6, discount: 20 },
  { months: 12, discount: 30 },
] as const;
export type Months = (typeof DURATIONS)[number]["months"];

type Region = { currency: string; prefix: string; monthly: number; decimals: 0 | 2 };
const USD: Region = { currency: "USD", prefix: "$", monthly: 15, decimals: 2 };
const EUR: Region = { currency: "EUR", prefix: "€", monthly: 14, decimals: 2 };
const REGIONS: Record<string, Region> = {
  "United Kingdom": { currency: "GBP", prefix: "£", monthly: 12, decimals: 2 },
  India: { currency: "INR", prefix: "₹", monthly: 699, decimals: 0 },
  Nigeria: { currency: "NGN", prefix: "₦", monthly: 9000, decimals: 0 },
  Canada: { currency: "CAD", prefix: "CA$", monthly: 19, decimals: 2 },
  Australia: { currency: "AUD", prefix: "A$", monthly: 22, decimals: 2 },
  "United Arab Emirates": { currency: "AED", prefix: "AED ", monthly: 49, decimals: 2 },
  Germany: EUR,
  France: EUR,
};
export const regionFor = (country: string): Region => REGIONS[country] ?? USD;

/** Formats without Intl currency styles so the server and the browser print the same text. */
export function money(region: Region, amount: number) {
  const whole = Number.isInteger(amount) || region.decimals === 0;
  return `${region.prefix}${amount.toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 })}`;
}

export const monthsOf = (label: string): Months =>
  DURATIONS.find((d) => d.months === Number.parseInt(label, 10))?.months ?? 1;
export const durationLabel = (months: number) => (months === 1 ? "1 month" : `${months} months`);

export function quote(country: string, months: number) {
  const region = regionFor(country);
  const discount = DURATIONS.find((d) => d.months === months)?.discount ?? 0;
  const full = region.monthly * months;
  const round = (n: number) => (region.decimals === 0 ? Math.round(n) : Math.round(n * 100) / 100);
  const total = round(full * (1 - discount / 100));
  return {
    region,
    months,
    discount,
    monthly: region.monthly,
    total,
    perMonth: round(total / months),
    saving: round(full - total),
  };
}

/** Credits pay for tests and marking; each subscription month includes an allowance. */
export const CREDITS = { monthly: 120, mock: 20, practice: 5, marking: 4 } as const;
export const TOP_UPS = [
  { credits: 50, share: 0.3 },
  { credits: 120, share: 0.6 },
  { credits: 300, share: 1.2 },
] as const;
export const topUpPrice = (country: string, share: number) => {
  const region = regionFor(country);
  return region.decimals === 0
    ? Math.round(region.monthly * share)
    : Math.round(region.monthly * share * 100) / 100;
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;
/** The sample learner's current subscription period began on 12 December 2026. */
export function dateAfter(months: number) {
  const d = new Date(Date.UTC(2026, 11 + months, 12));
  return `${d.getUTCDate()} ${MONTH_NAMES[d.getUTCMonth()] ?? ""} ${d.getUTCFullYear()}`;
}
/** A subscription renews at the end of the months paid for; credits arrive every month. */
export const nextSubscriptionDate = (months: number) => dateAfter(months);
export const nextCreditsDate = () => dateAfter(1);
export const testCost = (mock: boolean) => (mock ? CREDITS.mock : CREDITS.practice);
