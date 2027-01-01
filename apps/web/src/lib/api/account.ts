import { api } from "@/lib/api/client";

type Me = { name: string; avatarUrl: string | null };

export const updateName = (name: string) => api<Me>("/users/me", { method: "PATCH", body: { name } });
export const removeAvatar = () => api<Me>("/users/me/avatar", { method: "DELETE" });
export function uploadAvatar(file: File) {
  const body = new FormData();
  body.append("file", file);
  return api<Me>("/users/me/avatar", { method: "POST", body });
}