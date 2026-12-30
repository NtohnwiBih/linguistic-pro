"use client";

import { useState } from "react";
import { BookOpenCheck, CalendarCheck, Dumbbell, Hourglass } from "lucide-react";
import { change, compact, countries, getSeries, num, rangeDays, sumOf } from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { TrendChart } from "../charts";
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

const SEGMENTS: Record<string, number> = {
  "All learners": 1,
  "Free learners": 0.61,
  "Paid learners": 0.39,
  "New this month": 0.12,
};
const TESTS: Record<string, number> = {
  "All test types": 1,
  Academic: 0.68,
  "General Training": 0.32,
};
const sections = [
  { label: "Full mock exam", value: 164 },
  { label: "Writing Task 2", value: 43 },
  { label: "Reading passage", value: 38 },
  { label: "Listening section", value: 27 },
  { label: "Writing Task 1", value: 22 },
  { label: "Speaking practice", value: 16 },
  { label: "Vocabulary review", value: 9 },
];
type Exercise = {
  name: string;
  skill: string;
  attempts: number;
  completion: number;
  score: number;
};
const exercises: Exercise[] = [
  {
    name: "Matching headings · Urban beekeeping",
    skill: "Reading",
    attempts: 18420,
    completion: 82,
    score: 68,
  },
  {
    name: "Section 3 · University seminar",
    skill: "Listening",
    attempts: 17105,
    completion: 88,
    score: 74,
  },
  {
    name: "Task 2 · Technology and education",
    skill: "Writing",
    attempts: 14980,
    completion: 61,
    score: 63,
  },
  {
    name: "Part 2 · Describe a memorable journey",
    skill: "Speaking",
    attempts: 13260,
    completion: 72,
    score: 66,
  },
  {
    name: "True / False / Not given · Coral reefs",
    skill: "Reading",
    attempts: 12870,
    completion: 79,
    score: 64,
  },
  {
    name: "Map labelling · Campus tour",
    skill: "Listening",
    attempts: 11540,
    completion: 85,
    score: 71,
  },
  {
    name: "Task 1 · Line graph comparison",
    skill: "Writing",
    attempts: 10310,
    completion: 66,
    score: 65,
  },
  {
    name: "Academic word list · Set 4",
    skill: "Vocabulary",
    attempts: 9880,
    completion: 93,
    score: 81,
  },
  {
    name: "Part 3 · Work and technology",
    skill: "Speaking",
    attempts: 8420,
    completion: 69,
    score: 64,
  },
  {
    name: "Mock exam · Academic 12",
    skill: "Mock exam",
    attempts: 6240,
    completion: 54,
    score: 67,
  },
  {
    name: "Sentence completion · Migration",
    skill: "Reading",
    attempts: 5960,
    completion: 77,
    score: 66,
  },
  {
    name: "Form completion · Hotel booking",
    skill: "Listening",
    attempts: 5410,
    completion: 91,
    score: 83,
  },
];
const weekdays = [
  { label: "1 day", learners: 14 },
  { label: "2 days", learners: 19 },
  { label: "3 days", learners: 23 },
  { label: "4 days", learners: 18 },
  { label: "5 days", learners: 13 },
  { label: "6 days", learners: 8 },
  { label: "7 days", learners: 5 },
];

export function LearningView() {
  const { range } = useAdmin();
  const [country, setCountry] = useState("All countries");
  const [test, setTest] = useState("All test types");
  const [segment, setSegment] = useState("All learners");
  const share = countries.find((c) => c.name === country)?.share;
  const scale = (share ? share / 100 : 1) * (TESTS[test] ?? 1) * (SEGMENTS[segment] ?? 1);
  const paidBoost = segment === "Paid learners" ? 9 : segment === "Free learners" ? -6 : 0;
  const cur = rangeDays(range);
  const prev = rangeDays(range, 1);
  const series = getSeries(range).map((p, i, all) => ({
    label: p.label,
    sessions: Math.round(p.sessions * scale),
    started: Math.round(p.lessons * scale),
    completed: Math.round(p.lessons * scale * (0.66 + paidBoost / 100 + (i / all.length) * 0.06)),
    progress: Math.round((38 + paidBoost + (i / Math.max(1, all.length - 1)) * 9) * 10) / 10,
  }));
  const completed = series.reduce((s, p) => s + p.completed, 0);
  const started = series.reduce((s, p) => s + p.started, 0);
  const columns: Column<Exercise>[] = [
    {
      key: "name",
      header: "Exercise",
      cell: (e) => <span className="font-medium">{e.name}</span>,
      sort: (e) => e.name,
    },
    {
      key: "skill",
      header: "Skill",
      cell: (e) => (
        <StatusBadge
          status={e.skill}
          tone={
            e.skill === "Listening"
              ? "mint"
              : e.skill === "Reading"
                ? "blue"
                : e.skill === "Writing"
                  ? "peach"
                  : e.skill === "Speaking"
                    ? "lavender"
                    : "neutral"
          }
          dot={false}
        />
      ),
      sort: (e) => e.skill,
      from: "sm",
    },
    {
      key: "attempts",
      header: "Attempts",
      cell: (e) => num(e.attempts * scale),
      sort: (e) => e.attempts,
      align: "right",
    },
    {
      key: "completion",
      header: "Completion",
      cell: (e) => `${e.completion}%`,
      sort: (e) => e.completion,
      align: "right",
      from: "sm",
    },
    {
      key: "score",
      header: "Avg score",
      cell: (e) => `${e.score}%`,
      sort: (e) => e.score,
      align: "right",
      from: "md",
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Learning activity"
        title="How learners practise"
        description="Practice frequency, lesson completion and time spent. Use the date range in the top bar together with these filters."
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
          options={Object.keys(TESTS)}
        />
        <FilterSelect
          label="Learner segment"
          value={segment}
          onChange={setSegment}
          options={Object.keys(SEGMENTS)}
        />
      </PageHeader>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={Dumbbell}
          label="Practice sessions"
          value={compact(sumOf(cur, "sessions") * scale)}
          delta={change(sumOf(cur, "sessions"), sumOf(prev, "sessions"))}
        />
        <Kpi
          icon={BookOpenCheck}
          tone="blue"
          label="Lessons completed"
          value={compact(completed)}
          delta={change(sumOf(cur, "lessons"), sumOf(prev, "lessons"))}
        />
        <Kpi
          icon={CalendarCheck}
          tone="lavender"
          label="Lesson completion rate"
          value={`${started ? ((completed / started) * 100).toFixed(1) : "0.0"}%`}
          delta={2.1}
          note="points"
        />
        <Kpi
          icon={Hourglass}
          tone="peach"
          label="Learning hours"
          value={compact(sumOf(cur, "hours") * scale)}
          delta={change(sumOf(cur, "hours"), sumOf(prev, "hours"))}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Practice frequency" description="Practice sessions started.">
          <TrendChart
            data={series}
            series={[{ key: "sessions", label: "Practice sessions", color: "var(--chart-1)" }]}
          />
        </Panel>
        <Panel
          title="Lesson completion"
          description="Lessons started compared with lessons finished."
        >
          <TrendChart
            type="bar"
            data={series}
            series={[
              { key: "started", label: "Started", color: "var(--chart-5)" },
              { key: "completed", label: "Completed", color: "var(--chart-1)" },
            ]}
          />
        </Panel>
        <Panel
          title="Learning progress over time"
          description="Average share of the study plan completed."
        >
          <TrendChart
            type="line"
            data={series}
            format={(v) => `${v.toFixed(0)}%`}
            domain={[20, 70]}
            series={[{ key: "progress", label: "Average progress", color: "var(--chart-4)" }]}
          />
        </Panel>
        <Panel
          title="Practice days per week"
          description="Share of active learners by days practised in a week."
        >
          <TrendChart
            type="bar"
            data={weekdays}
            format={(v) => `${v}%`}
            series={[{ key: "learners", label: "Learners", color: "var(--chart-2)" }]}
          />
        </Panel>
        <Panel title="Average time per section" description="Minutes spent on one attempt.">
          <BarList
            tone="lavender"
            items={sections.map((s) => ({ ...s, display: `${s.value} min` }))}
          />
        </Panel>
        <Panel
          title="Most attempted exercises"
          description="Ranked by attempts in the selected period."
        >
          <DataTable
            rows={exercises}
            columns={columns}
            getId={(e) => e.name}
            pageSize={6}
            searchText={(e) => `${e.name} ${e.skill}`}
            searchPlaceholder="Search exercises"
            defaultSort={{ key: "attempts", dir: "desc" }}
          />
        </Panel>
      </div>
    </>
  );
}
