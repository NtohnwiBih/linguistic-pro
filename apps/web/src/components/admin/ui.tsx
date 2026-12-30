"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Info,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type Tone = "mint" | "blue" | "peach" | "lavender" | "rose" | "neutral";
export const toneClass: Record<Tone, string> = {
  mint: "bg-mint text-ink-mint",
  blue: "bg-blue text-ink-blue",
  peach: "bg-peach text-ink-peach",
  lavender: "bg-lavender text-ink-lavender",
  rose: "bg-rose text-ink-rose",
  neutral: "bg-muted text-muted-foreground",
};
export const card = "rounded-[18px] border border-border bg-card";
export const eyebrow =
  "text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground";

export function PageHeader({
  kicker,
  title,
  description,
  children,
}: {
  kicker: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        <div className={cn(eyebrow, "mb-2.5")}>{kicker}</div>
        <h1 className="text-[26px] font-bold leading-tight tracking-[-1px] sm:text-[30px]">
          {title}
          <span className="text-primary">.</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground"
          aria-label={text}
        >
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-60 text-xs">{text}</TooltipContent>
    </Tooltip>
  );
}

export function Delta({
  value,
  invert = false,
  suffix = "%",
}: {
  value: number;
  invert?: boolean;
  suffix?: string;
}) {
  const up = value >= 0;
  const good = invert ? !up : up;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-[5px] px-1.5 py-1 text-[11px] font-medium",
        good ? "bg-mint text-positive" : "bg-peach text-warning",
      )}
    >
      <Icon className="size-3" />
      {up ? "+" : ""}
      {value.toFixed(1)}
      {suffix}
    </span>
  );
}

export function Kpi({
  label,
  value,
  delta,
  invert,
  note,
  hint,
  icon: Icon,
  tone = "mint",
  loading = false,
}: {
  label: string;
  value: string;
  delta?: number;
  invert?: boolean;
  note?: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
  loading?: boolean;
}) {
  return (
    <div className={cn(card, "flex min-w-0 flex-col gap-3 p-4")}>
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn("grid size-9 shrink-0 place-items-center rounded-[10px]", toneClass[tone])}
        >
          <Icon className="size-[18px]" />
        </span>
        {hint && <InfoTip text={hint} />}
      </div>
      <div className="min-w-0">
        <div className="text-xs leading-snug text-muted-foreground">{label}</div>
        {loading ? (
          <Skeleton className="mt-2 h-7 w-24" />
        ) : (
          <div className="mt-1 font-heading text-2xl font-bold tracking-tight tabular-nums">
            {value}
          </div>
        )}
      </div>
      <div className="mt-auto flex min-h-6 flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        {loading ? (
          <Skeleton className="h-5 w-20" />
        ) : (
          <>
            {delta !== undefined && <Delta value={delta} {...(invert ? { invert } : {})} />}
            {note && <span className="truncate">{note}</span>}
          </>
        )}
      </div>
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  state,
  onRetry,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  state?: "ready" | "loading" | "error";
  onRetry?: () => void;
}) {
  return (
    <section className={cn(card, "min-w-0 p-4 sm:p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold tracking-[-0.2px]">{title}</h2>}
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      {state === "loading" ? (
        <div className="space-y-3" role="status" aria-label="Loading">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : state === "error" ? (
        <div
          className="flex flex-col items-center gap-3 rounded-xl bg-rose/50 px-4 py-8 text-center"
          role="alert"
        >
          <AlertTriangle className="size-6 text-ink-rose" />
          <div>
            <p className="text-sm font-medium">This data didn't load</p>
            <p className="mt-1 text-xs text-muted-foreground">
              The source did not respond in time. Nothing was changed.
            </p>
          </div>
          {onRetry && (
            <Button size="sm" variant="outline" onClick={onRetry}>
              <RefreshCw /> Try again
            </Button>
          )}
        </div>
      ) : (
        children
      )}
    </section>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  active: "mint",
  paid: "mint",
  succeeded: "mint",
  success: "mint",
  delivered: "mint",
  published: "mint",
  verified: "mint",
  operational: "mint",
  healthy: "mint",
  sent: "mint",
  completed: "mint",
  live: "mint",
  enabled: "mint",
  resolved: "mint",
  "active today": "mint",
  on: "mint",
  scheduled: "blue",
  trial: "blue",
  info: "blue",
  queued: "blue",
  running: "blue",
  new: "blue",
  "active this week": "blue",
  "in review": "blue",
  monthly: "blue",
  pending: "peach",
  draft: "peach",
  degraded: "peach",
  warning: "peach",
  "past due": "peach",
  unverified: "peach",
  paused: "peach",
  suspended: "peach",
  refunded: "peach",
  "active this month": "peach",
  quarterly: "peach",
  warn: "peach",
  failed: "rose",
  error: "rose",
  critical: "rose",
  cancelled: "rose",
  deactivated: "rose",
  bounced: "rose",
  outage: "rose",
  down: "rose",
  annual: "lavender",
  admin: "lavender",
  developer: "lavender",
  custom: "lavender",
};
export function StatusBadge({
  status,
  tone,
  dot = true,
}: {
  status: string;
  tone?: Tone;
  dot?: boolean;
}) {
  const t = tone ?? STATUS_TONE[status.toLowerCase()] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium",
        toneClass[t],
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {status}
    </span>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  text,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary">
        <Icon className="size-5" />
      </span>
      <p className="mt-1 text-sm font-medium">{title}</p>
      <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{text}</p>
      {action}
    </div>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive = true,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={
              destructive
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : ""
            }
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className={cn("h-9 w-auto min-w-[9.5rem] gap-2 bg-card text-xs", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option} className="text-xs">
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** A short simulated reload, so screens can show their loading state. */
export function useRefresh(ms = 700) {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const refresh = (done?: () => void) => {
    setLoading(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setLoading(false);
      done?.();
    }, ms);
  };
  return { loading, refresh };
}

export function BarList({
  items,
  tone = "mint",
}: {
  items: { label: string; value: number; display?: string; sub?: string }[];
  tone?: Tone;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const fill: Record<Tone, string> = {
    mint: "bg-ink-mint",
    blue: "bg-ink-blue",
    peach: "bg-ink-peach",
    lavender: "bg-ink-lavender",
    rose: "bg-ink-rose",
    neutral: "bg-muted-foreground",
  };
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-xs">
            <span className="truncate">
              {item.label}
              {item.sub && <span className="ml-2 text-muted-foreground">{item.sub}</span>}
            </span>
            <span className="font-medium tabular-nums">{item.display ?? item.value}</span>
          </div>
          <div className="h-[5px] overflow-hidden rounded-full bg-muted">
            <span
              className={cn("block h-full rounded-full", fill[tone])}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-xs font-medium">
      <span>{label}</span>
      {children}
      {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sort?: (row: T) => string | number;
  /** Smallest screen the column appears on. */
  from?: "sm" | "md" | "lg" | "xl" | "2xl";
  align?: "right";
};
const FROM = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
  "2xl": "hidden 2xl:table-cell",
};

/** Searchable, sortable, paginated table. Lower-priority columns drop away on small screens. */
export function DataTable<T>({
  rows,
  columns,
  getId,
  searchText,
  searchPlaceholder = "Search",
  toolbar,
  pageSize = 8,
  onRowClick,
  emptyTitle = "Nothing matches",
  emptyText = "Try a different search or clear a filter.",
  defaultSort,
  loading = false,
}: {
  rows: T[];
  columns: Column<T>[];
  getId: (row: T) => string;
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  toolbar?: ReactNode;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyText?: string;
  defaultSort?: { key: string; dir: "asc" | "desc" };
  loading?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(defaultSort ?? null);
  const [page, setPage] = useState(0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list =
      q && searchText ? rows.filter((row) => searchText(row).toLowerCase().includes(q)) : rows;
    const column = sort ? columns.find((c) => c.key === sort.key) : undefined;
    if (sort && column?.sort) {
      const get = column.sort;
      const dir = sort.dir === "asc" ? 1 : -1;
      list = [...list].sort((a, b) => {
        const x = get(a);
        const y = get(b);
        return (
          (typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y))) * dir
        );
      });
    }
    return list;
  }, [rows, columns, query, sort, searchText]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages - 1);
  const slice = visible.slice(current * pageSize, current * pageSize + pageSize);
  const toggle = (key: string) =>
    setSort((s) =>
      s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );

  return (
    <div className="min-w-0">
      {(searchText || toolbar) && (
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {searchText && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 bg-card pl-9 text-sm sm:text-xs"
              />
            </div>
          )}
          {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-muted/70 text-[11px] text-muted-foreground">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={
                    sort?.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
                  }
                  className={cn(
                    "whitespace-nowrap px-3 py-2.5 font-medium",
                    c.from && FROM[c.from],
                    c.align === "right" && "text-right",
                  )}
                >
                  {c.sort ? (
                    <button
                      type="button"
                      onClick={() => toggle(c.key)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      {c.header}
                      {sort?.key === c.key ? (
                        sort.dir === "asc" ? (
                          <ArrowUp className="size-3" />
                        ) : (
                          <ArrowDown className="size-3" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3 opacity-50" />
                      )}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: Math.min(pageSize, 6) }, (_, i) => (
                  <tr key={i} className="border-t border-border">
                    <td colSpan={columns.length} className="px-3 py-3">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              : slice.map((row) => (
                  <tr
                    key={getId(row)}
                    className={cn(
                      "border-t border-border bg-card",
                      onRowClick && "cursor-pointer hover:bg-secondary/40",
                    )}
                    {...(onRowClick
                      ? {
                          tabIndex: 0,
                          onClick: () => onRowClick(row),
                          onKeyDown: (e: React.KeyboardEvent) => {
                            if (e.key === "Enter") onRowClick(row);
                          },
                        }
                      : {})}
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={cn(
                          "px-3 py-2.5 align-middle",
                          c.from && FROM[c.from],
                          c.align === "right" && "text-right tabular-nums",
                        )}
                      >
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && visible.length === 0 && <EmptyState title={emptyTitle} text={emptyText} />}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {visible.length === 0
            ? "0 results"
            : `Showing ${current * pageSize + 1}–${Math.min(visible.length, (current + 1) * pageSize)} of ${visible.length}`}
        </span>
        <div className="flex items-center gap-2">
          <span>
            Page {current + 1} of {pages}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous page"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next page"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
