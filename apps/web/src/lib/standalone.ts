/** True when running as an installed app (Android install / iOS Add to Home Screen). */
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const SPLASH_KEY = "linguisticpro:splash-shown";

/** The splash plays once per app launch; sessionStorage is cleared when the app is closed. */
export function hasShownSplash(): boolean {
  try {
    return sessionStorage.getItem(SPLASH_KEY) === "1";
  } catch {
    return false;
  }
}

export function markSplashShown() {
  try {
    sessionStorage.setItem(SPLASH_KEY, "1");
  } catch {}
}