"use client";

import { useEffect } from "react";
import { restoreSession } from "@/lib/api/auth";
import { homeFor } from "@/lib/home";

export default function OAuthCallbackPage() {
  useEffect(() => {
    restoreSession()
      .then((session) =>
        window.location.replace(
          session ? homeFor(session.user.role, session.onboarded) : "/sign-in?error=oauth_failed",
        ),
      )
      .catch(() => window.location.replace("/sign-in?error=oauth_failed"));
  }, []);

  return (
    <p role="status" className="p-8 text-center">
      Signing you in…
    </p>
  );
}