"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarClock, Check, Coins, History, Plus } from "lucide-react";
import { toast } from "sonner";
import { useExperience } from "@/components/experience-context";
import { ConfirmDialog } from "@/components/admin/ui";
import {
  CREDITS,
  DURATIONS,
  TOP_UPS,
  durationLabel,
  money,
  monthsOf,
  nextCreditsDate,
  nextSubscriptionDate,
  quote,
  regionFor,
  topUpPrice,
} from "@/lib/pricing";

const card = "rounded-[18px] border border-border bg-card p-5 sm:p-7";
const eyebrow = "text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground";

export function SubscriptionView() {
  const { profile, setProfile, credits, usage, addCredits } = useExperience();
  const [buying, setBuying] = useState<(typeof TOP_UPS)[number] | null>(null);
  const months = monthsOf(profile.plan);
  const current = quote(profile.country, months);
  const region = regionFor(profile.country);
  const spent = usage.filter((e) => e.amount < 0).reduce((sum, e) => sum - e.amount, 0);
  const share = Math.min(100, Math.round((spent / CREDITS.monthly) * 100));
  return (
    <div className="grid gap-5">
      <Link
        href="/settings"
        className="flex items-center gap-1.5 justify-self-start text-xs font-medium text-primary"
      >
        <ArrowLeft size={14} /> Back to settings
      </Link>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card} aria-label="Your subscription">
          <p className={eyebrow}>Your subscription</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{durationLabel(months)}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {money(region, current.total)} {months === 1 ? "every month" : `every ${months} months`}
            {current.discount > 0 &&
              ` · ${money(region, current.perMonth)} a month, ${current.discount}% off`}
          </p>
          <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-[14px] bg-secondary p-4 text-primary">
            <CalendarClock size={22} />
            <div>
              <p className="text-xs">Next subscription date</p>
              <p className="text-lg font-semibold" data-testid="next-date">
                {nextSubscriptionDate(months)}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            One price for{" "}
            {profile.country && profile.country !== "Other country"
              ? profile.country
              : "your region"}{" "}
            ({region.currency}), everything included. There are no plans to choose between. Sample
            prices: nothing is charged in this preview.
          </p>
        </section>
        <section className={card} aria-label="Credits">
          <p className={eyebrow}>Credits</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            <span data-testid="credit-balance">{credits}</span> credits left
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {spent} used since 12 Dec · {CREDITS.monthly} more arrive on {nextCreditsDate()}
          </p>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Credits used this month"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={share}
          >
            <span className="block h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
          </div>
          <ul className="mt-5 grid gap-2 text-sm">
            {[
              ["Mock exam", CREDITS.mock],
              ["Practice test", CREDITS.practice],
              ["Writing or Speaking marking", CREDITS.marking],
            ].map(([label, cost]) => (
              <li
                key={label}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-t border-border pt-2"
              >
                <span>{label}</span>
                <span className="font-medium">{cost} credits</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className={card} aria-label="Subscribe for longer">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Subscribe for longer, pay less each month</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            The same monthly price, with 10%, 20% and 30% off for 3, 6 and 12 months.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {DURATIONS.map((d) => {
            const q = quote(profile.country, d.months);
            const on = d.months === months;
            return (
              <button
                key={d.months}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  if (on) return;
                  setProfile({ ...profile, plan: durationLabel(d.months) });
                  toast.success(`Subscription set to ${durationLabel(d.months)}`, {
                    description: "Preview only: nothing is charged.",
                  });
                }}
                className={`grid content-start gap-1 rounded-[14px] border p-4 text-left ${on ? "border-primary bg-secondary ring-1 ring-primary" : "border-border bg-background hover:border-primary/40"}`}
              >
                <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                  {durationLabel(d.months)} {on && <Check size={15} />}
                </span>
                <strong className="font-heading text-xl font-bold text-primary">
                  {money(region, q.perMonth)}
                </strong>
                <span className="text-[11px] text-muted-foreground">a month</span>
                <span
                  className={`mt-1 justify-self-start rounded-full px-2 py-0.5 text-[11px] font-semibold ${d.discount ? "bg-mint text-ink-mint" : "bg-muted text-muted-foreground"}`}
                >
                  {d.discount ? `Save ${d.discount}%` : "Standard price"}
                </span>
                <span className="mt-1 text-[11px] leading-4 text-muted-foreground">
                  {d.months === 1
                    ? "Paid every month"
                    : `${money(region, q.total)} every ${d.months} months · you save ${money(region, q.saving)}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card} aria-label="Top up credits">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Coins size={18} className="text-primary" /> Top up credits
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Run out before {nextCreditsDate()}? Add more. Top-up credits don't expire.
          </p>
          <ul className="mt-4 grid gap-2.5">
            {TOP_UPS.map((pack) => (
              <li
                key={pack.credits}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-border bg-background p-3.5"
              >
                <span>
                  <span className="block text-sm font-semibold">{pack.credits} credits</span>
                  <span className="text-xs text-muted-foreground">
                    {money(region, topUpPrice(profile.country, pack.share))}
                  </span>
                </span>
                <button
                  type="button"
                  className="outline-button"
                  aria-label={`Add ${pack.credits} credits`}
                  onClick={() => setBuying(pack)}
                >
                  <Plus size={14} /> Add
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className={card} aria-label="Credit usage">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <History size={18} className="text-primary" /> Credit usage
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            What your credits were spent on, newest first.
          </p>
          <ul className="mt-4 grid">
            {usage.map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-t border-border py-2.5 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate">{e.label}</span>
                  <span className="text-xs text-muted-foreground">{e.when}</span>
                </span>
                <span className={`font-semibold ${e.amount > 0 ? "text-positive" : ""}`}>
                  {e.amount > 0 ? `+${e.amount}` : e.amount}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ConfirmDialog
        open={buying !== null}
        onOpenChange={(open) => !open && setBuying(null)}
        destructive={false}
        title={`Add ${buying?.credits ?? 0} credits?`}
        description={`${money(region, topUpPrice(profile.country, buying?.share ?? 0))} for ${buying?.credits ?? 0} credits. This is a preview: no payment is taken and nothing is charged.`}
        confirmLabel="Add credits"
        onConfirm={() => {
          if (!buying) return;
          addCredits("Credit top-up", buying.credits);
          toast.success(`${buying.credits} credits added`, {
            description: "Preview only: nothing was charged.",
          });
          setBuying(null);
        }}
      />
    </div>
  );
}
