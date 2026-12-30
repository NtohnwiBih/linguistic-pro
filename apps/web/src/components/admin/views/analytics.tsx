"use client";

import { useState } from "react";
import { Globe2, MousePointerClick, Repeat, UserPlus } from "lucide-react";
import {
  change,
  compact,
  countries,
  getSeries,
  num,
  pct,
  rangeDays,
  sumOf,
  today,
} from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { DonutChart, TrendChart } from "../charts";
import {
  BarList,
  DataTable,
  Delta,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  type Column,
} from "../ui";

const SEGMENTS = { "All learners": 1, "Free learners": 0.866, "Paid learners": 0.134 } as const;
const channels = [
  { name: "Organic search", value: 38 },
  { name: "Friend referrals", value: 21 },
  { name: "Social media", value: 17 },
  { name: "Partner schools", value: 11 },
  { name: "Paid campaigns", value: 8 },
  { name: "Direct", value: 5 },
];
const funnel = [
  { label: "Visited the site", value: 100 },
  { label: "Created an account", value: 31.2 },
  { label: "Verified email", value: 26.9 },
  { label: "Finished onboarding", value: 22.4 },
  { label: "Completed a first lesson", value: 18.1 },
  { label: "Started a paid plan", value: 4.2 },
];
const hourly = [
  12, 8, 6, 5, 6, 11, 22, 38, 47, 44, 40, 43, 52, 49, 45, 48, 56, 68, 84, 96, 100, 88, 61, 31,
];
type CountryRow = {
  name: string;
  region: string;
  users: number;
  share: number;
  growth: number;
  paid: number;
};

export function AnalyticsView() {
  const { range } = useAdmin();
  const [country, setCountry] = useState("All countries");
  const [segment, setSegment] = useState<keyof typeof SEGMENTS>("All learners");
  const picked = countries.find((c) => c.name === country);
  const scale = (picked ? picked.share / 100 : 1) * SEGMENTS[segment];
  const series = getSeries(range).map((p) => ({
    label: p.label,
    registrations: Math.round(p.registrations * scale),
    conversions: Math.round((p.upgrades + p.registrations * 0.031) * scale),
    stickiness: Math.round((p.dau / p.mau) * 1000) / 10 + (segment === "Paid learners" ? 14 : 0),
  }));
  const cur = rangeDays(range);
  const prev = rangeDays(range, 1);
  const regs = sumOf(cur, "registrations") * scale;
  const visits = regs / 0.312;
  const rows: CountryRow[] = countries.map((c, i) => ({
    name: c.name,
    region: c.region,
    users: Math.round((today.totalUsers * c.share) / 100),
    share: c.share,
    growth: 4 + ((i * 37) % 19) - (i % 4 === 3 ? 9 : 0),
    paid: 9 + ((i * 13) % 11),
  }));
  const columns: Column<CountryRow>[] = [
    {
      key: "name",
      header: "Country",
      cell: (r) => <span className="font-medium">{r.name}</span>,
      sort: (r) => r.name,
    },
    { key: "region", header: "Region", cell: (r) => r.region, sort: (r) => r.region, from: "md" },
    {
      key: "users",
      header: "Learners",
      cell: (r) => num(r.users),
      sort: (r) => r.users,
      align: "right",
    },
    {
      key: "share",
      header: "Share",
      cell: (r) => pct(r.share),
      sort: (r) => r.share,
      align: "right",
      from: "sm",
    },
    {
      key: "paid",
      header: "Paid",
      cell: (r) => pct(r.paid, 0),
      sort: (r) => r.paid,
      align: "right",
      from: "sm",
    },
    {
      key: "growth",
      header: "Growth",
      cell: (r) => <Delta value={r.growth} />,
      sort: (r) => r.growth,
      align: "right",
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Growth analytics"
        title="Where learners come from, and why they stay"
        description="Acquisition, conversion and retention for the selected period. Filters apply to every chart on this page."
      >
        <FilterSelect
          label="Country"
          value={country}
          onChange={setCountry}
          options={["All countries", ...countries.map((c) => c.name)]}
        />
        <FilterSelect
          label="Learner segment"
          value={segment}
          onChange={(v) => setSegment(v as keyof typeof SEGMENTS)}
          options={Object.keys(SEGMENTS)}
        />
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={Globe2}
          tone="blue"
          label="Site visits"
          value={compact(visits)}
          delta={change(sumOf(cur, "sessions"), sumOf(prev, "sessions"))}
        />
        <Kpi
          icon={UserPlus}
          label="Sign-ups"
          value={num(regs)}
          delta={change(sumOf(cur, "registrations"), sumOf(prev, "registrations"))}
        />
        <Kpi
          icon={MousePointerClick}
          tone="peach"
          label="Visit to sign-up"
          value="31.2%"
          delta={1.4}
          note="points"
        />
        <Kpi
          icon={Repeat}
          tone="lavender"
          label="Stickiness (DAU ÷ MAU)"
          value={pct(series[series.length - 1]?.stickiness ?? 0)}
          delta={0.8}
          note="points"
          hint="How many monthly learners come back on a typical day."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Sign-ups and paid conversions"
          description="New accounts compared with learners starting a paid plan."
        >
          <TrendChart
            data={series}
            series={[
              { key: "registrations", label: "Sign-ups", color: "var(--chart-1)" },
              { key: "conversions", label: "Paid conversions", color: "var(--chart-3)" },
            ]}
          />
        </Panel>
        <Panel title="Acquisition channels" description="How new learners found LinguisticPro.">
          <DonutChart
            data={channels.map((c) => ({ ...c, value: Math.round((regs * c.value) / 100) }))}
            centerValue={compact(regs)}
            centerLabel="sign-ups"
          />
        </Panel>
        <Panel title="Conversion funnel" description="From a first visit to a paid plan.">
          <BarList
            tone="blue"
            items={funnel.map((f) => ({
              label: f.label,
              value: f.value,
              display: pct(f.value),
              sub: compact((visits * f.value) / 100),
            }))}
          />
        </Panel>
        <Panel
          title="Stickiness over time"
          description="Daily active as a share of monthly active learners."
        >
          <TrendChart
            type="line"
            data={series}
            format={(v) => `${v.toFixed(0)}%`}
            series={[{ key: "stickiness", label: "DAU ÷ MAU", color: "var(--chart-4)" }]}
          />
        </Panel>
        <Panel
          title="Busiest hours"
          description="Share of peak activity by hour, in each learner's local time."
        >
          <TrendChart
            type="bar"
            height={240}
            data={hourly.map((v, h) => ({ label: `${String(h).padStart(2, "0")}h`, activity: v }))}
            format={(v) => `${v}%`}
            series={[{ key: "activity", label: "Activity", color: "var(--chart-2)" }]}
          />
        </Panel>
      </div>

      <Panel
        className="mt-4"
        title="Country performance"
        description="Learners, paid share and growth against the previous period."
      >
        <DataTable
          rows={picked ? rows.filter((r) => r.name === picked.name) : rows}
          columns={columns}
          getId={(r) => r.name}
          searchText={(r) => `${r.name} ${r.region}`}
          searchPlaceholder="Search countries"
          defaultSort={{ key: "users", dir: "desc" }}
        />
      </Panel>
    </>
  );
}
