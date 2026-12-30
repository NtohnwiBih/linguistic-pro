"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useExperience } from "@/components/experience-context";
import appleLogo from "@/assets/apple-sign-in-logo.svg.asset.json";

type Provider = "google" | "apple";
type AuthMode = "sign-in" | "sign-up";

const providers = {
  google: {
    name: "Google",
    email: "jamie.lee@example.com",
  },
  apple: {
    name: "Apple",
    email: "jamie.lee@privaterelay.example",
  },
} as const;

function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function OAuthSimulation({ mode }: { mode: AuthMode }) {
  const experience = useExperience();
  const router = useRouter();
  const [provider, setProvider] = useState<Provider | null>(null);
  const selected = provider ? providers[provider] : null;

  function completeDemo() {
    if (!provider || !selected) return;
    experience.setName(experience.name || "Jamie Lee");
    experience.setEmail(selected.email);
    experience.setVerified(true);
    experience.signIn();
    setProvider(null);
    router.push(mode === "sign-in" && experience.completed ? "/" : "/onboarding");
  }

  return (
    <>
      <div className="oauth-options" aria-label="Demo social sign-in options">
        <Button
          type="button"
          variant="outline"
          className="oauth-provider-button oauth-google"
          onClick={() => setProvider("google")}
        >
          <GoogleLogo />
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="oauth-provider-button oauth-apple"
          onClick={() => setProvider("apple")}
        >
          <img src={appleLogo.url} alt="" aria-hidden="true" className="oauth-apple-logo" />
          Continue with Apple
        </Button>
      </div>
      <div className="oauth-divider" aria-hidden="true">
        <span />
        or continue with email
        <span />
      </div>
      <Dialog
        open={provider !== null}
        onOpenChange={(open) => {
          if (!open) setProvider(null);
        }}
      >
        <DialogContent className="oauth-dialog">
          {selected && (
            <>
              <DialogHeader>
                <span className="eyebrow">DEMO OAUTH CHANNEL</span>
                <DialogTitle>Continue with {selected.name}</DialogTitle>
                <DialogDescription>
                  This simulates the {selected.name} sign-in channel. No external page opens and no
                  provider account is accessed.
                </DialogDescription>
              </DialogHeader>
              <div className="oauth-demo-account">
                <span className="oauth-demo-avatar" aria-hidden="true">
                  JL
                </span>
                <span>
                  <strong>{experience.name || "Jamie Lee"}</strong>
                  <small>{selected.email}</small>
                </span>
                <CheckCircle2 size={20} aria-hidden="true" />
              </div>
              <p className="oauth-demo-note">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>
                  Only a local demo session is created. No password, token or provider data is
                  requested.
                </span>
              </p>
              <Button className="oauth-confirm" onClick={completeDemo}>
                Complete demo {mode === "sign-up" ? "sign-up" : "sign-in"}
                <ArrowRight size={16} />
              </Button>
              <Button variant="ghost" onClick={() => setProvider(null)}>
                Cancel
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
