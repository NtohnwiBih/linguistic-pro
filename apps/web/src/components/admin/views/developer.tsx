"use client";

import { useMemo, useState } from "react";
import { Bug, GitBranch, Gauge, RefreshCw, ServerCrash, Tag, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { NOW, ago, compact, fmtDateTime, getSeries, makeRng, num, pick } from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { TrendChart } from "../charts";
import {
  DataTable,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  useRefresh,
  type Column,
} from "../ui";

type Endpoint = { path: string; method: string; rpm: number; p95: number; errors: number };
const endpoints: Endpoint[] = [
  { path: "/v1/practice/attempts", method: "POST", rpm: 1840, p95: 212, errors: 0.21 },
  { path: "/v1/lessons/:id", method: "GET", rpm: 3120, p95: 96, errors: 0.04 },
  { path: "/v1/speaking/uploads", method: "POST", rpm: 410, p95: 1240, errors: 2.38 },
  { path: "/v1/writing/feedback", method: "POST", rpm: 290, p95: 2860, errors: 0.92 },
  { path: "/v1/auth/session", method: "POST", rpm: 760, p95: 143, errors: 0.31 },
  { path: "/v1/study-plan", method: "GET", rpm: 1260, p95: 118, errors: 0.06 },
  { path: "/v1/billing/webhooks", method: "POST", rpm: 38, p95: 310, errors: 0.74 },
  { path: "/v1/mock-exams/:id/submit", method: "POST", rpm: 64, p95: 890, errors: 0.45 },
];
type Issue = {
  id: string;
  title: string;
  where: string;
  severity: string;
  count: number;
  users: number;
  ts: number;
  stack: string;
};
const issues: Issue[] = [
  {
    id: "LP-4821",
    title: "UploadTimeoutError: audio chunk 3 not acknowledged",
    where: "speaking-upload-worker",
    severity: "Critical",
    count: 412,
    users: 187,
    ts: NOW - 9 * 60_000,
    stack:
      "UploadTimeoutError: audio chunk 3 not acknowledged\n  at ChunkUploader.await (uploader.ts:118)\n  at SpeakingRecorder.finish (recorder.ts:64)\n  at async submitAttempt (attempts.ts:41)",
  },
  {
    id: "LP-4817",
    title: "TypeError: Cannot read properties of undefined (reading 'bandEstimate')",
    where: "web · insights page",
    severity: "Error",
    count: 96,
    users: 71,
    ts: NOW - 52 * 60_000,
    stack:
      "TypeError: Cannot read properties of undefined (reading 'bandEstimate')\n  at InsightsSummary (insights-summary.tsx:27)\n  at renderWithHooks (react-dom.js:1204)",
  },
  {
    id: "LP-4809",
    title: "PaymentDeclined: issuer unavailable (NG)",
    where: "billing-service",
    severity: "Warning",
    count: 23,
    users: 23,
    ts: NOW - 3 * 3_600_000,
    stack:
      "PaymentDeclined: issuer unavailable\n  at chargeRenewal (renewals.ts:88)\n  at async runRenewalBatch (renewals.ts:31)",
  },
  {
    id: "LP-4795",
    title: "FeedbackModelTimeout after 30s",
    where: "writing-feedback",
    severity: "Error",
    count: 41,
    users: 38,
    ts: NOW - 7 * 3_600_000,
    stack:
      "FeedbackModelTimeout after 30s\n  at requestFeedback (feedback.ts:52)\n  at async gradeEssay (grade.ts:19)",
  },
  {
    id: "LP-4788",
    title: "Slow query: study_plan_items by learner (1.8s)",
    where: "database",
    severity: "Warning",
    count: 14,
    users: 0,
    ts: NOW - 19 * 3_600_000,
    stack:
      "Slow query (1812 ms)\n  SELECT … FROM study_plan_items WHERE learner_id = $1 ORDER BY due_at\n  Suggested: index on (learner_id, due_at)",
  },
];
const deployments = [
  {
    version: "4.18.0",
    env: "Production",
    by: "Mei Tanaka",
    ts: NOW - 9 * 3_600_000,
    status: "Live",
    note: "Coherence feedback for Writing Task 2",
  },
  {
    version: "4.18.0-rc.2",
    env: "Staging",
    by: "Jonas Weber",
    ts: NOW - 31 * 3_600_000,
    status: "Succeeded",
    note: "Release candidate",
  },
  {
    version: "4.17.2",
    env: "Production",
    by: "Jonas Weber",
    ts: NOW - 4 * 86_400_000,
    status: "Succeeded",
    note: "Fix mock exam timer drift",
  },
  {
    version: "4.17.1",
    env: "Production",
    by: "Mei Tanaka",
    ts: NOW - 6 * 86_400_000,
    status: "Failed",
    note: "Rolled back: migration timeout",
  },
  {
    version: "4.17.0",
    env: "Production",
    by: "Mei Tanaka",
    ts: NOW - 11 * 86_400_000,
    status: "Succeeded",
    note: "Regional pricing for South Asia",
  },
];
type Log = { id: string; ts: number; level: string; service: string; message: string };
const MESSAGES: [string, string, string][] = [
  ["Info", "api", "GET /v1/lessons/482 200 in 84 ms"],
  ["Info", "api", "POST /v1/practice/attempts 201 in 190 ms"],
  ["Info", "worker", "Job weekly-progress-digest finished: 31,204 emails queued"],
  ["Warn", "billing-service", "Renewal retry scheduled for subscription sub_8f31 (attempt 2 of 4)"],
  ["Error", "speaking-upload-worker", "UploadTimeoutError: audio chunk 3 not acknowledged"],
  ["Info", "auth", "Session refreshed for learner u1042"],
  ["Warn", "api", "Rate limit reached for IP 41.203.x.x on /v1/auth/session"],
  ["Error", "writing-feedback", "FeedbackModelTimeout after 30s, request re-queued"],
  ["Info", "email", "Delivered 'Daily practice reminder' batch 14 of 22"],
  ["Debug", "cache", "Study plan cache refreshed: 1,284 keys"],
  ["Warn", "database", "Slow query 1812 ms on study_plan_items"],
  ["Info", "deploy", "Release 4.18.0 healthy after 10 minutes"],
];

export function DeveloperView() {
  const { range } = useAdmin();
  const { loading, refresh } = useRefresh();
  const [level, setLevel] = useState("All levels");
  const [service, setService] = useState("All services");
  const [issue, setIssue] = useState<Issue | null>(null);
  const series = getSeries(range).map((p, i) => ({
    label: p.label,
    p50: Math.round(82 + Math.sin(i / 2) * 9 + (i % 5)),
    p95: Math.round(238 + Math.sin(i / 3) * 34 + (i % 7) * 6),
    requests: Math.round(p.sessions * 41),
    failed: Math.round(p.sessions * 41 * (0.0031 + (i % 6 === 5 ? 0.004 : 0))),
  }));
  const requests = series.reduce((s, p) => s + p.requests, 0);
  const failed = series.reduce((s, p) => s + p.failed, 0);
  const logs = useMemo(() => {
    const r = makeRng(77);
    return Array.from({ length: 90 }, (_, i): Log => {
      const [lvl, svc, message] = pick(MESSAGES, r());
      return {
        id: `l${i}`,
        ts: NOW - Math.round(i * 47_000 + r() * 30_000),
        level: lvl,
        service: svc,
        message,
      };
    });
  }, []);
  const services = ["All services", ...Array.from(new Set(logs.map((l) => l.service)))];
  const logColumns: Column<Log>[] = [
    {
      key: "ts",
      header: "Time",
      cell: (l) => (
        <span className="whitespace-nowrap tabular-nums">
          {fmtDateTime(l.ts).slice(-5)} <span className="text-muted-foreground">· {ago(l.ts)}</span>
        </span>
      ),
      sort: (l) => l.ts,
    },
    {
      key: "level",
      header: "Level",
      cell: (l) => (
        <StatusBadge
          status={l.level}
          tone={
            l.level === "Error"
              ? "rose"
              : l.level === "Warn"
                ? "peach"
                : l.level === "Debug"
                  ? "neutral"
                  : "blue"
          }
        />
      ),
      sort: (l) => l.level,
    },
    {
      key: "service",
      header: "Service",
      cell: (l) => <span className="font-mono text-[11px]">{l.service}</span>,
      sort: (l) => l.service,
      from: "sm",
    },
    {
      key: "message",
      header: "Message",
      cell: (l) => (
        <span className="block min-w-[14rem] font-mono text-[11px] leading-relaxed">
          {l.message}
        </span>
      ),
    },
  ];
  const endpointColumns: Column<Endpoint>[] = [
    {
      key: "path",
      header: "Endpoint",
      cell: (e) => (
        <span className="font-mono text-[11px]">
          <span className="mr-2 text-muted-foreground">{e.method}</span>
          {e.path}
        </span>
      ),
      sort: (e) => e.path,
    },
    {
      key: "rpm",
      header: "Req / min",
      cell: (e) => num(e.rpm),
      sort: (e) => e.rpm,
      align: "right",
      from: "sm",
    },
    {
      key: "p95",
      header: "p95",
      cell: (e) => `${num(e.p95)} ms`,
      sort: (e) => e.p95,
      align: "right",
    },
    {
      key: "errors",
      header: "Errors",
      cell: (e) => (
        <StatusBadge
          status={`${e.errors.toFixed(2)}%`}
          tone={e.errors > 1 ? "rose" : e.errors > 0.5 ? "peach" : "mint"}
          dot={false}
        />
      ),
      sort: (e) => e.errors,
      align: "right",
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Developer tools"
        title="What the platform is doing right now"
        description="API performance, errors, deployments and application logs. All values are sample data."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi
          icon={Zap}
          label="API response (p50)"
          value={`${series[series.length - 1]?.p50 ?? 0} ms`}
          delta={-3.2}
          invert
        />
        <Kpi
          icon={Gauge}
          tone="blue"
          label="API response (p95)"
          value={`${series[series.length - 1]?.p95 ?? 0} ms`}
          delta={4.1}
          invert
          hint="95% of requests finish faster than this."
        />
        <Kpi
          icon={Bug}
          tone="peach"
          label="Error rate"
          value={`${((failed / requests) * 100).toFixed(2)}%`}
          delta={0.04}
          invert
          note="points"
        />
        <Kpi
          icon={ServerCrash}
          tone="rose"
          label="Failed requests"
          value={compact(failed)}
          note={`of ${compact(requests)}`}
        />
        <Kpi
          icon={Tag}
          tone="lavender"
          label="Application version"
          value="4.18.0"
          note="deployed 9 h ago"
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="API response times"
          description="Median and 95th percentile, in milliseconds."
        >
          <TrendChart
            type="line"
            data={series}
            format={(v) => `${Math.round(v)}`}
            series={[
              { key: "p95", label: "p95", color: "var(--chart-3)" },
              { key: "p50", label: "p50", color: "var(--chart-1)" },
            ]}
          />
        </Panel>
        <Panel title="Failed requests" description="Requests that returned a server error.">
          <TrendChart
            type="bar"
            data={series}
            series={[{ key: "failed", label: "Failed requests", color: "var(--chart-4)" }]}
          />
        </Panel>
        <Panel title="API monitoring" description="Busiest endpoints with latency and error rate.">
          <DataTable
            rows={endpoints}
            columns={endpointColumns}
            getId={(e) => e.method + e.path}
            pageSize={6}
            defaultSort={{ key: "errors", dir: "desc" }}
          />
        </Panel>
        <Panel
          title="Recent errors and exceptions"
          description="Select an error to see where it happened."
        >
          <ul className="divide-y divide-border">
            {issues.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => setIssue(i)}
                  className="grid w-full gap-1 py-2.5 text-left hover:opacity-80"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={i.severity} />
                    <span className="text-[11px] text-muted-foreground">
                      {i.id} · {i.where} · {ago(i.ts)}
                    </span>
                  </span>
                  <span className="break-words font-mono text-[11px] font-medium leading-relaxed">
                    {i.title}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {num(i.count)} events · {num(i.users)} learners affected
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel className="mt-4" title="Deployments" description="Recent releases and their outcome.">
        <ul className="divide-y divide-border">
          {deployments.map((d) => (
            <li
              key={d.version + d.env}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-xs"
            >
              <span className="grid size-8 place-items-center rounded-[10px] bg-secondary text-primary">
                <GitBranch className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  {d.version} <span className="font-normal text-muted-foreground">· {d.env}</span>
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {d.note} · {d.by} · {ago(d.ts)}
                </span>
              </span>
              <StatusBadge status={d.status} />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel
        className="mt-4"
        title="Application logs"
        description="Search messages or filter by level and service."
        action={
          <Button variant="outline" size="sm" onClick={() => refresh()} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} />{" "}
            {loading ? "Loading" : "Refresh"}
          </Button>
        }
      >
        <DataTable
          loading={loading}
          rows={logs.filter(
            (l) =>
              (level === "All levels" || l.level === level) &&
              (service === "All services" || l.service === service),
          )}
          columns={logColumns}
          getId={(l) => l.id}
          pageSize={10}
          searchText={(l) => `${l.message} ${l.service} ${l.level}`}
          searchPlaceholder="Search logs"
          defaultSort={{ key: "ts", dir: "desc" }}
          emptyTitle="No log lines match"
          emptyText="Try another level, service or search term."
          toolbar={
            <>
              <FilterSelect
                label="Log level"
                value={level}
                onChange={setLevel}
                options={["All levels", "Error", "Warn", "Info", "Debug"]}
              />
              <FilterSelect
                label="Service"
                value={service}
                onChange={setService}
                options={services}
              />
            </>
          }
        />
      </Panel>

      <Sheet open={issue !== null} onOpenChange={(o) => !o && setIssue(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {issue && (
            <>
              <SheetHeader className="text-left">
                <div className="flex gap-2">
                  <StatusBadge status={issue.severity} />
                </div>
                <SheetTitle className="break-words pt-2 font-mono text-sm leading-relaxed">
                  {issue.title}
                </SheetTitle>
                <SheetDescription>
                  {issue.id} · {issue.where} · last seen {ago(issue.ts)}
                </SheetDescription>
              </SheetHeader>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Events</dt>
                  <dd className="font-heading text-xl font-bold">{num(issue.count)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Learners affected</dt>
                  <dd className="font-heading text-xl font-bold">{num(issue.users)}</dd>
                </div>
              </dl>
              <h3 className="mt-5 text-xs font-semibold">Stack trace</h3>
              <pre className="mt-2 overflow-x-auto rounded-xl bg-muted p-3 font-mono text-[11px] leading-relaxed">
                {issue.stack}
              </pre>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
