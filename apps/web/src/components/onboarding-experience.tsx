"use client";

import { toast } from "sonner";
import { saveOnboarding } from "@/lib/onboarding-save";

import { DURATIONS, durationLabel, money, quote, regionFor } from "@/lib/pricing";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe2,
  GraduationCap,
  Headphones,
  BookOpen,
  PenLine,
  Mic,
  Sparkles,
  CalendarDays,
  Target,
  CheckCircle2,
} from "lucide-react";
import { ExperienceShell, AnimatedLingi } from "@/components/experience-shell";
import { useExperience } from "@/components/experience-context";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  bands,
  countries,
  levels,
  sections,
  stepError,
  type LearningProfile,
} from "@/lib/onboarding";

const steps = [
  {
    label: "Language",
    title: "Let’s speak your language.",
    intro: "Which language are you here to grow in?",
    note: "English is our first adventure. More languages will join us later.",
  },
  {
    label: "Your test",
    title: "What are you working towards?",
    intro: "Choose the IELTS test that fits your next chapter.",
    note: "Academic is usually for higher education. General Training is often for migration or work. Check what your institution requires.",
  },
  {
    label: "Your starting point",
    title: "Where are you starting from?",
    intro: "No judgement, just a starting point. Choose your current English level.",
    note: "This is your own estimate, not a test result. You can change it later — every starting point is a good one.",
  },
  {
    label: "Your goal",
    title: "Let’s give your dream a number.",
    intro: "What overall IELTS band score are you aiming for?",
    note: "Dream big, start small. Check the score your institution needs, including any section minimums.",
  },
  {
    label: "Your focus",
    title: "Where could you use a little help?",
    intro: "Choose the sections you’d like to focus on. You can choose more than one.",
    note: "I recommend practising all four. A little balance helps you build confidence across the whole test.",
  },
  {
    label: "Your rhythm",
    title: "Make a little room for progress.",
    intro: "Build a study rhythm that fits your life, not the other way around.",
    note: "Consistency beats cramming. Even 15 focused minutes is a lovely place to start.",
  },
  {
    label: "Your subscription",
    title: "One price. Less when you stay longer.",
    intro:
      "One price for everything, set for where you live. Subscribe for longer and pay less each month.",
    note: "These are example prices, not live offers — no payment is taken.",
  },
];
const encouragement = [
  {
    title: "A direction. A little momentum.",
    message:
      "English and your IELTS goal — that’s a brilliant beginning. Next, let’s find your starting point and the score you’re dreaming of.",
    motion: "spin",
  },
  {
    title: "Look at you, making a plan!",
    message:
      "A starting point and a destination. You don’t have to close that gap today. We’ll take it one small practice session at a time.",
    motion: "jump",
  },
  {
    title: "That deserves a big thumbs up.",
    message:
      "You’ve made space for your goals in your everyday life. One last step, then your personal learning plan is ready to explore.",
    motion: "thumbs",
  },
];

function Choice({
  selected,
  title,
  description,
  children,
  onClick,
}: {
  selected: boolean;
  title: string;
  description?: string;
  children?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`onboarding-choice ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children && <span className="choice-icon">{children}</span>}
      <span className="choice-copy">
        <strong>{title}</strong>
        {description && <small>{description}</small>}
      </span>
      <span className="choice-check" aria-hidden="true">
        {selected && <Check size={14} />}
      </span>
    </button>
  );
}
export function OnboardingExperience() {
  const experience = useExperience();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [interlude, setInterlude] = useState<number | null>(null);
  const [summary, setSummary] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const data = experience.profile;
  const current = steps[step] ?? steps[0]!;
  const comment = interlude !== null ? encouragement[interlude] : undefined;
  const prices = regionFor(data.country);
  useEffect(() => {
    heading.current?.focus();
  }, [step, interlude, summary]);
  function update<K extends keyof LearningProfile>(key: K, value: LearningProfile[K]) {
    experience.setProfile({ ...data, [key]: value });
    setError("");
  }
  function advance(skipped = false) {
    let nextData = data;
    if (skipped && step === 4) nextData = { ...data, sections: [...sections] };
    if (skipped && step === 5) nextData = { ...data, days: "3", minutes: "30" };
    const issue = stepError(step, nextData);
    if (issue) {
      setError(issue);
      return;
    }
    experience.setProfile(nextData);
    setError("");
    if (step === 6) {
      setSummary(true);
      return;
    }
    setStep(step + 1);
    if ([1, 3, 5].includes(step)) setInterlude((step - 1) / 2);
  }
  const edit = (index: number) => {
    setStep(index);
    setSummary(false);
    setError("");
  };
  return (
    <ExperienceShell kind="onboarding">
      <main className="onboarding-layout">
        <aside className="onboarding-sidebar">
          <span className="eyebrow">YOUR JOURNEY STARTS HERE</span>
          <h2>
            A little more
            <br />
            <em>you, in every step.</em>
          </h2>
          <ol>
            {steps.map((item, index) => (
              <li
                key={item.label}
                className={summary || index < step ? "complete" : index === step ? "active" : ""}
              >
                <span>{summary || index < step ? <Check size={14} /> : index + 1}</span>
                {item.label}
              </li>
            ))}
          </ol>
          <div className="sidebar-note">
            <Sparkles size={16} />
            <p>
              Your goals. Your pace.
              <br />A little Lingi magic along the way.
            </p>
          </div>
        </aside>
        <section className="onboarding-panel">
          <div className="onboarding-progress">
            <span>{summary ? "YOUR PLAN, AT A GLANCE" : `STEP ${step + 1} OF 7`}</span>
            <strong>{summary ? "Ready to begin" : current.label}</strong>
            <span>{summary ? "100" : Math.round((step / 7) * 100)}%</span>
          </div>
          <div
            className="onboarding-progress-track"
            role="progressbar"
            aria-label="Onboarding progress"
            aria-valuemin={0}
            aria-valuemax={7}
            aria-valuenow={summary ? 7 : step}
          >
            <span style={{ width: `${summary ? 100 : (step / 7) * 100}%` }} />
          </div>
          {comment ? (
            <div className="lingi-interlude">
              <span className="welcome-pill">
                <Sparkles size={14} /> A LITTLE HIGH-FIVE BREAK
              </span>
              <AnimatedLingi large motion={comment.motion} />
              <h1 ref={heading} tabIndex={-1}>
                {comment.title}
              </h1>
              <p>
                {experience.name ? `${experience.name}, ` : ""}
                {comment.message}
              </p>
              <button className="primary-button" onClick={() => setInterlude(null)}>
                Continue with Lingi <ArrowRight size={17} />
              </button>
              <button
                className="auth-text-button"
                onClick={() => {
                  setInterlude(null);
                  setStep(Math.max(0, step - 1));
                }}
              >
                Back to my choices
              </button>
              <small>Lingi’s encouragement is illustrative, not live AI.</small>
            </div>
          ) : summary ? (
            <div className="onboarding-summary">
              <div className="summary-celebration">
                <AnimatedLingi motion="thumbs" />
                <div>
                  <span className="eyebrow">THIS IS YOUR BEGINNING</span>
                  <h1 ref={heading} tabIndex={-1}>
                    {experience.name ? `${experience.name}, your` : "Your"} next chapter is ready.
                  </h1>
                </div>
              </div>
              <p>A little intention goes a long way. Here’s the journey you’ve shaped.</p>
              <div className="summary-list">
                {[
                  ["Language", data.language, 0],
                  ["Test preparation", data.test, 1],
                  ["Current level", data.level, 2],
                  ["Target band", data.target, 3],
                  ["Practice focus", data.sections.join(", "), 4],
                  ["Study rhythm", `${data.days} days a week · ${data.minutes} minutes a day`, 5],
                  ["Country & subscription", `${data.country} · ${data.plan} (demo)`, 6],
                ].map(([label, value, index]) => (
                  <div key={label}>
                    <span>
                      <small>{label}</small>
                      <strong>{value}</strong>
                    </span>
                    <button
                      className="auth-text-button"
                      onClick={() => edit(Number(index))}
                      aria-label={`Edit ${label}`}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
              <div className="summary-note">
                <CheckCircle2 size={21} />
                <p>
                  {Number(data.days) * Number(data.minutes)} minutes a week for your goals. Your
                  preferences are saved to your account; dashboard scores remain
                  sample data.
                </p>
              </div>
              <button
                className="primary-button"
                onClick={async () => {
                  try {
                    await saveOnboarding(data);
                  } catch (cause) {
                    toast.error("Your answers weren’t saved", {
                      description: (cause as Error).message,
                    });
                    return;
                  }
                  experience.setCompleted(true);
                  router.push("/");
                }}
              >
                Start my learning journey <ArrowRight size={17} />
              </button>
              <button className="auth-text-button" onClick={() => edit(6)}>
                Back to subscription
              </button>
            </div>
          ) : (
            <div className="onboarding-step">
              <h1 ref={heading} tabIndex={-1}>
                {current.title}
              </h1>
              <p className="step-intro">{current.intro}</p>
              <div className="onboarding-selections">
                {step === 0 && (
                  <>
                    <Choice
                      title="English"
                      description="Your IELTS journey begins here"
                      selected={data.language === "English"}
                      onClick={() => update("language", "English")}
                    >
                      <Globe2 size={25} />
                    </Choice>
                    <div className="coming-soon">
                      <span>More languages</span>
                      <small>Coming in a future chapter</small>
                      <span className="coming-pill">Coming soon</span>
                    </div>
                  </>
                )}
                {step === 1 && (
                  <>
                    <Choice
                      title="IELTS Academic"
                      description="For university and professional registration"
                      selected={data.test === "IELTS Academic"}
                      onClick={() => update("test", "IELTS Academic")}
                    >
                      <GraduationCap size={25} />
                    </Choice>
                    <Choice
                      title="IELTS General Training"
                      description="For migration, work and everyday life"
                      selected={data.test === "IELTS General Training"}
                      onClick={() => update("test", "IELTS General Training")}
                    >
                      <Globe2 size={25} />
                    </Choice>
                  </>
                )}
                {step === 2 && (
                  <div className="level-grid">
                    {levels.map((level, i) => (
                      <Choice
                        key={level}
                        title={level}
                        description={
                          [
                            "Building the basics",
                            "Simple, everyday conversations",
                            "Finding your confidence",
                            "Expressing more complex ideas",
                            "Comfortable and fluent",
                            "Precise and flexible",
                          ][i] ?? ""
                        }
                        selected={data.level === level}
                        onClick={() => update("level", level)}
                      />
                    ))}
                  </div>
                )}
                {step === 3 && (
                  <>
                    <div className="band-display">
                      <Target size={24} />
                      <strong>{data.target || "—"}</strong>
                      <span>YOUR TARGET BAND</span>
                    </div>
                    <div className="band-grid">
                      {bands.map((band) => (
                        <button
                          key={band}
                          className={data.target === band ? "selected" : ""}
                          aria-pressed={data.target === band}
                          aria-label={`Band ${band}`}
                          onClick={() => update("target", band)}
                        >
                          {band}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {step === 4 && (
                  <>
                    <div className="recommended-note">
                      <Sparkles size={16} /> All four sections recommended
                    </div>
                    <div className="section-grid">
                      {sections.map((section, i) => {
                        const Icon = [Headphones, BookOpen, PenLine, Mic][i] ?? BookOpen;
                        return (
                          <Choice
                            key={section}
                            title={section}
                            selected={data.sections.includes(section)}
                            onClick={() =>
                              update(
                                "sections",
                                data.sections.includes(section)
                                  ? data.sections.filter((v) => v !== section)
                                  : [...data.sections, section],
                              )
                            }
                          >
                            <Icon size={24} />
                          </Choice>
                        );
                      })}
                    </div>
                    <button
                      className="auth-text-button"
                      onClick={() => update("sections", [...sections])}
                    >
                      Select all four sections
                    </button>
                  </>
                )}
                {step === 5 && (
                  <>
                    <fieldset className="schedule-field">
                      <legend>
                        <CalendarDays size={17} /> Days per week
                      </legend>
                      <div className="schedule-options">
                        {["2", "3", "4", "5", "6", "7"].map((day) => (
                          <button
                            key={day}
                            aria-label={`${day} days per week`}
                            aria-pressed={data.days === day}
                            className={data.days === day ? "selected" : ""}
                            onClick={() => update("days", day)}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="schedule-field">
                      <legend>Time each day</legend>
                      <div className="schedule-options minutes">
                        {["15", "30", "45", "60"].map((minute) => (
                          <button
                            key={minute}
                            aria-pressed={data.minutes === minute}
                            className={data.minutes === minute ? "selected" : ""}
                            onClick={() => update("minutes", minute)}
                          >
                            {minute} min
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <p className="schedule-hint">
                      Not sure? Skip to use a gentle start: 3 days a week, 30 minutes a day.
                    </p>
                  </>
                )}
                {step === 6 && (
                  <>
                    <label className="country-label" id="country-label">
                      Country of residence
                    </label>
                    <Select value={data.country} onValueChange={(v) => update("country", v)}>
                      <SelectTrigger className="country-select" aria-labelledby="country-label">
                        <SelectValue placeholder="Select your country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="pricing-disclaimer">
                      One monthly price for your region{data.country ? ` · ${prices.currency}` : ""}
                      . Not confirmed offers. No checkout or charges.{" "}
                      {data.country === "Other country" && "USD examples apply to other countries."}
                    </p>
                    <div className="plan-grid">
                      {DURATIONS.map((d) => {
                        const q = quote(data.country, d.months);
                        const name = durationLabel(d.months);
                        return (
                          <button
                            key={name}
                            aria-pressed={data.plan === name}
                            className={`onboarding-plan ${data.plan === name ? "selected" : ""}`}
                            onClick={() => update("plan", name)}
                          >
                            <span className="plan-name">
                              {name}
                              {data.plan === name && <Check size={16} />}
                            </span>
                            <strong>{data.country ? money(q.region, q.perMonth) : "—"}</strong>
                            <small>per month · example</small>
                            <p>{d.discount ? `Save ${d.discount}%` : "Standard monthly price"}</p>
                            <ul>
                              <li>
                                <Check size={12} />
                                {data.country
                                  ? d.months === 1
                                    ? "Billed every month"
                                    : `${money(q.region, q.total)} every ${d.months} months`
                                  : "Choose a country to see prices"}
                              </li>
                              <li>
                                <Check size={12} />
                                Everything included
                              </li>
                            </ul>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
              <div className="onboarding-lingi-note">
                <AnimatedLingi motion="none" />
                <div>
                  <strong>
                    {experience.name
                      ? `A little tip for you, ${experience.name}`
                      : "A little tip from Lingi"}
                  </strong>
                  <p>{current.note}</p>
                </div>
              </div>
              {error && (
                <p className="experience-error" role="alert">
                  {error}
                </p>
              )}
              <div className="onboarding-actions">
                <button
                  className="onboarding-back"
                  onClick={() => {
                    setError("");
                    if (step > 0) setStep(step - 1);
                    else router.push("/sign-up");
                  }}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                {[4, 5].includes(step) && (
                  <button className="onboarding-skip" onClick={() => advance(true)}>
                    Skip for now
                  </button>
                )}
                <button className="primary-button" onClick={() => advance()}>
                  {step === 6 ? "Review my plan" : "Continue"}
                  <ArrowRight size={17} />
                </button>
              </div>
              <small className="onboarding-private">
                Your choices stay in this preview only. No live AI or account setup.
              </small>
            </div>
          )}
        </section>
      </main>
    </ExperienceShell>
  );
}