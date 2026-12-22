import { Injectable, Logger } from "@nestjs/common";

/**
 * Outbound email. This is a development stub that logs instead of sending.
 * Swap the implementation (Resend, SES, SMTP) behind the same method signatures; the
 * auth flows do not change. Sending should move to a BullMQ job once Redis is wired.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  async sendPasswordReset(to: string, link: string): Promise<void> {
    this.logger.log(`[mail:dev] password reset for ${to}: ${link}`);
  }
}
