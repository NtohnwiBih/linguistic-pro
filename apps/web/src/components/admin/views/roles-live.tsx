"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { listUsers, updateUser, type AdminUserRow } from "@/lib/api/admin";
import { listRoles, saveRole, type RoleRow } from "@/lib/api/roles";
import { ACTIONS, MODULES, k, seedRoles } from "@/lib/admin/roles";
import { PageHeader, Panel } from "../ui";

const LABELS: Record<string, string> = {
  LEARNER: "Learner",
  TUTOR: "Tutor",
  CONTENT_AUTHOR: "Content Editor",
  REVIEWER: "Reviewer",
  ADMIN: "Admin",
  DEVELOPER: "Developer",
  SUPPORT_AGENT: "Support Agent",
};
const SEEDS: Record<string, string> = {
  ADMIN: "admin",
  DEVELOPER: "developer",
  CONTENT_AUTHOR: "editor",
  SUPPORT_AGENT: "support",
};
const defaults = (role: string) => seedRoles.find((r) => r.id === SEEDS[role])?.grants ?? {};
const report = (cause: unknown) => toast.error((cause as Error).message);
const field = "h-9 rounded-md border bg-background px-3 text-sm";

export function RolesLive() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [selected, setSelected] = useState("LEARNER");
  const [edited, setEdited] = useState<Record<string, boolean> | null>(null);
  const [people, setPeople] = useState<AdminUserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const loadRoles = useCallback(() => listRoles().then(setRoles).catch(report), []);
  const loadPeople = useCallback(
    () =>
      // A search spans all roles, so anyone can be found and moved into the selected one.
      listUsers(search ? { q: search, page } : { role: selected, page })
        .then((result) => {
          setPeople(result.items);
          setTotal(result.total);
        })
        .catch(report),
    [selected, search, page],
  );
  useEffect(() => void loadRoles(), [loadRoles]);
  useEffect(() => void loadPeople(), [loadPeople]);

  const locked = selected === "ADMIN";
  const grants = edited ?? roles.find((r) => r.role === selected)?.grants ?? defaults(selected);

  async function change(id: string, body: { role?: string; status?: string }) {
    try {
      await updateUser(id, body);
      toast.success("Account updated");
    } catch (cause) {
      report(cause);
    }
    await Promise.all([loadRoles(), loadPeople()]);
  }

  return (
    <>
      <PageHeader
        kicker="Access"
        title="Roles and permissions"
        description="Assign roles to real accounts, learners included, and set what each role should be able to do."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {roles.map((r) => (
          <Button
            key={r.role}
            size="sm"
            variant={r.role === selected ? "default" : "outline"}
            onClick={() => {
              setSelected(r.role);
              setEdited(null);
              setSearch("");
              setPage(1);
            }}
          >
            {LABELS[r.role] ?? r.role} ({r.members})
          </Button>
        ))}
      </div>

      <div className="grid gap-4">
        <Panel title="Members">
          <input
            aria-label="Search all accounts"
            placeholder="Search all accounts by name or email"
            className={`${field} mb-3 w-full max-w-sm`}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <ul className="divide-y">
            {people.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.email} · {p.verified ? "verified" : "unverified"} · {p.status.toLowerCase()}
                  </p>
                </div>
                <select
                  aria-label={`Role for ${p.name}`}
                  className={field}
                  value={p.role}
                  onChange={(e) => change(p.id, { role: e.target.value })}
                >
                  {roles.map((r) => (
                    <option key={r.role} value={r.role}>
                      {LABELS[r.role] ?? r.role}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    change(p.id, { status: p.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" })
                  }
                >
                  {p.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                </Button>
              </li>
            ))}
          </ul>
          {people.length === 0 && <p className="text-sm text-muted-foreground">No accounts.</p>}
          <div className="mt-3 flex items-center gap-2 text-xs">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={people.length === 0 || page * people.length >= total}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
            <span>{total} total</span>
          </div>
        </Panel>

        <Panel title="Permissions">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left">Area</th>
                  {ACTIONS.map((a) => (
                    <th key={a}>{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODULES.map((m) => (
                  <tr key={m} className="border-t">
                    <td className="py-1.5">{m}</td>
                    {ACTIONS.map((a) => (
                      <td key={a} className="text-center">
                        <input
                          type="checkbox"
                          aria-label={`${a} ${m}`}
                          disabled={locked}
                          checked={!!grants[k(m, a)]}
                          onChange={(e) => setEdited({ ...grants, [k(m, a)]: e.target.checked })}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            size="sm"
            className="mt-3"
            disabled={!edited}
            onClick={async () => {
              try {
                await saveRole(selected, grants);
                await loadRoles();
                setEdited(null);
                toast.success("Permissions saved");
              } catch (cause) {
                report(cause);
              }
            }}
          >
            Save permissions
          </Button>
        </Panel>
      </div>
    </>
  );
}