import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { randomUUID } from "node:crypto";
import type { Env } from "../config/env";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { Prisma, type User } from "../generated/prisma/client";
import { generateToken, hashToken } from "../common/utils/tokens";
import { toUserDto, type UserDto } from "../users/user.mapper";
import type { OAuthProfile } from "./oauth/oidc-provider";
import type { ForgotPasswordDto, LoginDto, RegisterDto, ResetPasswordDto } from "./dto/auth.dto";

export interface RequestMeta {
  ip?: string | undefined;
  userAgent?: string | undefined;
}

export interface AuthResult {
  accessToken: string;
  /** Access-token lifetime in seconds. */
  expiresIn: number;
  user: UserDto;
  /** Delivered to the browser as an httpOnly cookie, never in the JSON body. */
  refreshToken: string;
  refreshExpiresAt: Date;
}

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
/** A rotated token presented again within this window is treated as a benign race (two tabs). */
const REUSE_GRACE_MS = 10_000;

// Argon2id with the OWASP-recommended minimums (19 MiB, t=2, p=1).
const ARGON_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class AuthService {
  /** Hash of a throwaway password, verified when the email is unknown so timing does not reveal accounts. */
  private dummyHash?: Promise<string>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
    private readonly mail: MailService,
  ) {}

  async register(dto: RegisterDto, meta: RequestMeta): Promise<AuthResult> {
    const passwordHash = await argon2.hash(dto.password, ARGON_OPTIONS);
    let user: User;
    try {
      user = await this.prisma.$transaction((tx) =>
        this.createUser(tx, {
          email: normalizeEmail(dto.email),
          name: dto.name,
          passwordHash,
        }),
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("An account with this email already exists");
      }
      throw error;
    }
    // A mail failure must not fail the sign-up: the learner can ask for another link.
    await this.sendVerification(user).catch(() => {});
    return this.issueSession(user, meta);
  }

  /**
   * Signs in (or signs up) a person who proved their identity with an external provider.
   *
   * - A known provider identity signs straight in.
   * - Otherwise a verified email is linked to the existing account, or creates a new one.
   * - An unverified provider email is never trusted, so it can neither link nor create.
   * - Linking to a password account whose email was never verified removes that password and
   *   its sessions: whoever registered it first may not be the owner of the mailbox.
   */
  async signInWithIdentity(
    provider: string,
    profile: OAuthProfile,
    meta: RequestMeta,
  ): Promise<{ session: AuthResult; isNew: boolean }> {
    if (!profile.emailVerified) {
      throw new ForbiddenException("The provider has not verified this email address");
    }
    const email = normalizeEmail(profile.email);
    let isNew = false;

    const user = await this.prisma.$transaction(async (tx) => {
      const known = await tx.authIdentity.findUnique({
        where: { provider_providerUserId: { provider, providerUserId: profile.subject } },
        include: { user: true },
      });
      if (known) return known.user;

      const existing = await tx.user.findUnique({ where: { email } });
      if (existing) {
        this.assertActive(existing);
        await tx.authIdentity.create({
          data: { userId: existing.id, provider, providerUserId: profile.subject },
        });
        if (existing.emailVerifiedAt) return existing;
        await tx.refreshToken.updateMany({
          where: { userId: existing.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        return tx.user.update({
          where: { id: existing.id },
          data: { emailVerifiedAt: new Date(), passwordHash: null },
        });
      }

      isNew = true;
      const created = await this.createUser(tx, {
        email,
        name: displayName(profile.name, email),
        passwordHash: null,
        emailVerifiedAt: new Date(),
      });
      await tx.authIdentity.create({
        data: { userId: created.id, provider, providerUserId: profile.subject },
      });
      return created;
    });

    this.assertActive(user);
    const signedIn = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    return { session: await this.issueSession(signedIn, meta), isNew };
  }

  async login(dto: LoginDto, meta: RequestMeta): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({ where: { email: normalizeEmail(dto.email) } });
    const hash = user?.passwordHash ?? (await this.getDummyHash());
    const valid = await argon2.verify(hash, dto.password).catch(() => false);
    if (!user || !user.passwordHash || !valid)
      throw new UnauthorizedException("Invalid email or password");
    this.assertActive(user);

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.issueSession(user, meta);
  }

  /**
   * Rotates a refresh token. Each token works once. Replaying an already-rotated token revokes
   * the whole family, because it means the token was copied.
   */
  async refresh(rawToken: string | undefined, meta: RequestMeta): Promise<AuthResult> {
    if (!rawToken) throw new UnauthorizedException("Missing refresh token");
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      include: { user: true },
    });
    if (!stored) throw new UnauthorizedException("Invalid refresh token");

    const now = new Date();
    if (stored.revokedAt) {
      const withinGrace = now.getTime() - stored.revokedAt.getTime() < REUSE_GRACE_MS;
      if (!withinGrace) await this.revokeFamily(stored.familyId);
      throw new UnauthorizedException("Refresh token no longer valid");
    }
    if (stored.expiresAt <= now) throw new UnauthorizedException("Refresh token expired");
    this.assertActive(stored.user);

    // Atomically claim the token so two concurrent refreshes cannot both succeed.
    const claimed = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: now },
    });
    if (claimed.count !== 1) throw new UnauthorizedException("Refresh token no longer valid");

    const session = await this.issueSession(stored.user, meta, stored.familyId);
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { replacedById: session.refreshTokenId },
    });
    return session.result;
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(rawToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /** Safe to repeat: a link for an already verified account succeeds. */
  async verifyEmail(token: string): Promise<void> {
    const record = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (record?.user.emailVerifiedAt) return;
    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      throw new BadRequestException("This verification link is invalid or has expired");
    }
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.update({ where: { id: record.id }, data: { usedAt: now } }),
      this.prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: now } }),
    ]);
    const appUrl = this.config.get("APP_URL", { infer: true });
    await this.mail.markClicked("email-verification", record.user.email);
    await this.mail.sendWelcome(record.user.email, record.user.name, appUrl);
  }

  /** Silent for unknown or verified emails, so it cannot be used to discover accounts. */
  async resendVerification(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
    if (!user || user.status !== "ACTIVE" || user.emailVerifiedAt) return;
    await this.sendVerification(user);
  }

  private async sendVerification(user: User): Promise<void> {
    const token = generateToken();
    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS),
        },
      }),
    ]);
    const appUrl = this.config.get("APP_URL", { infer: true });
    await this.mail.sendVerification(user.email, user.name, `${appUrl}/verify-email?token=${token}`);
  }

  /** Always resolves the same way, so the endpoint cannot be used to discover registered emails. */
  async forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: normalizeEmail(dto.email) } });
    if (!user || user.status !== "ACTIVE") return;

    const token = generateToken();
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
        },
      }),
    ]);

    const appUrl = this.config.get("APP_URL", { infer: true });
    await this.mail.sendPasswordReset(user.email, `${appUrl}/reset-password?token=${token}`);
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(dto.token) },
    });
    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      throw new BadRequestException("This reset link is invalid or has expired");
    }
    const passwordHash = await argon2.hash(dto.password, ARGON_OPTIONS);
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: record.id, usedAt: null },
        data: { usedAt: now },
      });
      if (claimed.count !== 1)
        throw new BadRequestException("This reset link is invalid or has expired");
      await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
      // Sign out everywhere: whoever knew the old password must lose their sessions.
      await tx.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      });
    });
    const user = await this.prisma.user.findUnique({ where: { id: record.userId } });
    if (user) {
      const appUrl = this.config.get("APP_URL", { infer: true });
      await this.mail.markClicked("password-reset", user.email);
      await this.mail.sendPasswordChanged(user.email, user.name, `${appUrl}/forgot-password`);
    }
  }

  /** The records every account starts with, shared by password and provider sign-up. */
  private async createUser(
    tx: Prisma.TransactionClient,
    data: { email: string; name: string; passwordHash: string | null; emailVerifiedAt?: Date },
  ): Promise<User> {
    const created = await tx.user.create({
      data: { ...data, profile: { create: {} }, notificationPreference: { create: {} } },
    });
    const free = await tx.plan.findUnique({ where: { code: "free" } });
    if (free) await tx.subscription.create({ data: { userId: created.id, planId: free.id } });
    return created;
  }

  private assertActive(user: User) {
    if (user.status !== "ACTIVE" || user.deletedAt)
      throw new ForbiddenException("This account is not active");
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= argon2.hash(generateToken(), ARGON_OPTIONS);
    return this.dummyHash;
  }

  private async revokeFamily(familyId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async issueSession(user: User, meta: RequestMeta): Promise<AuthResult>;
  private async issueSession(
    user: User,
    meta: RequestMeta,
    familyId: string,
  ): Promise<{ result: AuthResult; refreshTokenId: string }>;
  private async issueSession(
    user: User,
    meta: RequestMeta,
    familyId?: string,
  ): Promise<AuthResult | { result: AuthResult; refreshTokenId: string }> {
    const expiresIn = this.config.get("JWT_ACCESS_TTL_SECONDS", { infer: true });
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role }, { expiresIn });

    const refreshToken = generateToken();
    const refreshExpiresAt = new Date(
      Date.now() + this.config.get("REFRESH_TOKEN_TTL_DAYS", { infer: true }) * 24 * 60 * 60 * 1000,
    );
    const row = await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        familyId: familyId ?? randomUUID(),
        expiresAt: refreshExpiresAt,
        userAgent: meta.userAgent?.slice(0, 255) ?? null,
        ip: meta.ip ?? null,
      },
    });

    const result: AuthResult = {
      accessToken,
      expiresIn,
      user: toUserDto(user),
      refreshToken,
      refreshExpiresAt,
    };
    return familyId ? { result, refreshTokenId: row.id } : result;
  }
}

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/** Provider names can be empty or one letter; the API requires 2+ characters. */
const displayName = (name: string | null, email: string): string => {
  const cleaned = name?.trim().slice(0, 80);
  if (cleaned && cleaned.length >= 2) return cleaned;
  return (email.split("@")[0] ?? "Learner").slice(0, 80).padEnd(2, "_");
};