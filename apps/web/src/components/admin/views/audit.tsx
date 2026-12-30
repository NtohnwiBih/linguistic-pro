"use client";

import { useState } from "react";
import { ArrowRight, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { DAY, NOW, ago, fmtDateTime, type AuditEntry } from "@/lib/admin/data";
import { useAdmin } from "../admin-context";
import { DataTable, FilterSelect, PageHeader, Panel, StatusBadge, type Column } from "../ui";

const WHEN: Record<string, number> = {
  "Any date": Infinity,
  "Last 24 hours": 1,
  "Last 7 days": 7,
  "Last 30 days": 30,
};

export function AuditView() {
  const { audit } = useAdmin();
  const [actor, setActor] = useState("Everyone");
  const [role, setRole] = useState("All roles");
  const [type, setType] = useState("All action types");
  const [date, setDate] = useState("Any date");
  const [open, setOpen] = useState<AuditEntry | null>(null);
  const uniq = (get: (a: AuditEntry) => string) => Array.from(new Set(audit.map(get))).sort();
  const rows = audit.filter(
    (a) =>
      (actor === "Everyone" || a.actor === actor) &&
      (role === "All roles" || a.role === role) &&
      (type === "All action types" || a.type === type) &&
      NOW - a.ts <= (WHEN[date] ?? Infinity) * DAY,
  );
  const columns: Column<AuditEntry>[] = [
    {
      key: "actor",
      header: "Who",
      sort: (a) => a.actor,
      cell: (a) => (
        <span className="block min-w-0">
          <span className="block font-medium">{a.actor}</span>
          <span className="text-[11px] text-muted-foreground">{a.role}</span>
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      sort: (a) => a.action,
      cell: (a) => (
        <span className="block min-w-0">
          <span className="block">{a.action}</span>
          <span className="text-[11px] text-muted-foreground md:hidden">{a.resource}</span>
        </span>
      ),
    },
    {
      key: "resource",
      header: "Affected resource",
      cell: (a) => a.resource,
      sort: (a) => a.resource,
      from: "md",
    },
    {
      key: "change",
      header: "Change",
      from: "xl",
      cell: (a) =>
        a.before || a.after ? (
          <span className="inline-flex max-w-[16rem] items-center gap-1.5 text-[11px]">
            <span className="truncate text-muted-foreground">{a.before ?? "None"}</span>
            <ArrowRight className="size-3 shrink-0" />
            <span className="truncate font-medium">{a.after ?? "None"}</span>
          </span>
        ) : (
          "–"
        ),
    },
    {
      key: "ts",
      header: "When",
      cell: (a) => <span className="whitespace-nowrap">{ago(a.ts)}</span>,
      sort: (a) => a.ts,
    },
    {
      key: "ip",
      header: "IP address",
      cell: (a) => <span className="font-mono text-[11px]">{a.ip}</span>,
      from: "lg",
    },
    {
      key: "status",
      header: "Status",
      cell: (a) => <StatusBadge status={a.status} />,
      sort: (a) => a.status,
      from: "sm",
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Audit logs"
        title="A clear record of every change"
        description="Who did what, to which resource, and when. Actions you take in this dashboard appear at the top."
      >
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast.success("Export prepared", {
              description: `${rows.length} entries would be exported. No file is created in this preview.`,
            })
          }
        >
          <Download /> Export
        </Button>
      </PageHeader>
      <Panel>
        <DataTable
          rows={rows}
          columns={columns}
          getId={(a) => a.id}
          pageSize={12}
          onRowClick={setOpen}
          searchText={(a) => `${a.actor} ${a.action} ${a.resource} ${a.ip}`}
          searchPlaceholder="Search actions or resources"
          defaultSort={{ key: "ts", dir: "desc" }}
          emptyTitle="No actions match these filters"
          emptyText="Widen the date range or clear a filter."
          toolbar={
            <>
              <FilterSelect
                label="Team member"
                value={actor}
                onChange={setActor}
                options={["Everyone", ...uniq((a) => a.actor)]}
              />
              <FilterSelect
                label="Role"
                value={role}
                onChange={setRole}
                options={["All roles", ...uniq((a) => a.role)]}
              />
              <FilterSelect
                label="Action type"
                value={type}
                onChange={setType}
                options={["All action types", ...uniq((a) => a.type)]}
              />
              <FilterSelect
                label="Date"
                value={date}
                onChange={setDate}
                options={Object.keys(WHEN)}
              />
            </>
          }
        />
      </Panel>
      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <SheetHeader className="text-left">
                <div className="flex gap-2">
                  <StatusBadge status={open.type} tone="blue" dot={false} />
                  <StatusBadge status={open.status} />
                </div>
                <SheetTitle className="pt-2">{open.action}</SheetTitle>
                <SheetDescription>{open.resource}</SheetDescription>
              </SheetHeader>
              <dl className="mt-5 text-xs">
                {[
                  ["Performed by", `${open.actor} · ${open.role}`],
                  ["Timestamp", `${fmtDateTime(open.ts)} UTC`],
                  ["IP address", open.ip],
                  ["Previous value", open.before ?? "Not applicable"],
                  ["Updated value", open.after ?? "Not applicable"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b border-border py-2.5 last:border-0"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="break-words font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
