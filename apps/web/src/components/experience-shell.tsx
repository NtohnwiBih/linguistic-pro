"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles, ThumbsUp, Check } from "lucide-react";
import type { ReactNode } from "react";
import { LingiPortrait } from "@/components/lingi";

export function ExperienceShell({
  children,
  kind = "auth",
}: {
  children: ReactNode;
  kind?: string;
}) {
  return (
    <div className={`experience-shell ${kind}`}>
      <header className="experience-header">
        <Link href="/welcome" className="wordmark">
          linguistic<span>Pro</span>
          <span className="wordmark-dot">.</span>
        </Link>
        <Link href="/" className="experience-exit">
          <ArrowLeft size={15} /> Explore demo
        </Link>
      </header>
      {children}
      <footer className="experience-footer">
        <span>Small steps. Extraordinary possibilities.</span>
        <span>UI preview · Nothing is sent or charged</span>
      </footer>
    </div>
  );
}
export function AnimatedLingi({
  motion = "jump",
  large = false,
}: {
  motion?: string;
  large?: boolean;
}) {
  return (
    <div className={`animated-lingi ${large ? "large" : ""}`}>
      <div className={`lingi-motion lingi-${motion}`}>
        <LingiPortrait />
      </div>
      {motion === "thumbs" && (
        <span className="lingi-thumb" aria-label="Lingi gives you a thumbs up">
          <ThumbsUp size={30} />
        </span>
      )}
      <span className="lingi-spark spark-one" aria-hidden="true">
        <Sparkles size={20} />
      </span>
      <span className="lingi-spark spark-two" aria-hidden="true">
        ✦
      </span>
    </div>
  );
}
export function WelcomeScreen() {
  return (
    <ExperienceShell kind="welcome">
      <main className="welcome-main">
        <div className="welcome-pill">
          <Sparkles size={14} /> A brighter way to your IELTS goals
        </div>
        <AnimatedLingi large motion="jump" />
        <span className="eyebrow">MEET YOUR LITTLE CHEERLEADER</span>
        <h1>
          Big dreams.
          <br />
          <em>Small steps.</em> With Lingi.
        </h1>
        <p>
          A little practice, a little encouragement, and a clearer path to the score you’re aiming
          for. Your journey starts here.
        </p>
        <Link href="/sign-up" className="primary-button welcome-cta">
          Let’s get started <span aria-hidden="true">→</span>
        </Link>
        <div className="welcome-signin">
          Already have an account? <Link href="/sign-in">Sign in</Link>
        </div>
        <div className="welcome-benefits">
          <span>
            <Check size={14} /> Your pace
          </span>
          <span>
            <Check size={14} /> Your goals
          </span>
          <span>
            <Check size={14} /> Your companion
          </span>
        </div>
        <small className="demo-disclaimer">A frontend demo. No real account required.</small>
      </main>
    </ExperienceShell>
  );
}
