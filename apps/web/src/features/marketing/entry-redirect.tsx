"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { isStandalone } from "@/lib/standalone";

/**
 * `/` in the installed app is not the website: send it through the launch flow
 * (iOS can ignore the manifest `start_url`, so this also covers that case).
 * Browser visitors, on any screen size, always get the website.
 */
export function EntryRedirect() {
  const router = useRouter();

  useEffect(() => {
    if (isStandalone()) router.replace(ROUTES.launch);
  }, [router]);

  return null;
}