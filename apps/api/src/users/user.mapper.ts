import type { User } from "../generated/prisma/client";

export interface UserDto {
  id: string;
  name: string;
  avatarUrl: string | null;
  email: string;
  role: User["role"];
  locale: string;
  timezone: string;
  emailVerified: boolean;
  createdAt: string;
}

export const toUserDto = (user: User): UserDto => ({
  id: user.id,
  name: user.name,
  avatarUrl: user.avatarKey ? `/api/v1/avatars/${user.avatarKey}` : null,
  email: user.email,
  role: user.role,
  locale: user.locale,
  timezone: user.timezone,
  emailVerified: user.emailVerifiedAt !== null,
  createdAt: user.createdAt.toISOString(),
});