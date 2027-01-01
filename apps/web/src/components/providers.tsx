"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ExperienceProvider } from "@/components/experience-context";
import { RouteGuard } from "@/components/route-guard";
import { SplashScreen } from "@/components/splash-screen";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: ReactNode }) {
  // The splash belongs to the learner app; staff screens open straight away.
  const isAdmin = usePathname().startsWith("/admin");

  useEffect(() => {
    if (process.env.NODE_ENV === "production") void navigator.serviceWorker?.register("/sw.js");
  }, []);

  return (
    <ExperienceProvider>
      {!isAdmin && <SplashScreen />}
      <RouteGuard>{children}</RouteGuard>
      <Toaster position="bottom-right" />
    </ExperienceProvider>
  );
}