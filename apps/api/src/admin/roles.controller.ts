import { Body, Controller, ForbiddenException, Get, Param, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "../generated/prisma/client";
import { z } from "zod";
import { CurrentUser, type AuthUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { PrismaService } from "../prisma/prisma.service";

const input = z.object({
  role: z.nativeEnum(UserRole),
  grants: z.record(z.string().max(80), z.boolean()),
});

@ApiTags("admin")
@ApiBearerAuth()
@Roles("ADMIN")
@Controller("admin/roles")
export class RolesController {
  constructor(private readonly prisma: PrismaService) {}

  /** Every role in the enum, with its saved permissions (null if never saved) and member count. */
  @Get()
  async list() {
    const [saved, counts] = await Promise.all([
      this.prisma.rolePermission.findMany(),
      this.prisma.user.groupBy({ by: ["role"], where: { deletedAt: null }, _count: { _all: true } }),
    ]);
    return Object.values(UserRole).map((role) => ({
      role,
      grants: saved.find((s) => s.role === role)?.grants ?? null,
      members: counts.find((c) => c.role === role)?._count._all ?? 0,
    }));
  }

  @Put(":role")
  async update(@CurrentUser() actor: AuthUser, @Param("role") name: string, @Body() body: unknown) {
    const { role, grants } = input.parse({ ...(body as object), role: name });
    if (role === "ADMIN") throw new ForbiddenException("Admin permissions are locked");
    await this.prisma.$transaction([
      this.prisma.rolePermission.upsert({
        where: { role },
        create: { role, grants },
        update: { grants },
      }),
      this.prisma.auditEvent.create({
        data: { actorId: actor.id, action: "role.permissions", entityType: "Role", after: { role, grants } },
      }),
    ]);
    return { role, grants };
  }
}