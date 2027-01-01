import { Global, Module } from "@nestjs/common";
import { EmailTrackingController } from "./email-tracking.controller";
import { MailService } from "./mail.service";

@Global()
@Module({ controllers: [EmailTrackingController], providers: [MailService], exports: [MailService] })
export class MailModule {}