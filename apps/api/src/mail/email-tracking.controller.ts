import { Controller, Get, Param, ParseUUIDPipe, Query, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import type { Response } from "express";
import { Public } from "../common/decorators/public.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { PrismaService } from "../prisma/prisma.service";

const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

@ApiTags("email")
@Controller()
export class EmailTrackingController {
  constructor(private readonly prisma: PrismaService) {}

  /** Loaded by the mail client when the message is displayed with images on. */
  @Public()
  @SkipThrottle()
  @Get("email/open/:id")
  async open(@Param("id", ParseUUIDPipe) id: string, @Res() res: Response) {
    await this.prisma.emailDelivery.updateMany({
      where: { id, openedAt: null },
      data: { openedAt: new Date() },
    });
    res.set({ "content-type": "image/gif", "cache-control": "no-store" }).send(PIXEL);
  }

  @Roles("ADMIN")
  @Get("admin/email-analytics")
  async analytics(@Query("days") raw?: string) {
    const days = Math.min(365, Math.max(1, Number(raw) || 30));
    const since = new Date(Date.now() - days * 86_400_000);
    const [rows, templates] = await Promise.all([
      this.prisma.emailDelivery.findMany({ where: { createdAt: { gte: since } } }),
      this.prisma.emailTemplate.findMany({ select: { key: true, name: true } }),
    ]);
    const count = (list: typeof rows) => ({
      sent: list.length,
      delivered: list.filter((r) => r.status === "SENT").length,
      opened: list.filter((r) => r.openedAt).length,
      clicked: list.filter((r) => r.clickedAt).length,
      bounced: list.filter((r) => r.status === "BOUNCED").length,
      failed: list.filter((r) => r.status === "FAILED").length,
    });
    const group = (key: (r: (typeof rows)[number]) => string) => {
      const map = new Map<string, typeof rows>();
      for (const row of rows) map.set(key(row), [...(map.get(key(row)) ?? []), row]);
      return [...map];
    };
    return {
      campaigns: group((r) => r.key).map(([key, list]) => ({
        key,
        name: templates.find((t) => t.key === key)?.name ?? key,
        lastAt: Math.max(...list.map((r) => r.createdAt.getTime())),
        ...count(list),
      })),
      daily: group((r) => r.createdAt.toISOString().slice(0, 10)).map(([date, list]) => ({
        date,
        ...count(list),
      })),
    };
  }
}