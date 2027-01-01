"use client";

import { toast } from "sonner";
import { UserAvatar } from "@/components/user-avatar";
import { removeAvatar, updateName, uploadAvatar } from "@/lib/api/account";
import { fetchProfile, saveProfile } from "@/lib/api/learner";
import type { LearnerProfile } from "@/types/learner";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Check,
  CreditCard,
  LogOut,
  SlidersHorizontal,
  Target,
  UserRound,
} from "lucide-react";
import { useExperience } from "@/components/experience-context";
import { durationLabel, monthsOf, nextSubscriptionDate } from "@/lib/pricing";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function Preference({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="settings-field">
      <span>{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="settings-select">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function SettingsView() {
  const account = useExperience();
  const [name, setName] = useState(account.name);
  const [exam, setExam] = useState("IELTS Academic");
  const [band, setBand] = useState("7.5");
  const [pace, setPace] = useState("30 minutes");
  const [reminders, setReminders] = useState(true);
  const [summary, setSummary] = useState(true);
  const [mockNudge, setMockNudge] = useState(true);
  const { credits, profile, signedIn, signOut } = useExperience();
  const router = useRouter();
  const months = monthsOf(profile.plan);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState<LearnerProfile | null>(null);

  useEffect(() => setName(account.name), [account.name]);
  useEffect(() => {
    fetchProfile()
      .then(({ profile: p }) => {
        setSaved(p);
        setExam(p.ieltsType === "general" ? "IELTS General Training" : "IELTS Academic");
        if (p.targetBand) setBand(p.targetBand.toFixed(1));
        if (p.minutesPerDay) setPace(`${p.minutesPerDay} minutes`);
      })
      .catch((cause: Error) => toast.error(cause.message));
  }, []);

  async function attempt(work: () => Promise<void>) {
    try {
      await work();
    } catch (cause) {
      toast.error((cause as Error).message);
    }
  }
  const save = () =>
    attempt(async () => {
      if (!saved) throw new Error("Your profile hasn’t loaded yet.");
      const me = await updateName(name.trim());
      account.setName(me.name);
      await saveProfile({
        ...saved,
        ieltsType: exam === "IELTS General Training" ? "general" : "academic",
        targetBand: Number(band),
        minutesPerDay: parseInt(pace, 10),
      });
      setApplied(true);
    });
  const photo = (file: File | null) =>
    attempt(async () => {
      if (file && file.size > 2 * 1024 * 1024) throw new Error("Choose an image under 2 MB.");
      const me = await (file ? uploadAvatar(file) : removeAvatar());
      account.setAvatarUrl(me.avatarUrl ?? "");
    });
  const edit = (change: () => void) => {
    change();
    setApplied(false);
  };
  return (
    <div className="settings-layout">
      <aside className="settings-profile">
        <UserAvatar className="settings-avatar" />
        <label className="outline-button" style={{ cursor: "pointer" }}>
          Upload photo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void photo(file);
            }}
          />
        </label>
        {account.avatarUrl && (
          <button className="auth-text-button" onClick={() => void photo(null)}>
            Remove photo
          </button>
        )}
        <h2>{name || "Your profile"}</h2>
        <p>{account.email}</p>
        <span className="change-pill">Your next chapter starts here</span>
        <div className="settings-profile-note">
          <Target size={20} />
          <strong>A little focus, every day.</strong>
          <p>Make room for the practice that moves you forward.</p>
        </div>
      </aside>
      <div className="settings-panels">
        <section className="settings-card">
          <div className="settings-title">
            <UserRound size={19} />
            <div>
              <h2>Personal details</h2>
              <p>The person behind the progress.</p>
            </div>
          </div>
          <label className="settings-field" htmlFor="learner-name">
            <span>Display name</span>
            <input
              id="learner-name"
              value={name}
              onChange={(e) => edit(() => setName(e.target.value))}
            />
          </label>
          <div className="settings-account-note">
            Signed in as {account.email}
          </div>
          {signedIn && (
            <button
              className="outline-button settings-signout"
              onClick={() => {
                signOut();
                router.push("/welcome");
              }}
            >
              <LogOut size={15} /> Sign out
            </button>
          )}
        </section>
        <section className="settings-card">
          <div className="settings-title">
            <SlidersHorizontal size={19} />
            <div>
              <h2>Learning preferences</h2>
              <p>Find a rhythm that fits your day.</p>
            </div>
          </div>
          <div className="settings-fields">
            <Preference
              label="Test type"
              value={exam}
              options={["IELTS Academic", "IELTS General Training"]}
              onChange={(v) => edit(() => setExam(v))}
            />
            <Preference
              label="Target band"
              value={band}
              options={["6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"]}
              onChange={(v) => edit(() => setBand(v))}
            />
            <Preference
              label="Daily practice goal"
              value={pace}
              options={["15 minutes", "30 minutes", "45 minutes", "60 minutes"]}
              onChange={(v) => edit(() => setPace(v))}
            />
          </div>
        </section>
        <section className="settings-card">
          <div className="settings-title">
            <Bell size={19} />
            <div>
              <h2>Gentle reminders</h2>
              <p>A little encouragement along the way.</p>
            </div>
          </div>
          <div className="settings-toggle-row">
            <label htmlFor="practice-reminders">
              <strong>Practice reminders</strong>
              <span>A nudge to keep your daily rhythm.</span>
            </label>
            <Switch
              id="practice-reminders"
              checked={reminders}
              onCheckedChange={(v) => edit(() => setReminders(v))}
            />
          </div>
          <div className="settings-toggle-row">
            <label htmlFor="mock-reminder">
              <strong>Weekly mock exam reminder</strong>
              <span>A reminder to sit one full mock exam every week.</span>
            </label>
            <Switch
              id="mock-reminder"
              checked={mockNudge}
              onCheckedChange={(v) => edit(() => setMockNudge(v))}
            />
          </div>
          <div className="settings-toggle-row">
            <label htmlFor="weekly-summary">
              <strong>Weekly progress summary</strong>
              <span>See your small wins, all in one place.</span>
            </label>
            <Switch
              id="weekly-summary"
              checked={summary}
              onCheckedChange={(v) => edit(() => setSummary(v))}
            />
          </div>
        </section>
        <section className="settings-card" aria-label="Subscription and credits">
          <div className="settings-title">
            <CreditCard size={19} />
            <div>
              <h2>Subscription and credits</h2>
              <p>
                {durationLabel(months)} subscription · {credits} credits left · next subscription
                date {nextSubscriptionDate(months)}
              </p>
            </div>
          </div>
          <Link href="/subscription" className="outline-button">
            Manage subscription <ArrowRight size={15} />
          </Link>
        </section>
        <div className="settings-actions">
          <p>Your name and learning preferences are saved to your account. Reminders aren’t sent yet.</p>
          <button className="primary-button" onClick={() => void save()}>
            {applied ? "Saved" : "Save changes"}
            <Check size={16} />
          </button>
        </div>
        {applied && (
          <p className="settings-confirmation" role="status">
            Your changes are saved.
          </p>
        )}
      </div>
    </div>
  );
}