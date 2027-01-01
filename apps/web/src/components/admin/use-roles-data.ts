"use client";

import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";
import { toast } from "sonner";
import { useExperience } from "@/components/experience-context";
import { listUsers, updateUser, type AdminUserRow } from "@/lib/api/admin";
import { listRoles, saveRole, type RoleRow } from "@/lib/api/roles";
import { me } from "@/lib/admin/data";
import { seedRoles, type Member, type Role } from "@/lib/admin/roles";
import { useAdmin } from "./admin-context";

/** Database role → the id and wording the screen uses. */
const ROLES: Record<string, { id: string; name: string; description: string }> = {
  ADMIN: { id: "admin", name: "Admin", description: "Full access to every area." },
  DEVELOPER: { id: "developer", name: "Developer", description: "Technical tools and system health." },
  CONTENT_AUTHOR: { id: "editor", name: "Content Editor", description: "Creates and edits content." },
  SUPPORT_AGENT: { id: "support", name: "Support Agent", description: "Helps learners." },
  REVIEWER: { id: "reviewer", name: "Reviewer", description: "Reviews content before publishing." },
  TUTOR: { id: "tutor", name: "Tutor", description: "Guides learners." },
  LEARNER: { id: "learner", name: "Learner", description: "Studies on the platform." },
};
const codeOf = (key: "id" | "name", value: string) =>
  Object.keys(ROLES).find((code) => ROLES[code]![key] === value);
const seed = (id: string) => seedRoles.find((r) => r.id === id);

const toRole = ({ role, grants }: RoleRow): Role => {
  const info = ROLES[role] ?? { id: role, name: role, description: "" };
  return {
    ...info,
    description: seed(info.id)?.description ?? info.description,
    system: true,
    locked: role === "ADMIN",
    grants: (role === "ADMIN" ? null : grants) ?? seed(info.id)?.grants ?? {},
  };
};

async function allUsers() {
  const items: AdminUserRow[] = [];
  for (let page = 1; page <= 20; page++) {
    const result = await listUsers({ page });
    items.push(...result.items);
    if (!result.items.length || items.length >= result.total) break;
  }
  return items;
}

const report = (cause: unknown) => toast.error((cause as Error).message);

/** Same shape the roles screen read from the demo context, backed by the API. */
export function useRolesData() {
  const { log, changes, note } = useAdmin();
  const { email } = useExperience();
  const [roles, setState] = useState<Role[]>(seedRoles);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const current = useRef<Role[]>([]);

  const load = useCallback(async () => {
    try {
      const [rows, people] = await Promise.all([listRoles(), allUsers()]);
      const order = Object.keys(ROLES);
      rows.sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
      current.current = rows.map(toRole);
      setState(current.current);
      setUsers(people);
    } catch (cause) {
      report(cause);
    }
  }, []);
  useEffect(() => void load(), [load]);

  const members: Member[] = users.map((u) => ({
    // The screen marks "you" by id.
    id: u.email === email ? me.id : u.id,
    name: u.name,
    email: u.email,
    role: ROLES[u.role]?.name ?? u.role,
  }));

  const setRoles = (update: SetStateAction<Role[]>) => {
    const before = current.current;
    const next = typeof update === "function" ? update(before) : update;
    if (next.some((r) => !before.some((b) => b.id === r.id))) {
      toast.error("Custom roles aren’t supported yet");
      return false;
    }
    current.current = next;
    setState(next);
    for (const role of next) {
      const code = codeOf("id", role.id);
      if (code && role.grants !== before.find((b) => b.id === role.id)?.grants) {
        saveRole(code, role.grants).catch((cause) => {
          report(cause);
          void load();
        });
      }
    }
    return true;
  };

  const giveRole = async (person: { name: string; email: string }, roleName: string | null) => {
    try {
      const address = person.email.trim().toLowerCase();
      const user =
        users.find((u) => u.email === address) ??
        (await listUsers({ q: address })).items.find((u) => u.email === address);
      if (!user) return void toast.error("No account with that email. They need to sign up first.");
      await updateUser(user.id, { role: codeOf("name", roleName ?? "Learner") ?? "LEARNER" });
      note(`Assigned ${user.name} to ${roleName ?? "Learner"}`);
      toast.success(`${user.name} is now ${roleName ?? "Learner"}`);
      await load();
    } catch (cause) {
      report(cause);
    }
  };

  // Built-in roles can't be deleted, so the screen never needs to move members in bulk.
  const setMembers = (_: SetStateAction<Member[]>) => {};

  return { log, roles, setRoles, members, setMembers, changes, note, giveRole };
}