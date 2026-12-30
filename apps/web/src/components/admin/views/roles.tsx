"use client";

import { useState } from "react";
import { Lock, Plus, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ago, initials, me } from "@/lib/admin/data";
import { ACTIONS, MODULES, grant, k, type Action, type Module, type Role } from "@/lib/admin/roles";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";
import {
  ConfirmDialog,
  EmptyState,
  Field,
  FilterSelect,
  PageHeader,
  Panel,
  StatusBadge,
} from "../ui";

export function RolesView() {
  const { log, roles, setRoles, members, setMembers, changes, note, giveRole } = useAdmin();
  const [selected, setSelected] = useState("developer");
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    description: "",
    copy: "Start with no permissions",
  });
  const [inviting, setInviting] = useState(false);
  const [invite, setInvite] = useState({ name: "", email: "", role: "Support Agent" });
  const [removing, setRemoving] = useState<Role | null>(null);

  const role = roles.find((r) => r.id === selected) ?? roles[0];
  const toggle = (m: Module, a: Action, on: boolean) => {
    if (!role || role.locked) return;
    setRoles((list) =>
      list.map((r) => {
        if (r.id !== role.id) return r;
        const grants = { ...r.grants, [k(m, a)]: on };
        // Create, Edit and Delete make no sense without View; removing View removes the rest.
        if (on && a !== "View") grants[k(m, "View")] = true;
        if (!on && a === "View") for (const other of ACTIONS) grants[k(m, other)] = false;
        return { ...r, grants };
      }),
    );
    note(`${on ? "Enabled" : "Disabled"} ${a} on ${m} for ${role.name}`);
    log({
      type: "Role",
      action: "Changed permission",
      resource: `${role.name} · ${m}`,
      before: on ? `${a} off` : `${a} on`,
      after: on ? `${a} on` : `${a} off`,
    });
  };
  const fallback = roles.find((r) => r.id !== removing?.id && !r.locked)?.name ?? "Admin";
  const count = (r: Role) => Object.values(r.grants).filter(Boolean).length;

  return (
    <>
      <PageHeader
        kicker="Roles and permissions"
        title="The right access for every teammate"
        description="Create roles, assign them to people and choose exactly what each role can do. Access is simulated in this preview."
      >
        <Button size="sm" variant="outline" onClick={() => setInviting(true)}>
          <UserPlus /> Invite teammate
        </Button>
        <Button size="sm" onClick={() => setCreating(true)}>
          <Plus /> Create role
        </Button>
      </PageHeader>
      <Tabs defaultValue="matrix">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="matrix">Roles and permissions</TabsTrigger>
          <TabsTrigger value="assignments">Role assignments</TabsTrigger>
          <TabsTrigger value="changes">Permission changes</TabsTrigger>
        </TabsList>

        <TabsContent value="matrix">
          <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            <ul className="grid gap-2 self-start sm:grid-cols-2 lg:grid-cols-1">
              {roles.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    aria-pressed={r.id === role?.id}
                    onClick={() => setSelected(r.id)}
                    className={cn(
                      "w-full rounded-[13px] border bg-card p-3.5 text-left",
                      r.id === role?.id
                        ? "border-primary ring-1 ring-primary"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{r.name}</span>
                      <StatusBadge
                        status={r.system ? "Built in" : "Custom"}
                        tone={r.system ? "neutral" : "lavender"}
                        dot={false}
                      />
                    </span>
                    <span className="mt-1 block text-[11px] leading-relaxed text-muted-foreground">
                      {r.description}
                    </span>
                    <span className="mt-2 block text-[11px] font-medium text-primary">
                      {members.filter((p) => p.role === r.name).length} people · {count(r)} of{" "}
                      {MODULES.length * ACTIONS.length} permissions
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {role && (
              <Panel
                title={`${role.name} permissions`}
                description={
                  role.locked
                    ? "Admin always has full access, so these can't be changed."
                    : "Tick a box to allow an action. Changes are saved straight away."
                }
                action={
                  role.locked ? (
                    <StatusBadge status="Locked" tone="neutral" dot={false} />
                  ) : !role.system ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => setRemoving(role)}
                    >
                      <Trash2 /> Delete role
                    </Button>
                  ) : null
                }
              >
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full min-w-[420px] text-xs">
                    <thead className="bg-muted/70 text-[11px] text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-3 py-2.5 text-left font-medium">
                          Module
                        </th>
                        {ACTIONS.map((a) => (
                          <th
                            key={a}
                            scope="col"
                            className="w-16 px-2 py-2.5 text-center font-medium"
                          >
                            {a}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {MODULES.map((m) => (
                        <tr key={m} className="border-t border-border">
                          <th scope="row" className="px-3 py-3 text-left font-medium">
                            {m}
                          </th>
                          {ACTIONS.map((a) => (
                            <td key={a} className="px-2 py-3 text-center">
                              <Checkbox
                                className="size-5"
                                checked={role.grants[k(m, a)] ?? false}
                                disabled={role.locked}
                                aria-label={`${a} ${m}`}
                                onCheckedChange={(v) => toggle(m, a, v === true)}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {role.locked && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Lock className="size-3.5" /> At least one role must keep full access to avoid
                    locking everyone out.
                  </p>
                )}
              </Panel>
            )}
          </div>
        </TabsContent>

        <TabsContent value="assignments">
          <Panel
            title="Team members"
            description="Choose a role for each person. To give a learner a role, open Users and choose Assign role."
          >
            <ul className="divide-y divide-border">
              {members.map((p) => (
                <li
                  key={p.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-secondary text-[11px] font-semibold text-primary">
                    {initials(p.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">
                      {p.name}
                      {p.id === me.id && <span className="ml-2 text-muted-foreground">(you)</span>}
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {p.email}
                    </span>
                  </span>
                  <FilterSelect
                    label={`Role for ${p.name}`}
                    className="col-span-2 w-full sm:col-span-1 sm:w-44"
                    value={p.role}
                    options={roles.map((r) => r.name)}
                    onChange={(next) => {
                      if (p.id === me.id) {
                        toast.error("You can't change your own role", {
                          description: "Ask another admin to do this for you.",
                        });
                        return;
                      }
                      giveRole(p, next);
                      toast.success(`${p.name} is now ${next}`);
                    }}
                  />
                </li>
              ))}
            </ul>
          </Panel>
        </TabsContent>

        <TabsContent value="changes">
          <Panel
            title="Permission changes"
            description="A review trail of role and permission edits, newest first."
          >
            {changes.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="No changes yet"
                text="Edits to roles and permissions will be listed here."
              />
            ) : (
              <ol className="relative ml-1.5 border-l border-border">
                {changes.map((c) => (
                  <li key={c.id} className="relative pb-4 pl-5 last:pb-0">
                    <span className="absolute -left-[5px] top-1 size-2.5 rounded-full border-2 border-card bg-primary" />
                    <p className="text-xs font-medium">{c.text}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {c.actor} · {ago(c.ts)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </TabsContent>
      </Tabs>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a role</DialogTitle>
            <DialogDescription>
              Start from an existing role or from nothing, then adjust the permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field label="Role name">
              <Input
                value={draft.name}
                placeholder="Finance Manager"
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field label="Description">
              <Input
                value={draft.description}
                placeholder="Reviews revenue and manages pricing"
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </Field>
            <Field label="Copy permissions from">
              <FilterSelect
                label="Copy permissions from"
                className="w-full bg-background"
                value={draft.copy}
                onChange={(copy) => setDraft({ ...draft, copy })}
                options={["Start with no permissions", ...roles.map((r) => r.name)]}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button
              disabled={
                !draft.name.trim() ||
                roles.some((r) => r.name.toLowerCase() === draft.name.trim().toLowerCase())
              }
              onClick={() => {
                const source = roles.find((r) => r.name === draft.copy);
                const id = `role-${roles.length}`;
                const name = draft.name.trim();
                setRoles((list) => [
                  ...list,
                  {
                    id,
                    name,
                    description: draft.description.trim() || "Custom role",
                    locked: false,
                    system: false,
                    grants: source ? { ...source.grants } : grant(() => false),
                  },
                ]);
                setSelected(id);
                note(`Created role ${name}`);
                log({ type: "Role", action: "Created role", resource: name });
                toast.success(`Role ${name} created`);
                setDraft({ name: "", description: "", copy: "Start with no permissions" });
                setCreating(false);
              }}
            >
              Create role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={inviting} onOpenChange={setInviting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite a teammate</DialogTitle>
            <DialogDescription>
              They are added to the team list here. No invitation email is sent in this preview.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field label="Full name">
              <Input
                value={invite.name}
                onChange={(e) => setInvite({ ...invite, name: e.target.value })}
              />
            </Field>
            <Field label="Work email">
              <Input
                type="email"
                value={invite.email}
                onChange={(e) => setInvite({ ...invite, email: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <FilterSelect
                label="Role"
                className="w-full bg-background"
                value={invite.role}
                onChange={(r) => setInvite({ ...invite, role: r })}
                options={roles.map((r) => r.name)}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviting(false)}>
              Cancel
            </Button>
            <Button
              disabled={!invite.name.trim() || !/^\S+@\S+\.\S+$/.test(invite.email)}
              onClick={() => {
                giveRole({ name: invite.name.trim(), email: invite.email }, invite.role);
                toast.success(`${invite.name.trim()} added as ${invite.role}`);
                setInvite({ name: "", email: "", role: "Support Agent" });
                setInviting(false);
              }}
            >
              Add teammate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Delete this role?"
        description={`${members.filter((p) => p.role === removing?.name).length} people with the ${removing?.name ?? ""} role will be moved to ${fallback}.`}
        confirmLabel="Delete role"
        onConfirm={() => {
          if (!removing) return;
          setRoles((list) => list.filter((r) => r.id !== removing.id));
          setMembers((list) =>
            list.map((p) => (p.role === removing.name ? { ...p, role: fallback } : p)),
          );
          setSelected("admin");
          note(`Deleted role ${removing.name}`);
          toast.success(`Role ${removing.name} deleted`);
          setRemoving(null);
        }}
      />
    </>
  );
}
