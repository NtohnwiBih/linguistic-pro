"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Clock3, LogIn, Radio, Repeat2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ago,
  avgOf,
  change,
  compact,
  fmtDateTime,
  getSeries,
  makeRng,
  num,
  pick,
  rangeDays,
  sumOf,
  today,
} from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { DonutChart, TrendChart } from "../charts";
import {
  BarList,
  DataTable,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  type Column,
} from "../ui";

const durations = [
  { label: "< 5 min", sessions: 11 },
  { label: "5–10", sessions: 17 },
  { label: "10–20", sessions: 26 },
  { label: "20–30", sessions: 21 },
  { label: "30–45", sessions: 14 },
  { label: "45–60", sessions: 7 },
  { label: "60+", sessions: 4 },
];
const cohorts = ["3 Nov", "10 Nov", "17 Nov", "24 Nov", "1 Dec", "8 Dec", "15 Dec", "22 Dec"].map(
  (label, i) => ({
    label,
    size: 690 + i * 22,
    weeks: [100, 62, 51, 46, 43, 41, 39, 38]
      .slice(0, 8 - i)
      .map((v, w) => (w === 0 ? 100 : Math.round(v + i * 0.7 - (w % 2)))),
  }),
);
const dropOff = [
  { label: "Left during onboarding", value: 22.4 },
  { label: "Never started a first lesson", value: 15.8 },
  { label: "Stopped after the diagnostic test", value: 12.1 },
  { label: "Stopped within the first week", value: 9.6 },
  { label: "Stopped after a failed payment", value: 3.2 },
];
const inactivity = [
  { label: "7–14 days inactive", learners: 3840 },
  { label: "15–30 days inactive", learners: 2910 },
  { label: "31–60 days inactive", learners: 2280 },
  { label: "More than 60 days", learners: 4460 },
];
type Record_ = {
  id: string;
  name: string;
  country: string;
  started: number;
  minutes: number;
  device: string;
  browser: string;
  os: string;
  live: boolean;
  lastActive: number;
};

export function SessionsView() {
  const { range, users } = useAdmin();
  const [grain, setGrain] = useState("daily");
  const [device, setDevice] = useState("All devices");
  const [state, setState] = useState("Any state");
  const cur = rangeDays(range);
  const prev = rangeDays(range, 1);
  const sessions = sumOf(cur, "sessions");
  const series =
    grain === "daily"
      ? getSeries("30d").slice(-14)
      : grain === "weekly"
        ? getSeries("90d")
        : getSeries("12m");
  const records = useMemo(() => {
    const r = makeRng(5);
    return users.slice(0, 72).map((u, i): Record_ => {
      const live = i % 6 === 0;
      const os =
        u.device === "Desktop"
          ? pick(["Windows", "macOS", "ChromeOS"], r())
          : pick(["Android", "Android", "iOS"], r());
      return {
        id: `sess-${u.id}`,
        name: u.name,
        country: u.country,
        started: u.lastLogin,
        minutes: Math.round(4 + r() * 52),
        device: u.device,
        browser:
          os === "iOS" || os === "macOS"
            ? pick(["Safari", "Chrome"], r())
            : pick(["Chrome", "Chrome", "Edge", "Firefox", "Samsung Internet"], r()),
        os,
        live,
        lastActive: live ? today.ts - Math.round(r() * 4 * 60_000) : u.lastLogin + 20 * 60_000,
      };
    });
  }, [users]);
  const filtered = records.filter(
    (s) =>
      (device === "All devices" || s.device === device) &&
      (state === "Any state" || (state === "Active now") === s.live),
  );
  const columns: Column<Record_>[] = [
    {
      key: "name",
      header: "Learner",
      cell: (s) => <span className="font-medium">{s.name}</span>,
      sort: (s) => s.name,
    },
    {
      key: "state",
      header: "State",
      cell: (s) => (
        <StatusBadge status={s.live ? "Live" : "Ended"} tone={s.live ? "mint" : "neutral"} />
      ),
      sort: (s) => Number(s.live),
    },
    {
      key: "started",
      header: "Started",
      cell: (s) => fmtDateTime(s.started),
      sort: (s) => s.started,
      from: "md",
    },
    {
      key: "minutes",
      header: "Duration",
      cell: (s) => `${s.minutes} min`,
      sort: (s) => s.minutes,
      align: "right",
    },
    {
      key: "lastActive",
      header: "Last active",
      cell: (s) => ago(s.lastActive),
      sort: (s) => s.lastActive,
      from: "sm",
    },
    { key: "device", header: "Device", cell: (s) => s.device, sort: (s) => s.device, from: "sm" },
    {
      key: "browser",
      header: "Browser / OS",
      cell: (s) => `${s.browser} · ${s.os}`,
      sort: (s) => s.browser,
      from: "lg",
    },
    {
      key: "country",
      header: "Country",
      cell: (s) => s.country,
      sort: (s) => s.country,
      from: "lg",
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Sessions and engagement"
        title="When learners show up, and how long they stay"
        description="Live sessions, engagement trends, devices and retention for the selected period."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi
          icon={Radio}
          label="Active sessions right now"
          value={num(1284)}
          note="updated a minute ago"
        />
        <Kpi
          icon={CalendarClock}
          tone="blue"
          label="Sessions"
          value={compact(sessions)}
          delta={change(sessions, sumOf(prev, "sessions"))}
        />
        <Kpi
          icon={Clock3}
          tone="lavender"
          label="Average session"
          value={`${avgOf(cur, "avgSession").toFixed(1)} min`}
          delta={change(avgOf(cur, "avgSession"), avgOf(prev, "avgSession"))}
        />
        <Kpi
          icon={Repeat2}
          tone="peach"
          label="Sessions per learner"
          value={(sessions / sumOf(cur, "dau")).toFixed(2)}
          note="per active day"
        />
        <Kpi
          icon={LogIn}
          label="Login frequency"
          value="4.3 days"
          note="per week, active learners"
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Sessions"
          description="Daily, weekly or monthly totals."
          action={
            <ToggleGroup
              type="single"
              size="sm"
              value={grain}
              onValueChange={(v) => v && setGrain(v)}
              aria-label="Session grouping"
            >
              <ToggleGroupItem value="daily" className="text-xs">
                Daily
              </ToggleGroupItem>
              <ToggleGroupItem value="weekly" className="text-xs">
                Weekly
              </ToggleGroupItem>
              <ToggleGroupItem value="monthly" className="text-xs">
                Monthly
              </ToggleGroupItem>
            </ToggleGroup>
          }
        >
          <TrendChart
            type="bar"
            data={series}
            series={[{ key: "sessions", label: "Sessions", color: "var(--chart-1)" }]}
          />
        </Panel>
        <Panel title="Engagement trend" description="Average minutes per session.">
          <TrendChart
            type="line"
            data={getSeries(range)}
            format={(v) => `${v.toFixed(0)}m`}
            domain={[15, 28]}
            series={[{ key: "avgSession", label: "Average session", color: "var(--chart-4)" }]}
          />
        </Panel>
        <Panel title="Session duration distribution" description="Share of sessions by length.">
          <TrendChart
            type="bar"
            data={durations}
            format={(v) => `${v}%`}
            series={[{ key: "sessions", label: "Sessions", color: "var(--chart-2)" }]}
          />
        </Panel>
        <Panel
          title="Returning versus new users"
          description="Active learners in the selected period."
        >
          <DonutChart
            data={[
              { name: "Returning", value: Math.round(sumOf(cur, "returning")) },
              {
                name: "New",
                value: Math.round(sumOf(cur, "dau") - sumOf(cur, "returning")),
                color: "var(--chart-5)",
              },
            ]}
            centerValue={`${((sumOf(cur, "returning") / sumOf(cur, "dau")) * 100).toFixed(0)}%`}
            centerLabel="returning"
          />
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Devices" description="Share of sessions.">
          <DonutChart
            data={[
              { name: "Mobile", value: 58 },
              { name: "Desktop", value: 33 },
              { name: "Tablet", value: 9 },
            ]}
            percentOnly
            centerValue="58%"
            centerLabel="mobile"
          />
        </Panel>
        <Panel title="Browsers">
          <BarList
            tone="blue"
            items={[
              ["Chrome", 54.2],
              ["Safari", 21.6],
              ["Samsung Internet", 9.8],
              ["Edge", 7.1],
              ["Firefox", 4.4],
              ["Other", 2.9],
            ].map(([label, value]) => ({
              label: String(label),
              value: Number(value),
              display: `${value}%`,
            }))}
          />
        </Panel>
        <Panel title="Operating systems">
          <BarList
            tone="lavender"
            items={[
              ["Android", 44.7],
              ["Windows", 24.3],
              ["iOS", 19.2],
              ["macOS", 8.6],
              ["ChromeOS", 2.1],
              ["Linux", 1.1],
            ].map(([label, value]) => ({
              label: String(label),
              value: Number(value),
              display: `${value}%`,
            }))}
          />
        </Panel>
      </div>
      <Panel
        className="mt-4"
        title="Retention cohorts"
        description="Share of each weekly sign-up group still active in the weeks after joining."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-1 text-center text-[11px]">
            <thead className="text-muted-foreground">
              <tr>
                <th className="px-2 py-1 text-left font-medium">Joined week of</th>
                <th className="px-2 py-1 font-medium">Learners</th>
                {Array.from({ length: 8 }, (_, w) => (
                  <th key={w} className="px-2 py-1 font-medium">
                    W{w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.map((c) => (
                <tr key={c.label}>
                  <th scope="row" className="whitespace-nowrap px-2 py-1.5 text-left font-medium">
                    {c.label}
                  </th>
                  <td className="px-2 py-1.5 tabular-nums text-muted-foreground">{c.size}</td>
                  {Array.from({ length: 8 }, (_, w) => {
                    const v = c.weeks[w];
                    return v === undefined ? (
                      <td key={w} className="rounded-md bg-muted/50 py-1.5 text-muted-foreground">
                        ·
                      </td>
                    ) : (
                      <td
                        key={w}
                        className="rounded-md py-1.5 font-medium tabular-nums"
                        style={{
                          background: `color-mix(in oklch, var(--primary) ${Math.round(v * 0.75)}%, var(--card))`,
                          color: v > 55 ? "var(--primary-foreground)" : "var(--foreground)",
                        }}
                      >
                        {v}%
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Drop-off analysis" description="Where learners stop, as a share of sign-ups.">
          <BarList tone="rose" items={dropOff.map((d) => ({ ...d, display: `${d.value}%` }))} />
        </Panel>
        <Panel title="Inactivity" description="Learners who have not practised recently.">
          <ul className="divide-y divide-border">
            {inactivity.map((i) => (
              <li
                key={i.label}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-xs"
              >
                <span>
                  <span className="block font-medium">{i.label}</span>
                  <span className="text-muted-foreground">{num(i.learners)} learners</span>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast.success("Re-engagement email prepared", {
                      description: `A draft for ${num(i.learners)} learners is ready. Nothing is sent in this preview.`,
                    })
                  }
                >
                  Draft reminder
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel
        className="mt-4"
        title="Session records"
        description="Recent sessions with device and last-active time."
      >
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(s) => s.id}
          searchText={(s) => `${s.name} ${s.country} ${s.browser} ${s.os}`}
          searchPlaceholder="Search sessions"
          defaultSort={{ key: "lastActive", dir: "desc" }}
          toolbar={
            <>
              <FilterSelect
                label="Device"
                value={device}
                onChange={setDevice}
                options={["All devices", "Mobile", "Desktop", "Tablet"]}
              />
              <FilterSelect
                label="Session state"
                value={state}
                onChange={setState}
                options={["Any state", "Active now", "Ended"]}
              />
            </>
          }
        />
      </Panel>
    </>
  );
}
