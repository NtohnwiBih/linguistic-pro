import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { PrismaModule } from "./prisma/prisma.module.ts";
import { MailModule } from "./mail/mail.module.ts";
import { AuthModule } from "./auth/auth.module.ts";
import { UsersModule } from "./users/users.module.ts";
import { LearnersModule } from "./learners/learners.module.ts";
import { ExamsModule } from "./exams/exams.module.ts";
import { validateEnv } from "./config/env.ts";
import { HealthController } from "./health/health.controller.ts";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter.ts";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard.ts";
import { RolesGuard } from "./common/guards/roles.guard.ts";
import { AdminModule } from "./admin/admin.module.ts";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
      envFilePath: [".env.local", ".env"],
    }),
    // Default limit for every route; sensitive routes tighten it with @Throttle.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    MailModule,
    AuthModule,
    UsersModule,
    LearnersModule,
    ExamsModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}