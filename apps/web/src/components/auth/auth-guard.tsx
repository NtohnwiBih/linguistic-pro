"use client";

import { useEffect, type ReactNode } from "react";
import { AppLoader } from "@/components/layout/app-loader";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { isStandalone } from "@/lib/standalone";
import { useLearnerStore } from "@/stores/learner-store";

/**
 * Client-side route guard for the prototype session in localStorage.
 *
 * This is NOT a security boundary. When real authentication lands, enforce access in
 * `proxy.ts` / server layouts using the session cookie, and keep this only for UX.
 *
 * Signed out: the installed app goes back through launch (splash, then sign in);
 * a browser visitor goes straight to sign in. Logging out needs no redirect of its own:
 * `signOut()` clears the user and this guard does the rest.
 */
export function AuthGuard({
  children,
  requireOnboarded = false,
}: {
  children: ReactNode;
  /** Set on the app pages so a signed-in learner who skipped onboarding is sent back to it. */
  requireOnboarded?: boolean;
}) {
  const router = useRouter();
  const hydrated = useLearnerStore((s) => s.hydrated);
  const user = useLearnerStore((s) => s.user);
  const onboarded = useLearnerStore((s) => s.onboarded);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace(isStandalone() ? ROUTES.launch : ROUTES.signIn);
    else if (requireOnboarded && !onboarded) router.replace(ROUTES.onboarding);
  }, [hydrated, user, onboarded, requireOnboarded, router]);

  if (!hydrated || !user || (requireOnboarded && !onboarded)) return <AppLoader />;
  return <>{children}</>;
}