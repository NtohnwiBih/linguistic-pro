"use client";

import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  Clock3,
  CreditCard,
  DollarSign,
  Hourglass,
  Percent,
  RefreshCw,
  Repeat,
  UserMinus,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ago,
  avgOf,
  change,
  compact,
  countries,
  fmtDate,
  getSeries,
  initials,
  money,
  num,
  pct,
  rangeDays,
  rangeInfo,
  sumOf,
  type Day,
} from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { DonutChart, TrendChart } from "../charts";
import { BarList, Kpi, PageHeader, Panel, StatusBadge, eyebrow, useRefresh } from "../ui";

const practiceMix = [
  { name: "Listening", value: 27 },
  { name: "Reading", value: 24 },
  { name: "Writing", value: 19 },
  { name: "Speaking", value: 16 },
  { name: "Vocabulary & mock exams", value: 14 },
];

export function OverviewView() {
  const { range, users, audit, notices } = useAdmin();
  const { loading, refresh } = useRefresh();
  const cur = rangeDays(range);
  const prev = rangeDays(range, 1);
  const last = cur[cur.length - 1] as Day;
  const before = prev[prev.length - 1] as Day;
  const series = getSeries(range);
  const label = rangeInfo(range).label.toLowerCase();
  const sumDelta = (key: keyof Day) => change(sumOf(cur, key), sumOf(prev, key));
  const lastDelta = (key: keyof Day) => change(last[key], before[key]);
  const conversion = (last.paid / last.totalUsers) * 100;
  const prevConversion = (before.paid / before.totalUsers) * 100;
  const hours = sumOf(cur, "hours");
  const alerts = notices.filter((n) => n.severity !== "Info").slice(0, 4);

  return (
    <>
      <PageHeader
        kicker="Platform overview"
        title="Growing a little, every day"
        description={`How LinguisticPro is doing across learners, revenue and study time over the ${label}.`}
      >
        <Button variant="outline" size="sm" onClick={() => refresh()} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : ""} />{" "}
          {loading ? "Refreshing" : "Refresh data"}
        </Button>
        <Button asChild size="sm">
          <Link href="/admin/analytics">
            Full analytics <ArrowUpRight />
          </Link>
        </Button>
      </PageHeader>

      <h2 className={eyebrow}>Growth</h2>
      <div className="mb-6 mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi
          loading={loading}
          icon={Users}
          label="Total registered users"
          value={num(last.totalUsers)}
          delta={lastDelta("totalUsers")}
          note="vs previous period"
        />
        <Kpi
          loading={loading}
          icon={UserPlus}
          tone="blue"
          label="New registrations"
          value={num(sumOf(cur, "registrations"))}
          delta={sumDelta("registrations")}
          note={label}
        />
        <Kpi
          loading={loading}
          icon={Activity}
          tone="lavender"
          label="Daily active users"
          value={num(last.dau)}
          delta={change(avgOf(cur, "dau"), avgOf(prev, "dau"))}
          hint="Learners who opened a lesson, exercise or mock exam in a day."
        />
        <Kpi
          loading={loading}
          icon={Activity}
          tone="lavender"
          label="Weekly / monthly active"
          value={`${compact(last.wau)} / ${compact(last.mau)}`}
          delta={lastDelta("mau")}
          note="WAU / MAU"
        />
        <Kpi
          loading={loading}
          icon={BadgeCheck}
          label="Verified accounts"
          value={num(last.totalUsers * 0.862)}
          note="86.2% of all accounts"
          hint="Accounts that confirmed their email address."
        />
      </div>

      <h2 className={eyebrow}>Subscriptions and revenue</h2>
      <div className="mb-6 mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi
          loading={loading}
          icon={DollarSign}
          tone="peach"
          label="Monthly recurring revenue"
          value={money(last.mrr)}
          delta={lastDelta("mrr")}
          hint="MRR: the value of all active subscriptions, normalised to one month."
        />
        <Kpi
          loading={loading}
          icon={CreditCard}
          tone="peach"
          label="Active subscriptions"
          value={num(last.paid)}
          delta={lastDelta("paid")}
        />
        <Kpi
          loading={loading}
          icon={Wallet}
          tone="blue"
          label="Free vs paid users"
          value={`${compact(last.totalUsers - last.paid)} / ${compact(last.paid)}`}
          note={`${pct(conversion)} paid`}
        />
        <Kpi
          loading={loading}
          icon={Percent}
          label="Subscription conversion"
          value={pct(conversion, 2)}
          delta={conversion - prevConversion}
          note="points"
          hint="Share of registered learners with an active paid plan."
        />
      </div>

      <h2 className={eyebrow}>Engagement and learning</h2>
      <div className="mb-6 mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi
          loading={loading}
          icon={Clock3}
          tone="blue"
          label="Average session"
          value={`${avgOf(cur, "avgSession").toFixed(1)} min`}
          delta={change(avgOf(cur, "avgSession"), avgOf(prev, "avgSession"))}
        />
        <Kpi
          loading={loading}
          icon={Hourglass}
          tone="lavender"
          label="Total learning hours"
          value={compact(hours)}
          delta={sumDelta("hours")}
          note={label}
        />
        <Kpi
          loading={loading}
          icon={BookOpenCheck}
          label="Lesson completion rate"
          value="71.4%"
          delta={2.1}
          note="points"
          hint="Lessons finished out of lessons started."
        />
        <Kpi
          loading={loading}
          icon={Repeat}
          label="30-day retention"
          value="43.8%"
          delta={1.6}
          note="points"
          hint="Learners still active 30 days after signing up."
        />
        <Kpi
          loading={loading}
          icon={UserMinus}
          tone="rose"
          label="Churn rate"
          value="3.2%"
          delta={-0.4}
          invert
          note="points"
          hint="Paid learners who cancelled in the month."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="User growth"
          description="Total registered learners."
          state={loading ? "loading" : "ready"}
        >
          <TrendChart
            data={series}
            series={[{ key: "totalUsers", label: "Registered users", color: "var(--chart-1)" }]}
            domain={[
              Math.floor((series[0]?.totalUsers ?? 0) * 0.98),
              Math.ceil(last.totalUsers * 1.005),
            ]}
          />
        </Panel>
        <Panel
          title="Active users over time"
          description="Daily, weekly and monthly active learners."
          state={loading ? "loading" : "ready"}
        >
          <TrendChart
            type="line"
            data={series}
            series={[
              { key: "mau", label: "Monthly", color: "var(--chart-1)" },
              { key: "wau", label: "Weekly", color: "var(--chart-2)" },
              { key: "dau", label: "Daily", color: "var(--chart-4)" },
            ]}
          />
        </Panel>
        <Panel
          title="Subscription and revenue trends"
          description="Collected revenue and active paid plans."
          state={loading ? "loading" : "ready"}
        >
          <Tabs defaultValue="revenue">
            <TabsList className="mb-3">
              <TabsTrigger value="revenue">Revenue</TabsTrigger>
              <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            </TabsList>
            <TabsContent value="revenue">
              <TrendChart
                type="bar"
                data={series}
                format={(v) => `$${compact(v)}`}
                series={[{ key: "revenue", label: "Revenue", color: "var(--chart-3)" }]}
              />
            </TabsContent>
            <TabsContent value="subscriptions">
              <TrendChart
                data={series}
                series={[{ key: "paid", label: "Active subscriptions", color: "var(--chart-1)" }]}
                domain={[Math.floor((series[0]?.paid ?? 0) * 0.97), Math.ceil(last.paid * 1.01)]}
              />
            </TabsContent>
          </Tabs>
        </Panel>
        <Panel
          title="New versus returning users"
          description="Who is active: first-time learners or people coming back."
          state={loading ? "loading" : "ready"}
        >
          <TrendChart
            type="bar"
            stacked
            data={series.map((p) => ({
              label: p.label,
              returning: Math.round(p.returning),
              fresh: Math.round(p.dau - p.returning),
            }))}
            series={[
              { key: "returning", label: "Returning", color: "var(--chart-1)" },
              { key: "fresh", label: "New", color: "var(--chart-5)" },
            ]}
          />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel
          title="Learners by country"
          description="Share of registered learners."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/users">All users</Link>
            </Button>
          }
        >
          <BarList
            items={countries.slice(0, 8).map((c) => ({
              label: c.name,
              value: c.share,
              display: pct(c.share),
              sub: num((last.totalUsers * c.share) / 100),
            }))}
          />
        </Panel>
        <Panel title="Learning activity breakdown" description="Where practice time goes.">
          <DonutChart
            data={practiceMix.map((p) => ({ ...p, value: Math.round((hours * p.value) / 100) }))}
            centerValue={compact(hours)}
            centerLabel="hours"
          />
        </Panel>
        <Panel
          title="Alerts and platform events"
          description="Things that may need attention."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/notifications">View all</Link>
            </Button>
          }
        >
          <ul className="space-y-3">
            {alerts.map((n) => (
              <li key={n.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={n.severity} />
                  <span className="text-[11px] text-muted-foreground">{ago(n.ts)}</span>
                </div>
                <p className="mt-2 text-xs font-medium leading-snug">{n.title}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Recent registrations" description="The newest learners on the platform.">
          <ul className="divide-y divide-border">
            {users.slice(0, 6).map((u) => (
              <li key={u.id}>
                <Link
                  href={`/admin/users/${u.id}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:opacity-80"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-secondary text-[11px] font-semibold text-primary">
                    {initials(u.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{u.name}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {u.country} · IELTS {u.test} · joined {fmtDate(u.registeredAt)}
                    </span>
                  </span>
                  <StatusBadge status={u.plan} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="Recent platform activity"
          description="Latest actions by the team."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/audit">Audit log</Link>
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {audit.slice(0, 6).map((a) => (
              <li
                key={a.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium">
                    {a.action}{" "}
                    <span className="font-normal text-muted-foreground">· {a.resource}</span>
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {a.actor} · {a.role}
                  </span>
                </span>
                <span className="whitespace-nowrap text-[11px] text-muted-foreground">
                  {ago(a.ts)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
