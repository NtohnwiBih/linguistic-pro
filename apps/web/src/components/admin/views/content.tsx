"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Headphones,
  Layers,
  LibraryBig,
  Mic,
  MoreHorizontal,
  PenLine,
  Pencil,
  Plus,
  Trash2,
  ClipboardList,
  SpellCheck,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DAY, NOW, compact, fmtDate, makeRng, num, pick } from "@/lib/admin/data";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";
import {
  BarList,
  ConfirmDialog,
  DataTable,
  Field,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  toneClass,
  type Column,
  type Tone,
} from "../ui";

const TYPES: { name: string; icon: LucideIcon; tone: Tone; titles: string[] }[] = [
  {
    name: "IELTS practice materials",
    icon: ClipboardList,
    tone: "mint",
    titles: [
      "Academic practice set 14",
      "General Training practice set 9",
      "Band 7 booster pack",
      "Question-type drills: completion",
    ],
  },
  {
    name: "Listening exercises",
    icon: Headphones,
    tone: "mint",
    titles: [
      "Section 3 · University seminar",
      "Map labelling · Campus tour",
      "Form completion · Hotel booking",
      "Section 4 · Marine biology lecture",
      "Multiple choice · Radio interview",
    ],
  },
  {
    name: "Reading passages",
    icon: BookOpen,
    tone: "blue",
    titles: [
      "Urban beekeeping",
      "The history of timekeeping",
      "Coral reefs under pressure",
      "Migration and memory",
      "How cities cool down",
    ],
  },
  {
    name: "Writing tasks",
    icon: PenLine,
    tone: "peach",
    titles: [
      "Task 2 · Technology and education",
      "Task 1 · Line graph comparison",
      "Task 2 · Remote work",
      "Task 1 · Process diagram",
      "General Training · Letter of complaint",
    ],
  },
  {
    name: "Speaking exercises",
    icon: Mic,
    tone: "lavender",
    titles: [
      "Part 2 · A memorable journey",
      "Part 3 · Work and technology",
      "Part 1 · Hometown and daily life",
      "Part 2 · A person who inspired you",
    ],
  },
  {
    name: "Mock examinations",
    icon: GraduationCap,
    tone: "rose",
    titles: [
      "Mock exam · Academic 12",
      "Mock exam · Academic 13",
      "Mock exam · General Training 7",
    ],
  },
  {
    name: "Vocabulary resources",
    icon: SpellCheck,
    tone: "blue",
    titles: [
      "Academic word list · Set 4",
      "Collocations for Task 2",
      "Topic vocabulary · Environment",
      "Linking words that sound natural",
    ],
  },
  {
    name: "Learning modules",
    icon: Layers,
    tone: "mint",
    titles: [
      "Foundations: how IELTS is scored",
      "Writing clinic: coherence",
      "Listening for detail",
      "Speaking with confidence",
    ],
  },
  {
    name: "Study guides",
    icon: FileText,
    tone: "neutral",
    titles: ["Eight-week plan to band 7", "Exam day checklist", "Managing time in Reading"],
  },
];
type Item = {
  id: string;
  title: string;
  type: string;
  test: string;
  level: string;
  status: "Published" | "Draft" | "Unpublished";
  attempts: number;
  completion: number;
  rating: number;
  updated: number;
  summary: string;
};
const LEVELS = ["Band 4–5", "Band 5–6", "Band 6–7", "Band 7–8", "Band 8+"];
const blank = (): Item => ({
  id: "",
  title: "",
  type: "Reading passages",
  test: "Academic",
  level: "Band 6–7",
  status: "Draft",
  attempts: 0,
  completion: 0,
  rating: 0,
  updated: NOW,
  summary: "",
});

export function ContentView() {
  const { log } = useAdmin();
  const seed = useMemo(() => {
    const r = makeRng(23);
    return TYPES.flatMap((t, ti) =>
      t.titles.map((title, i): Item => {
        const roll = r();
        const status = roll < 0.74 ? "Published" : roll < 0.9 ? "Draft" : "Unpublished";
        return {
          id: `k${ti}-${i}`,
          title,
          type: t.name,
          test: title.includes("General") ? "General Training" : r() < 0.7 ? "Academic" : "Both",
          level: pick(LEVELS, r()),
          status,
          attempts: status === "Draft" ? 0 : Math.round(900 + r() * 17000),
          completion: status === "Draft" ? 0 : Math.round(52 + r() * 42),
          rating: Math.round((3.8 + r() * 1.1) * 10) / 10,
          updated: NOW - Math.round(r() * 120) * DAY,
          summary: `Sample ${t.name.toLowerCase()} item for learners working towards their target band.`,
        };
      }),
    );
  }, []);
  const [items, setItems] = useState(seed);
  const [type, setType] = useState("All content");
  const [status, setStatus] = useState("Any status");
  const [editing, setEditing] = useState<Item | null>(null);
  const [removing, setRemoving] = useState<Item | null>(null);

  const filtered = items.filter(
    (i) =>
      (type === "All content" || i.type === type) &&
      (status === "Any status" || i.status === status),
  );
  const live = items.filter((i) => i.status === "Published");
  const setStatusOf = (item: Item, next: Item["status"]) => {
    setItems((list) =>
      list.map((x) => (x.id === item.id ? { ...x, status: next, updated: NOW } : x)),
    );
    log({
      type: "Content",
      action: next === "Published" ? "Published content" : "Unpublished content",
      resource: item.title,
      before: item.status,
      after: next,
    });
    toast.success(next === "Published" ? "Published to learners" : "Hidden from learners", {
      description: item.title,
    });
  };
  const saveItem = () => {
    if (!editing) return;
    const isNew = !editing.id;
    const next = { ...editing, id: editing.id || `new-${items.length}`, updated: NOW };
    setItems((list) => (isNew ? [next, ...list] : list.map((x) => (x.id === next.id ? next : x))));
    log({
      type: "Content",
      action: isNew ? "Created content" : "Edited content",
      resource: next.title,
      after: next.status,
    });
    toast.success(isNew ? "Content created as a draft" : "Changes saved", {
      description: next.title,
    });
    setEditing(null);
  };

  const columns: Column<Item>[] = [
    {
      key: "title",
      header: "Title",
      sort: (i) => i.title,
      cell: (i) => (
        <span className="block min-w-0">
          <span className="block font-medium">{i.title}</span>
          <span className="text-[11px] text-muted-foreground lg:hidden">{i.type}</span>
        </span>
      ),
    },
    { key: "type", header: "Type", cell: (i) => i.type, sort: (i) => i.type, from: "lg" },
    { key: "test", header: "Test", cell: (i) => i.test, sort: (i) => i.test, from: "xl" },
    { key: "level", header: "Level", cell: (i) => i.level, sort: (i) => i.level, from: "md" },
    {
      key: "attempts",
      header: "Attempts",
      cell: (i) => num(i.attempts),
      sort: (i) => i.attempts,
      align: "right",
      from: "sm",
    },
    {
      key: "completion",
      header: "Completion",
      cell: (i) => (i.attempts ? `${i.completion}%` : "–"),
      sort: (i) => i.completion,
      align: "right",
      from: "sm",
    },
    {
      key: "updated",
      header: "Updated",
      cell: (i) => fmtDate(i.updated),
      sort: (i) => i.updated,
      from: "xl",
    },
    {
      key: "status",
      header: "Status",
      cell: (i) => (
        <StatusBadge
          status={i.status}
          tone={i.status === "Unpublished" ? "neutral" : i.status === "Draft" ? "peach" : "mint"}
        />
      ),
      sort: (i) => i.status,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (i) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${i.title}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setEditing(i)}>
              <Pencil /> Edit
            </DropdownMenuItem>
            {i.status === "Published" ? (
              <DropdownMenuItem onSelect={() => setStatusOf(i, "Unpublished")}>
                <EyeOff /> Unpublish
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onSelect={() => setStatusOf(i, "Published")}>
                <Eye /> Publish
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onSelect={() => setRemoving(i)}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Content management"
        title="The lessons behind every band score"
        description="Create, edit, publish and organise practice material, and see how each piece performs."
      >
        <Button size="sm" onClick={() => setEditing(blank())}>
          <Plus /> New content
        </Button>
      </PageHeader>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={LibraryBig}
          label="Content items"
          value={String(items.length)}
          note={`${items.filter((i) => i.status === "Draft").length} drafts`}
        />
        <Kpi
          icon={CheckCircle2}
          tone="blue"
          label="Published"
          value={String(live.length)}
          note={`${items.length ? Math.round((live.length / items.length) * 100) : 0}% of library`}
        />
        <Kpi
          icon={Flame}
          tone="peach"
          label="Total attempts"
          value={compact(live.reduce((s, i) => s + i.attempts, 0))}
        />
        <Kpi
          icon={CheckCircle2}
          tone="lavender"
          label="Average completion"
          value={`${live.length ? Math.round(live.reduce((s, i) => s + i.completion, 0) / live.length) : 0}%`}
        />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
        {TYPES.map((t) => {
          const on = type === t.name;
          return (
            <button
              key={t.name}
              type="button"
              aria-pressed={on}
              onClick={() => setType(on ? "All content" : t.name)}
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-[13px] border bg-card p-3 text-left",
                on ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/40",
              )}
            >
              <span
                className={cn("grid size-9 place-items-center rounded-[10px]", toneClass[t.tone])}
              >
                <t.icon className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium">{t.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {items.filter((i) => i.type === t.name).length} items
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <Panel
        title={type === "All content" ? "Library" : type}
        description="Select a category above to organise the library by type."
      >
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(i) => i.id}
          pageSize={10}
          searchText={(i) => `${i.title} ${i.type} ${i.level}`}
          searchPlaceholder="Search content"
          defaultSort={{ key: "attempts", dir: "desc" }}
          emptyTitle="No content here yet"
          emptyText="Create a new item or choose another category."
          toolbar={
            <>
              <FilterSelect
                label="Content type"
                value={type}
                onChange={setType}
                options={["All content", ...TYPES.map((t) => t.name)]}
              />
              <FilterSelect
                label="Status"
                value={status}
                onChange={setStatus}
                options={["Any status", "Published", "Draft", "Unpublished"]}
              />
            </>
          }
        />
      </Panel>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Most popular content" description="Published items by attempts.">
          <BarList
            items={[...live]
              .sort((a, b) => b.attempts - a.attempts)
              .slice(0, 7)
              .map((i) => ({ label: i.title, value: i.attempts, display: num(i.attempts) }))}
          />
        </Panel>
        <Panel title="Completion rate by type" description="Average for published items.">
          <BarList
            tone="blue"
            items={TYPES.map((t) => {
              const group = live.filter((i) => i.type === t.name);
              const v = group.length
                ? Math.round(group.reduce((s, i) => s + i.completion, 0) / group.length)
                : 0;
              return { label: t.name, value: v, display: `${v}%` };
            })}
          />
        </Panel>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit content" : "New content"}</DialogTitle>
            <DialogDescription>New items start as drafts until you publish them.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4">
              <Field label="Title">
                <Input
                  value={editing.title}
                  placeholder="Reading passage · The science of sleep"
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </Field>
              <Field label="Content type">
                <FilterSelect
                  label="Content type"
                  className="w-full bg-background"
                  value={editing.type}
                  onChange={(v) => setEditing({ ...editing, type: v })}
                  options={TYPES.map((t) => t.name)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Test">
                  <FilterSelect
                    label="Test"
                    className="w-full min-w-0 bg-background"
                    value={editing.test}
                    onChange={(v) => setEditing({ ...editing, test: v })}
                    options={["Academic", "General Training", "Both"]}
                  />
                </Field>
                <Field label="Level">
                  <FilterSelect
                    label="Level"
                    className="w-full min-w-0 bg-background"
                    value={editing.level}
                    onChange={(v) => setEditing({ ...editing, level: v })}
                    options={LEVELS}
                  />
                </Field>
              </div>
              <Field label="Summary for learners">
                <Textarea
                  value={editing.summary}
                  rows={3}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                />
              </Field>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button disabled={!editing?.title.trim()} onClick={saveItem}>
              {editing?.id ? "Save changes" : "Create draft"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Delete this content?"
        description={`“${removing?.title ?? ""}” will be removed from the library and from learners' study plans. This can't be undone.`}
        confirmLabel="Delete content"
        onConfirm={() => {
          if (!removing) return;
          setItems((list) => list.filter((x) => x.id !== removing.id));
          log({
            type: "Content",
            action: "Deleted content",
            resource: removing.title,
            before: removing.status,
          });
          toast.success("Content deleted", { description: removing.title });
          setRemoving(null);
        }}
      />
    </>
  );
}
