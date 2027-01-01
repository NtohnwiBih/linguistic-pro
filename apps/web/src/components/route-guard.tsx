"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useExperience } from "@/components/experience-context";

const PUBLIC = [
  "/welcome",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/oauth/callback",
];

type Visitor = { signedIn: boolean; verified: boolean; completed: boolean; role: string };

/** Where this visitor must go instead, or null when the page is theirs to see. */
export function redirectFor(path: string, { signedIn, verified, completed, role }: Visitor) {
  if (PUBLIC.includes(path)) return null;
  if (!signedIn) return path === "/" ? "/welcome" : "/sign-in";
  if (!verified) return "/verify-email";
  const admin = role === "ADMIN";
  if (path === "/admin" || path.startsWith("/admin/")) return admin ? null : "/";
  if (!completed && !admin && path !== "/onboarding") return "/onboarding";
  return null;
}

/** A convenience for the person, not security: the API checks every request itself. */
export function RouteGuard({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { checked, signedIn, verified, completed, role } = useExperience();
  const isPublic = PUBLIC.includes(path);
  const target = checked ? redirectFor(path, { signedIn, verified, completed, role }) : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  // Protected pages are not drawn until we know who is asking.
  if (!isPublic && (!checked || target)) {
    return (
      <p role="status" className="p-8 text-center text-sm text-muted-foreground">
        Loading…
      </p>
    );
  }
  return children;
}