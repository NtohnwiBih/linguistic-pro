import { NOW, team } from "./data";

export const MODULES = [
  "Dashboard and analytics",
  "Users",
  "Subscriptions and pricing",
  "Communications",
  "Content",
  "Roles and permissions",
  "Settings",
  "Developer tools",
  "System health",
  "Audit logs",
] as const;
export const ACTIONS = ["View", "Create", "Edit", "Delete"] as const;
export type Module = (typeof MODULES)[number];
export type Action = (typeof ACTIONS)[number];
export type Role = {
  id: string;
  name: string;
  description: string;
  locked: boolean;
  system: boolean;
  grants: Record<string, boolean>;
};
export type Member = { id: string; name: string; email: string; role: string };
export type Change = { id: string; ts: number; actor: string; text: string };

export const k = (m: Module, a: Action) => `${m}:${a}`;
export const grant = (rule: (m: Module, a: Action) => boolean) =>
  Object.fromEntries(MODULES.flatMap((m) => ACTIONS.map((a) => [k(m, a), rule(m, a)])));
const TECH: Module[] = ["Developer tools", "System health", "Audit logs"];

export const seedRoles: Role[] = [
  {
    id: "admin",
    name: "Admin",
    locked: true,
    system: true,
    description:
      "Full access to the dashboard, users, pricing, communications, analytics, settings and roles.",
    grants: grant(() => true),
  },
  {
    id: "developer",
    name: "Developer",
    locked: false,
    system: true,
    description:
      "Developer dashboard, system health, logs, error and API monitoring, performance and deployments.",
    grants: grant((m, a) =>
      TECH.includes(m) ? a !== "Delete" : m === "Dashboard and analytics" && a === "View",
    ),
  },
  {
    id: "editor",
    name: "Content Editor",
    locked: false,
    system: false,
    description: "Creates and publishes learning content.",
    grants: grant((m, a) => m === "Content" || (m === "Dashboard and analytics" && a === "View")),
  },
  {
    id: "support",
    name: "Support Agent",
    locked: false,
    system: false,
    description: "Helps learners with accounts and billing questions.",
    grants: grant(
      (m, a) =>
        (m === "Users" && (a === "View" || a === "Edit")) ||
        (m === "Subscriptions and pricing" && a === "View"),
    ),
  },
];
export const seedMembers: Member[] = team;
export const seedChanges: Change[] = [
  {
    id: "c1",
    ts: NOW - 3 * 3_600_000,
    actor: "Daniel Reyes",
    text: "Enabled Edit on Users for Support Agent",
  },
  {
    id: "c2",
    ts: NOW - 26 * 3_600_000,
    actor: "Amara Okafor",
    text: "Assigned Kwame Mensah to Support Agent",
  },
  {
    id: "c3",
    ts: NOW - 80 * 3_600_000,
    actor: "Amara Okafor",
    text: "Created role Content Editor",
  },
  {
    id: "c4",
    ts: NOW - 190 * 3_600_000,
    actor: "Daniel Reyes",
    text: "Disabled Delete on Audit logs for Developer",
  },
];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const roleOf = (members: Member[], email: string) =>
  members.find((m) => same(m.email, email))?.role ?? null;

/** Gives a person a role (one role per person, matched by email); `null` takes their role away. */
export function assignRole(
  members: Member[],
  person: { name: string; email: string },
  role: string | null,
): Member[] {
  const existing = members.find((m) => same(m.email, person.email));
  if (role === null) return members.filter((m) => m !== existing);
  if (existing) return members.map((m) => (m === existing ? { ...m, role } : m));
  return [
    ...members,
    {
      id: `m-${person.email.trim().toLowerCase()}`,
      name: person.name.trim(),
      email: person.email.trim(),
      role,
    },
  ];
}
