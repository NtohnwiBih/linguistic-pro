import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Put, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { AdminService } from "./admin.service";

/** Everything under /admin (except /admin/tests, which has its own author/reviewer roles) is ADMIN-only. */
@ApiTags("admin")
@ApiBearerAuth()
@Roles("ADMIN")
@Controller("admin")
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get("overview")
  overview() {
    return this.admin.overview();
  }

  @Get("sessions")
  sessions(@Query() q: Record<string, string>) {
    return this.admin.sessions(q);
  }

  @Get("users")
  users(@Query() q: Record<string, string>) {
    return this.admin.users(q);
  }

  @Get("users/:id")
  user(@Param("id", ParseUUIDPipe) id: string) {
    return this.admin.user(id);
  }

  @Patch("users/:id")
  updateUser(@CurrentUser() actor: AuthUser, @Param("id", ParseUUIDPipe) id: string, @Body() body: { role?: string; status?: string }) {
    return this.admin.updateUser(actor, id, body ?? {});
  }

  @Get("email-templates")
  templates() {
    return this.admin.templates();
  }

  @Post("email-templates/preview")
  @HttpCode(HttpStatus.OK)
  preview(@Body() body: { html?: string; subject?: string; vars?: Record<string, string> }) {
    return this.admin.preview(body ?? {});
  }

  @Get("email-templates/:id")
  template(@Param("id", ParseUUIDPipe) id: string) {
    return this.admin.template(id);
  }

  @Post("email-templates")
  createTemplate(@CurrentUser() actor: AuthUser, @Body() body: unknown) {
    return this.admin.createTemplate(actor, body);
  }

  @Put("email-templates/:id")
  updateTemplate(@CurrentUser() actor: AuthUser, @Param("id", ParseUUIDPipe) id: string, @Body() body: unknown) {
    return this.admin.updateTemplate(actor, id, body);
  }

  @Delete("email-templates/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTemplate(@CurrentUser() actor: AuthUser, @Param("id", ParseUUIDPipe) id: string) {
    await this.admin.deleteTemplate(actor, id);
  }

  @Post("email-templates/:id/test-send")
  @HttpCode(HttpStatus.OK)
  testSend(@CurrentUser() actor: AuthUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.admin.testSend(actor, id);
  }
}
