"use client";

import { useState, type FormEvent, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Mail, ShieldCheck, CheckCircle2, ArrowLeft } from "lucide-react";
import { ExperienceShell, AnimatedLingi } from "@/components/experience-shell";
import { useExperience } from "@/components/experience-context";
import { forgotPassword, login, register, resendVerification, resetPassword } from "@/lib/api/auth";
import { emailSchema, signInSchema, signUpSchema, resetSchema } from "@/lib/onboarding";
import { homeFor } from "@/lib/home";
import { VerifyEmail } from "@/components/verify-email";
import { OAuthSimulation } from "@/components/oauth-simulation";

type AuthMode = "sign-up" | "sign-in" | "verify-email" | "forgot-password" | "reset-password";
const copy = {
  "sign-up": [
    "YOUR NEXT CHAPTER",
    "A fresh start, together.",
    "Make room for your ambitions. Let’s take the first step.",
  ],
  "sign-in": [
    "WELCOME BACK",
    "Good to see you again.",
    "Your goals are still here. Let’s keep moving towards them.",
  ],
  "verify-email": [
    "ONE LITTLE CHECK",
    "Check your inbox.",
    "You’re one small step away from your learning journey.",
  ],
  "forgot-password": [
    "LET’S GET YOU BACK",
    "Forgot your password?",
    "It happens. We’ll help you find your way back.",
  ],
  "reset-password": [
    "A FRESH START",
    "Choose a new password.",
    "A little reset, then back to the good stuff.",
  ],
} satisfies Record<AuthMode, string[]>;

const OAUTH_ERRORS: Record<string, string> = {
  oauth_unavailable: "That sign-in option isn’t set up yet.",
  oauth_denied: "Sign-in was cancelled.",
  oauth_failed: "We couldn’t sign you in. Please try again.",
};

const messageOf = (cause: unknown) =>
  cause instanceof Error ? cause.message : "Something went wrong. Please try again.";

export function AuthExperience({ mode }: { mode: AuthMode }) {
  const experience = useExperience();
  const router = useRouter();
  const [name, setName] = useState(experience.name);
  const [email, setEmail] = useState(experience.email);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [consent, setConsent] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [success, setSuccess] = useState(false);
  const [kicker, title, description] = copy[mode];
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) setError(OAUTH_ERRORS[code] ?? "");
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (mode === "sign-up") {
      const result = signUpSchema.safeParse({ name, email, password, consent });
      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Please check your details.");
        return;
      }
      try {
        const session = await register(result.data.name, result.data.email, password);
        experience.setName(session.user.name);
        experience.setEmail(session.user.email);
        experience.signIn();
        experience.setCompleted(false);
        experience.setRole(session.user.role ?? "");
        experience.setAvatarUrl(session.user.avatarUrl ?? "");
        setPassword("");
        experience.setVerified(false);
        router.push("/verify-email");
      } catch (cause) {
        setError(messageOf(cause));
      }
    } else if (mode === "sign-in") {
      const result = signInSchema.safeParse({ email, password });
      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Please check your details.");
        return;
      }
      try {
        const session = await login(result.data.email, password);
        experience.setName(session.user.name);
        experience.setEmail(session.user.email);
        experience.setCompleted(session.onboarded);
        experience.setRole(session.user.role ?? "");
        experience.setAvatarUrl(session.user.avatarUrl ?? "");
        experience.signIn();
        setPassword("");
        experience.setVerified(session.user.emailVerified === true);
        if (!session.user.emailVerified) {
          // Best effort: the verify screen has its own resend button.
          await resendVerification(result.data.email).catch(() => {});
          router.push("/verify-email");
        } else router.push(homeFor(session.user.role, session.onboarded));
      } catch (cause) {
        setError(messageOf(cause));
      }
    } else if (mode === "forgot-password") {
      const result = emailSchema.safeParse(email);
      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Enter a valid email.");
        return;
      }
      try {
        await forgotPassword(result.data);
        experience.setEmail(result.data);
        setSent(true);
      } catch (cause) {
        setError(messageOf(cause));
      }
    } else if (mode === "reset-password") {
      const result = resetSchema.safeParse({ password, confirm });
      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Please check your passwords.");
        return;
      }
      try {
        const token = new URLSearchParams(window.location.search).get("token") ?? "";
        await resetPassword(token, password);
        setPassword("");
        setConfirm("");
        setSuccess(true);
      } catch (cause) {
        setError(messageOf(cause));
      }
    }
  }
  const isForm = mode !== "verify-email" && !sent && !success;
  return (
    <ExperienceShell>
      <main className="auth-layout">
        <aside className="auth-story">
          <span className="eyebrow">A LITTLE HELP FROM LINGI</span>
          <h2>
            Your potential.
            <br />
            <em>A little more possibility.</em>
          </h2>
          <AnimatedLingi large motion="thumbs" />
          <div className="auth-lingi-note">
            <strong>“You don’t have to figure it all out today.”</strong>
            <p>Just show up. I’ll help you find your rhythm, celebrate the wins, and keep going.</p>
            <span>LINGI · YOUR LEARNING COMPANION</span>
          </div>
          <div className="auth-story-bottom">
            <ShieldCheck size={18} /> A calm space to grow, at your own pace.
          </div>
        </aside>
        <section className="auth-card" aria-label={title}>
          <span className="eyebrow">{kicker}</span>
          <h1>
            {success ? "You’re ready to return." : sent ? "Check your inbox." : title}
          </h1>
          <p className="auth-intro">{description}</p>
          {mode === "verify-email" && <VerifyEmail />}
          {sent && (
            <div className="auth-status">
              <div className="auth-status-icon">
                <Mail size={28} />
              </div>
              <p role="status">
                If an account exists for <strong>{experience.email}</strong>, a reset link is on
                its way.
              </p>
              <button
                className="auth-text-button"
                onClick={() => {
                  forgotPassword(experience.email).catch((cause) => setError(messageOf(cause)));
                }}
              >
                Resend reset link
              </button>
              {error && <p role="alert">{error}</p>}
            </div>
          )}
          {success && (
            <div className="auth-status" role="status">
              <div className="auth-status-icon">
                <CheckCircle2 size={30} />
              </div>
              <p>Password reset complete in this preview. No password was stored or changed.</p>
              <Link href="/sign-in" className="primary-button">
                Back to sign in <ArrowRight size={16} />
              </Link>
            </div>
          )}
          {(mode === "sign-up" || mode === "sign-in") && <OAuthSimulation mode={mode} />}
          {isForm && (
            <form onSubmit={submit} noValidate className="auth-form">
              {mode === "sign-up" && (
                <label>
                  Display name
                  <input
                    autoComplete="nickname"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={60}
                    placeholder="What should Lingi call you?"
                    required
                  />
                </label>
              )}
              {mode !== "reset-password" && (
                <label>
                  Email address
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={254}
                    placeholder="you@example.com"
                    required
                    aria-describedby={error ? "auth-error" : undefined}
                  />
                </label>
              )}
              {mode !== "forgot-password" && (
                <label>
                  {mode === "reset-password" ? "New password" : "Password"}
                  <div className="password-field">
                    <input
                      type={show ? "text" : "password"}
                      autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      maxLength={128}
                      placeholder="At least 8 characters"
                      required
                      aria-describedby="password-help"
                    />
                    <button
                      type="button"
                      aria-label={show ? "Hide password" : "Show password"}
                      onClick={() => setShow(!show)}
                    >
                      {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <small id="password-help">
                    Use 8 or more characters. Please use a made-up password for this demo.
                  </small>
                </label>
              )}
              {mode === "reset-password" && (
                <label>
                  Confirm new password
                  <input
                    type={show ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    maxLength={128}
                    placeholder="Enter your password again"
                    required
                  />
                </label>
              )}
              {mode === "sign-in" && (
                <Link href="/forgot-password" className="forgot-link">
                  Forgot password?
                </Link>
              )}
              {mode === "sign-up" && (
                <label className="auth-consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />{" "}
                  <span>I understand this is a demo. No real account will be created.</span>
                </label>
              )}
              {error && (
                <p id="auth-error" className="experience-error" role="alert">
                  {error}
                </p>
              )}
              <button className="primary-button" type="submit">
                {mode === "sign-up"
                  ? "Create demo account"
                  : mode === "sign-in"
                    ? "Sign in to demo"
                    : mode === "forgot-password"
                      ? "Send demo reset link"
                      : "Reset demo password"}
                <ArrowRight size={16} />
              </button>
            </form>
          )}
          {(mode === "sign-up" || mode === "sign-in") && (
            <p className="auth-switch">
              {mode === "sign-up" ? "Already have an account?" : "New around here?"}{" "}
              <Link href={mode === "sign-up" ? "/sign-in" : "/sign-up"}>
                {mode === "sign-up" ? "Sign in" : "Create an account"}
              </Link>
            </p>
          )}
          {mode === "forgot-password" && (
            <Link href="/sign-in" className="auth-back">
              <ArrowLeft size={14} /> Back to sign in
            </Link>
          )}
        </section>
      </main>
    </ExperienceShell>
  );
}