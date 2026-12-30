"use client";

import { useState } from "react";
import {
  BellRing,
  CalendarClock,
  CheckCheck,
  Megaphone,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
  Users,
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
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  DAY,
  NOW,
  ago,
  countries,
  fmtDateTime,
  num,
  today,
  type AdminUser,
  type Notice,
} from "@/lib/admin/data";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";
import {
  ConfirmDialog,
  DataTable,
  EmptyState,
  Field,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  card,
  type Column,
} from "../ui";

const TYPES = [
  "All types",
  "System",
  "Registration",
  "Subscription",
  "Email delivery",
  "Security",
  "Error",
  "Product update",
  "Announcement",
];
const KINDS = [
  "Product announcement",
  "Feature release",
  "Maintenance notification",
  "In-app announcement",
  "Newsletter",
];
const SEGMENTS = [
  "All learners",
  "Free learners",
  "Paid learners",
  "New this month",
  "Inactive 30+ days",
];
const PLANS = ["Any subscription", "Free", "Monthly", "Quarterly", "Annual"];
type Post = {
  id: string;
  kind: string;
  title: string;
  body: string;
  segment: string;
  country: string;
  plan: string;
  status: "Draft" | "Scheduled" | "Live" | "Sent";
  when: string;
  openRate: number | null;
};
const iso = (ts: number) => new Date(ts).toISOString().slice(0, 16);
const seedPosts: Post[] = [
  {
    id: "p1",
    kind: "Maintenance notification",
    title: "Short maintenance on 2 January",
    body: "LinguisticPro will be read-only between 02:00 and 02:30 UTC while we upgrade our database. Your progress is safe.",
    segment: "All learners",
    country: "All countries",
    plan: "Any subscription",
    status: "Scheduled",
    when: iso(NOW + 4 * DAY),
    openRate: null,
  },
  {
    id: "p2",
    kind: "Feature release",
    title: "Coherence feedback for Writing Task 2",
    body: "Lingi can now show where your paragraphs lose their thread, with a suggestion for each one.",
    segment: "Paid learners",
    country: "All countries",
    plan: "Any subscription",
    status: "Live",
    when: iso(NOW - 5 * DAY),
    openRate: null,
  },
  {
    id: "p3",
    kind: "In-app announcement",
    title: "Support hours over the holidays",
    body: "Our team replies within one working day until 3 January. Lingi's tips are available as always.",
    segment: "All learners",
    country: "All countries",
    plan: "Any subscription",
    status: "Live",
    when: iso(NOW - 1 * DAY),
    openRate: null,
  },
  {
    id: "p4",
    kind: "Product announcement",
    title: "Regional pricing for Nepal and Bangladesh",
    body: "Monthly plans now start at $7 for learners in Nepal and Bangladesh.",
    segment: "Free learners",
    country: "Nepal",
    plan: "Free",
    status: "Draft",
    when: "",
    openRate: null,
  },
  {
    id: "p5",
    kind: "Newsletter",
    title: "December progress round-up",
    body: "What learners achieved together this month, plus three tips for Writing Task 2.",
    segment: "All learners",
    country: "All countries",
    plan: "Any subscription",
    status: "Sent",
    when: iso(NOW - 4 * DAY),
    openRate: 41.2,
  },
  {
    id: "p6",
    kind: "Newsletter",
    title: "New year study plan special",
    body: "A calm, realistic plan for your first four weeks of the year.",
    segment: "Inactive 30+ days",
    country: "All countries",
    plan: "Any subscription",
    status: "Scheduled",
    when: iso(NOW + 3 * DAY),
    openRate: null,
  },
  {
    id: "p7",
    kind: "Newsletter",
    title: "Speaking challenge week",
    body: "Five short prompts, one each day. Record, listen back, improve.",
    segment: "All learners",
    country: "Vietnam",
    plan: "Any subscription",
    status: "Sent",
    when: iso(NOW - 22 * DAY),
    openRate: 46.8,
  },
  {
    id: "p8",
    kind: "Newsletter",
    title: "Study tips for busy weeks",
    body: "How to keep your streak with ten minutes a day.",
    segment: "Free learners",
    country: "India",
    plan: "Free",
    status: "Draft",
    when: "",
    openRate: null,
  },
];
const blank = (kind: string): Post => ({
  id: "",
  kind,
  title: "",
  body: "",
  segment: "All learners",
  country: "All countries",
  plan: "Any subscription",
  status: "Draft",
  when: "",
  openRate: null,
});
const SEGMENT_SHARE: Record<string, number> = {
  "All learners": 1,
  "Free learners": 0.866,
  "Paid learners": 0.134,
  "New this month": 0.05,
  "Inactive 30+ days": 0.28,
};
const PLAN_SHARE: Record<string, number> = {
  Free: 0.866,
  Monthly: 0.07,
  Quarterly: 0.032,
  Annual: 0.032,
};
const reach = (p: Post) => {
  const seg = SEGMENT_SHARE[p.segment] ?? 1;
  const share = countries.find((c) => c.name === p.country)?.share;
  const plan = PLAN_SHARE[p.plan] ?? 1;
  return Math.round(today.totalUsers * Math.min(seg, plan) * (share ? share / 100 : 1));
};
const when = (p: Post) => (p.when ? fmtDateTime(Date.parse(`${p.when}:00Z`)) : "Not scheduled");

export function NotificationsView() {
  const { notices, setNoticeRead, markAllRead, users } = useAdmin();
  const [type, setType] = useState("All types");
  const [show, setShow] = useState("All");
  const [open, setOpen] = useState<Notice | null>(null);
  const [posts, setPosts] = useState(seedPosts);
  const [editing, setEditing] = useState<Post | null>(null);
  const [removing, setRemoving] = useState<Post | null>(null);
  const [unsubscribed, setUnsubscribed] = useState<string[]>(() =>
    users.filter((_, i) => i % 9 === 4).map((u) => u.id),
  );

  const unread = notices.filter((n) => !n.read).length;
  const list = notices.filter(
    (n) =>
      (type === "All types" || n.type === type) &&
      (show === "All" || (show === "Unread") === !n.read),
  );
  const detail = open ? (notices.find((n) => n.id === open.id) ?? open) : null;
  const save = (status: Post["status"]) => {
    if (!editing) return;
    const next = { ...editing, status, id: editing.id || `p${posts.length + 1}-new` };
    setPosts((all) =>
      editing.id ? all.map((p) => (p.id === next.id ? next : p)) : [next, ...all],
    );
    toast.success(
      status === "Scheduled"
        ? "Scheduled"
        : status === "Live"
          ? "Published in the app"
          : "Draft saved",
      {
        description: `${next.title} · about ${num(reach(next))} learners. Nothing is sent in this preview.`,
      },
    );
    setEditing(null);
  };
  const postList = (items: Post[], emptyText: string) =>
    items.length === 0 ? (
      <EmptyState icon={Megaphone} title="Nothing here yet" text={emptyText} />
    ) : (
      <ul className="divide-y divide-border">
        {items.map((p) => (
          <li
            key={p.id}
            className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={p.status} />
                <span className="text-[11px] text-muted-foreground">
                  {p.kind} · {when(p)}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-medium">{p.title}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {p.segment} · {p.country} · {p.plan} · about {num(reach(p))} learners
                {p.openRate !== null && ` · ${p.openRate}% opened`}
              </p>
            </div>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => setEditing(p)}>
                <Pencil /> {p.status === "Sent" ? "View" : "Edit"}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${p.title}`}
                onClick={() => setRemoving(p)}
              >
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    );
  const subscriberColumns: Column<AdminUser>[] = [
    {
      key: "name",
      header: "Subscriber",
      sort: (u) => u.name,
      cell: (u) => (
        <span className="block min-w-0">
          <span className="block font-medium">{u.name}</span>
          <span className="block max-w-[12rem] truncate text-[11px] text-muted-foreground sm:max-w-none">
            {u.email}
          </span>
        </span>
      ),
    },
    {
      key: "country",
      header: "Country",
      cell: (u) => u.country,
      sort: (u) => u.country,
      from: "md",
    },
    {
      key: "plan",
      header: "Plan",
      cell: (u) => <StatusBadge status={u.plan} dot={false} />,
      sort: (u) => u.plan,
      from: "sm",
    },
    {
      key: "state",
      header: "Newsletter",
      cell: (u) => (
        <StatusBadge
          status={unsubscribed.includes(u.id) ? "Unsubscribed" : "Subscribed"}
          tone={unsubscribed.includes(u.id) ? "neutral" : "mint"}
        />
      ),
      sort: (u) => Number(unsubscribed.includes(u.id)),
    },
    {
      key: "toggle",
      header: "",
      align: "right",
      cell: (u) => (
        <Switch
          aria-label={`${u.name} subscribed to the newsletter`}
          checked={!unsubscribed.includes(u.id)}
          onCheckedChange={(on) =>
            setUnsubscribed((ids) => (on ? ids.filter((id) => id !== u.id) : [...ids, u.id]))
          }
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Notifications and announcements"
        title="Stay close to what matters"
        description="Review platform notifications, and write newsletters and in-app announcements for the right learners."
      >
        <Button size="sm" variant="outline" onClick={() => setEditing(blank("Newsletter"))}>
          <Newspaper /> New newsletter
        </Button>
        <Button size="sm" onClick={() => setEditing(blank("In-app announcement"))}>
          <Plus /> New announcement
        </Button>
      </PageHeader>
      <Tabs defaultValue="centre">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="centre">
            Notification centre
            {unread > 0 && (
              <span className="ml-1.5 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">
                {unread}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
          <TabsTrigger value="newsletters">Newsletters</TabsTrigger>
          <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
        </TabsList>

        <TabsContent value="centre">
          <Panel
            title="Notifications"
            description={unread ? `${unread} unread` : "You're all caught up."}
            action={
              <>
                <FilterSelect
                  label="Notification type"
                  value={type}
                  onChange={setType}
                  options={TYPES}
                />
                <FilterSelect
                  label="Read state"
                  className="min-w-[6.5rem]"
                  value={show}
                  onChange={setShow}
                  options={["All", "Unread", "Read"]}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!unread}
                  onClick={() => {
                    markAllRead();
                    toast.success("All notifications marked as read");
                  }}
                >
                  <CheckCheck /> Mark all read
                </Button>
              </>
            }
          >
            {list.length === 0 ? (
              <EmptyState
                icon={BellRing}
                title="No notifications match"
                text="Choose another type or show all notifications."
              />
            ) : (
              <ul className="divide-y divide-border">
                {list.map((n) => (
                  <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <button
                      type="button"
                      className="grid min-w-0 gap-1 py-3 text-left"
                      onClick={() => {
                        setOpen(n);
                        setNoticeRead(n.id, true);
                      }}
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        {!n.read && (
                          <span className="size-2 rounded-full bg-primary" aria-label="Unread" />
                        )}
                        <StatusBadge
                          status={n.type}
                          tone={
                            n.severity === "Critical"
                              ? "rose"
                              : n.severity === "Warning"
                                ? "peach"
                                : "blue"
                          }
                          dot={false}
                        />
                        <span className="text-[11px] text-muted-foreground">{ago(n.ts)}</span>
                      </span>
                      <span className={cn("text-sm", !n.read && "font-semibold")}>{n.title}</span>
                      <span className="line-clamp-1 text-xs text-muted-foreground">{n.body}</span>
                    </button>
                    <Button variant="ghost" size="sm" onClick={() => setNoticeRead(n.id, !n.read)}>
                      {n.read ? "Mark unread" : "Mark read"}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="announcements">
          <Panel
            title="Announcements"
            description="Product news, feature releases, maintenance notices and in-app messages."
          >
            {postList(
              posts.filter((p) => p.kind !== "Newsletter"),
              "Create an announcement to tell learners about a change.",
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="newsletters">
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi
              icon={Users}
              label="Subscribers"
              value={num(today.totalUsers * 0.655)}
              delta={3.1}
            />
            <Kpi
              icon={Newspaper}
              tone="blue"
              label="Drafts"
              value={String(
                posts.filter((p) => p.kind === "Newsletter" && p.status === "Draft").length,
              )}
            />
            <Kpi
              icon={CalendarClock}
              tone="peach"
              label="Scheduled"
              value={String(
                posts.filter((p) => p.kind === "Newsletter" && p.status === "Scheduled").length,
              )}
            />
            <Kpi
              icon={Megaphone}
              tone="lavender"
              label="Average open rate"
              value="44.0%"
              delta={1.8}
              note="points"
            />
          </div>
          <Panel title="Newsletters" description="Drafts, scheduled sends and campaign history.">
            {postList(
              posts.filter((p) => p.kind === "Newsletter"),
              "Write your first newsletter to reach subscribers.",
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="subscribers" className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {SEGMENTS.map((s) => (
              <div key={s} className={cn(card, "p-4")}>
                <p className="text-xs text-muted-foreground">{s}</p>
                <p className="mt-1 font-heading text-xl font-bold">
                  {num(reach({ ...blank("Newsletter"), segment: s }) * 0.655)}
                </p>
                <p className="text-[11px] text-muted-foreground">subscribers</p>
              </div>
            ))}
          </div>
          <Panel
            title="Subscriber management"
            description="Switch a learner's newsletter subscription on or off."
          >
            <DataTable
              rows={users}
              columns={subscriberColumns}
              getId={(u) => u.id}
              searchText={(u) => `${u.name} ${u.email} ${u.country}`}
              searchPlaceholder="Search subscribers"
            />
          </Panel>
        </TabsContent>
      </Tabs>

      <Sheet open={detail !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {detail && (
            <>
              <SheetHeader className="text-left">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={detail.type} tone="blue" dot={false} />
                  <StatusBadge status={detail.severity} />
                </div>
                <SheetTitle className="pt-2">{detail.title}</SheetTitle>
                <SheetDescription>
                  {fmtDateTime(detail.ts)} · {ago(detail.ts)}
                </SheetDescription>
              </SheetHeader>
              <p className="mt-5 text-sm leading-relaxed">{detail.body}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNoticeRead(detail.id, !detail.read)}
                >
                  {detail.read ? "Mark as unread" : "Mark as read"}
                </Button>
                <Button size="sm" onClick={() => setOpen(null)}>
                  Done
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing?.id
                ? editing.title || "Edit"
                : `New ${editing?.kind.toLowerCase() ?? "message"}`}
            </DialogTitle>
            <DialogDescription>
              Choose who should see it, preview it, then save, schedule or publish.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Type">
                  <FilterSelect
                    label="Type"
                    className="w-full bg-background"
                    value={editing.kind}
                    onChange={(kind) => setEditing({ ...editing, kind })}
                    options={KINDS}
                  />
                </Field>
                <Field label="Send or show from" hint="Times are in UTC.">
                  <Input
                    type="datetime-local"
                    value={editing.when}
                    onChange={(e) => setEditing({ ...editing, when: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Title">
                <Input
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="What's the news?"
                />
              </Field>
              <Field label="Message">
                <Textarea
                  rows={4}
                  value={editing.body}
                  onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Learner segment">
                  <FilterSelect
                    label="Learner segment"
                    className="w-full min-w-0 bg-background"
                    value={editing.segment}
                    onChange={(segment) => setEditing({ ...editing, segment })}
                    options={SEGMENTS}
                  />
                </Field>
                <Field label="Country">
                  <FilterSelect
                    label="Country"
                    className="w-full min-w-0 bg-background"
                    value={editing.country}
                    onChange={(country) => setEditing({ ...editing, country })}
                    options={["All countries", ...countries.map((c) => c.name)]}
                  />
                </Field>
                <Field label="Subscription">
                  <FilterSelect
                    label="Subscription"
                    className="w-full min-w-0 bg-background"
                    value={editing.plan}
                    onChange={(plan) => setEditing({ ...editing, plan })}
                    options={PLANS}
                  />
                </Field>
              </div>
              <div>
                <p className="mb-2 text-xs font-medium">
                  Preview · about {num(reach(editing))} learners
                </p>
                <div className="rounded-[13px] bg-secondary p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-primary">
                    {editing.kind}
                  </p>
                  <p className="mt-1.5 font-heading text-base font-bold">
                    {editing.title || "Your title appears here"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {editing.body || "Your message appears here."}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              disabled={!editing?.title.trim()}
              onClick={() => save("Draft")}
            >
              Save draft
            </Button>
            {editing?.when ? (
              <Button
                disabled={!editing.title.trim() || !editing.body.trim()}
                onClick={() => save("Scheduled")}
              >
                Schedule
              </Button>
            ) : (
              <Button
                disabled={!editing?.title.trim() || !editing?.body.trim()}
                onClick={() => save(editing?.kind === "Newsletter" ? "Sent" : "Live")}
              >
                {editing?.kind === "Newsletter" ? "Send now" : "Publish now"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        title="Delete this message?"
        description={`“${removing?.title ?? ""}” will be removed${removing?.status === "Live" ? " and will disappear from the app for learners" : ""}. This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (!removing) return;
          setPosts((all) => all.filter((p) => p.id !== removing.id));
          toast.success("Deleted", { description: removing.title });
          setRemoving(null);
        }}
      />
    </>
  );
}
