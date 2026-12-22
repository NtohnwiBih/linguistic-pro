"use client";

import { useEffect, type ReactNode } from "react";
import { AppLoader } from "@/components/layout/app-loader";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { useLearnerStore } from "@/stores/learner-store";

/** Keeps signed-in learners off welcome / sign in / sign up (e.g. via the back button). */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useLearnerStore((s) => s.hydrated);
  const user = useLearnerStore((s) => s.user);
  const onboarded = useLearnerStore((s) => s.onboarded);

  useEffect(() => {
    if (hydrated && user) router.replace(onboarded ? ROUTES.home : ROUTES.onboarding);
  }, [hydrated, user, onboarded, router]);

  // Render the page while hydrating so guests see no flash; only block once we know.
  if (hydrated && user) return <AppLoader />;
  return <>{children}</>;
}