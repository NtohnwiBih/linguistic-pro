"use client";

import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Languages } from "lucide-react";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

import { EXAMS, IELTS_TEST_TYPES, type ExamId, type IeltsTestType } from "@/lib/exams";
import { Logo } from "../site/logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  back,
  icon,
}: {
  title: string;
  subtitle?: ReactNode | undefined;
  children: ReactNode;
  footer?: ReactNode;
  back?: "/" | "/sign-up" | "/forgot-password";
  icon?: ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-brand p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="max-w-md animate-rise">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-accent">IELTS · Academic · General Training</p>
          <h2 className="text-5xl leading-[1.05] text-foreground pr-12">Practise the real test, one skill at a time.</h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Full-length Listening, Reading, Writing and Speaking practice, with band-score feedback after every session.
          </p>
        </div>
        <figure className="max-w-md rounded-2xl border border-border/60 bg-background/40 p-6 backdrop-blur">
          <blockquote className="text-foreground">
            “I went from band 5.5 to 7.0 in ten weeks of daily practice.”
          </blockquote>
          <figcaption className="mt-3 text-sm text-muted-foreground">Amara N. — IELTS Academic, band 7.0</figcaption>
        </figure>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          {back ? (
            <Link
              href={back}
              aria-label="Go back"
              className="grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          ) : (
            <span />
          )}
          <div className="lg:hidden"><Logo /></div>
          <span className="w-10" />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10 animate-rise">
          {icon && (
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">{icon}</div>
          )}
          <h1 className="text-4xl text-foreground">{title}</h1>
          {subtitle && <p className="mt-3 text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
        {footer && <p className="text-center text-sm text-muted-foreground">{footer}</p>}
      </main>
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  type = "text",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | undefined; hint?: ReactNode }) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-sm font-medium text-foreground">
        {label}
        {hint}
      </span>
      <span className="relative block">
        <input
          {...props}
          type={isPw && show ? "text" : type}
          aria-invalid={!!error}
          className="h-12 w-full rounded-xl border border-input bg-card px-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-destructive"
        />
        {isPw && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </span>
      {error && <span className="mt-1.5 block text-sm text-destructive">{error}</span>}
    </label>
  );
}

export function PrimaryButton({ children, loading, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-foreground shadow-glow transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M30.0014 16.3109C30.0014 15.1598 29.9061 14.3198 29.6998 13.4487H16.2871V18.6442H24.1601C24.0014 19.9354 23.1442 21.8798 21.2394 23.1864L21.2127 23.3604L25.4536 26.58L25.7474 26.6087C28.4458 24.1665 30.0014 20.5731 30.0014 16.3109Z" fill="#4285F4" />
      <path d="M16.2863 29.9998C20.1434 29.9998 23.3814 28.7553 25.7466 26.6086L21.2386 23.1863C20.0323 24.0108 18.4132 24.5863 16.2863 24.5863C12.5086 24.5863 9.30225 22.1441 8.15929 18.7686L7.99176 18.7825L3.58208 22.127L3.52441 22.2841C5.87359 26.8574 10.699 29.9998 16.2863 29.9998Z" fill="#34A853" />
      <path d="M8.15964 18.769C7.85806 17.8979 7.68352 16.9645 7.68352 16.0001C7.68352 15.0356 7.85806 14.1023 8.14377 13.2312L8.13578 13.0456L3.67083 9.64746L3.52475 9.71556C2.55654 11.6134 2.00098 13.7445 2.00098 16.0001C2.00098 18.2556 2.55654 20.3867 3.52475 22.2845L8.15964 18.769Z" fill="#FBBC05" />
      <path d="M16.2864 7.4133C18.9689 7.4133 20.7784 8.54885 21.8102 9.4978L25.8419 5.64C23.3658 3.38445 20.1435 2 16.2864 2C10.699 2 5.8736 5.1422 3.52441 9.71549L8.14345 13.2311C9.30229 9.85555 12.5086 7.4133 16.2864 7.4133Z" fill="#EB4335" />
    </svg>
  );
}

function AppleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M248.644,123.476c-5.45-29.71,8.598-60.285,25.516-80.89c18.645-22.735,50.642-40.17,77.986-42.086c4.619,31.149-8.093,61.498-24.826,82.965C309.37,106.527,278.508,124.411,248.644,123.476z M409.034,231.131c8.461-23.606,25.223-44.845,51.227-59.175c-26.278-32.792-63.173-51.83-97.99-51.83c-46.065,0-65.542,21.947-97.538,21.947c-32.96,0-57.965-21.947-97.866-21.947c-39.127,0-80.776,23.848-107.19,64.577c-9.712,15.055-16.291,33.758-19.879,54.59c-9.956,58.439,4.916,134.557,49.279,202.144c21.57,32.796,50.321,69.737,87.881,70.059c33.459,0.327,42.951-21.392,88.246-21.616c45.362-0.258,53.959,21.841,87.372,21.522c37.571-0.317,67.906-41.199,89.476-73.991c15.359-23.532,21.167-35.418,33.11-62.023C414.435,352.487,389.459,285.571,409.034,231.131z" />
    </svg>
  );
}

export function SocialButtons() {
  const providers = [
    { name: "Google", Icon: GoogleIcon },
    { name: "Apple", Icon: AppleIcon },
  ];

  return (
    <>
      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
        <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {providers.map(({ name, Icon }) => (
          <button key={name} type="button" className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground transition hover:border-primary">
            <Icon className="h-4 w-4 shrink-0" />
            Continue with {name}
          </button>
        ))}
      </div>
    </>
  );
}

export function passwordStrength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export function StrengthMeter({ value }: { value: string }) {
  const s = passwordStrength(value);
  const labels = ["Too short", "Weak", "Okay", "Good", "Strong"];
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < s ? (s >= 3 ? "bg-success" : "bg-accent") : "bg-border"}`} />
        ))}
      </div>
      {value && <p className="mt-1 text-xs text-muted-foreground">{labels[s]}</p>}
    </div>
  );
}

export function ExamPicker({ value, onChange }: { value: ExamId; onChange: (id: ExamId) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground">Which exam are you preparing for?</legend>
      <div className="grid grid-cols-2 gap-2">
        {EXAMS.map((exam) => {
          const selected = exam.id === value;
          return (
            <button
              key={exam.id}
              type="button"
              disabled={!exam.available}
              onClick={() => {
                if (exam.available) onChange(exam.id);
              }}
              aria-pressed={selected}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                selected
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card text-foreground"
              } ${exam.available ? "hover:border-primary" : "cursor-not-allowed opacity-50"}`}
            >
              <span className="block text-sm font-semibold">{exam.name}</span>
              <span className="block text-xs text-muted-foreground">{exam.available ? exam.note : "Coming soon"}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TestTypePicker({ value, onChange }: { value: IeltsTestType; onChange: (t: IeltsTestType) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground">Which IELTS are you taking?</legend>
      <div className="grid grid-cols-2 gap-2">
        {IELTS_TEST_TYPES.map((t) => {
          const selected = t === value;
          return (
            <button
              key={t}
              type="button"
              onClick={() => onChange(t)}
              aria-pressed={selected}
              className={`h-11 rounded-xl border text-sm font-medium transition ${
                selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-muted-foreground hover:border-primary"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
