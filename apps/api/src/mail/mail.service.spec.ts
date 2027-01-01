import { describe, expect, it, vi } from "vitest";
import { MailService } from "./mail.service";

const sendMail = vi.fn().mockResolvedValue({});
vi.mock("nodemailer", () => ({ createTransport: () => ({ sendMail }) }));

const env: Record<string, unknown> = { SMTP_HOST: "smtp.test", MAIL_FROM: "a@b.test" };
const config = { get: (key: string) => env[key] };
const prisma = { emailTemplate: { findUnique: async () => null } };
const service = new MailService(prisma as never, config as never);

describe("MailService", () => {
  it("sends the built-in message when there is no template", async () => {
    await service.sendVerification("ada@example.com", "Ada", "https://app.test/v?token=1");
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "ada@example.com", subject: "Verify your email" }),
    );
  });

  it("does not throw when the SMTP server fails", async () => {
    sendMail.mockRejectedValueOnce(new Error("down"));
    await expect(service.sendPasswordReset("ada@example.com", "x")).resolves.toBeUndefined();
  });
});