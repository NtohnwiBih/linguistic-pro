"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { logout, restoreSession } from "@/lib/api/auth";
import { setSessionLostHandler } from "@/lib/api/client";
import { readSession, writeSession } from "@/lib/launch";
import { initialProfile, type LearningProfile } from "@/lib/onboarding";
import { CREDITS } from "@/lib/pricing";
import type { Attempt } from "@/lib/tests/types";

export type CreditEvent = { id: string; label: string; when: string; amount: number };
const seedUsage: CreditEvent[] = [
  { id: "s1", label: "Writing Task 2 marking", when: "26 Dec", amount: -CREDITS.marking },
  { id: "s2", label: "Reading practice test", when: "24 Dec", amount: -CREDITS.practice },
  { id: "s3", label: "Weekly mock exam", when: "20 Dec", amount: -CREDITS.mock },
  { id: "s4", label: "Speaking Part 2 marking", when: "18 Dec", amount: -CREDITS.marking },
  { id: "s5", label: "Listening practice test", when: "15 Dec", amount: -CREDITS.practice },
  { id: "s6", label: "Monthly credits", when: "12 Dec", amount: CREDITS.monthly },
];

type Experience = {
  name: string;
  email: string;
  verified: boolean;
  completed: boolean;
  /** A learner is signed in on this device (demo session, no password kept). */
  signedIn: boolean;
  signIn: () => void;
  signOut: () => void;
  profile: LearningProfile;
  setName: (value: string) => void;
  setEmail: (value: string) => void;
  setVerified: (value: boolean) => void;
  setCompleted: (value: boolean) => void;
  /** True once the API has been asked who is signed in. */
  checked: boolean;
  role: string;
  avatarUrl: string;
  setAvatarUrl: (value: string) => void;
  setRole: (value: string) => void;
  setProfile: (value: LearningProfile) => void;
  /** Credits left; they pay for tests and marking. */
  credits: number;
  usage: CreditEvent[];
  addCredits: (label: string, amount: number) => void;
  /** The latest finished attempt of each test, kept for the analysis screen. */
  attempts: Record<string, Attempt>;
  saveAttempt: (attempt: Attempt) => void;
  mockDoneThisWeek: boolean;
};
const ExperienceContext = createContext<Experience | null>(null);
export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [verified, setVerified] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [restored, setRestored] = useState(false);
  const [checked, setChecked] = useState(false);
  const [role, setRole] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  // The saved session is read after the first render so server and browser agree.
  useEffect(() => {
    const session = readSession();
    if (session) {
      setName(session.name);
      setEmail(session.email);
      setCompleted(session.completed);
      setSignedIn(true);
    }
    setRestored(true);
    // The API decides who is signed in; the cache above only covers offline launches.
    setSessionLostHandler(() => setSignedIn(false));
    restoreSession()
      .then((live) => {
        setSignedIn(live !== null);
        if (!live) return;
        setName(live.user.name);
        setEmail(live.user.email);
        setVerified(live.user.emailVerified === true);
        setCompleted(live.onboarded);
        setRole(live.user.role ?? "");
        setAvatarUrl(live.user.avatarUrl ?? "");
      })
      // Offline: trust the cached session.
      .catch(() => setVerified(true))
      .finally(() => setChecked(true));
  }, []);
  useEffect(() => {
    if (restored) writeSession(signedIn ? { name, email, completed } : null);
  }, [restored, signedIn, name, email, completed]);
  const signIn = useCallback(() => setSignedIn(true), []);
  const signOut = useCallback(() => {
    void logout().catch(() => {});
    setCompleted(false);
    setRole("");
    setAvatarUrl("");
    setName("");
    setEmail("");
    setSignedIn(false);
    setVerified(false);
  }, []);
  const [profile, setProfile] = useState<LearningProfile>(initialProfile);
  const [usage, setUsage] = useState(seedUsage);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const credits = useMemo(() => usage.reduce((sum, e) => sum + e.amount, 0), [usage]);
  const addCredits = useCallback((label: string, amount: number) => {
    setUsage((list) => [{ id: `e${list.length}`, label, when: "Today", amount }, ...list]);
  }, []);
  const saveAttempt = useCallback((attempt: Attempt) => {
    setAttempts((all) => ({ ...all, [attempt.testId]: attempt }));
  }, []);
  return (
    <ExperienceContext.Provider
      value={{
        name,
        email,
        verified,
        completed,
        signedIn,
        signIn,
        signOut,
        profile,
        setName,
        setEmail,
        setVerified,
        setCompleted,
        checked,
        role,
        setRole,
        avatarUrl,
        setAvatarUrl,
        setProfile,
        credits,
        usage,
        addCredits,
        attempts,
        saveAttempt,
        mockDoneThisWeek: "mock" in attempts,
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}
export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) throw new Error("ExperienceProvider is required");
  return context;
}