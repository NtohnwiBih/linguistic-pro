"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Eye,
  MoreHorizontal,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  UserCheck,
  UserX,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DAY,
  NOW,
  activityOf,
  ago,
  countries,
  fmtDate,
  initials,
  type AccountStatus,
  type AdminUser,
} from "@/lib/admin/data";
import { roleOf } from "@/lib/admin/roles";
import { useAdmin } from "../admin-context";
import { RoleDialog } from "../role-dialog";
import {
  ConfirmDialog,
  DataTable,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  type Column,
} from "../ui";

const REGISTERED = {
  "Any sign-up date": Infinity,
  "Last 30 days": 30,
  "Last 90 days": 90,
  "Last 12 months": 365,
} as const;
export const statusCopy: Record<AccountStatus, { verb: string; title: string; text: string }> = {
  Suspended: {
    verb: "Suspend account",
    title: "Suspend this account?",
    text: "will be signed out and unable to practise until the account is reactivated. Their progress is kept.",
  },
  Deactivated: {
    verb: "Deactivate account",
    title: "Deactivate this account?",
    text: "will lose access and their subscription will stop renewing. You can reactivate the account later.",
  },
  Active: {
    verb: "Reactivate account",
    title: "Reactivate this account?",
    text: "will be able to sign in and continue where they left off.",
  },
};

export function UsersView() {
  const { users, setUserStatus, members } = useAdmin();
  const [roleFor, setRoleFor] = useState<AdminUser | null>(null);
  const router = useRouter();
  const [country, setCountry] = useState("All countries");
  const [plan, setPlan] = useState("All plans");
  const [verified, setVerified] = useState("Any verification");
  const [activity, setActivity] = useState("Any activity");
  const [status, setStatus] = useState("Any status");
  const [registered, setRegistered] = useState<keyof typeof REGISTERED>("Any sign-up date");
  const [pending, setPending] = useState<{ user: AdminUser; status: AccountStatus } | null>(null);

  const filtered = useMemo(
    () =>
      users.filter(
        (u) =>
          (country === "All countries" || u.country === country) &&
          (plan === "All plans" || (plan === "Paid plans" ? u.plan !== "Free" : u.plan === plan)) &&
          (verified === "Any verification" || (verified === "Verified") === u.verified) &&
          (activity === "Any activity" || activityOf(u) === activity) &&
          (status === "Any status" || u.status === status) &&
          NOW - u.registeredAt <= REGISTERED[registered] * DAY,
      ),
    [users, country, plan, verified, activity, status, registered],
  );
  const filtersOn = filtered.length !== users.length;
  const reset = () => {
    setCountry("All countries");
    setPlan("All plans");
    setVerified("Any verification");
    setActivity("Any activity");
    setStatus("Any status");
    setRegistered("Any sign-up date");
  };

  const columns: Column<AdminUser>[] = [
    {
      key: "name",
      header: "Learner",
      sort: (u) => u.name,
      cell: (u) => (
        <span className="grid grid-cols-[auto_minmax(5.5rem,1fr)] items-center lg:grid-cols-[auto_minmax(8.5rem,1fr)] gap-2.5">
          <span className="grid size-8 place-items-center rounded-full bg-secondary text-[10px] font-semibold text-primary">
            {initials(u.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{u.name}</span>
            <span className="block max-w-[11rem] truncate text-[11px] text-muted-foreground sm:max-w-none">
              {roleOf(members, u.email) && (
                <span className="font-semibold text-primary">{roleOf(members, u.email)} · </span>
              )}
              {u.email}
            </span>
          </span>
        </span>
      ),
    },
    {
      key: "country",
      header: "Country",
      cell: (u) => u.country,
      sort: (u) => u.country,
      from: "lg",
    },
    {
      key: "registered",
      header: "Registered",
      cell: (u) => fmtDate(u.registeredAt),
      sort: (u) => u.registeredAt,
      from: "xl",
    },
    {
      key: "last",
      header: "Last login",
      cell: (u) => ago(u.lastLogin),
      sort: (u) => u.lastLogin,
      from: "lg",
    },
    {
      key: "plan",
      header: "Plan",
      cell: (u) => <StatusBadge status={u.plan} dot={false} />,
      sort: (u) => u.plan,
      from: "sm",
    },
    {
      key: "progress",
      header: "Progress",
      sort: (u) => u.progress,
      from: "xl",
      cell: (u) => (
        <span className="flex items-center gap-2">
          <span className="h-[5px] w-16 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-primary"
              style={{ width: `${u.progress}%` }}
            />
          </span>
          <span className="tabular-nums">{u.progress}%</span>
        </span>
      ),
    },
    {
      key: "band",
      header: "Band → target",
      cell: (u) => `${u.current.toFixed(1)} → ${u.target.toFixed(1)}`,
      sort: (u) => u.current,
      from: "2xl",
    },
    {
      key: "verified",
      header: "Email",
      cell: (u) => <StatusBadge status={u.verified ? "Verified" : "Unverified"} />,
      sort: (u) => Number(u.verified),
      from: "2xl",
    },
    {
      key: "status",
      header: "Status",
      cell: (u) => <StatusBadge status={u.status} />,
      sort: (u) => u.status,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (u) => (
        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => router.push(`/admin/users/${u.id}`)}>
                <Eye /> View profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setRoleFor(u)}>
                <ShieldCheck /> Assign role
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {u.status === "Active" ? (
                <>
                  <DropdownMenuItem onSelect={() => setPending({ user: u, status: "Suspended" })}>
                    <Ban /> Suspend
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setPending({ user: u, status: "Deactivated" })}>
                    <ShieldOff /> Deactivate
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onSelect={() => setPending({ user: u, status: "Active" })}>
                  <RotateCcw /> Reactivate
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        kicker="User management"
        title="Every learner, in one place"
        description="Search and filter accounts, open a learner's profile, give someone a role such as Admin or Developer, and suspend, deactivate or reactivate access."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={Users}
          label="Learners in this sample"
          value={String(users.length)}
          note="of 48k registered"
        />
        <Kpi
          icon={UserCheck}
          tone="blue"
          label="Active today"
          value={String(users.filter((u) => activityOf(u) === "Active today").length)}
        />
        <Kpi
          icon={Wallet}
          tone="peach"
          label="On a paid plan"
          value={String(users.filter((u) => u.plan !== "Free").length)}
        />
        <Kpi
          icon={UserX}
          tone="rose"
          label="Suspended or deactivated"
          value={String(users.filter((u) => u.status !== "Active").length)}
        />
      </div>
      <Panel>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(u) => u.id}
          pageSize={10}
          searchText={(u) => `${u.name} ${u.email} ${u.country}`}
          searchPlaceholder="Search name, email or country"
          onRowClick={(u) => router.push(`/admin/users/${u.id}`)}
          emptyTitle="No learners match these filters"
          emptyText="Clear a filter or search for a different name or email."
          toolbar={
            <>
              <FilterSelect
                label="Country"
                value={country}
                onChange={setCountry}
                options={["All countries", ...countries.map((c) => c.name)]}
              />
              <FilterSelect
                label="Subscription"
                value={plan}
                onChange={setPlan}
                options={["All plans", "Free", "Paid plans", "Monthly", "Quarterly", "Annual"]}
              />
              <FilterSelect
                label="Verification"
                value={verified}
                onChange={setVerified}
                options={["Any verification", "Verified", "Unverified"]}
              />
              <FilterSelect
                label="Activity"
                value={activity}
                onChange={setActivity}
                options={[
                  "Any activity",
                  "Active today",
                  "Active this week",
                  "Active this month",
                  "Inactive",
                ]}
              />
              <FilterSelect
                label="Account status"
                value={status}
                onChange={setStatus}
                options={["Any status", "Active", "Suspended", "Deactivated"]}
              />
              <FilterSelect
                label="Registration date"
                value={registered}
                onChange={(v) => setRegistered(v as keyof typeof REGISTERED)}
                options={Object.keys(REGISTERED)}
              />
              {filtersOn && (
                <Button variant="ghost" size="sm" onClick={reset}>
                  Clear filters
                </Button>
              )}
            </>
          }
        />
      </Panel>
      <RoleDialog person={roleFor} onClose={() => setRoleFor(null)} />
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending ? statusCopy[pending.status].title : ""}
        description={pending ? `${pending.user.name} ${statusCopy[pending.status].text}` : ""}
        confirmLabel={pending ? statusCopy[pending.status].verb : "Confirm"}
        destructive={pending?.status !== "Active"}
        onConfirm={() => {
          if (!pending) return;
          setUserStatus(pending.user.id, pending.status);
          toast.success(`${pending.user.name} is now ${pending.status.toLowerCase()}`, {
            description: "Saved in this preview only.",
          });
          setPending(null);
        }}
      />
    </>
  );
}
