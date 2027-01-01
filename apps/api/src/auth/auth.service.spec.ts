import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { hashToken } from "../common/utils/tokens";
import { AuthService } from "./auth.service";

type Row = Record<string, any>;

/** Minimal in-memory stand-in for the Prisma delegates AuthService touches. */
function createFakePrisma() {
  const users: Row[] = [];
  const tokens: Row[] = [];
  const resets: Row[] = [];
  let seq = 0;
  const match = (row: Row, where: Row) =>
    Object.entries(where).every(([k, v]) => (v === null ? row[k] == null : row[k] === v));

  const refreshToken = {
    create: async ({ data }: Row) => {
      const row = {
        id: `rt${++seq}`,
        revokedAt: null,
        replacedById: null,
        createdAt: new Date(),
        ...data,
      };
      tokens.push(row);
      return row;
    },
    findUnique: async ({ where, include }: Row) => {
      const row = tokens.find((t) => match(t, where));
      return row
        ? { ...row, ...(include?.user && { user: users.find((u) => u.id === row.userId) }) }
        : null;
    },
    updateMany: async ({ where, data }: Row) => {
      const rows = tokens.filter((t) => match(t, where));
      rows.forEach((r) => Object.assign(r, data));
      return { count: rows.length };
    },
    update: async ({ where, data }: Row) =>
      Object.assign(
        tokens.find((t) => t.id === where.id)!,
        data,
      ),
  };

  const verifications: Row[] = [];
  const emailVerificationToken = {
    create: async ({ data }: Row) => verifications.push({ id: `v${++seq}`, usedAt: null, ...data }),
    findUnique: async ({ where }: Row) => {
      const row = verifications.find((v) => match(v, where));
      return row ? { ...row, user: users.find((u) => u.id === row.userId) } : null;
    },
    updateMany: async ({ where, data }: Row) =>
      verifications.filter((v) => match(v, where)).forEach((v) => Object.assign(v, data)),
    update: async ({ where, data }: Row) =>
      Object.assign(verifications.find((v) => v.id === where.id)!, data),
  };

  const prisma: Row = {
    emailVerificationToken,
    user: {
      findUnique: async ({ where }: Row) => users.find((u) => match(u, where)) ?? null,
      update: async ({ where, data }: Row) =>
        Object.assign(
          users.find((u) => u.id === where.id)!,
          data,
        ),
    },
    refreshToken,
    passwordResetToken: {
      updateMany: async ({ where, data }: Row) => {
        const rows = resets.filter((t) => match(t, where));
        rows.forEach((r) => Object.assign(r, data));
        return { count: rows.length };
      },
      create: async ({ data }: Row) => {
        const row = { id: `pr${++seq}`, usedAt: null, ...data };
        resets.push(row);
        return row;
      },
      findUnique: async ({ where }: Row) => resets.find((t) => match(t, where)) ?? null,
    },
    $transaction: async (arg: any) => (typeof arg === "function" ? arg(prisma) : Promise.all(arg)),
  };
  // Inside an interactive transaction the same delegates are used.
  prisma.passwordResetToken.updateMany = prisma.passwordResetToken.updateMany.bind(
    prisma.passwordResetToken,
  );
  return { prisma, users, tokens, resets };
}

async function setup() {
  const fake = createFakePrisma();
  const config = {
    get: (key: string) =>
      ({ JWT_ACCESS_TTL_SECONDS: 900, REFRESH_TOKEN_TTL_DAYS: 30, APP_URL: "http://app.test" })[
        key
      ],
  };
  const mail = {
    sendPasswordReset: vi.fn().mockResolvedValue(undefined),
    sendVerification: vi.fn().mockResolvedValue(undefined),
    markClicked: vi.fn().mockResolvedValue(undefined),
    sendWelcome: vi.fn().mockResolvedValue(undefined),
    sendPasswordChanged: vi.fn().mockResolvedValue(undefined),
  };
  const jwt = new JwtService({ secret: "s".repeat(40) });
  const service = new AuthService(fake.prisma as any, jwt, config as any, mail as any);
  const passwordHash = await argon2.hash("correct horse", {
    type: argon2.argon2id,
    memoryCost: 1024,
    timeCost: 1,
    parallelism: 1,
  });
  const user = {
    id: "u1",
    email: "ada@example.com",
    name: "Ada",
    role: "LEARNER",
    status: "ACTIVE",
    locale: "en",
    timezone: "UTC",
    passwordHash,
    deletedAt: null,
    emailVerifiedAt: null,
    createdAt: new Date(),
  };
  fake.users.push(user);
  return { ...fake, service, mail, user, jwt };
}

describe("AuthService", () => {
  describe("login", () => {
    it("returns tokens for valid credentials and normalises the email", async () => {
      const { service, tokens } = await setup();
      const result = await service.login(
        { email: "  ADA@Example.com ", password: "correct horse" },
        {},
      );
      expect(result.user.email).toBe("ada@example.com");
      expect(result.accessToken.split(".")).toHaveLength(3);
      expect(tokens).toHaveLength(1);
      // Only the hash is persisted.
      expect(tokens[0]!.tokenHash).toBe(hashToken(result.refreshToken));
      expect(JSON.stringify(tokens)).not.toContain(result.refreshToken);
    });

    it("rejects a wrong password and an unknown email with the same error", async () => {
      const { service } = await setup();
      const wrong = await service
        .login({ email: "ada@example.com", password: "nope" }, {})
        .catch((e) => e);
      const unknown = await service
        .login({ email: "who@example.com", password: "nope" }, {})
        .catch((e) => e);
      expect(wrong).toBeInstanceOf(UnauthorizedException);
      expect(unknown).toBeInstanceOf(UnauthorizedException);
      expect(wrong.message).toBe(unknown.message);
    });

    it("blocks suspended accounts", async () => {
      const { service, user } = await setup();
      user.status = "SUSPENDED";
      await expect(
        service.login({ email: "ada@example.com", password: "correct horse" }, {}),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });

  describe("refresh", () => {
    it("rotates: the old token dies, the new one lives, same family", async () => {
      const { service, tokens } = await setup();
      const first = await service.login(
        { email: "ada@example.com", password: "correct horse" },
        {},
      );
      const second = await service.refresh(first.refreshToken, {});

      expect(second.refreshToken).not.toBe(first.refreshToken);
      expect(tokens).toHaveLength(2);
      expect(tokens[0]!.revokedAt).toBeInstanceOf(Date);
      expect(tokens[0]!.replacedById).toBe(tokens[1]!.id);
      expect(tokens[1]!.familyId).toBe(tokens[0]!.familyId);
      expect(tokens[1]!.revokedAt).toBeNull();
    });

    it("revokes the whole family when a rotated token is replayed after the grace window", async () => {
      const { service, tokens } = await setup();
      const first = await service.login(
        { email: "ada@example.com", password: "correct horse" },
        {},
      );
      await service.refresh(first.refreshToken, {});
      tokens[0]!.revokedAt = new Date(Date.now() - 60_000); // rotated a minute ago

      await expect(service.refresh(first.refreshToken, {})).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(tokens.every((t) => t.revokedAt !== null)).toBe(true);
    });

    it("tolerates an immediate double refresh without killing the session", async () => {
      const { service, tokens } = await setup();
      const first = await service.login(
        { email: "ada@example.com", password: "correct horse" },
        {},
      );
      await service.refresh(first.refreshToken, {});

      await expect(service.refresh(first.refreshToken, {})).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(tokens[1]!.revokedAt).toBeNull(); // the legitimate new token survives
    });

    it("rejects expired, unknown and missing tokens", async () => {
      const { service, tokens } = await setup();
      const first = await service.login(
        { email: "ada@example.com", password: "correct horse" },
        {},
      );
      tokens[0]!.expiresAt = new Date(Date.now() - 1000);
      await expect(service.refresh(first.refreshToken, {})).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      await expect(service.refresh("garbage", {})).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(service.refresh(undefined, {})).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe("logout", () => {
    it("revokes the presented token and is idempotent", async () => {
      const { service, tokens } = await setup();
      const first = await service.login(
        { email: "ada@example.com", password: "correct horse" },
        {},
      );
      await service.logout(first.refreshToken);
      await service.logout(first.refreshToken);
      await service.logout(undefined);
      expect(tokens[0]!.revokedAt).toBeInstanceOf(Date);
    });
  });

  describe("password reset", () => {
    it("emails a link for a known account and silently does nothing for an unknown one", async () => {
      const { service, mail, resets } = await setup();
      await service.forgotPassword({ email: "nobody@example.com" });
      expect(mail.sendPasswordReset).not.toHaveBeenCalled();

      await service.forgotPassword({ email: "ADA@example.com" });
      expect(mail.sendPasswordReset).toHaveBeenCalledOnce();
      const link = mail.sendPasswordReset.mock.calls[0]![1] as string;
      expect(link).toMatch(/^http:\/\/app\.test\/reset-password\?token=/);
      expect(resets).toHaveLength(1);
      expect(link).not.toContain(resets[0]!.tokenHash);
    });

    it("sets a new password, burns the token and signs out every session", async () => {
      const { service, mail, tokens, user } = await setup();
      await service.login({ email: "ada@example.com", password: "correct horse" }, {});
      await service.forgotPassword({ email: "ada@example.com" });
      const token = new URL(mail.sendPasswordReset.mock.calls[0]![1] as string).searchParams.get(
        "token",
      )!;

      await service.resetPassword({ token, password: "brand new pass" });

      expect(await argon2.verify(user.passwordHash, "brand new pass")).toBe(true);
      expect(tokens.every((t) => t.revokedAt !== null)).toBe(true);
      await expect(service.resetPassword({ token, password: "another one 1" })).rejects.toThrow(
        /invalid or has expired/,
      );
    });
  });
});

describe("email verification", () => {
  it("sends a link that verifies the account and can be opened twice", async () => {
    const { service, mail } = (await setup()) as any;
    await service.resendVerification("ADA@example.com");
    const link = mail.sendVerification.mock.calls[0][2] as string;
    const token = new URL(link).searchParams.get("token")!;
    await service.verifyEmail(token);
    await service.verifyEmail(token);
    await expect(service.verifyEmail("x".repeat(43))).rejects.toThrow("invalid or has expired");
  });
});