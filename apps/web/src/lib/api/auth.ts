import { api, refreshSession, setAccessToken, type SessionPayload } from "./client";
import { fetchProfile } from "./learner";
import type { LearnerProfile, LearnerUser } from "@/types/learner";

export interface LoadedSession {
  user: LearnerUser;
  profile: LearnerProfile;
  onboarded: boolean;
}

const toUser = (u: SessionPayload["user"]): LearnerUser => ({ name: u.name, email: u.email, role: u.role, emailVerified: u.emailVerified, avatarUrl: u.avatarUrl });

/** Signs in (or up), keeps the access token in memory, then loads the learner's profile. */
async function startSession(payload: SessionPayload): Promise<LoadedSession> {
  setAccessToken(payload.accessToken);
  return { user: toUser(payload.user), ...(await fetchProfile()) };
}

export async function login(email: string, password: string) {
  return startSession(
    await api<SessionPayload>("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  );
}

export async function register(name: string, email: string, password: string) {
  return startSession(
    await api<SessionPayload>("/auth/register", {
      method: "POST",
      body: { name, email, password },
      auth: false,
    }),
  );
}

export async function logout() {
  try {
    await api<void>("/auth/logout", { method: "POST", auth: false });
  } finally {
    setAccessToken(null);
  }
}

/**
 * Restores a session from the refresh cookie (page load, or after returning from Google).
 * Returns null when signed out. Throws only when the API cannot be reached, so callers can keep
 * a cached session for offline use.
 */
export async function restoreSession(): Promise<LoadedSession | null> {
  const payload = await refreshSession();
  if (!payload) return null;
  return { user: toUser(payload.user), ...(await fetchProfile()) };
}

export async function listOAuthProviders(): Promise<string[]> {
  const { providers } = await api<{ providers: string[] }>("/auth/oauth/providers", { auth: false });
  return providers;
}

/** Full-page redirect: the browser leaves for the provider and returns to /oauth/callback. */
export const oauthStartUrl = (provider: string, base: string) =>
  `${base.replace(/\/$/, "")}/auth/oauth/${provider}/start`;

export const forgotPassword = (email: string) =>
  api<{ message: string }>("/auth/forgot-password", { method: "POST", body: { email }, auth: false });

export const resetPassword = (token: string, password: string) =>
  api<void>("/auth/reset-password", { method: "POST", body: { token, password }, auth: false });

export const verifyEmail = (token: string) =>
  api<void>("/auth/verify-email", { method: "POST", body: { token }, auth: false });

export const resendVerification = (email: string) =>
  api<unknown>("/auth/resend-verification", { method: "POST", body: { email }, auth: false });