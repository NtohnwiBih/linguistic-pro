import { z } from "zod";

/** How long the splash stays before it fades into the app, in milliseconds. */
export const SPLASH_HOLD_MS = 2400;

/** The screens the app can open on: home and the welcome screen. */
const ENTRY_PATHS = ["/", "/welcome"];

/**
 * Where the app goes once the splash has played. A signed-in learner lands on
 * home; a signed-out visitor on a phone lands on the welcome screen. Anything
 * opened on another screen (a shared link, the sign-in form) stays there.
 * Returns null when no move is needed.
 */
export function launchDestination(input: {
  path: string;
  signedIn: boolean;
  mobile: boolean;
}): "/" | "/welcome" | null {
  const path = input.path.length > 1 ? input.path.replace(/\/+$/, "") : input.path;
  if (!ENTRY_PATHS.includes(path)) return null;
  const target = input.signedIn ? "/" : input.mobile ? "/welcome" : null;
  return target === path ? null : target;
}

/**
 * The demo session kept on this device so the app knows, at launch, whether a
 * learner is signed in. It never holds a password: this prototype checks none.
 */
export const SESSION_KEY = "lingi-demo-session";
const sessionSchema = z.object({
  name: z.string().max(60),
  email: z.string().max(254),
  completed: z.boolean(),
});
export type DemoSession = z.infer<typeof sessionSchema>;

export function parseSession(raw: string | null): DemoSession | null {
  if (!raw) return null;
  try {
    const result = sessionSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
export function readSession(): DemoSession | null {
  try {
    return parseSession(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
export function writeSession(session: DemoSession | null) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage is unavailable (private mode): the session lasts until the app closes.
  }
}

/** Phone-sized screen, or the app opened from its home-screen icon. */
export function isMobileLaunch(): boolean {
  return (
    window.matchMedia("(max-width: 767px)").matches ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}
