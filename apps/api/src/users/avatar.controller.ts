import { Controller, Delete, Get, Param, Post, Res, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { SkipThrottle, Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { CurrentUser, type AuthUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import { AVATAR_MAX_BYTES, AvatarService } from "./avatar.service";

@ApiTags("users")
@Controller()
export class AvatarController {
  constructor(private readonly avatars: AvatarService) {}

  @ApiBearerAuth()
  @ApiConsumes("multipart/form-data")
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("users/me/avatar")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: AVATAR_MAX_BYTES, files: 1 } }))
  upload(@CurrentUser() user: AuthUser, @UploadedFile() file?: { buffer: Buffer }) {
    return this.avatars.upload(user.id, file?.buffer);
  }

  @ApiBearerAuth()
  @Delete("users/me/avatar")
  remove(@CurrentUser() user: AuthUser) {
    return this.avatars.remove(user.id);
  }

  /** Public so <img> tags can load it; the file name is random and unguessable. */
  @Public()
  @SkipThrottle()
  @Get("avatars/:key")
  async show(@Param("key") key: string, @Res() res: Response) {
    const stream = await this.avatars.open(key);
    res.set({
      "content-type": `image/${key.endsWith("jpg") ? "jpeg" : key.split(".")[1]}`,
      "cache-control": "public, max-age=31536000, immutable",
    });
    stream.on("error", () => res.destroy()).pipe(res);
  }
}