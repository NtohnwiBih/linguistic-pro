"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Flame,
  Headphones,
  LayoutGrid,
  Mic,
  PenLine,
  Play,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  CalendarDays,
  CheckCheck,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { SettingsView } from "@/components/settings-view";
import { SubscriptionView } from "@/components/subscription-view";
import { MockReminder, TestsHub } from "@/components/tests/hub";
import { findTest } from "@/lib/tests/ielts";
import { LingiGuide, LingiInbox, LingiWelcome, LingiPortrait } from "@/components/lingi";
import { useExperience } from "@/components/experience-context";
import { UserAvatar } from "@/components/user-avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type View = "overview" | "practice" | "insights" | "plan" | "settings" | "subscription";
const skills: {
  name: string;
  score: string;
  change: string;
  status: string;
  icon: LucideIcon;
  color: string;
  percent: number;
  advice: string;
}[] = [
  {
    name: "Listening",
    score: "7.5",
    change: "+0.5",
    status: "On track",
    icon: Headphones,
    color: "mint",
    percent: 83,
    advice: "Keep sharpening your attention to detail in multiple-choice questions.",
  },
  {
    name: "Reading",
    score: "7.0",
    change: "+0.5",
    status: "On track",
    icon: BookOpen,
    color: "blue",
    percent: 77,
    advice: "Practice skimming passages before answering matching-headings questions.",
  },
  {
    name: "Writing",
    score: "6.0",
    change: "+0.0",
    status: "Needs focus",
    icon: PenLine,
    color: "peach",
    percent: 66,
    advice: "Build clear topic sentences and use specific examples to support your ideas.",
  },
  {
    name: "Speaking",
    score: "6.5",
    change: "+0.5",
    status: "Improving",
    icon: Mic,
    color: "lavender",
    percent: 72,
    advice: "Extend your answers with a reason, an example, and a short reflection.",
  },
];
/** Each focus card opens the practice test for its section, so it shows that test's length. */
const practiceMinutes = (skill: string) =>
  (findTest(skill.toLowerCase())?.sections ?? []).reduce(
    (sum, section) => sum + section.minutes,
    0,
  );
const nav: {
  view: View;
  path: "/" | "/practice" | "/insights" | "/plan" | "/settings";
  label: string;
  icon: LucideIcon;
}[] = [
  { view: "overview", path: "/", label: "Overview", icon: LayoutGrid },
  { view: "practice", path: "/practice", label: "Practice", icon: BookOpen },
  { view: "insights", path: "/insights", label: "AI Insights", icon: Sparkles },
  { view: "plan", path: "/plan", label: "Study plan", icon: CalendarDays },
  { view: "settings", path: "/settings", label: "Settings", icon: Settings },
];

export function Platform({ view }: { view: View }) {
  const experience = useExperience();
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);
  const [period, setPeriod] = useState("Last 30 days");
  const [filter, setFilter] = useState("All sections");
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => setReady(true), []);
  const open = (name: string) => {
    setModal(name);
    setSubmitted(false);
    setAnswer("");
  };
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/" className="wordmark">
          linguistic<span>Pro</span>
          <span className="wordmark-dot">.</span>
        </Link>
        <div className="header-right">
          <Link href="/welcome" className="get-started-link">
            {experience.completed ? "My journey" : "Get started"}
          </Link>
          <span className="exam-label">
            <span className="live-dot" /> IELTS Academic
          </span>
          <span className="header-divider" />
          <Popover open={notice} onOpenChange={setNotice}>
            <PopoverTrigger asChild>
              <button className="icon-button notification-button" aria-label="Notifications">
                <Bell size={19} />
                <i />
              </button>
            </PopoverTrigger>
            <PopoverContent className="lingi-notification-popover" align="end" sideOffset={16}>
              <LingiInbox onClose={() => setNotice(false)} />
            </PopoverContent>
          </Popover>
          <button
            className="profile-button"
            onClick={() => open("Your learning profile")}
            aria-label="Your learning profile"
          >
            <UserAvatar className="avatar" />
            <span className="profile-name">{experience.name}</span>
            <ChevronDown size={14} />
          </button>
        </div>
      </header>
      <main className="main-content">
        {experience.completed && (
          <div className="journey-banner">
            <Sparkles size={18} />
            <span>
              Your demo plan: {experience.profile.test} · Target {experience.profile.target} ·{" "}
              {experience.profile.days} days a week
            </span>
            <Link href="/onboarding">Review preferences</Link>
          </div>
        )}
        <div className="page-heading">
          <div>
            <div className="eyebrow">
              {view === "settings"
                ? "MAKE IT YOUR OWN"
                : view === "subscription"
                  ? "YOUR SUBSCRIPTION"
                  : "YOUR JOURNEY, AT A GLANCE"}
            </div>
            <h1>
              {view === "overview" ? (
                <>
                  A little better, every day<span className="heading-dot">.</span>
                </>
              ) : view === "practice" ? (
                "Make practice your progress."
              ) : view === "insights" ? (
                "Clarity for your next step."
              ) : view === "settings" ? (
                "Your journey. Your way."
              ) : view === "subscription" ? (
                "One price. Everything included."
              ) : (
                "Small steps. Real progress."
              )}
            </h1>
            <p>
              {view === "overview"
                ? `Welcome back, ${experience.name.split(" ")[0]}. Let’s turn your ambition into your next breakthrough.`
                : view === "practice"
                  ? "A focused session today is a more confident you tomorrow."
                  : view === "insights"
                    ? "Understand what’s working, and where a little focus makes a big difference."
                    : view === "settings"
                      ? "A little personalization for a learning rhythm that feels like you."
                      : view === "subscription"
                        ? "Track your credits, see your next subscription date and top up when you need more."
                        : "A thoughtful weekly plan, built around your goals and areas for growth."}
            </p>
          </div>
          <span className="streak">
            <Flame size={17} /> <strong>7 day</strong> streak
          </span>
        </div>
        {view === "overview" && (
          <>
            <MockReminder />
            <LingiWelcome />
            <div className="hero-grid">
              <section className="journey-card">
                <div className="hero-orbits" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="hero-content">
                  <span className="hero-tag">
                    <Sparkles size={13} /> YOUR NEXT CHAPTER
                  </span>
                  <h2>
                    Your goal is closer
                    <br />
                    than you think.
                  </h2>
                  <p>
                    You’ve improved by <strong>0.5 bands</strong> this month.
                    <br />A little consistency goes a long way.
                  </p>
                  <Link href="/practice" className="light-button">
                    Let’s practice <ArrowUpRight size={18} />
                  </Link>
                  <div className="hero-note">
                    <UserAvatar className="tiny-avatar" />
                    <span>Keep showing up. You’re doing great.</span>
                  </div>
                </div>
                <div className="hero-decoration" aria-hidden="true">
                  <div className="orbit-symbol">
                    <Sparkles size={49} strokeWidth={1} />
                  </div>
                  <span className="floating-leaf leaf-one" />
                  <span className="floating-leaf leaf-two" />
                  <span className="floating-leaf leaf-three" />
                </div>
              </section>
              <section className="score-card">
                <div className="card-top">
                  <h3>Estimated band score</h3>
                  <span className="subtle-icon" title="Sample estimate based on practice results">
                    <CircleHelp size={16} />
                  </span>
                </div>
                <div className="score-row">
                  <div className="score-ring">
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <circle className="ring-track" cx="80" cy="80" r="67" />
                      <circle className="ring-progress" cx="80" cy="80" r="67" />
                    </svg>
                    <div>
                      <strong>6.5</strong>
                      <span>OVERALL BAND</span>
                    </div>
                    <span className="ring-end" />
                  </div>
                  <div className="target-info">
                    <span className="target-label">
                      <Target size={15} /> YOUR TARGET
                    </span>
                    <strong>
                      7.5 <small>band</small>
                    </strong>
                    <span className="change-pill">
                      <TrendingUp size={13} /> +0.5 this month
                    </span>
                  </div>
                </div>
                <div className="score-footer">
                  <span>You’re making steady progress</span>
                  <span>
                    Keep it up <span className="sparkle-text">✦</span>
                  </span>
                </div>
              </section>
            </div>
            <SectionHeading
              title="Your skills, in focus"
              subtitle="A clearer picture of where you are and where to go next."
              action={
                <Link href="/insights">
                  View full report <ArrowUpRight size={16} />
                </Link>
              }
            />
            <div className="skills-grid">
              {skills.map((s) => (
                <button
                  key={s.name}
                  className={`skill-card ${s.color}`}
                  onClick={() => open(`${s.name} progress`)}
                >
                  <div className="skill-top">
                    <span className="skill-icon">
                      <s.icon size={21} />
                    </span>
                    <ArrowUpRight className="skill-arrow" size={17} />
                  </div>
                  <h3>{s.name}</h3>
                  <div className="skill-score">
                    <strong>{s.score}</strong>
                    <span>/ 9.0</span>
                    <span className={`skill-change ${s.name === "Writing" ? "neutral" : ""}`}>
                      {s.name !== "Writing" && <TrendingUp size={12} />} {s.change}
                    </span>
                  </div>
                  <div className="skill-bar">
                    <span style={{ width: `${s.percent}%` }} />
                  </div>
                  <div className="skill-status">
                    <i />
                    {s.status}
                    <span>Target: 7.5</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="lower-grid">
              <section className="progress-card">
                <div className="card-top">
                  <div>
                    <h3>Your progress, over time</h3>
                    <p>Small wins add up to big changes.</p>
                  </div>
                  <button
                    className="period-button"
                    onClick={() =>
                      setPeriod(period === "Last 30 days" ? "Last 7 days" : "Last 30 days")
                    }
                  >
                    {period}
                    <ChevronDown size={13} />
                  </button>
                </div>
                <ProgressChart short={period === "Last 7 days"} />
                <div className="chart-legend">
                  <span>
                    <i />
                    Overall band score
                  </span>
                  <span>
                    <i />
                    Target band 7.5
                  </span>
                </div>
              </section>
              <section className="insight-card">
                <span className="insight-label">
                  <LingiPortrait className="lingi-insight-avatar" /> LINGI’S LITTLE INSIGHT
                </span>
                <h3>
                  Your ideas are strong.
                  <br />
                  Let’s make them shine.
                </h3>
                <p>
                  Your writing has great potential. Focusing on{" "}
                  <strong>structure and coherence</strong> could help you move closer to band 7.0.
                </p>
                <div className="insight-tip">
                  <span>
                    <PenLine size={17} />
                  </span>
                  <div>
                    <strong>Try a Writing Task 2 session</strong>
                    <small>Focus on connecting your ideas clearly.</small>
                  </div>
                </div>
                <Link href="/insights" className="text-link">
                  Explore your AI insights <ArrowRight size={17} />
                </Link>
              </section>
            </div>
            <SectionHeading
              title="A good next step"
              subtitle="Handpicked practice to help you move forward."
              action={
                <Link href="/practice">
                  All practice <ArrowUpRight size={16} />
                </Link>
              }
            />
            <div className="practice-preview">
              {[
                {
                  title: "Make your argument flow",
                  type: "Writing · Task 2",
                  time: "20 min",
                  icon: PenLine,
                  color: "peach",
                },
                {
                  title: "Speak with more confidence",
                  type: "Speaking · Part 2",
                  time: "10 min",
                  icon: Mic,
                  color: "lavender",
                },
                {
                  title: "Listen for the little details",
                  type: "Listening · Section 3",
                  time: "15 min",
                  icon: Headphones,
                  color: "mint",
                },
              ].map((p) => (
                <button className="practice-tile" key={p.title} onClick={() => open(p.title)}>
                  <span className={`tile-icon ${p.color}`}>
                    <p.icon size={21} />
                  </span>
                  <div>
                    <small>{p.type}</small>
                    <h3>{p.title}</h3>
                    <span>
                      <Clock3 size={12} />
                      {p.time}
                      <i />
                      Recommended for you
                    </span>
                  </div>
                  <span className="play-button">
                    <Play size={15} />
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {view === "practice" && (
          <>
            <section className="practice-banner">
              <div>
                <span className="eyebrow">PRACTICE WITH PURPOSE</span>
                <h2>
                  Your next breakthrough
                  <br />
                  starts with one session.
                </h2>
                <p>Focus on Writing today. Your ideas deserve a clear structure.</p>
                <button className="primary-button" onClick={() => open("Make your argument flow")}>
                  Start recommended session <ArrowRight size={17} />
                </button>
              </div>
              <div className="banner-symbol">
                <PenLine size={65} strokeWidth={1} />
                <span>
                  20 minutes.
                  <br />
                  One step closer.
                </span>
              </div>
            </section>
            <div className="mt-10">
              <TestsHub />
            </div>
            <SectionHeading
              title="Find your focus"
              subtitle="Choose a section and make it your own."
            />
            <div className="filter-row">
              {["All sections", ...skills.map((s) => s.name)].map((f) => (
                <button
                  className={filter === f ? "filter active" : "filter"}
                  onClick={() => setFilter(f)}
                  key={f}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="practice-list">
              {skills
                .filter((s) => filter === "All sections" || filter === s.name)
                .map((s) => (
                  <section className={`session-card ${s.color}`} key={s.name}>
                    <span className="skill-icon">
                      <s.icon size={25} />
                    </span>
                    <span className="session-level">IELTS Academic · {s.name}</span>
                    <h2>
                      {s.name === "Writing"
                        ? "Make your argument flow"
                        : s.name === "Speaking"
                          ? "Tell a story worth hearing"
                          : s.name === "Reading"
                            ? "Read between the lines"
                            : "Listen for the little details"}
                    </h2>
                    <p>{s.advice}</p>
                    <div className="session-footer">
                      <span>
                        <Clock3 size={14} /> {practiceMinutes(s.name)} min
                      </span>
                      <Link
                        href={`/tests/${s.name.toLowerCase()}`}
                        aria-label={`Start ${s.name} practice test`}
                        className="primary-button"
                      >
                        Start practice test <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </section>
                ))}
            </div>
          </>
        )}
        {view === "insights" && (
          <>
            <section className="insights-intro">
              <span className="insight-label">
                <Sparkles size={17} /> YOUR PERSONAL LEARNING COMPASS
              </span>
              <h2>
                You’re getting stronger.
                <br />
                <span>Here’s where to focus next.</span>
              </h2>
              <p>
                Based on 24 sample practice sessions, your comprehension skills are ahead of your
                expression skills. A focused approach to writing can help close the gap.
              </p>
              <div className="insight-summary">
                <span>
                  <TrendingUp size={18} /> +0.5 overall improvement
                </span>
                <span>
                  <CheckCheck size={18} /> Listening is your strongest skill
                </span>
                <span>
                  <Target size={18} /> Writing is your next opportunity
                </span>
              </div>
            </section>
            <SectionHeading
              title="Your personal improvement map"
              subtitle="Specific insights. Practical next steps."
            />
            <div className="insights-list">
              {skills.map((s, i) => (
                <section className="analysis-card" key={s.name}>
                  <div className={`analysis-icon ${s.color}`}>
                    <s.icon size={24} />
                  </div>
                  <div className="analysis-copy">
                    <span className="eyebrow">
                      {s.name === "Writing" ? "YOUR PRIORITY" : s.status.toUpperCase()}
                    </span>
                    <h2>
                      {s.name} <small>{s.score} / 9.0</small>
                    </h2>
                    <p>{s.advice}</p>
                    <div className="analysis-detail">
                      <strong>
                        {
                          [
                            "Your strength: understanding the main idea",
                            "Your strength: locating specific information",
                            "Your focus: cohesion and paragraph structure",
                            "Your focus: fluency and extended answers",
                          ][i]
                        }
                      </strong>
                      <span>
                        {
                          [
                            "Next step: practice distractors in Section 3.",
                            "Next step: use a 2-minute skim before each passage.",
                            "Next step: outline an introduction and two body paragraphs.",
                            "Next step: record a 2-minute response without stopping.",
                          ][i]
                        }
                      </span>
                    </div>
                  </div>
                  <button className="outline-button" onClick={() => open(`${s.name} practice`)}>
                    Practice {s.name.toLowerCase()}
                    <ArrowUpRight size={16} />
                  </button>
                </section>
              ))}
            </div>
          </>
        )}
        {view === "plan" && (
          <>
            <section className="plan-banner">
              <div>
                <span className="eyebrow">YOUR WEEKLY RHYTHM</span>
                <h2>
                  A plan that meets you
                  <br />
                  where you are.
                </h2>
                <p>30 minutes a day. Four skills. One meaningful goal.</p>
              </div>
              <div className="plan-stat">
                <strong>
                  {done.length}
                  <span>/ 5</span>
                </strong>
                <span>sessions completed</span>
                <div className="skill-bar">
                  <span style={{ width: `${done.length * 20}%` }} />
                </div>
              </div>
            </section>
            <div className="mt-6">
              <MockReminder />
            </div>
            <SectionHeading
              title="This week’s learning plan"
              subtitle="More attention where you need it. A little practice everywhere else."
            />
            <div className="plan-list">
              {[
                {
                  day: "MON",
                  date: "28",
                  title: "Build a better paragraph",
                  type: "Writing · Structure & coherence",
                  time: "20 min",
                },
                {
                  day: "TUE",
                  date: "29",
                  title: "Keep the conversation flowing",
                  type: "Speaking · Fluency",
                  time: "15 min",
                },
                {
                  day: "WED",
                  date: "30",
                  title: "Find the main idea",
                  type: "Reading · Matching headings",
                  time: "20 min",
                },
                {
                  day: "THU",
                  date: "31",
                  title: "Tune in to the details",
                  type: "Listening · Multiple choice",
                  time: "15 min",
                },
                {
                  day: "FRI",
                  date: "01",
                  title: "Put it all together",
                  type: "Writing · Task 2 practice",
                  time: "30 min",
                },
              ].map((p) => (
                <section
                  className={`plan-row ${done.includes(p.day) ? "completed" : ""}`}
                  key={p.day}
                >
                  <div className="day-box">
                    <span>{p.day}</span>
                    <strong>{p.date}</strong>
                  </div>
                  <div className="plan-row-copy">
                    <small>{p.type}</small>
                    <h3>{p.title}</h3>
                    <span>
                      <Clock3 size={13} />
                      {p.time}
                    </span>
                  </div>
                  <button
                    className={done.includes(p.day) ? "complete-button" : "outline-button"}
                    onClick={() =>
                      setDone(
                        done.includes(p.day) ? done.filter((d) => d !== p.day) : [...done, p.day],
                      )
                    }
                  >
                    {done.includes(p.day) ? (
                      <>
                        <Check size={17} />
                        Completed
                      </>
                    ) : (
                      <>
                        Mark complete
                        <Plus size={16} />
                      </>
                    )}
                  </button>
                  <button
                    className="icon-button"
                    aria-label={`Practice ${p.title}`}
                    onClick={() => open(p.title)}
                  >
                    <ArrowUpRight size={21} />
                  </button>
                </section>
              ))}
            </div>
            <p className="plan-disclaimer">
              This sample plan resets when you leave the page. Your real progress will be connected
              in a future version.
            </p>
          </>
        )}
        {view === "settings" && <SettingsView />}
        {view === "subscription" && <SubscriptionView />}
        <footer className="page-footer">
          <span>Progress, not perfection.</span>
          <span>
            <Sparkles size={12} /> UI preview · Sample data, not live AI analysis
          </span>
        </footer>
      </main>
      <LingiGuide />
      <nav className="floating-nav" aria-label="Main navigation">
        {nav.map((n) => (
          <Link
            key={n.view}
            href={n.path}
            aria-current={view === n.view ? "page" : undefined}
            className={
              view === n.view || (view === "subscription" && n.view === "settings")
                ? "nav-item selected"
                : "nav-item"
            }
          >
            <n.icon size={19} />
            <span>{n.label}</span>
            {view === n.view && <i />}
          </Link>
        ))}
        <span className="nav-divider" />
        <button className="nav-help" onClick={() => open("A little guidance")} aria-label="Help">
          <CircleHelp size={20} />
        </button>
      </nav>
      {ready && (
        <span className="sr-only" data-testid="app-ready">
          Interactive preview ready
        </span>
      )}
      <Dialog
        open={modal !== null}
        onOpenChange={(v) => {
          if (!v) setModal(null);
        }}
      >
        <DialogContent className="app-dialog">
          <DialogHeader>
            <span className="dialog-icon">
              <Sparkles size={24} />
            </span>
            <DialogTitle>{modal}</DialogTitle>
            <DialogDescription>
              {modal?.includes("progress")
                ? "Your sample performance summary and next steps."
                : modal === "Your learning profile"
                  ? "Your goal, your pace, your learning journey."
                  : modal === "A little guidance"
                    ? "Welcome to your linguisticPro preview."
                    : "A focused practice preview. No live AI analysis or results are saved."}
            </DialogDescription>
          </DialogHeader>
          {modal?.includes("progress") ? (
            <>
              {skills
                .filter((s) => modal === `${s.name} progress`)
                .map((s) => (
                  <div key={s.name} className="dialog-progress">
                    <strong>
                      {s.score}
                      <small> / 9.0 band</small>
                    </strong>
                    <p>{s.advice}</p>
                    <Link
                      href="/insights"
                      className="primary-button"
                      onClick={() => setModal(null)}
                    >
                      See your improvement map
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                ))}
            </>
          ) : modal === "Your learning profile" ? (
            <div className="profile-details">
              <UserAvatar className="avatar" />
              <h3>{experience.name}</h3>
              <p>IELTS Academic · Target band 7.5</p>
              <span>Current estimated band: 6.5</span>
              <small>Sample learner profile</small>
            </div>
          ) : modal === "A little guidance" ? (
            <div className="help-details">
              Explore your skill scores in Overview, try a sample session in Practice, discover
              improvement suggestions in AI Insights, or organize your week in Study plan. All
              content is demonstration data.
            </div>
          ) : (
            <>
              <div className="practice-prompt">
                <span>YOUR PROMPT</span>
                <p>
                  Some people believe that learning a new language is best done through daily
                  conversation rather than classroom study. Discuss both views and give your
                  opinion.
                </p>
              </div>
              <label className="response-label" htmlFor="practice-answer">
                Your response
              </label>
              <textarea
                id="practice-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Start with your main idea…"
                rows={5}
              />
              <div className="dialog-bottom">
                <span>{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span>
                <button
                  className="primary-button"
                  disabled={!answer.trim()}
                  onClick={() => setSubmitted(true)}
                >
                  Finish preview
                  <Check size={16} />
                </button>
              </div>
              {submitted && (
                <p className="preview-result">
                  <CheckCheck size={18} />
                  Nice start! This UI preview doesn’t grade or save responses.
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
function ProgressChart({ short }: { short: boolean }) {
  return (
    <div className="chart-wrap">
      <svg
        className="progress-chart"
        viewBox="0 0 620 200"
        role="img"
        aria-label={`Overall band score increased from ${short ? "6.0" : "5.5"} to 6.5. Target band 7.5.`}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity=".13" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[35, 77, 119, 161].map((y, i) => (
          <g key={y}>
            <text x="0" y={y + 4}>
              {["8.0", "7.0", "6.0", "5.0"][i]}
            </text>
            <line x1="39" x2="611" y1={y} y2={y} />
          </g>
        ))}
        <path className="target-line" d="M39 56 H611" />
        <path
          fill="url(#chart-fill)"
          d={
            short
              ? "M40 119 C110 120 110 106 155 110 S210 85 268 91 S350 107 382 83 S475 95 496 82 S570 96 606 98 L606 166 L40 166Z"
              : "M40 140 C90 139 100 137 126 123 S163 103 198 108 S240 117 271 93 S307 85 340 96 S382 99 405 80 S449 82 480 72 S540 108 570 104 S590 103 606 100 L606 166 L40 166Z"
          }
        />
        <path
          className="chart-line"
          d={
            short
              ? "M40 119 C110 120 110 106 155 110 S210 85 268 91 S350 107 382 83 S475 95 496 82 S570 96 606 98"
              : "M40 140 C90 139 100 137 126 123 S163 103 198 108 S240 117 271 93 S307 85 340 96 S382 99 405 80 S449 82 480 72 S540 108 570 104 S590 103 606 100"
          }
        />
        <circle className="chart-point" cx="606" cy={short ? 98 : 100} r="5" />
        {[40, 153, 267, 381, 495, 606].map((x, i) => (
          <text key={x} x={x} y="190" textAnchor={i === 5 ? "end" : "start"}>
            {short
              ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sun"][i]
              : ["Dec 1", "Dec 6", "Dec 11", "Dec 16", "Dec 21", "Dec 26"][i]}
          </text>
        ))}
      </svg>
    </div>
  );
}