import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomUUID } from "node:crypto";
import { Client } from "minio";
import type { Env } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import { toUserDto } from "./user.mapper";

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

/** The type is read from the bytes: the name and content type a browser sends prove nothing. */
export function imageType(data: Buffer): { ext: string; mime: string } | null {
  if (data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return { ext: "png", mime: "image/png" };
  if (data.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return { ext: "jpg", mime: "image/jpeg" };
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

@Injectable()
export class AvatarService {
  private readonly client: Client;
  private readonly bucket: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<Env, true>,
  ) {
    this.bucket = config.get("MINIO_BUCKET", { infer: true });
    this.client = new Client({
      endPoint: config.get("MINIO_ENDPOINT", { infer: true }),
      port: config.get("MINIO_PORT", { infer: true }),
      useSSL: config.get("MINIO_USE_SSL", { infer: true }),
      accessKey: config.get("MINIO_ACCESS_KEY", { infer: true }),
      secretKey: config.get("MINIO_SECRET_KEY", { infer: true }),
    });
  }

  async upload(userId: string, data: Buffer | undefined) {
    const type = data && imageType(data);
    if (!data || !type) throw new BadRequestException("Upload a PNG, JPEG or WebP image");
    if (!(await this.client.bucketExists(this.bucket))) await this.client.makeBucket(this.bucket);
    const key = `${randomUUID()}.${type.ext}`;
    await this.client.putObject(this.bucket, key, data, data.length, { "Content-Type": type.mime });
    return this.replace(userId, key);
  }

  remove(userId: string) {
    return this.replace(userId, null);
  }

  async open(key: string) {
    // Only keys this service generates; nothing else in the bucket can be requested.
    if (!/^[0-9a-f-]{36}\.(png|jpg|webp)$/.test(key)) throw new NotFoundException();
    try {
      return await this.client.getObject(this.bucket, key);
    } catch {
      throw new NotFoundException();
    }
  }

  private async replace(userId: string, avatarKey: string | null) {
    const before = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const user = await this.prisma.user.update({ where: { id: userId }, data: { avatarKey } });
    if (before.avatarKey) {
      await this.client.removeObject(this.bucket, before.avatarKey).catch(() => {});
    }
    return toUserDto(user);
  }
}