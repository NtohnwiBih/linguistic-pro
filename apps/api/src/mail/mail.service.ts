import { Injectable, Logger } from "@nestjs/common";
import { renderTemplate, stripScripts } from "../admin/email-render";
import { PrismaService } from "../prisma/prisma.service";

/**
 * Outbound email. This is a development stub that logs instead of sending.
 * Swap the implementation (Resend, SES, SMTP) behind the same method signatures; the
 * auth flows do not change. Sending should move to a BullMQ job once Redis is wired.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Sends the template stored under `key`. Returns false when there is no active template, so
   * callers can fall back to built-in behaviour. `force` ignores the active flag (test sends).
   */
  async sendTemplate(key: string, to: string, vars: Record<string, string>, opts: { force?: boolean } = {}): Promise<boolean> {
    const t = await this.prisma.emailTemplate.findUnique({ where: { key } });
    if (!t || (!t.isActive && !opts.force)) return false;
    const html = stripScripts(renderTemplate(t.html, vars).output);
    const subject = renderTemplate(t.subject, vars).output;
    await this.deliver(to, subject, html);
    return true;
  }

  async sendPasswordReset(to: string, link: string): Promise<void> {
    const sent = await this.sendTemplate("password-reset", to, { link, email: to, name: to.split("@")[0] ?? "" }).catch(() => false);
    if (!sent) this.logger.log(`[mail:dev] password reset for ${to}: ${link}`);
  }

  async sendVerification(to: string, name: string, link: string): Promise<void> {
    await this.sendTemplate("email-verification", to, { link, email: to, name }).catch(() => false);
    // Delivery is still a stub, so print the link for local testing (never in production).
    if (process.env["NODE_ENV"] !== "production") {
      this.logger.log(`[mail:dev] verify email for ${to}: ${link}`);
    }
  }

  private async deliver(to: string, subject: string, html: string): Promise<void> {
    this.logger.log(`[mail:dev] to=${to} subject="${subject}" (${html.length} bytes of HTML)`);
  }
}
