"use client";

import { useMemo, useState } from "react";
import { Award, Crosshair, Gauge, Target } from "lucide-react";
import { SKILLS, countries, getSeries, type AdminUser } from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { TrendChart } from "../charts";
import {
  BarList,
  DataTable,
  Delta,
  EmptyState,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  card,
  toneClass,
  type Column,
} from "../ui";

const weakest = [
  { label: "Writing · Coherence and cohesion", value: 48 },
  { label: "Writing · Task response (Task 2)", value: 52 },
  { label: "Reading · Matching headings", value: 55 },
  { label: "Speaking · Lexical resource", value: 57 },
  { label: "Listening · Multiple choice (Section 3)", value: 61 },
  { label: "Reading · True / False / Not given", value: 63 },
  { label: "Speaking · Fluency in Part 2", value: 64 },
];
const avg = (list: AdminUser[], get: (u: AdminUser) => number) =>
  list.length ? list.reduce((s, u) => s + get(u), 0) / list.length : 0;
type CountryRow = {
  country: string;
  learners: number;
  overall: number;
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
};

export function IeltsView() {
  const { users, range } = useAdmin();
  const [country, setCountry] = useState("All countries");
  const [test, setTest] = useState("All test types");
  const [segment, setSegment] = useState("All learners");
  const list = useMemo(
    () =>
      users.filter(
        (u) =>
          (country === "All countries" || u.country === country) &&
          (test === "All test types" || u.test === test) &&
          (segment === "All learners" ||
            (segment === "Paid learners" ? u.plan !== "Free" : u.plan === "Free")),
      ),
    [users, country, test, segment],
  );
  const overall = avg(list, (u) => u.current);
  const target = avg(list, (u) => u.target);
  const onTrack = list.length
    ? (list.filter((u) => u.target - u.current <= 0.5).length / list.length) * 100
    : 0;
  const bySkill = SKILLS.map((s) => ({ ...s, band: avg(list, (u) => u.skills[s.key]) }));
  const distribution = [4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5].map((b) => ({
    label: b.toFixed(1),
    learners: list.filter((u) => u.current === b).length,
  }));
  const points = getSeries(range);
  const trend = points.map((p, i) => {
    const lift = (i / Math.max(1, points.length - 1) - 1) * 0.35;
    return Object.fromEntries([
      ["label", p.label],
      ...bySkill.map((s) => [
        s.key,
        Math.round((s.band + lift + Math.sin(i + s.band) * 0.03) * 100) / 100,
      ]),
    ]) as { label: string } & Record<string, number>;
  });
  const rows: CountryRow[] = countries
    .map((c) => {
      const group = list.filter((u) => u.country === c.name);
      return {
        country: c.name,
        learners: group.length,
        overall: avg(group, (u) => u.current),
        listening: avg(group, (u) => u.skills.listening),
        reading: avg(group, (u) => u.skills.reading),
        writing: avg(group, (u) => u.skills.writing),
        speaking: avg(group, (u) => u.skills.speaking),
      };
    })
    .filter((r) => r.learners > 0);
  const band = (
    key: keyof Omit<CountryRow, "country" | "learners">,
    header: string,
    from?: "sm" | "md",
  ): Column<CountryRow> => ({
    key,
    header,
    cell: (r) => r[key].toFixed(1),
    sort: (r) => r[key],
    align: "right",
    ...(from ? { from } : {}),
  });
  const columns: Column<CountryRow>[] = [
    {
      key: "country",
      header: "Country",
      cell: (r) => <span className="font-medium">{r.country}</span>,
      sort: (r) => r.country,
    },
    {
      key: "learners",
      header: "Learners",
      cell: (r) => r.learners,
      sort: (r) => r.learners,
      align: "right",
      from: "sm",
    },
    band("overall", "Overall"),
    band("listening", "Listening", "sm"),
    band("reading", "Reading", "sm"),
    band("writing", "Writing", "md"),
    band("speaking", "Speaking", "md"),
  ];

  return (
    <>
      <PageHeader
        kicker="IELTS performance"
        title="Band scores, skill by skill"
        description="Estimated band scores from practice results, compared with each learner's target."
      >
        <FilterSelect
          label="Country"
          value={country}
          onChange={setCountry}
          options={["All countries", ...countries.map((c) => c.name)]}
        />
        <FilterSelect
          label="Test type"
          value={test}
          onChange={setTest}
          options={["All test types", "Academic", "General Training"]}
        />
        <FilterSelect
          label="Learner segment"
          value={segment}
          onChange={setSegment}
          options={["All learners", "Free learners", "Paid learners"]}
        />
      </PageHeader>
      {list.length === 0 ? (
        <div className={card}>
          <EmptyState
            title="No learners match these filters"
            text="Try another country, test type or segment to see band scores."
          />
        </div>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi
              icon={Gauge}
              label="Average estimated band"
              value={overall.toFixed(2)}
              delta={3.4}
              note="vs previous period"
            />
            <Kpi
              icon={Target}
              tone="blue"
              label="Average target band"
              value={target.toFixed(2)}
              note={`${list.length} learners`}
            />
            <Kpi
              icon={Crosshair}
              tone="peach"
              label="Gap to target"
              value={`${(target - overall).toFixed(2)} bands`}
              hint="Average target minus average estimated band."
            />
            <Kpi
              icon={Award}
              tone="lavender"
              label="Within 0.5 of target"
              value={`${onTrack.toFixed(0)}%`}
              note="of learners"
            />
          </div>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {bySkill.map((s, i) => (
              <div key={s.key} className={`rounded-[13px] p-4 ${toneClass[s.tone]}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{s.label}</span>
                  <Delta value={[0.3, 0.2, 0.1, 0.2][i] ?? 0.1} suffix="" />
                </div>
                <div className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
                  {s.band.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">/ 9.0</span>
                </div>
                <div className="mt-3 h-[5px] overflow-hidden rounded-full bg-card/70">
                  <span
                    className="block h-full rounded-full bg-current"
                    style={{ width: `${(s.band / 9) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px]">Target {target.toFixed(1)}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Target versus current band"
              description="Average by skill for the selected learners."
            >
              <TrendChart
                type="bar"
                data={bySkill.map((s) => ({
                  label: s.label,
                  current: Math.round(s.band * 10) / 10,
                  target: Math.round(target * 10) / 10,
                }))}
                format={(v) => v.toFixed(1)}
                domain={[0, 9]}
                series={[
                  { key: "current", label: "Current", color: "var(--chart-1)" },
                  { key: "target", label: "Target", color: "var(--chart-5)" },
                ]}
              />
            </Panel>
            <Panel
              title="Band score distribution"
              description="Learners by estimated overall band."
            >
              <TrendChart
                type="bar"
                data={distribution}
                series={[{ key: "learners", label: "Learners", color: "var(--chart-2)" }]}
              />
            </Panel>
            <Panel
              title="Skill performance over time"
              description="Average estimated band for each skill."
            >
              <TrendChart
                type="line"
                data={trend}
                format={(v) => v.toFixed(1)}
                domain={[
                  Math.floor(Math.min(...bySkill.map((s) => s.band)) - 0.5),
                  Math.ceil(Math.max(...bySkill.map((s) => s.band))),
                ]}
                series={bySkill.map((s) => ({ key: s.key, label: s.label, color: s.color }))}
              />
            </Panel>
            <Panel
              title="Weakest learning areas"
              description="Lowest average accuracy by question type."
            >
              <BarList
                tone="peach"
                items={weakest.map((w) => ({ ...w, display: `${w.value}%` }))}
              />
            </Panel>
          </div>
          <Panel
            className="mt-4"
            title="Band scores by country"
            description="Average estimated bands for the selected learners."
          >
            <DataTable
              rows={rows}
              columns={columns}
              getId={(r) => r.country}
              searchText={(r) => r.country}
              searchPlaceholder="Search countries"
              defaultSort={{ key: "learners", dir: "desc" }}
            />
          </Panel>
        </>
      )}
    </>
  );
}
