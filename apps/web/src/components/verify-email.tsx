"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { useExperience } from "@/components/experience-context";
import { homeFor } from "@/lib/home";
import { resendVerification, restoreSession, verifyEmail } from "@/lib/api/auth";

type State = "waiting" | "checking" | "verified" | "failed";

export function VerifyEmail() {
  const { email, setVerified, signOut, signIn, setRole, setCompleted } = useExperience();
  const router = useRouter();
  const [state, setState] = useState<State>("waiting");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) return;
    setState("checking");
    verifyEmail(token)
      .then(() => {
        setVerified(true);
        setState("verified");
      })
      .catch((cause: Error) => {
        setMessage(cause.message);
        setState("failed");
      });
  }, [setVerified]);

  async function resend() {
    try {
      await resendVerification(email);
      setMessage("If this account still needs verifying, a new link is on its way.");
    } catch (cause) {
      setMessage((cause as Error).message);
    }
  }

  async function proceed() {
    try {
      const session = await restoreSession();
      if (!session) return router.push("/sign-in");
      if (!session.user.emailVerified) {
        // The link verified one account while this browser is signed in to another.
        if (state === "verified") {
          signOut();
          return router.push("/sign-in");
        }
        return setMessage("Not verified yet. Open the link in your email first.");
      }
      setVerified(true);
      signIn();
      setRole(session.user.role ?? "");
      setCompleted(session.onboarded);
      router.push(homeFor(session.user.role, session.onboarded));
    } catch (cause) {
      setMessage((cause as Error).message);
    }
  }

  return (
    <div className="auth-status">
      <div className="auth-status-icon">
        <Mail size={28} />
      </div>
      <p role="status">
        {state === "checking" && "Checking your link…"}
        {state === "verified" && "Your email is verified."}
        {state === "failed" && "We couldn’t verify that link."}
        {state === "waiting" && (
          <>
            We sent a verification link to <strong>{email || "your email address"}</strong>.
          </>
        )}
      </p>
      <button className="primary-button" onClick={proceed} disabled={state === "checking"}>
        {state === "verified" ? "Continue" : "I’ve verified my email"} <ArrowRight size={16} />
      </button>
      {state !== "verified" && email && (
        <button className="auth-text-button" onClick={resend}>
          Resend verification email
        </button>
      )}
      {message && <p role="status">{message}</p>}
      <Link href="/sign-up" className="auth-back">
        <ArrowLeft size={14} /> Change email address
      </Link>
    </div>
  );
}