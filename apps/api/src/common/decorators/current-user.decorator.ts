import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { UserRole } from "../../generated/prisma/client";

export interface AuthUser {
  id: string;
  role: UserRole;
}

export type AuthenticatedRequest = Request & { user: AuthUser };

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthUser => {
  return ctx.switchToHttp().getRequest<AuthenticatedRequest>().user;
});
