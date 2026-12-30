"use client";

import { useState } from "react";
import { Activity, Database, HardDrive, Mail, RotateCw, ShieldCheck, Timer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NOW, ago, makeRng, num } from "@/lib/admin/data";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";
import {
  BarList,
  DataTable,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  useRefresh,
  type Column,
} from "../ui";

const services = [
  { name: "Learner web app", status: "Operational", uptime: 99.99, note: "Median page load 1.2 s" },
  { name: "API", status: "Operational", uptime: 99.98, note: "p95 response 238 ms" },
  { name: "Database", status: "Operational", uptime: 100, note: "Primary and 2 replicas in sync" },
  {
    name: "Speaking audio uploads",
    status: "Degraded",
    uptime: 99.41,
    note: "Elevated timeouts on Android Chrome",
  },
  {
    name: "Writing feedback",
    status: "Operational",
    uptime: 99.92,
    note: "Median feedback time 6.4 s",
  },
  {
    name: "Email delivery",
    status: "Operational",
    uptime: 99.95,
    note: "98.4% delivered in the last 24 h",
  },
  {
    name: "Payments",
    status: "Operational",
    uptime: 99.97,
    note: "23 regional card retries pending",
  },
  { name: "File storage", status: "Operational", uptime: 100, note: "62% of capacity used" },
];
type Job = { name: string; schedule: string; last: number; seconds: number; status: string };
const seedJobs: Job[] = [
  {
    name: "daily-practice-reminders",
    schedule: "Every day 07:00 local",
    last: NOW - 5 * 3_600_000,
    seconds: 412,
    status: "Succeeded",
  },
  {
    name: "weekly-progress-digest",
    schedule: "Mondays 06:00 UTC",
    last: NOW - 6 * 3_600_000,
    seconds: 1290,
    status: "Failed",
  },
  {
    name: "subscription-renewals",
    schedule: "Every hour",
    last: NOW - 22 * 60_000,
    seconds: 38,
    status: "Succeeded",
  },
  {
    name: "band-estimate-recalculation",
    schedule: "Every 6 hours",
    last: NOW - 2 * 3_600_000,
    seconds: 846,
    status: "Succeeded",
  },
  {
    name: "speaking-audio-cleanup",
    schedule: "Every day 02:00 UTC",
    last: NOW - 10 * 3_600_000,
    seconds: 204,
    status: "Succeeded",
  },
  {
    name: "analytics-rollup",
    schedule: "Every 15 minutes",
    last: NOW - 4 * 60_000,
    seconds: 12,
    status: "Running",
  },
  {
    name: "failed-payment-retries",
    schedule: "Every day 09:00 UTC",
    last: NOW - 3 * 3_600_000,
    seconds: 67,
    status: "Queued",
  },
];
const incidents = [
  {
    title: "Speaking uploads timing out on Android",
    status: "Degraded",
    ts: NOW - 70 * 60_000,
    text: "Investigating. Upload worker restarted twice; a fix is in review.",
  },
  {
    title: "Mock exam timer drift",
    status: "Resolved",
    ts: NOW - 4 * 86_400_000,
    text: "Fixed in 4.17.2. Affected 0.3% of full mock exams.",
  },
  {
    title: "Delayed password reset emails",
    status: "Resolved",
    ts: NOW - 17 * 86_400_000,
    text: "Provider queue backlog cleared after 24 minutes.",
  },
];
const uptimeDays = (() => {
  const r = makeRng(404);
  return Array.from({ length: 60 }, (_, i) =>
    i === 59 || i === 42 ? "Degraded" : r() < 0.015 ? "Outage" : "Operational",
  );
})();

export function HealthView() {
  const { log } = useAdmin();
  const [jobs, setJobs] = useState(seedJobs);
  const [probeFailed, setProbeFailed] = useState(true);
  const { loading, refresh } = useRefresh(900);
  const jobColumns: Column<Job>[] = [
    {
      key: "name",
      header: "Job",
      cell: (j) => <span className="font-mono text-[11px] font-medium">{j.name}</span>,
      sort: (j) => j.name,
    },
    { key: "schedule", header: "Schedule", cell: (j) => j.schedule, from: "md" },
    { key: "last", header: "Last run", cell: (j) => ago(j.last), sort: (j) => j.last, from: "sm" },
    {
      key: "seconds",
      header: "Duration",
      cell: (j) =>
        j.seconds >= 60
          ? `${Math.floor(j.seconds / 60)} min ${j.seconds % 60} s`
          : `${j.seconds} s`,
      sort: (j) => j.seconds,
      align: "right",
      from: "md",
    },
    {
      key: "status",
      header: "Status",
      cell: (j) => <StatusBadge status={j.status} />,
      sort: (j) => j.status,
    },
    {
      key: "retry",
      header: "",
      align: "right",
      cell: (j) =>
        j.status === "Failed" ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setJobs((list) =>
                list.map((x) => (x.name === j.name ? { ...x, status: "Queued", last: NOW } : x)),
              );
              log({
                type: "System",
                action: "Retried failed job",
                resource: j.name,
                before: "Failed",
                after: "Queued",
              });
              toast.success("Job queued again", { description: j.name });
            }}
          >
            <RotateCw /> Retry
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader
        kicker="System health"
        title="Calm systems, confident learners"
        description="Uptime, service status, background jobs, database and storage. All values are sample data."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi icon={ShieldCheck} label="Uptime (90 days)" value="99.97%" note="13 min of downtime" />
        <Kpi
          icon={Activity}
          tone="peach"
          label="Services degraded"
          value={`${services.filter((s) => s.status !== "Operational").length} of ${services.length}`}
        />
        <Kpi
          icon={Timer}
          tone="blue"
          label="Jobs succeeded (24 h)"
          value="98.6%"
          note="2 failures"
        />
        <Kpi
          icon={Mail}
          tone="lavender"
          label="Email delivery (24 h)"
          value="98.4%"
          note="212 bounced"
        />
        <Kpi icon={HardDrive} tone="mint" label="Storage used" value="62%" note="1.86 of 3 TB" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Service status" description="Current state of each part of the platform.">
          <ul className="divide-y divide-border">
            {services.map((s) => (
              <li
                key={s.name}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-xs"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {s.note} · {s.uptime}% uptime
                  </span>
                </span>
                <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        </Panel>
        <div className="grid gap-4">
          <Panel title="Uptime, last 60 days" description="Each bar is one day.">
            <div
              className="flex h-12 items-stretch gap-[2px]"
              role="img"
              aria-label="Uptime for the last 60 days: mostly operational, with two degraded days"
            >
              {uptimeDays.map((d, i) => (
                <span
                  key={i}
                  title={`${60 - i} days ago: ${d}`}
                  className={cn(
                    "flex-1 rounded-[2px]",
                    d === "Operational"
                      ? "bg-ink-mint/70"
                      : d === "Degraded"
                        ? "bg-ink-peach"
                        : "bg-ink-rose",
                  )}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>60 days ago</span>
              <span>Today</span>
            </div>
          </Panel>
          <Panel title="Database health" description="Primary database indicators.">
            <dl className="grid grid-cols-2 gap-4 text-xs">
              {[
                ["Connections in use", "184 of 500", "Healthy"],
                ["Average query time", "11 ms", "Healthy"],
                ["Replication lag", "0.4 s", "Healthy"],
                ["Slow queries (24 h)", "14", "Warning"],
              ].map(([label, value, state]) => (
                <div key={label}>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Database className="size-3.5" /> {label}
                  </dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-heading text-lg font-bold">{value}</span>
                    <StatusBadge status={state ?? "Healthy"} />
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
        <Panel title="Storage usage" description="Gigabytes used, by kind of file.">
          <BarList
            tone="blue"
            items={[
              ["Speaking recordings", 1120],
              ["Lesson audio", 410],
              ["Images and documents", 190],
              ["Database backups", 96],
              ["Exports and logs", 44],
            ].map(([label, value]) => ({
              label: String(label),
              value: Number(value),
              display: `${num(Number(value))} GB`,
            }))}
          />
        </Panel>
        <Panel
          title="Regional response checks"
          description="Response time measured from learner regions."
          state={loading ? "loading" : probeFailed ? "error" : "ready"}
          onRetry={() => refresh(() => setProbeFailed(false))}
        >
          <BarList
            tone="lavender"
            items={[
              ["South Asia · Mumbai", 142],
              ["Southeast Asia · Singapore", 118],
              ["Africa · Lagos", 231],
              ["Middle East · Dubai", 164],
              ["Latin America · São Paulo", 207],
            ].map(([label, value]) => ({
              label: String(label),
              value: Number(value),
              display: `${value} ms`,
            }))}
          />
        </Panel>
      </div>
      <Panel
        className="mt-4"
        title="Background jobs"
        description="Scheduled work and its latest result."
      >
        <DataTable
          rows={jobs}
          columns={jobColumns}
          getId={(j) => j.name}
          pageSize={7}
          searchText={(j) => `${j.name} ${j.status}`}
          searchPlaceholder="Search jobs"
        />
      </Panel>
      <Panel
        className="mt-4"
        title="Incidents and system activity"
        description="Recent events affecting learners."
      >
        <ol className="relative ml-1.5 border-l border-border">
          {incidents.map((i) => (
            <li key={i.title} className="relative pb-4 pl-5 last:pb-0">
              <span className="absolute -left-[5px] top-1 size-2.5 rounded-full border-2 border-card bg-primary" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium">{i.title}</span>
                <StatusBadge status={i.status} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{i.text}</p>
              <p className="text-[11px] text-muted-foreground">{ago(i.ts)}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </>
  );
}
