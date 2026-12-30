"use client";

import { useEffect, useState, type AnimationEvent } from "react";
import { useRouter } from "next/navigation";
import { isMobileLaunch, launchDestination, readSession, SPLASH_HOLD_MS } from "@/lib/launch";
import { SPLASH_SEEN_KEY } from "@/lib/splash-script";
import { LingiPortrait } from "@/components/lingi";

/**
 * Opening screen of the learner app. The exit is a CSS animation, so the app
 * still appears if scripts are slow; React only removes the layer afterwards.
 */
export function SplashScreen() {
  const [done, setDone] = useState(false);
  const router = useRouter();
  // While the splash covers the screen, move to the right first screen behind it:
  // home for a signed-in learner, the welcome screen for a signed-out phone visitor.
  useEffect(() => {
    if (document.documentElement.hasAttribute("data-splash-seen")) return;
    const to = launchDestination({
      path: window.location.pathname,
      signedIn: readSession() !== null,
      mobile: isMobileLaunch(),
    });
    if (to) router.replace(to);
  }, [router]);
  if (done) return null;

  const onAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // Private mode: the splash simply shows again next load.
    }
    setDone(true);
  };

  return (
    <div
      className="splash"
      style={{ animationDelay: `${SPLASH_HOLD_MS}ms` }}
      role="status"
      aria-label="linguisticPro is opening"
      onAnimationEnd={onAnimationEnd}
    >
      <div className="splash-orbits" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="splash-body">
        <div className="splash-lingi">
          <LingiPortrait />
          <span className="splash-spark spark-a" aria-hidden="true">
            ✦
          </span>
          <span className="splash-spark spark-b" aria-hidden="true">
            ✦
          </span>
        </div>
        <div className="wordmark splash-wordmark">
          linguistic<span>Pro</span>
          <span className="wordmark-dot">.</span>
        </div>
        <p className="splash-tagline">Big dreams. Small steps. With Lingi.</p>
        <div className="splash-track" aria-hidden="true">
          <span />
        </div>
      </div>
      <span className="splash-foot">Small steps. Extraordinary possibilities.</span>
    </div>
  );
}
