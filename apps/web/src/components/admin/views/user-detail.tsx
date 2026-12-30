"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  Flame,
  Mail,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  UserSearch,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DAY,
  NOW,
  SKILLS,
  activityOf,
  ago,
  fmtDate,
  fmtDateTime,
  fmtShort,
  initials,
  makeRng,
  pick,
  type AccountStatus,
  type AdminUser,
} from "@/lib/admin/data";
import { roleOf } from "@/lib/admin/roles";
import { useAdmin } from "../admin-context";
import { RoleDialog } from "../role-dialog";
import { TrendChart } from "../charts";
import {
  ConfirmDialog,
  DataTable,
  EmptyState,
  Panel,
  StatusBadge,
  card,
  toneClass,
  type Column,
} from "../ui";
import { statusCopy } from "./users";

const PRICE = { Free: 0, Monthly: 14, Quarterly: 36, Annual: 108 } as const;
const ACTIONS = [
  "Completed Listening practice · Section 3",
  "Submitted Writing Task 2 essay",
  "Finished Reading passage · Matching headings",
  "Recorded Speaking Part 2 answer",
  "Reviewed 20 vocabulary cards",
  "Sat a full mock exam",
  "Updated study plan",
  "Signed in",
];
type Session = {
  id: string;
  ts: number;
  minutes: number;
  device: string;
  browser: string;
  city: string;
};
type Event = { id: string; ts: number; text: string };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b border-border py-2.5 text-xs last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{children}</dd>
    </div>
  );
}

function buildHistory(user: AdminUser) {
  const r = makeRng(Number(user.id.slice(1)));
  const events: Event[] = [];
  const sessions: Session[] = [];
  let ts = user.lastLogin;
  for (let i = 0; i < 24; i++) {
    sessions.push({
      id: `s${i}`,
      ts,
      minutes: Math.round(6 + r() * 48),
      device: i % 5 === 4 ? pick(["Mobile", "Desktop", "Tablet"], r()) : user.device,
      browser: pick(["Chrome", "Safari", "Edge", "Firefox", "Samsung Internet"], r()),
      city: user.country,
    });
    events.push({ id: `e${i}a`, ts: ts + 9 * 60_000, text: pick(ACTIONS, r()) });
    if (r() < 0.6) events.push({ id: `e${i}b`, ts: ts + 21 * 60_000, text: pick(ACTIONS, r()) });
    ts -= Math.round((0.4 + r() * 2.6) * DAY);
    if (ts < user.registeredAt) break;
  }
  events.push({ id: "joined", ts: user.registeredAt, text: "Created an account" });
  const trend = Array.from({ length: 8 }, (_, i) => ({
    label: fmtShort(NOW - (7 - i) * 14 * DAY),
    band: Math.round((user.current - (7 - i) * 0.09 - r() * 0.1) * 10) / 10,
  }));
  return { events: events.sort((a, b) => b.ts - a.ts), sessions, trend };
}

export function UserDetailView({ userId }: { userId: string }) {
  const { users, setUserStatus, members } = useAdmin();
  const [assigning, setAssigning] = useState(false);
  const user = users.find((u) => u.id === userId);
  const [pending, setPending] = useState<AccountStatus | null>(null);
  const history = useMemo(() => (user ? buildHistory(user) : null), [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user || !history) {
    return (
      <div className={card}>
        <EmptyState
          icon={UserSearch}
          title="We couldn't find that learner"
          text="The account may have been removed, or the link is out of date."
          action={
            <Button asChild size="sm" className="mt-2">
              <Link href="/admin/users">Back to all users</Link>
            </Button>
          }
        />
      </div>
    );
  }
  const paid = user.plan !== "Free";
  const renewal = NOW + (paid ? 11 : 0) * DAY;
  const sessionColumns: Column<Session>[] = [
    { key: "ts", header: "Started", cell: (s) => fmtDateTime(s.ts), sort: (s) => s.ts },
    {
      key: "minutes",
      header: "Duration",
      cell: (s) => `${s.minutes} min`,
      sort: (s) => s.minutes,
      align: "right",
    },
    { key: "device", header: "Device", cell: (s) => s.device, sort: (s) => s.device },
    {
      key: "browser",
      header: "Browser",
      cell: (s) => s.browser,
      sort: (s) => s.browser,
      from: "sm",
    },
    { key: "city", header: "Location", cell: (s) => s.city, from: "md" },
  ];
  const payments = paid
    ? Array.from({ length: 4 }, (_, i) => ({
        id: `INV-${user.id.slice(1)}-${4 - i}`,
        ts:
          NOW -
          (19 + i * (user.plan === "Monthly" ? 30 : user.plan === "Quarterly" ? 91 : 365)) * DAY,
        amount: PRICE[user.plan],
      })).filter((p) => p.ts > user.registeredAt)
    : [];

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
        <Link href="/admin/users">
          <ArrowLeft /> All users
        </Link>
      </Button>
      <section className={`${card} mb-4 p-4 sm:p-6`}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
            <span className="grid size-14 place-items-center rounded-full bg-secondary font-heading text-lg font-bold text-primary">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{user.name}</h1>
              <p className="truncate text-xs text-muted-foreground">
                {user.email} · {user.country}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <StatusBadge status={user.status} />
                {roleOf(members, user.email) && (
                  <StatusBadge status={roleOf(members, user.email)!} tone="lavender" dot={false} />
                )}
                <StatusBadge status={user.plan} dot={false} />
                <StatusBadge status={user.verified ? "Verified" : "Unverified"} />
                <StatusBadge status={activityOf(user)} />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                toast.success("Message drafted", {
                  description: `A sample email to ${user.name} was prepared. Nothing is sent in this preview.`,
                })
              }
            >
              <Mail /> Email learner
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAssigning(true)}>
              <ShieldCheck /> Assign role
            </Button>
            {user.status === "Active" ? (
              <>
                <Button variant="outline" size="sm" onClick={() => setPending("Suspended")}>
                  <Ban /> Suspend
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setPending("Deactivated")}>
                  <ShieldOff /> Deactivate
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => setPending("Active")}>
                <RotateCcw /> Reactivate
              </Button>
            )}
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-4">
          {[
            ["Current band", user.current.toFixed(1)],
            ["Target band", user.target.toFixed(1)],
            ["Study time", `${user.hours} h`],
            ["Streak", `${user.streak} days`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-heading text-xl font-bold tracking-tight">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Tabs defaultValue="profile">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="progress">Learning progress</TabsTrigger>
          <TabsTrigger value="activity">Activity history</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="account">Account information</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="grid gap-4 lg:grid-cols-2">
          <Panel title="About this learner">
            <dl>
              <Row label="Full name">{user.name}</Row>
              <Row label="Email">{user.email}</Row>
              <Row label="Country">{user.country}</Row>
              <Row label="Registered">{fmtDate(user.registeredAt)}</Row>
              <Row label="Last login">
                {fmtDateTime(user.lastLogin)} ({ago(user.lastLogin)})
              </Row>
              <Row label="Main device">{user.device}</Row>
            </dl>
          </Panel>
          <Panel title="IELTS goals">
            <dl>
              <Row label="Test preference">IELTS {user.test}</Row>
              <Row label="Target band">{user.target.toFixed(1)}</Row>
              <Row label="Estimated band">{user.current.toFixed(1)}</Row>
              <Row label="Gap to target">
                {Math.max(0, user.target - user.current).toFixed(1)} bands
              </Row>
              <Row label="Learning streak">
                <span className="inline-flex items-center gap-1">
                  <Flame className="size-3.5 text-warning" /> {user.streak} days
                </span>
              </Row>
              <Row label="Course progress">{user.progress}%</Row>
            </dl>
          </Panel>
        </TabsContent>

        <TabsContent value="progress" className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Skills"
            description={`Estimated band by skill against a target of ${user.target.toFixed(1)}.`}
          >
            <ul className="grid gap-3 sm:grid-cols-2">
              {SKILLS.map((s) => (
                <li key={s.key} className={`rounded-[13px] p-4 ${toneClass[s.tone]}`}>
                  <div className="text-xs font-medium">{s.label}</div>
                  <div className="mt-1 font-heading text-2xl font-bold text-foreground">
                    {user.skills[s.key].toFixed(1)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">/ 9.0</span>
                  </div>
                  <div className="mt-3 h-[5px] overflow-hidden rounded-full bg-card/70">
                    <span
                      className="block h-full rounded-full bg-current"
                      style={{ width: `${(user.skills[s.key] / 9) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel
            title="Estimated band over time"
            description="Fortnightly estimate from practice results."
          >
            <TrendChart
              type="line"
              data={history.trend}
              format={(v) => v.toFixed(1)}
              domain={[Math.floor(user.current - 1.5), Math.ceil(user.target)]}
              series={[{ key: "band", label: "Estimated band", color: "var(--chart-1)" }]}
            />
          </Panel>
          <Panel
            className="lg:col-span-2"
            title="Study activity"
            description="Totals since the learner joined."
          >
            <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              {[
                ["Lessons completed", Math.round(user.hours * 2.3)],
                ["Practice sessions", user.sessions],
                ["Mock exams", Math.round(user.hours / 14)],
                ["Essays reviewed", Math.round(user.hours / 6)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-heading text-xl font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </TabsContent>

        <TabsContent value="activity">
          <Panel title="Activity history" description="Most recent first.">
            <ol className="relative ml-1.5 border-l border-border">
              {history.events.slice(0, 14).map((e) => (
                <li key={e.id} className="relative pb-4 pl-5 last:pb-0">
                  <span className="absolute -left-[5px] top-1 size-2.5 rounded-full border-2 border-card bg-primary" />
                  <p className="text-xs font-medium">{e.text}</p>
                  <p className="text-[11px] text-muted-foreground">{fmtDateTime(e.ts)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </TabsContent>

        <TabsContent value="subscription" className="grid gap-4 lg:grid-cols-2">
          <Panel title="Current plan">
            <dl>
              <Row label="Plan">{user.plan}</Row>
              <Row label="Price">
                {paid
                  ? `$${PRICE[user.plan]} per ${user.plan === "Monthly" ? "month" : user.plan === "Quarterly" ? "quarter" : "year"}`
                  : "Free"}
              </Row>
              <Row label="Status">
                <StatusBadge
                  status={!paid ? "Free" : user.status === "Deactivated" ? "Cancelled" : "Active"}
                />
              </Row>
              <Row label="Next renewal">
                {paid && user.status !== "Deactivated" ? fmtDate(renewal) : "None"}
              </Row>
              <Row label="Payment method">
                {paid ? "Visa ending 4242 (sample)" : "None on file"}
              </Row>
            </dl>
          </Panel>
          <Panel title="Payments">
            {payments.length === 0 ? (
              <EmptyState
                title="No payments yet"
                text="This learner is on the free plan and has never been charged."
              />
            ) : (
              <ul className="divide-y divide-border text-xs">
                {payments.map((p) => (
                  <li
                    key={p.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.id}</span>
                      <span className="text-[11px] text-muted-foreground">{fmtDate(p.ts)}</span>
                    </span>
                    <span className="tabular-nums">${p.amount}.00</span>
                    <StatusBadge status="Paid" />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="sessions">
          <Panel title="Sessions" description="Recent sign-ins and how long each lasted.">
            <DataTable
              rows={history.sessions}
              columns={sessionColumns}
              getId={(s) => s.id}
              pageSize={8}
              defaultSort={{ key: "ts", dir: "desc" }}
            />
          </Panel>
        </TabsContent>

        <TabsContent value="account" className="grid gap-4 lg:grid-cols-2">
          <Panel title="Account information">
            <dl>
              <Row label="Account ID">{user.id.toUpperCase()}</Row>
              <Row label="Account status">
                <StatusBadge status={user.status} />
              </Row>
              <Row label="Email verification">
                <StatusBadge status={user.verified ? "Verified" : "Unverified"} />
              </Row>
              <Row label="Sign-in method">Email and password</Row>
              <Row label="Marketing emails">
                {Number(user.id.slice(1)) % 3 === 0 ? "Unsubscribed" : "Subscribed"}
              </Row>
              <Row label="Interface language">English</Row>
            </dl>
          </Panel>
          <Panel title="Account actions" description="Each action asks for confirmation first.">
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() =>
                  toast.success("Verification email queued", {
                    description: "Nothing is sent in this preview.",
                  })
                }
              >
                <Mail /> Resend verification email
              </Button>
              {user.status === "Active" ? (
                <>
                  <Button
                    variant="outline"
                    className="justify-start"
                    onClick={() => setPending("Suspended")}
                  >
                    <Ban /> Suspend account
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-start text-destructive"
                    onClick={() => setPending("Deactivated")}
                  >
                    <ShieldOff /> Deactivate account
                  </Button>
                </>
              ) : (
                <Button className="justify-start" onClick={() => setPending("Active")}>
                  <RotateCcw /> Reactivate account
                </Button>
              )}
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      <RoleDialog person={assigning ? user : null} onClose={() => setAssigning(false)} />
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending ? statusCopy[pending].title : ""}
        description={pending ? `${user.name} ${statusCopy[pending].text}` : ""}
        confirmLabel={pending ? statusCopy[pending].verb : "Confirm"}
        destructive={pending !== "Active"}
        onConfirm={() => {
          if (!pending) return;
          setUserStatus(user.id, pending);
          toast.success(`${user.name} is now ${pending.toLowerCase()}`, {
            description: "Saved in this preview only.",
          });
          setPending(null);
        }}
      />
    </>
  );
}
