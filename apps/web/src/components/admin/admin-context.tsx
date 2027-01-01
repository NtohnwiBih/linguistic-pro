"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { useAccounts } from "./use-accounts";
import {
  NOW,
  me,
  seedAudit,
  seedNotices,
  seedUsers,
  type AccountStatus,
  type AdminUser,
  type AuditEntry,
  type Notice,
  type Range,
} from "@/lib/admin/data";
import {
  addLanguage as withLanguage,
  addTest as withTest,
  seedLanguages,
  type Language,
  type Workspace,
} from "@/lib/admin/workspaces";
import {
  assignRole,
  roleOf,
  seedChanges,
  seedMembers,
  seedRoles,
  type Change,
  type Member,
  type Role,
} from "@/lib/admin/roles";

type LogInput = Pick<AuditEntry, "type" | "action" | "resource"> & {
  before?: string | null;
  after?: string | null;
};
type AdminState = {
  /** The language and test the dashboard is open for; `null` until one is chosen. */
  workspace: Workspace | null;
  setWorkspace: (workspace: Workspace) => void;
  languages: Language[];
  addLanguage: (name: string, native: string) => void;
  addTest: (languageId: string, name: string, full: string) => void;
  range: Range;
  setRange: (range: Range) => void;
  users: AdminUser[];
  setUserStatus: (id: string, status: AccountStatus) => void;
  notices: Notice[];
  setNoticeRead: (id: string, read: boolean) => void;
  markAllRead: () => void;
  audit: AuditEntry[];
  log: (entry: LogInput) => void;
  roles: Role[];
  setRoles: Dispatch<SetStateAction<Role[]>>;
  members: Member[];
  setMembers: Dispatch<SetStateAction<Member[]>>;
  changes: Change[];
  note: (text: string) => void;
  /** Gives a person a role, or takes it away with `null`. */
  giveRole: (person: { name: string; email: string }, role: string | null) => void;
};
const AdminContext = createContext<AdminState | null>(null);

/** In-memory state shared by every admin screen. Swap the setters for API calls later. */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [languages, setLanguages] = useState(seedLanguages);
  const [range, setRange] = useState<Range>("30d");
  const { users, members: accounts, setUserStatus, giveRole } = useAccounts();
  const [notices, setNotices] = useState(seedNotices);
  const [audit, setAudit] = useState(seedAudit);
  const [roles, setRoles] = useState(seedRoles);
  const [, setMembers] = useState(seedMembers);
  const members = accounts;
  const [changes, setChanges] = useState(seedChanges);

  const log = useCallback((entry: LogInput) => {
    setAudit((list) => [
      {
        id: `local-${list.length}`,
        actor: me.name,
        role: me.role,
        ts: NOW,
        ip: "102.89.34.17",
        status: "Success",
        type: entry.type,
        action: entry.action,
        resource: entry.resource,
        before: entry.before ?? null,
        after: entry.after ?? null,
      },
      ...list,
    ]);
  }, []);

  const addLanguage = useCallback(
    (name: string, native: string) => {
      setLanguages((list) => withLanguage(list, name, native));
      log({ type: "Settings", action: "Added language", resource: name.trim() });
    },
    [log],
  );
  const addTest = useCallback(
    (languageId: string, name: string, full: string) => {
      setLanguages((list) => withTest(list, languageId, name, full));
      log({ type: "Settings", action: "Added test", resource: name.trim(), after: "Not launched" });
    },
    [log],
  );
  const note = useCallback((text: string) => {
    setChanges((list) => [{ id: `n${list.length}`, ts: NOW, actor: me.name, text }, ...list]);
  }, []);
  const setNoticeRead = useCallback((id: string, read: boolean) => {
    setNotices((list) => list.map((n) => (n.id === id ? { ...n, read } : n)));
  }, []);
  const markAllRead = useCallback(() => {
    setNotices((list) => list.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo(
    () => ({
      workspace,
      setWorkspace,
      languages,
      addLanguage,
      addTest,
      range,
      setRange,
      users,
      setUserStatus,
      notices,
      setNoticeRead,
      markAllRead,
      audit,
      log,
      roles,
      setRoles,
      members,
      setMembers,
      changes,
      note,
      giveRole,
    }),
    [
      workspace,
      languages,
      addLanguage,
      addTest,
      range,
      users,
      setUserStatus,
      notices,
      setNoticeRead,
      markAllRead,
      audit,
      log,
      roles,
      members,
      changes,
      note,
      giveRole,
    ],
  );
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("AdminProvider is required");
  return context;
}