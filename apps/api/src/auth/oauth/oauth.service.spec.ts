import { BadRequestException, ForbiddenException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { AuthService } from "../auth.service";
import { OAuthService } from "./oauth.service";
import type { OAuthProfile, OidcProvider } from "./oidc-provider";

type Row = Record<string, any>;

/** In-memory stand-in for the Prisma delegates used by sign-in with an identity. */
function fakePrisma() {
  const users: Row[] = [];
  const identities: Row[] = [];
  const tokens: Row[] = [];
  let seq = 0;
  const match = (row: Row, where: Row) =>
    Object.entries(where).every(([k, v]) => (v === null ? row[k] == null : row[k] === v));

  const prisma: Row = {
    user: {
      findUnique: async ({ where }: Row) => users.find((u) => match(u, where)) ?? null,
      create: async ({ data }: Row) => {
        const { profile: _p, notificationPreference: _n, ...rest } = data;
        const row = { id: `u${++seq}`, role: "LEARNER", status: "ACTIVE", locale: "en", timezone: "UTC", deletedAt: null, lastLoginAt: null, createdAt: new Date(), emailVerifiedAt: null, ...rest };
        users.push(row);
        return row;
      },
      update: async ({ where, data }: Row) => Object.assign(users.find((u) => u.id === where.id)!, data),
    },
    authIdentity: {
      findUnique: async ({ where }: Row) => {
        const { provider, providerUserId } = where.provider_providerUserId;
        const row = identities.find((i) => i.provider === provider && i.providerUserId === providerUserId);
        return row ? { ...row, user: users.find((u) => u.id === row.userId) } : null;
      },
      create: async ({ data }: Row) => {
        identities.push({ id: `i${++seq}`, ...data });
        return data;
      },
    },
    plan: { findUnique: async () => null },
    subscription: { create: async () => ({}) },
    refreshToken: {
      create: async ({ data }: Row) => {
        const row = { id: `rt${++seq}`, revokedAt: null, ...data };
        tokens.push(row);
        return row;
      },
      updateMany: async ({ where, data }: Row) => {
        const rows = tokens.filter((t) => match(t, where));
        rows.forEach((r) => Object.assign(r, data));
        return { count: rows.length };
      },
    },
    $transaction: async (fn: any) => fn(prisma),
  };
  return { prisma, users, identities, tokens };
}

const config = {
  get: (key: string) =>
    ({ JWT_ACCESS_SECRET: "s".repeat(40), JWT_ACCESS_TTL_SECONDS: 900, REFRESH_TOKEN_TTL_DAYS: 30, APP_URL: "https://app.test" })[key],
};

function setup(profile: Partial<OAuthProfile> = {}) {
  const db = fakePrisma();
  const jwt = new JwtService({ secret: "s".repeat(40) });
  const auth = new AuthService(db.prisma as any, jwt, config as any, {} as any);
  const oauth = new OAuthService(config as any, jwt, auth);
  const exchange = vi.fn(async () => ({ subject: "g-1", email: "Ada@Example.com", emailVerified: true, name: "Ada Lovelace", ...profile }));
  oauth.register({
    config: { name: "google" },
    authorizationUrl: (i: any) => `https://idp.test/auth?state=${i.state}&code_challenge=${i.codeChallenge}`,
    exchange,
  } as unknown as OidcProvider);
  return { ...db, oauth, exchange, auth };
}

const run = async (s: ReturnType<typeof setup>, over: { state?: string; cookie?: string } = {}) => {
  const { url, cookie } = await s.oauth.begin("google");
  const state = new URL(url).searchParams.get("state")!;
  return s.oauth.complete("google", { code: "abc", state: over.state ?? state }, over.cookie ?? cookie, {});
};

describe("OAuthService", () => {
  it("builds the redirect URI from the public API url, falling back to the app url", () => {
    expect(setup().oauth.redirectUri("google")).toBe("https://app.test/api/v1/auth/oauth/google/callback");
  });

  it("sends a PKCE challenge that matches the verifier it later uses", async () => {
    const s = setup();
    const { url, cookie } = await s.oauth.begin("google");
    const challenge = new URL(url).searchParams.get("code_challenge")!;
    await s.oauth.complete("google", { code: "abc", state: new URL(url).searchParams.get("state")! }, cookie, {});
    const verifier = (s.exchange.mock.calls[0] as any[])[0].codeVerifier as string;
    expect(createHash("sha256").update(verifier).digest("base64url")).toBe(challenge);
  });

  it("creates a verified, passwordless account on first sign-in", async () => {
    const s = setup();
    const { session, isNew } = await run(s);
    expect(isNew).toBe(true);
    expect(s.users[0]).toMatchObject({ email: "ada@example.com", name: "Ada Lovelace", passwordHash: null });
    expect(s.users[0]!.emailVerifiedAt).toBeInstanceOf(Date);
    expect(s.identities).toHaveLength(1);
    expect(session.user.email).toBe("ada@example.com");
    expect(session.refreshToken).toBeTruthy();
  });

  it("signs the same person in again without creating a second account", async () => {
    const s = setup();
    await run(s);
    const { isNew } = await run(s);
    expect(isNew).toBe(false);
    expect(s.users).toHaveLength(1);
  });

  it("signs in by provider id even after the email changed", async () => {
    const s = setup();
    await run(s);
    s.exchange.mockResolvedValueOnce({ subject: "g-1", email: "new@example.com", emailVerified: true, name: "Ada" });
    const { session } = await run(s);
    expect(session.user.email).toBe("ada@example.com");
  });

  it("links to an existing verified account by email and keeps its password", async () => {
    const s = setup();
    s.users.push({ id: "u0", email: "ada@example.com", name: "Ada", passwordHash: "hash", emailVerifiedAt: new Date(), status: "ACTIVE", role: "LEARNER", deletedAt: null, createdAt: new Date() });
    const { isNew } = await run(s);
    expect(isNew).toBe(false);
    expect(s.identities).toHaveLength(1);
    expect(s.users).toHaveLength(1);
    expect(s.users[0]!.passwordHash).toBe("hash");
  });

  it("takes over an UNVERIFIED password account: drops its password and sessions", async () => {
    const s = setup();
    s.users.push({ id: "u0", email: "ada@example.com", name: "Ada", passwordHash: "attacker-chosen", emailVerifiedAt: null, status: "ACTIVE", role: "LEARNER", deletedAt: null, createdAt: new Date() });
    s.tokens.push({ id: "old", userId: "u0", revokedAt: null });
    await run(s);
    expect(s.users[0]!.passwordHash).toBeNull();
    expect(s.users[0]!.emailVerifiedAt).toBeInstanceOf(Date);
    expect(s.tokens.find((t) => t.id === "old")!.revokedAt).toBeInstanceOf(Date);
  });

  it("refuses a provider email that is not verified", async () => {
    const s = setup({ emailVerified: false });
    await expect(run(s)).rejects.toBeInstanceOf(ForbiddenException);
    expect(s.users).toHaveLength(0);
  });

  it("refuses a suspended account", async () => {
    const s = setup();
    s.users.push({ id: "u0", email: "ada@example.com", name: "Ada", passwordHash: null, emailVerifiedAt: new Date(), status: "SUSPENDED", role: "LEARNER", deletedAt: null, createdAt: new Date() });
    await expect(run(s)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("rejects a mismatched state, a missing cookie and a cookie from another secret", async () => {
    const s = setup();
    await expect(run(s, { state: "forged" })).rejects.toBeInstanceOf(BadRequestException);
    await expect(s.oauth.complete("google", { code: "x", state: "y" }, undefined, {})).rejects.toBeInstanceOf(BadRequestException);
    const forged = await new JwtService({ secret: "other-secret-other-secret-other!!" }).signAsync({ provider: "google", state: "y", nonce: "n", verifier: "v" });
    await expect(s.oauth.complete("google", { code: "x", state: "y" }, forged, {})).rejects.toBeInstanceOf(BadRequestException);
    expect(s.exchange).not.toHaveBeenCalled();
  });

  it("does not accept an access token as an attempt cookie", async () => {
    const s = setup();
    const access = await new JwtService({ secret: "s".repeat(40) }).signAsync({ sub: "u1", role: "LEARNER", provider: "google", state: "y", nonce: "n", verifier: "v" });
    await expect(s.oauth.complete("google", { code: "x", state: "y" }, access, {})).rejects.toBeInstanceOf(BadRequestException);
  });

  it("only lists configured providers", () => {
    expect(setup().oauth.enabledProviders()).toEqual(["google"]);
  });
});
