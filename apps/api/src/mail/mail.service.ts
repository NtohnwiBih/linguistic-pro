import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport, type Transporter } from "nodemailer";
import { renderTemplate, stripScripts } from "../admin/email-render";
import type { Env } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";

/**
 * Outbound email over SMTP. Content comes from admin-managed templates (Admin → Emails), with a
 * plain built-in message when there is none. Scripts are always stripped before delivery.
 */
const named = (name: string) => ({ name, first_name: name.split(" ")[0] ?? name });

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private readonly transport: Transporter | null;
  private readonly from: string;
  private readonly isProduction: boolean;
  private readonly appUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<Env, true>,
  ) {
    const host = config.get("SMTP_HOST", { infer: true });
    const user = config.get("SMTP_USER", { infer: true });
    this.from = config.get("MAIL_FROM", { infer: true });
    this.appUrl = String(config.get("APP_URL", { infer: true }) ?? "").replace(/\/$/, "");
    this.isProduction = config.get("NODE_ENV", { infer: true }) === "production";
    this.transport = host
      ? createTransport({
          host,
          port: config.get("SMTP_PORT", { infer: true }),
          secure: config.get("SMTP_SECURE", { infer: true }),
          auth: user ? { user, pass: config.get("SMTP_PASSWORD", { infer: true }) } : undefined,
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
        })
      : null;
    if (!host) this.logger.warn("SMTP_HOST is not set: no email will be sent");
  }

  /**
   * Sends the template stored under `key`. Returns false when there is no active template, so
   * callers can fall back to built-in behaviour. `force` ignores the active flag (test sends).
   */
  async sendTemplate(key: string, to: string, vars: Record<string, string>, opts: { force?: boolean } = {}): Promise<boolean> {
    const t = await this.prisma.emailTemplate.findUnique({ where: { key } });
    if (!t || (!t.isActive && !opts.force)) return false;
    const html = stripScripts(renderTemplate(t.html, vars).output);
    const subject = renderTemplate(t.subject, vars).output;
    const from = this.sender(t.senderName, t.senderEmail);
    // Admin test sends (force) are left out of the analytics.
    if (opts.force) await this.deliver(to, subject, html, from);
    else await this.tracked(key, to, subject, html, from);
    return true;
  }

  async sendPasswordReset(to: string, link: string): Promise<void> {
    const name = to.split("@")[0] ?? "";
    const vars = { link, reset_link: link, email: to, name, first_name: name };
    await this.sendAccountMail("password-reset", to, vars, "Reset your password");
  }

  async sendVerification(to: string, name: string, link: string): Promise<void> {
    const vars = { link, verification_link: link, email: to, ...named(name) };
    await this.sendAccountMail("email-verification", to, vars, "Verify your email");
  }

  /** Optional emails: sent only when an admin has published the matching template. */
  async sendWelcome(to: string, name: string, appUrl: string): Promise<void> {
    await this.sendOptional("welcome", to, { email: to, app_url: appUrl, ...named(name) });
  }

  async sendPasswordChanged(to: string, name: string, resetLink: string): Promise<void> {
    const vars = { email: to, reset_link: resetLink, link: resetLink, ...named(name) };
    await this.sendOptional("password-changed", to, vars);
  }

  private async sendOptional(key: string, to: string, vars: Record<string, string>) {
    try {
      await this.sendTemplate(key, to, vars);
    } catch (error) {
      this.logger.error(`Could not send "${key}" email: ${(error as Error).message}`);
    }
  }

  /** Never throws: sign-up and password reset must answer the same way if mail is down. */
  private async sendAccountMail(
    key: string,
    to: string,
    vars: Record<string, string>,
    subject: string,
  ): Promise<void> {
    try {
      if (!(await this.sendTemplate(key, to, vars))) {
        const html = `<p>${subject} for linguisticPro:</p><p><a href="${vars["link"]}">${subject}</a></p><p>If you did not ask for this, ignore this email.</p>`;
        await this.tracked(key, to, subject, html);
      }
    } catch (error) {
      this.logger.error(`Could not send "${key}" email: ${(error as Error).message}`);
    }
    // Links are secrets, so they are only logged outside production when SMTP is off.
    if (!this.transport && !this.isProduction) {
      this.logger.log(`[mail:dev] ${key} for ${to}: ${vars["link"]}`);
    }
  }

  /** Marks the latest email of this kind as acted on, once the linked action is completed. */
  async markClicked(key: string, recipient: string): Promise<void> {
    try {
      const last = await this.prisma.emailDelivery.findFirst({
        where: { key, recipient },
        orderBy: { createdAt: "desc" },
      });
      if (!last || last.clickedAt) return;
      const now = new Date();
      await this.prisma.emailDelivery.update({
        where: { id: last.id },
        data: { clickedAt: now, openedAt: last.openedAt ?? now },
      });
    } catch (error) {
      this.logger.warn(`Could not record click: ${(error as Error).message}`);
    }
  }

  private async tracked(
    key: string,
    to: string,
    subject: string,
    html: string,
    from?: string | { name: string; address: string },
  ): Promise<void> {
    if (!this.transport) return;
    // Recording is best effort: it must never stop an email from going out.
    const row = await this.prisma.emailDelivery
      ?.create({ data: { key, recipient: to } })
      .catch(() => null);
    const pixel = row
      ? `<img src="${this.appUrl}/api/v1/email/open/${row.id}" width="1" height="1" alt="">`
      : "";
    const body = html.includes("</body>") ? html.replace("</body>", `${pixel}</body>`) : html + pixel;
    try {
      await this.deliver(to, subject, body, from);
    } catch (error) {
      const code = (error as { responseCode?: number }).responseCode ?? 0;
      const command = (error as { command?: string }).command;
      const status = command === "RCPT TO" && code >= 500 ? "BOUNCED" : "FAILED";
      if (row) {
        await this.prisma.emailDelivery
          .update({ where: { id: row.id }, data: { status } })
          .catch(() => {});
      }
      throw error;
    }
  }

  /** A template's sender overrides MAIL_FROM; either half may be left empty. */
  private sender(name: string, address: string) {
    if (!name && !address) return this.from;
    const fallback = this.from.match(/<(.+)>/)?.[1] ?? this.from;
    return { name, address: address || fallback };
  }

  private async deliver(
    to: string,
    subject: string,
    html: string,
    from: string | { name: string; address: string } = this.from,
  ): Promise<void> {
    await this.transport?.sendMail({ from, to, subject, html });
  }
}