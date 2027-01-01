import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { z } from "zod";
import { Prisma, SessionStatus, UserRole, UserStatus, PracticeMode } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import type { AuthUser } from "../common/decorators/current-user.decorator";
import { SAMPLE_VARS, extractVariables, hasScript, renderTemplate, stripScripts } from "./email-render";

const num = (d: Prisma.Decimal | null | undefined) => (d == null ? null : Number(d));
const DAY = 86_400_000;

export const pageParams = (page?: string, pageSize?: string) => {
  const p = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const size = Math.min(100, Math.max(1, Number.parseInt(pageSize ?? "20", 10) || 20));
  return { page: p, take: size, skip: (p - 1) * size };
};

const templateInput = z.object({
  key: z.string().trim().min(2).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens, e.g. welcome-email"),
  name: z.string().trim().min(1).max(120),
  subject: z.string().trim().min(1).max(200),
  html: z.string().min(1).max(300_000),
  js: z.string().max(100_000).default(""),
  senderName: z.string().trim().max(80).regex(/^[^\r\n<>"]*$/, "Sender name has invalid characters").default(""),
  senderEmail: z.union([z.literal(""), z.string().trim().email()]).default(""),
  isActive: z.boolean().default(true),
});
export type TemplateInput = z.infer<typeof templateInput>;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  // ───────────── Analytics ─────────────

  async overview() {
    const now = Date.now();
    const d7 = new Date(now - 7 * DAY);
    const d30 = new Date(now - 30 * DAY);

    const [usersTotal, new7, new30, active, byRole, byStatusUsers, sessionsTotal, sessions7, byStatus, byMode, bySkill, avg, content, signups, started] =
      await Promise.all([
        this.prisma.user.count({ where: { deletedAt: null } }),
        this.prisma.user.count({ where: { createdAt: { gte: d7 }, deletedAt: null } }),
        this.prisma.user.count({ where: { createdAt: { gte: d30 }, deletedAt: null } }),
        this.prisma.practiceSession.groupBy({ by: ["userId"], where: { startedAt: { gte: d7 } } }),
        this.prisma.user.groupBy({ by: ["role"], where: { deletedAt: null }, _count: true }),
        this.prisma.user.groupBy({ by: ["status"], where: { deletedAt: null }, _count: true }),
        this.prisma.practiceSession.count(),
        this.prisma.practiceSession.count({ where: { startedAt: { gte: d7 } } }),
        this.prisma.practiceSession.groupBy({ by: ["status"], _count: true }),
        this.prisma.practiceSession.groupBy({ by: ["mode"], _count: true }),
        this.prisma.practiceSession.groupBy({ by: ["skillId"], _count: true }),
        this.prisma.practiceSession.aggregate({ _avg: { estimatedBand: true, durationSeconds: true }, where: { estimatedBand: { not: null } } }),
        this.prisma.mockTest.groupBy({ by: ["status"], _count: true }),
        this.prisma.$queryRaw<{ day: string; n: number }[]>`
          SELECT to_char(date_trunc('day', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day, count(*)::int AS n
          FROM "User" WHERE "createdAt" >= ${d30} AND "deletedAt" IS NULL GROUP BY 1`,
        this.prisma.$queryRaw<{ day: string; n: number }[]>`
          SELECT to_char(date_trunc('day', "startedAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day, count(*)::int AS n
          FROM "PracticeSession" WHERE "startedAt" >= ${d30} GROUP BY 1`,
      ]);

    const skills = await this.prisma.skill.findMany({ select: { id: true, code: true } });
    const skillCode = new Map(skills.map((s) => [s.id, s.code]));

    const bySkillOut: Record<string, number> = {};
    for (const row of bySkill) {
      const key = row.skillId ? (skillCode.get(row.skillId) ?? "other") : "full";
      bySkillOut[key] = (bySkillOut[key] ?? 0) + row._count;
    }

    const signupMap = new Map(signups.map((r) => [r.day, r.n]));
    const startedMap = new Map(started.map((r) => [r.day, r.n]));
    const daily = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(now - (29 - i) * DAY).toISOString().slice(0, 10);
      return { date, signups: signupMap.get(date) ?? 0, sessions: startedMap.get(date) ?? 0 };
    });

    const toMap = (rows: { _count: number }[], field: string) =>
      Object.fromEntries(rows.map((r) => [String((r as unknown as Record<string, unknown>)[field]), r._count])) as Record<string, number>;

    return {
      users: {
        total: usersTotal,
        new7d: new7,
        new30d: new30,
        active7d: active.length,
        byRole: toMap(byRole, "role"),
        byStatus: toMap(byStatusUsers, "status"),
      },
      sessions: {
        total: sessionsTotal,
        last7d: sessions7,
        byStatus: toMap(byStatus, "status"),
        byMode: toMap(byMode, "mode"),
        bySkill: bySkillOut,
        avgBand: num(avg._avg.estimatedBand),
        avgDurationSeconds: avg._avg.durationSeconds == null ? null : Math.round(avg._avg.durationSeconds),
      },
      content: toMap(content, "status"),
      daily,
    };
  }

  // ───────────── Sessions ─────────────

  async sessions(q: { page?: string; pageSize?: string; status?: string; mode?: string; skill?: string; q?: string }) {
    const { page, take, skip } = pageParams(q.page, q.pageSize);
    const where: Prisma.PracticeSessionWhereInput = {
      ...(q.status && q.status in SessionStatus ? { status: q.status as SessionStatus } : {}),
      ...(q.mode && q.mode in PracticeMode ? { mode: q.mode as PracticeMode } : {}),
      ...(q.skill ? (q.skill === "full" ? { skillId: null } : { skill: { code: q.skill } }) : {}),
      ...(q.q?.trim()
        ? { user: { OR: [{ email: { contains: q.q.trim(), mode: "insensitive" } }, { name: { contains: q.q.trim(), mode: "insensitive" } }] } }
        : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.practiceSession.count({ where }),
      this.prisma.practiceSession.findMany({
        where, take, skip, orderBy: { startedAt: "desc" },
        select: {
          id: true, mode: true, status: true, startedAt: true, submittedAt: true, durationSeconds: true,
          rawScore: true, maxScore: true, estimatedBand: true,
          user: { select: { id: true, name: true, email: true } },
          skill: { select: { code: true } },
          variant: { select: { code: true } },
          mockTest: { select: { title: true } },
        },
      }),
    ]);
    return {
      page, pageSize: take, total,
      items: rows.map((s) => ({
        id: s.id, mode: s.mode, status: s.status, startedAt: s.startedAt, submittedAt: s.submittedAt,
        durationSeconds: s.durationSeconds, rawScore: num(s.rawScore), maxScore: num(s.maxScore), estimatedBand: num(s.estimatedBand),
        user: s.user, skill: s.skill?.code ?? "full", variant: s.variant.code, test: s.mockTest?.title ?? null,
      })),
    };
  }

  // ───────────── Users ─────────────

  async users(q: { page?: string; pageSize?: string; q?: string; role?: string; status?: string }) {
    const { page, take, skip } = pageParams(q.page, q.pageSize);
    const term = q.q?.trim();
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(q.role && q.role in UserRole ? { role: q.role as UserRole } : {}),
      ...(q.status && q.status in UserStatus ? { status: q.status as UserStatus } : {}),
      ...(term ? { OR: [{ email: { contains: term, mode: "insensitive" } }, { name: { contains: term, mode: "insensitive" } }] } : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where, take, skip, orderBy: { createdAt: "desc" },
        select: {
          id: true, name: true, email: true, role: true, status: true, emailVerifiedAt: true, lastLoginAt: true, createdAt: true,
          _count: { select: { sessions: true } },
          profile: { select: { targetScore: true, currentLevel: true, country: true, examVariant: { select: { code: true } } } },
          subscriptions: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true, plan: { select: { name: true } } } },
        },
      }),
    ]);
    return {
      page, pageSize: take, total,
      items: rows.map((u) => ({
        id: u.id, name: u.name, email: u.email, role: u.role, status: u.status,
        verified: u.emailVerifiedAt !== null, lastLoginAt: u.lastLoginAt, createdAt: u.createdAt,
        sessions: u._count.sessions, targetBand: num(u.profile?.targetScore), variant: u.profile?.examVariant?.code ?? null,
        country: u.profile?.country ?? null, level: num(u.profile?.currentLevel),
        plan: u.subscriptions[0]?.status === "ACTIVE" ? u.subscriptions[0].plan.name : null,
      })),
    };
  }

  async user(id: string) {
    const u = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true, name: true, email: true, role: true, status: true, locale: true, timezone: true,
        emailVerifiedAt: true, lastLoginAt: true, createdAt: true,
        profile: { select: { targetScore: true, currentLevel: true, examDate: true, minutesPerDay: true, onboardedAt: true, examVariant: { select: { code: true } } } },
        identities: { select: { provider: true } },
        subscriptions: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true, plan: { select: { name: true, code: true } } } },
        usageRecords: { orderBy: { periodStart: "desc" }, take: 12, select: { metric: true, periodStart: true, count: true } },
      },
    });
    if (!u) throw new NotFoundException("User not found");

    const [bySkill, recent, totals] = await Promise.all([
      this.prisma.practiceSession.groupBy({ by: ["skillId"], where: { userId: id }, _count: true, _avg: { estimatedBand: true } }),
      this.prisma.practiceSession.findMany({
        where: { userId: id }, orderBy: { startedAt: "desc" }, take: 10,
        select: { id: true, mode: true, status: true, startedAt: true, estimatedBand: true, rawScore: true, maxScore: true, skill: { select: { code: true } }, mockTest: { select: { title: true } } },
      }),
      this.prisma.practiceSession.aggregate({ where: { userId: id }, _count: true, _sum: { durationSeconds: true }, _max: { startedAt: true } }),
    ]);
    const skills = await this.prisma.skill.findMany({ select: { id: true, code: true } });
    const code = new Map(skills.map((s) => [s.id, s.code]));

    return {
      id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, locale: u.locale, timezone: u.timezone,
      verified: u.emailVerifiedAt !== null, lastLoginAt: u.lastLoginAt, createdAt: u.createdAt,
      signInMethods: ["password", ...u.identities.map((i) => i.provider)].filter((m, i, all) => all.indexOf(m) === i),
      profile: u.profile && {
        variant: u.profile.examVariant?.code ?? null, targetBand: num(u.profile.targetScore), currentLevel: num(u.profile.currentLevel),
        examDate: u.profile.examDate, minutesPerDay: u.profile.minutesPerDay, onboarded: u.profile.onboardedAt !== null,
      },
      plan: u.subscriptions[0] ? { name: u.subscriptions[0].plan.name, status: u.subscriptions[0].status } : null,
      usage: {
        sessions: totals._count,
        totalMinutes: Math.round((totals._sum.durationSeconds ?? 0) / 60),
        lastActiveAt: totals._max.startedAt,
        bySkill: bySkill.map((r) => ({ skill: r.skillId ? (code.get(r.skillId) ?? "other") : "full", sessions: r._count, avgBand: num(r._avg.estimatedBand) })),
        monthly: u.usageRecords.map((r) => ({ metric: r.metric, period: r.periodStart, count: r.count })),
      },
      recentSessions: recent.map((s) => ({
        id: s.id, mode: s.mode, status: s.status, startedAt: s.startedAt, estimatedBand: num(s.estimatedBand),
        rawScore: num(s.rawScore), maxScore: num(s.maxScore), skill: s.skill?.code ?? "full", test: s.mockTest?.title ?? null,
      })),
    };
  }

  async updateUser(actor: AuthUser, id: string, body: { role?: string; status?: string }) {
    if (actor.id === id) throw new ForbiddenException("You cannot change your own role or status");
    const role = body.role as UserRole | undefined;
    const status = body.status as UserStatus | undefined;
    if (role === undefined && status === undefined) throw new BadRequestException("Nothing to change");
    if (role !== undefined && !(role in UserRole)) throw new BadRequestException("Unknown role");
    if (status !== undefined && !(status in UserStatus)) throw new BadRequestException("Unknown status");

    const before = await this.prisma.user.findFirst({ where: { id, deletedAt: null }, select: { role: true, status: true } });
    if (!before) throw new NotFoundException("User not found");

    const [user] = await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { ...(role && { role }), ...(status && { status }) }, select: { id: true, role: true, status: true } }),
      this.prisma.auditEvent.create({
        data: { actorId: actor.id, action: "user.update", entityType: "User", entityId: id, before: before as Prisma.InputJsonValue, after: { role: role ?? before.role, status: status ?? before.status } },
      }),
      // A suspended account must not keep working on a refresh token it already holds.
      ...(status && status !== "ACTIVE"
        ? [this.prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })]
        : []),
    ]);
    return user;
  }

  // ───────────── Email templates ─────────────

  private describeTemplate<T extends { html: string; subject: string; js: string }>(t: T) {
    return { ...t, variables: extractVariables(t.subject, t.html), hasScript: hasScript(t.html) || t.js.trim().length > 0 };
  }

  async templates() {
    const rows = await this.prisma.emailTemplate.findMany({ orderBy: { name: "asc" } });
    return rows.map((t) => ({
      id: t.id, key: t.key, name: t.name, subject: t.subject, isActive: t.isActive, updatedAt: t.updatedAt,
      variables: extractVariables(t.subject, t.html),
    }));
  }

  async template(id: string) {
    const t = await this.prisma.emailTemplate.findUnique({ where: { id } });
    if (!t) throw new NotFoundException("Template not found");
    return this.describeTemplate(t);
  }

  async createTemplate(actor: AuthUser, body: unknown) {
    const data = templateInput.parse(body);
    if (await this.prisma.emailTemplate.findUnique({ where: { key: data.key } })) {
      throw new ConflictException(`A template with the key "${data.key}" already exists`);
    }
    const t = await this.prisma.emailTemplate.create({ data: { ...data, updatedById: actor.id } });
    await this.audit(actor, "email-template.create", t.id, { key: t.key });
    return this.describeTemplate(t);
  }

  async updateTemplate(actor: AuthUser, id: string, body: unknown) {
    const data = templateInput.parse(body);
    const existing = await this.prisma.emailTemplate.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Template not found");
    if (data.key !== existing.key && (await this.prisma.emailTemplate.findUnique({ where: { key: data.key } }))) {
      throw new ConflictException(`A template with the key "${data.key}" already exists`);
    }
    const t = await this.prisma.emailTemplate.update({ where: { id }, data: { ...data, updatedById: actor.id } });
    await this.audit(actor, "email-template.update", id, { key: t.key });
    return this.describeTemplate(t);
  }

  async deleteTemplate(actor: AuthUser, id: string) {
    const existing = await this.prisma.emailTemplate.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Template not found");
    await this.prisma.emailTemplate.delete({ where: { id } });
    await this.audit(actor, "email-template.delete", id, { key: existing.key });
  }

  /** Renders the draft the editor currently holds (it need not be saved). Scripts are kept so the admin preview can run them. */
  preview(body: { html?: string; subject?: string; vars?: Record<string, string> }) {
    const vars = { ...SAMPLE_VARS, ...(body.vars ?? {}) };
    const html = renderTemplate(body.html ?? "", vars);
    const subject = renderTemplate(body.subject ?? "", vars);
    return {
      html: html.output,
      // What a recipient's mail client would actually receive.
      emailSafeHtml: stripScripts(html.output),
      subject: subject.output,
      missing: [...new Set([...html.missing, ...subject.missing])],
    };
  }

  /** Sends the saved template to the signed-in admin only, never to an address typed into the form. */
  async testSend(actor: AuthUser, id: string) {
    const t = await this.prisma.emailTemplate.findUnique({ where: { id } });
    if (!t) throw new NotFoundException("Template not found");
    const me = await this.prisma.user.findUniqueOrThrow({ where: { id: actor.id }, select: { email: true, name: true } });
    await this.mail.sendTemplate(t.key, me.email, { ...SAMPLE_VARS, name: me.name, email: me.email }, { force: true });
    return { sentTo: me.email };
  }

  private audit(actor: AuthUser, action: string, entityId: string, after: Prisma.InputJsonValue) {
    return this.prisma.auditEvent.create({ data: { actorId: actor.id, action, entityType: "EmailTemplate", entityId, after } });
  }
}