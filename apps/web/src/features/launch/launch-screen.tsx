"use client";

import { useEffect, useState } from "react";
import { SplashScreen } from "@/features/marketing/splash-screen";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { hasShownSplash, isStandalone, markSplashShown } from "@/lib/standalone";
import { useLearnerStore } from "@/stores/learner-store";

const MIN_SPLASH_MS = 1600;

export function LaunchScreen() {
  const router = useRouter();
  const hydrated = useLearnerStore((s) => s.hydrated);
  const user = useLearnerStore((s) => s.user);
  const onboarded = useLearnerStore((s) => s.onboarded);
  const welcomeSeen = useLearnerStore((s) => s.welcomeSeen);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    // Splash already played this launch (e.g. user tapped the logo): don't wait again.
    const timer = setTimeout(() => setMinElapsed(true), hasShownSplash() ? 0 : MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  // Opened in a normal browser tab: not the app, so go to the website.
  useEffect(() => {
    if (hydrated && !isStandalone()) router.replace(ROUTES.root);
  }, [hydrated, router]);

  useEffect(() => {
    if (!hydrated || !minElapsed || !isStandalone()) return;
    markSplashShown();
    if (!user) router.replace(welcomeSeen ? ROUTES.signIn : ROUTES.welcome);
    else router.replace(onboarded ? ROUTES.home : ROUTES.onboarding);
  }, [hydrated, minElapsed, user, onboarded, welcomeSeen, router]);

  return <SplashScreen />;
}