"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { compact } from "@/lib/admin/data";
import { cn } from "@/lib/utils";

export type Series = { key: string; label: string; color: string };
export const palette = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function Legend({
  items,
  className,
}: {
  items: { label: string; color: string }[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** Line, area or bar chart over a shared x axis. Colours come from the chart tokens. */
export function TrendChart<T extends object>({
  data,
  series,
  xKey = "label",
  type = "area",
  stacked = false,
  height = 240,
  format = compact,
  domain,
}: {
  data: T[];
  series: Series[];
  xKey?: string;
  type?: "area" | "line" | "bar";
  stacked?: boolean;
  height?: number;
  format?: (value: number) => string;
  domain?: [number, number];
}) {
  const config: ChartConfig = Object.fromEntries(
    series.map((s) => [s.key, { label: s.label, color: s.color }]),
  );
  return (
    <div>
      {series.length > 1 && <Legend items={series} className="mb-3" />}
      <ChartContainer config={config} className="aspect-auto w-full" style={{ height }}>
        <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 4" />
          <XAxis dataKey={xKey} tickLine={false} axisLine={false} tickMargin={8} minTickGap={22} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={50}
            tickFormatter={format}
            {...(domain ? { domain } : {})}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                indicator="dot"
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      {config[String(name)]?.label ?? name}
                    </span>
                    <span className="font-medium tabular-nums text-foreground">
                      {format(Number(value))}
                    </span>
                  </div>
                )}
              />
            }
          />
          {series.map((s) =>
            type === "bar" ? (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={`var(--color-${s.key})`}
                isAnimationActive={false}
                radius={stacked ? 0 : [5, 5, 0, 0]}
                maxBarSize={34}
                {...(stacked ? { stackId: "a" } : {})}
              />
            ) : type === "line" ? (
              <Line
                key={s.key}
                dataKey={s.key}
                type="monotone"
                stroke={`var(--color-${s.key})`}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ) : (
              <Area
                key={s.key}
                dataKey={s.key}
                type="monotone"
                stroke={`var(--color-${s.key})`}
                fill={`var(--color-${s.key})`}
                isAnimationActive={false}
                fillOpacity={0.14}
                strokeWidth={2}
                {...(stacked ? { stackId: "a" } : {})}
              />
            ),
          )}
        </ComposedChart>
      </ChartContainer>
    </div>
  );
}

export type Slice = { name: string; value: number; color?: string };
export function DonutChart({
  data,
  centerValue,
  centerLabel,
  format = compact,
  percentOnly = false,
}: {
  data: Slice[];
  percentOnly?: boolean;
  centerValue?: string;
  centerLabel?: string;
  format?: (value: number) => string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const colored = data.map((d, i) => ({
    ...d,
    color: d.color ?? palette[i % palette.length] ?? "var(--chart-1)",
  }));
  const config: ChartConfig = Object.fromEntries(
    colored.map((d) => [d.name, { label: d.name, color: d.color }]),
  );
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[170px_minmax(0,1fr)]">
      <div className="relative mx-auto h-[170px] w-[170px]">
        <ChartContainer config={config} className="aspect-square h-full w-full">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
            <Pie
              data={colored}
              dataKey="value"
              nameKey="name"
              innerRadius={56}
              outerRadius={80}
              paddingAngle={2}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {colored.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        {centerValue && (
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <strong className="font-heading text-xl font-bold tracking-tight">{centerValue}</strong>
            {centerLabel && (
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {centerLabel}
              </span>
            )}
          </div>
        )}
      </div>
      <ul className="min-w-0 space-y-2 text-xs">
        {colored.map((d) => (
          <li key={d.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2 shrink-0 rounded-full" style={{ background: d.color }} />
              <span className="truncate">{d.name}</span>
            </span>
            <span className="tabular-nums text-muted-foreground">
              {!percentOnly && `${format(d.value)} · `}
              {total ? ((d.value / total) * 100).toFixed(1) : "0"}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
