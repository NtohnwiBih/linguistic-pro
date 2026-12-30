"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  CreditCard,
  Pencil,
  Plus,
  Tag,
  Trash2,
  TrendingUp,
  UserMinus,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DAY,
  NOW,
  change,
  compact,
  countries,
  fmtDateTime,
  getSeries,
  makeRng,
  money,
  num,
  pct,
  pick,
  rangeDays,
  sumOf,
  type Day,
} from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { DonutChart, TrendChart } from "../charts";
import {
  BarList,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Field,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  card,
  type Column,
} from "../ui";

type PlanRow = {
  id: string;
  name: string;
  price: number;
  duration: string;
  subscribers: number;
  active: boolean;
};
type Discount = { code: string; percent: number; plan: string; uses: number; active: boolean };
type Region = {
  region: string;
  price: number;
  conversion: number;
  arpu: number;
  revenueShare: number;
};
type Txn = {
  id: string;
  name: string;
  country: string;
  plan: string;
  amount: number;
  ts: number;
  status: string;
  method: string;
};
const DURATIONS = ["1 month", "3 months", "6 months", "12 months"];

export function RevenueView() {
  const { range, users, log } = useAdmin();
  const cur = rangeDays(range);
  const prev = rangeDays(range, 1);
  const last = cur[cur.length - 1] as Day;
  const before = prev[prev.length - 1] as Day;
  const series = getSeries(range);
  const revenue = sumOf(cur, "revenue");

  const [plans, setPlans] = useState<PlanRow[]>([
    {
      id: "free",
      name: "Free",
      price: 0,
      duration: "No billing",
      subscribers: last.totalUsers - last.paid,
      active: true,
    },
    {
      id: "monthly",
      name: "Monthly",
      price: 14,
      duration: "1 month",
      subscribers: Math.round(last.paid * 0.52),
      active: true,
    },
    {
      id: "quarterly",
      name: "Quarterly",
      price: 36,
      duration: "3 months",
      subscribers: Math.round(last.paid * 0.24),
      active: true,
    },
    {
      id: "annual",
      name: "Annual",
      price: 108,
      duration: "12 months",
      subscribers: Math.round(last.paid * 0.24),
      active: true,
    },
  ]);
  const [discounts, setDiscounts] = useState<Discount[]>([
    { code: "NEWYEAR25", percent: 25, plan: "Annual", uses: 412, active: true },
    { code: "STUDENT15", percent: 15, plan: "All paid plans", uses: 1280, active: true },
    { code: "WELCOME10", percent: 10, plan: "Monthly", uses: 2944, active: false },
  ]);
  const [regions, setRegions] = useState<Region[]>([
    { region: "South Asia", price: 8, conversion: 11.2, arpu: 6.9, revenueShare: 27 },
    { region: "Southeast Asia", price: 9, conversion: 13.4, arpu: 7.8, revenueShare: 24 },
    { region: "Africa", price: 7, conversion: 8.1, arpu: 5.6, revenueShare: 9 },
    { region: "Middle East", price: 16, conversion: 15.9, arpu: 13.2, revenueShare: 19 },
    { region: "East Asia", price: 15, conversion: 17.3, arpu: 12.7, revenueShare: 12 },
    { region: "Latin America", price: 12, conversion: 12.6, arpu: 9.4, revenueShare: 9 },
  ]);
  const [editing, setEditing] = useState<PlanRow | null>(null);
  const [regionEdit, setRegionEdit] = useState<Region | null>(null);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [draft, setDraft] = useState({ code: "", percent: "20" });
  const [removing, setRemoving] = useState<Discount | null>(null);
  const [status, setStatus] = useState("Any status");

  const txns = useMemo(() => {
    const r = makeRng(31);
    const payers = users.filter((u) => u.plan !== "Free");
    return Array.from({ length: 64 }, (_, i): Txn => {
      const u = pick(payers, r());
      const roll = r();
      return {
        id: `TX-${48210 - i}`,
        name: u.name,
        country: u.country,
        plan: u.plan,
        amount: u.plan === "Monthly" ? 14 : u.plan === "Quarterly" ? 36 : 108,
        ts: NOW - Math.round(i * 0.31 * DAY + r() * 0.2 * DAY),
        status:
          roll < 0.82 ? "Succeeded" : roll < 0.9 ? "Failed" : roll < 0.96 ? "Refunded" : "Pending",
        method: pick(["Visa", "Mastercard", "PayPal", "UPI", "Bank transfer"], r()),
      };
    });
  }, [users]);
  const txnColumns: Column<Txn>[] = [
    {
      key: "id",
      header: "Transaction",
      cell: (t) => <span className="font-medium">{t.id}</span>,
      sort: (t) => t.id,
      from: "sm",
    },
    { key: "name", header: "Learner", cell: (t) => t.name, sort: (t) => t.name },
    {
      key: "plan",
      header: "Plan",
      cell: (t) => <StatusBadge status={t.plan} dot={false} />,
      sort: (t) => t.plan,
      from: "md",
    },
    { key: "method", header: "Method", cell: (t) => t.method, sort: (t) => t.method, from: "lg" },
    {
      key: "country",
      header: "Country",
      cell: (t) => t.country,
      sort: (t) => t.country,
      from: "lg",
    },
    { key: "ts", header: "Date", cell: (t) => fmtDateTime(t.ts), sort: (t) => t.ts, from: "md" },
    {
      key: "amount",
      header: "Amount",
      cell: (t) => `$${t.amount}.00`,
      sort: (t) => t.amount,
      align: "right",
    },
    {
      key: "status",
      header: "Status",
      cell: (t) => <StatusBadge status={t.status} />,
      sort: (t) => t.status,
    },
  ];
  const savePlan = () => {
    if (!editing) return;
    const isNew = !plans.some((p) => p.id === editing.id);
    setPlans((list) =>
      isNew ? [...list, editing] : list.map((p) => (p.id === editing.id ? editing : p)),
    );
    log({
      type: "Subscription",
      action: isNew ? "Created plan" : "Updated plan",
      resource: `${editing.name} plan`,
      after: `$${editing.price} / ${editing.duration}`,
    });
    toast.success(isNew ? "Plan created" : "Plan updated", {
      description: "Saved in this preview only.",
    });
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        kicker="Subscriptions and revenue"
        title="Revenue that grows with your learners"
        description="Recurring revenue, plan changes, regional pricing and every transaction."
      />
      <Tabs defaultValue="overview">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="overview">Revenue overview</TabsTrigger>
          <TabsTrigger value="plans">Plans and pricing</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <Kpi
              icon={CircleDollarSign}
              tone="peach"
              label="Total revenue"
              value={money(revenue)}
              delta={change(revenue, sumOf(prev, "revenue"))}
            />
            <Kpi
              icon={TrendingUp}
              label="MRR"
              value={money(last.mrr)}
              delta={change(last.mrr, before.mrr)}
              hint="Monthly recurring revenue."
            />
            <Kpi
              icon={TrendingUp}
              tone="blue"
              label="ARR"
              value={money(last.mrr * 12)}
              delta={change(last.mrr, before.mrr)}
              hint="Annual recurring revenue: MRR × 12."
            />
            <Kpi
              icon={CreditCard}
              tone="lavender"
              label="Active subscriptions"
              value={num(last.paid)}
              delta={change(last.paid, before.paid)}
            />
            <Kpi
              icon={Wallet}
              label="Free / paid users"
              value={`${compact(last.totalUsers - last.paid)} / ${compact(last.paid)}`}
              note={`${pct((last.paid / last.totalUsers) * 100)} paid`}
            />
            <Kpi
              icon={ArrowUpRight}
              label="Upgrades"
              value={num(sumOf(cur, "upgrades"))}
              delta={change(sumOf(cur, "upgrades"), sumOf(prev, "upgrades"))}
            />
            <Kpi
              icon={ArrowDownRight}
              tone="peach"
              label="Downgrades"
              value={num(sumOf(cur, "downgrades"))}
              delta={change(sumOf(cur, "downgrades"), sumOf(prev, "downgrades"))}
              invert
            />
            <Kpi
              icon={XCircle}
              tone="rose"
              label="Cancellations"
              value={num(sumOf(cur, "cancellations"))}
              delta={change(sumOf(cur, "cancellations"), sumOf(prev, "cancellations"))}
              invert
            />
            <Kpi
              icon={UserMinus}
              tone="rose"
              label="Churn rate"
              value="3.2%"
              delta={-0.4}
              invert
              note="points"
            />
            <Kpi
              icon={Wallet}
              tone="blue"
              label="Revenue per paid learner"
              value={`$${(last.mrr / last.paid).toFixed(2)}`}
              note="per month"
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Revenue" description="Collected in the selected period.">
              <TrendChart
                type="bar"
                data={series}
                format={(v) => `$${compact(v)}`}
                series={[{ key: "revenue", label: "Revenue", color: "var(--chart-3)" }]}
              />
            </Panel>
            <Panel
              title="Monthly recurring revenue"
              description="Value of all active subscriptions."
            >
              <TrendChart
                data={series}
                format={(v) => `$${compact(v)}`}
                domain={[Math.floor((series[0]?.mrr ?? 0) * 0.97), Math.ceil(last.mrr * 1.01)]}
                series={[{ key: "mrr", label: "MRR", color: "var(--chart-1)" }]}
              />
            </Panel>
            <Panel title="Plan changes" description="Upgrades, downgrades and cancellations.">
              <TrendChart
                type="bar"
                stacked
                data={series}
                series={[
                  { key: "upgrades", label: "Upgrades", color: "var(--chart-1)" },
                  { key: "downgrades", label: "Downgrades", color: "var(--chart-3)" },
                  { key: "cancellations", label: "Cancellations", color: "var(--chart-4)" },
                ]}
              />
            </Panel>
            <Panel
              title="Revenue by subscription duration"
              description="Share of recurring revenue by billing period."
            >
              <DonutChart
                format={money}
                data={[
                  { name: "Monthly", value: Math.round(last.mrr * 0.46) },
                  { name: "Quarterly", value: Math.round(last.mrr * 0.21) },
                  { name: "Annual", value: Math.round(last.mrr * 0.33) },
                ]}
                centerValue={`$${compact(last.mrr)}`}
                centerLabel="MRR"
              />
            </Panel>
            <Panel title="Revenue by country" description="Top markets in the selected period.">
              <BarList
                tone="peach"
                items={countries.slice(0, 8).map((c) => {
                  const v = (revenue * c.share * (c.price / 10)) / 118;
                  return { label: c.name, value: v, display: money(v) };
                })}
              />
            </Panel>
            <Panel
              title="Regional pricing performance"
              description="Monthly price, conversion and revenue per paid learner."
            >
              <ul className="divide-y divide-border text-xs">
                {regions.map((r) => (
                  <li
                    key={r.region}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{r.region}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {pct(r.conversion)} conversion · ${r.arpu.toFixed(2)} ARPU ·{" "}
                        {r.revenueShare}% of revenue
                      </span>
                    </span>
                    <span className="font-heading text-sm font-bold">${r.price}/mo</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
          <Panel
            title="Subscription plans"
            description="Prices, billing durations and availability."
            action={
              <Button
                size="sm"
                onClick={() =>
                  setEditing({
                    id: `plan-${plans.length}`,
                    name: "",
                    price: 60,
                    duration: "6 months",
                    subscribers: 0,
                    active: true,
                  })
                }
              >
                <Plus /> Add plan
              </Button>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {plans.map((p) => (
                <div key={p.id} className={`${card} flex flex-col gap-3 p-4`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{p.name}</h3>
                    <StatusBadge status={p.active ? "Active" : "Paused"} />
                  </div>
                  <div className="font-heading text-3xl font-bold tracking-tight">
                    ${p.price}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      / {p.duration.toLowerCase()}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{num(p.subscribers)} learners</p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
                    <label className="flex items-center gap-2 text-xs">
                      <Switch
                        checked={p.active}
                        disabled={p.id === "free"}
                        onCheckedChange={(active) => {
                          setPlans((list) =>
                            list.map((x) => (x.id === p.id ? { ...x, active } : x)),
                          );
                          toast.success(
                            `${p.name} plan ${active ? "is available again" : "paused for new sign-ups"}`,
                          );
                        }}
                        aria-label={`${p.name} plan available`}
                      />
                      Available
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={p.id === "free"}
                      onClick={() => setEditing(p)}
                    >
                      <Pencil /> Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Discounts"
              description="Promotional codes for paid plans."
              action={
                <Button size="sm" variant="outline" onClick={() => setDiscountOpen(true)}>
                  <Tag /> New discount
                </Button>
              }
            >
              {discounts.length === 0 ? (
                <EmptyState
                  icon={Tag}
                  title="No discounts yet"
                  text="Create a code to offer a percentage off a paid plan."
                />
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {discounts.map((d) => (
                    <li
                      key={d.code}
                      className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-2.5"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {d.code} · {d.percent}% off
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {d.plan} · used {num(d.uses)} times
                        </span>
                      </span>
                      <Switch
                        checked={d.active}
                        aria-label={`${d.code} active`}
                        onCheckedChange={(active) =>
                          setDiscounts((list) =>
                            list.map((x) => (x.code === d.code ? { ...x, active } : x)),
                          )
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${d.code}`}
                        onClick={() => setRemoving(d)}
                      >
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel
              title="Regional pricing"
              description="Monthly plan price by region, in US dollars."
            >
              <ul className="divide-y divide-border text-xs">
                {regions.map((r) => (
                  <li
                    key={r.region}
                    className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-2"
                  >
                    <span className="truncate font-medium">{r.region}</span>
                    <span className="tabular-nums">${r.price}.00</span>
                    <Button variant="ghost" size="sm" onClick={() => setRegionEdit(r)}>
                      <Pencil /> Change
                    </Button>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="transactions">
          <Panel title="Transaction history" description="Sample payments, most recent first.">
            <DataTable
              rows={status === "Any status" ? txns : txns.filter((t) => t.status === status)}
              columns={txnColumns}
              getId={(t) => t.id}
              pageSize={10}
              searchText={(t) => `${t.id} ${t.name} ${t.country} ${t.method}`}
              searchPlaceholder="Search transactions"
              defaultSort={{ key: "ts", dir: "desc" }}
              toolbar={
                <FilterSelect
                  label="Payment status"
                  value={status}
                  onChange={setStatus}
                  options={["Any status", "Succeeded", "Failed", "Refunded", "Pending"]}
                />
              }
            />
          </Panel>
        </TabsContent>
      </Tabs>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing && plans.some((p) => p.id === editing.id) ? "Edit plan" : "Add a plan"}
            </DialogTitle>
            <DialogDescription>
              Changes apply to this preview only. No learner is charged.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4">
              <Field label="Plan name">
                <Input
                  value={editing.name}
                  placeholder="Half-year"
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Price (USD)">
                  <Input
                    type="number"
                    min={0}
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Math.max(0, Number(e.target.value)) })
                    }
                  />
                </Field>
                <Field label="Billing duration">
                  <FilterSelect
                    label="Billing duration"
                    className="w-full bg-background"
                    value={editing.duration}
                    onChange={(duration) => setEditing({ ...editing, duration })}
                    options={DURATIONS}
                  />
                </Field>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button disabled={!editing?.name.trim()} onClick={savePlan}>
              Save plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={regionEdit !== null} onOpenChange={(open) => !open && setRegionEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Regional price · {regionEdit?.region}</DialogTitle>
            <DialogDescription>
              Set the monthly plan price for learners in this region.
            </DialogDescription>
          </DialogHeader>
          {regionEdit && (
            <Field label="Monthly price (USD)">
              <Input
                type="number"
                min={1}
                value={regionEdit.price}
                onChange={(e) =>
                  setRegionEdit({ ...regionEdit, price: Math.max(1, Number(e.target.value)) })
                }
              />
            </Field>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRegionEdit(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!regionEdit) return;
                const old = regions.find((r) => r.region === regionEdit.region);
                setRegions((list) =>
                  list.map((r) => (r.region === regionEdit.region ? regionEdit : r)),
                );
                log({
                  type: "Subscription",
                  action: "Updated regional price",
                  resource: `Monthly plan · ${regionEdit.region}`,
                  before: old ? `$${old.price}.00` : null,
                  after: `$${regionEdit.price}.00`,
                });
                toast.success("Regional price updated");
                setRegionEdit(null);
              }}
            >
              Save price
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={discountOpen} onOpenChange={setDiscountOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New discount</DialogTitle>
            <DialogDescription>Codes work on all paid plans in this preview.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Code">
              <Input
                value={draft.code}
                placeholder="SPRING20"
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                  })
                }
              />
            </Field>
            <Field label="Percent off">
              <Input
                type="number"
                min={1}
                max={90}
                value={draft.percent}
                onChange={(e) => setDraft({ ...draft, percent: e.target.value })}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscountOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!draft.code || discounts.some((d) => d.code === draft.code)}
              onClick={() => {
                const percent = Math.min(90, Math.max(1, Number(draft.percent) || 1));
                setDiscounts((list) => [
                  { code: draft.code, percent, plan: "All paid plans", uses: 0, active: true },
                  ...list,
                ]);
                log({
                  type: "Subscription",
                  action: "Created discount",
                  resource: draft.code,
                  after: `${percent}% off`,
                });
                toast.success(`Discount ${draft.code} created`);
                setDraft({ code: "", percent: "20" });
                setDiscountOpen(false);
              }}
            >
              Create discount
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Delete this discount?"
        description={`${removing?.code ?? "This code"} will stop working straight away. Learners who already used it keep their price.`}
        confirmLabel="Delete discount"
        onConfirm={() => {
          if (!removing) return;
          setDiscounts((list) => list.filter((d) => d.code !== removing.code));
          toast.success(`Discount ${removing.code} deleted`);
          setRemoving(null);
        }}
      />
    </>
  );
}
