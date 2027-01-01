"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { useExperience } from "@/components/experience-context";
import { listUsers, updateUser, type AdminUserRow } from "@/lib/api/admin";
import { me, type AccountStatus, type AdminUser, type Plan } from "@/lib/admin/data";
import type { Member } from "@/lib/admin/roles";

const ROLE_NAMES: Record<string, string> = {
  ADMIN: "Admin",
  DEVELOPER: "Developer",
  CONTENT_AUTHOR: "Content Editor",
  SUPPORT_AGENT: "Support Agent",
  REVIEWER: "Reviewer",
  TUTOR: "Tutor",
};
const STATUS: Record<AccountStatus, string> = {
  Active: "ACTIVE",
  Suspended: "SUSPENDED",
  Deactivated: "PENDING_DELETION",
};
type Row = AdminUserRow & { country?: string | null; plan?: string | null; level?: number | null };

/** Figures the platform doesn't record yet stay at zero rather than being made up. */
const toUser = (u: Row): AdminUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
  country: u.country ?? "—",
  registeredAt: Date.parse(u.createdAt),
  lastLogin: Date.parse(u.lastLoginAt ?? u.createdAt),
  plan: (["Monthly", "Quarterly", "Annual"].includes(u.plan ?? "") ? u.plan : "Free") as Plan,
  verified: u.verified,
  status:
    u.status === "SUSPENDED" ? "Suspended" : u.status === "ACTIVE" ? "Active" : "Deactivated",
  test: u.variant === "general" ? "General Training" : "Academic",
  target: u.targetBand ?? 0,
  current: u.level ?? 0,
  skills: { listening: 0, reading: 0, writing: 0, speaking: 0 },
  streak: 0,
  progress: 0,
  hours: 0,
  sessions: u.sessions,
  device: "Desktop",
});

const report = (cause: unknown) => toast.error((cause as Error).message);

export function useAccounts() {
  const { email, role, checked } = useExperience();
  const path = usePathname();
  const [rows, setRows] = useState<Row[]>([]);

  const load = useCallback(async () => {
    try {
      const all: Row[] = [];
      for (let page = 1; page <= 20; page++) {
        const result = await listUsers({ page });
        all.push(...result.items);
        if (!result.items.length || all.length >= result.total) break;
      }
      setRows(all);
    } catch (cause) {
      report(cause);
    }
  }, []);
  // Reload when moving between admin screens, so changes made elsewhere show up.
  useEffect(() => {
    if (checked && role === "ADMIN") void load();
  }, [checked, role, path, load]);

  // The screens recognise "you" by id.
  const idFor = (u: Row) => (u.email === email ? me.id : u.id);
  const users = rows.map((u) => ({ ...toUser(u), id: idFor(u) }));
  const members: Member[] = rows
    .filter((u) => u.role !== "LEARNER")
    .map((u) => ({ id: idFor(u), name: u.name, email: u.email, role: ROLE_NAMES[u.role] ?? u.role }));

  async function change(id: string, body: { role?: string; status?: string }, done: string) {
    try {
      await updateUser(id, body);
      toast.success(done);
      await load();
    } catch (cause) {
      report(cause);
    }
  }

  const setUserStatus = (id: string, status: AccountStatus) => {
    const user = rows.find((u) => idFor(u) === id);
    if (user) {
      void change(user.id, { status: STATUS[status] }, `${user.name} is now ${status.toLowerCase()}`);
    }
  };
  const giveRole = (person: { name: string; email: string }, name: string | null) => {
    const user = rows.find((u) => u.email === person.email);
    const code = name ? Object.keys(ROLE_NAMES).find((c) => ROLE_NAMES[c] === name) : "LEARNER";
    if (!user || !code) return void toast.error("That account or role wasn’t found");
    void change(user.id, { role: code }, `${user.name} is now ${name ?? "a learner"}`);
  };

  return { users, members, setUserStatus, giveRole };
}