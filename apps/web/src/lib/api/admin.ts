import { api } from "./client";

export interface Paged<T> { page: number; pageSize: number; total: number; items: T[] }
const qs = (params: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== "all") s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : "";
};

// ───────── Analytics ─────────
export interface Overview {
  users: { total: number; new7d: number; new30d: number; active7d: number; byRole: Record<string, number>; byStatus: Record<string, number> };
  sessions: { total: number; last7d: number; byStatus: Record<string, number>; byMode: Record<string, number>; bySkill: Record<string, number>; avgBand: number | null; avgDurationSeconds: number | null };
  content: Record<string, number>;
  daily: { date: string; signups: number; sessions: number }[];
}
export const getOverview = () => api<Overview>("/admin/overview");

// ───────── Sessions ─────────
export interface AdminSession {
  id: string; mode: string; status: string; startedAt: string; submittedAt: string | null; durationSeconds: number | null;
  rawScore: number | null; maxScore: number | null; estimatedBand: number | null;
  user: { id: string; name: string; email: string }; skill: string; variant: string; test: string | null;
}
export const listSessions = (p: { page?: number; status?: string; mode?: string; skill?: string; q?: string }) =>
  api<Paged<AdminSession>>(`/admin/sessions${qs(p)}`);

// ───────── Users ─────────
export interface AdminUserRow {
  id: string; name: string; email: string; role: string; status: string; verified: boolean;
  lastLoginAt: string | null; createdAt: string; sessions: number; targetBand: number | null; variant: string | null;
}
export interface AdminUserDetail {
  id: string; name: string; email: string; role: string; status: string; locale: string; timezone: string; verified: boolean;
  lastLoginAt: string | null; createdAt: string; signInMethods: string[];
  profile: { variant: string | null; targetBand: number | null; currentLevel: number | null; examDate: string | null; minutesPerDay: number; onboarded: boolean } | null;
  plan: { name: string; status: string } | null;
  usage: { sessions: number; totalMinutes: number; lastActiveAt: string | null; bySkill: { skill: string; sessions: number; avgBand: number | null }[]; monthly: { metric: string; period: string; count: number }[] };
  recentSessions: { id: string; mode: string; status: string; startedAt: string; estimatedBand: number | null; rawScore: number | null; maxScore: number | null; skill: string; test: string | null }[];
}
export const listUsers = (p: { page?: number; q?: string; role?: string; status?: string }) => api<Paged<AdminUserRow>>(`/admin/users${qs(p)}`);
export const getUser = (id: string) => api<AdminUserDetail>(`/admin/users/${id}`);
export const updateUser = (id: string, body: { role?: string; status?: string }) =>
  api<{ id: string; role: string; status: string }>(`/admin/users/${id}`, { method: "PATCH", body });

// ───────── Tests (question upload) ─────────
export interface AdminTest {
  id: string; title: string; status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED"; durationMinutes: number; createdAt: string;
  variant: { code: string }; skill: { code: string } | null;
}
export interface PackIssue { level: string; path: string; message: string }
export const listAdminTests = () => api<AdminTest[]>("/admin/tests");
export const validatePack = (pack: unknown) => api<{ ok: boolean; issues: PackIssue[] }>("/admin/tests/validate", { method: "POST", body: pack });
export const importPack = (pack: unknown) => api<{ id: string; status: string }>("/admin/tests", { method: "POST", body: pack });
export const publishTest = (id: string) => api<unknown>(`/admin/tests/${id}/publish`, { method: "POST", body: { confirmAnswerKeys: true } });
export const archiveTest = (id: string) => api<unknown>(`/admin/tests/${id}/archive`, { method: "POST", body: {} });

// ───────── Email templates ─────────
export interface EmailTemplateRow { id: string; key: string; name: string; subject: string; isActive: boolean; updatedAt: string; variables: string[] }
export interface EmailTemplate extends EmailTemplateRow { senderName: string; senderEmail: string; html: string; js: string; hasScript: boolean }
export type EmailTemplateInput = Pick<EmailTemplate, "key" | "name" | "subject" | "html" | "js" | "isActive" | "senderName" | "senderEmail">;
export interface EmailPreview { html: string; emailSafeHtml: string; subject: string; missing: string[] }
export const listTemplates = () => api<EmailTemplateRow[]>("/admin/email-templates");
export const getTemplate = (id: string) => api<EmailTemplate>(`/admin/email-templates/${id}`);
export const createTemplate = (body: EmailTemplateInput) => api<EmailTemplate>("/admin/email-templates", { method: "POST", body });
export const saveTemplate = (id: string, body: EmailTemplateInput) => api<EmailTemplate>(`/admin/email-templates/${id}`, { method: "PUT", body });
export const deleteTemplate = (id: string) => api<void>(`/admin/email-templates/${id}`, { method: "DELETE" });
export const previewTemplate = (body: { html: string; subject: string }) => api<EmailPreview>("/admin/email-templates/preview", { method: "POST", body });
export const testSendTemplate = (id: string) => api<{ sentTo: string }>(`/admin/email-templates/${id}/test-send`, { method: "POST", body: {} });