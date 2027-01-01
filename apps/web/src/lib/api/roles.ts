import { api } from "@/lib/api/client";

export interface RoleRow {
  role: string;
  grants: Record<string, boolean> | null;
  members: number;
}
export const listRoles = () => api<RoleRow[]>("/admin/roles");
export const saveRole = (role: string, grants: Record<string, boolean>) =>
  api<unknown>(`/admin/roles/${role}`, { method: "PUT", body: { grants } });