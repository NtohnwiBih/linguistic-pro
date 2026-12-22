import { createHash, randomBytes } from "node:crypto";

/** Opaque, URL-safe random token (256 bits). */
export const generateToken = (): string => randomBytes(32).toString("base64url");

/** Tokens are stored hashed, so a database leak does not yield usable credentials. */
export const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");
