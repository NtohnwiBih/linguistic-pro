"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "install-prompt-dismissed-at";
const DISMISS_DAYS = 7;

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as any).standalone === true // iOS Safari
  );
}

function isTouchDevice() {
  // Primary input is touch: phones and tablets, not touch-screen laptops
  return window.matchMedia("(pointer: coarse)").matches;
}

function isIOS() {
  const ua = navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    // iPadOS 13+ reports as Mac
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function recentlyDismissed() {
  try {
    const ts = localStorage.getItem(DISMISS_KEY);
    if (!ts) return false;
    return Date.now() - Number(ts) < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;

    // iOS never fires beforeinstallprompt, so it gets a manual hint
    if (isIOS()) {
      setShowIOSHint(true);
      setVisible(true);
      return;
    }

    // Desktop: don't intercept the event, so the browser keeps its own install UI
    if (!isTouchDevice()) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    setVisible(false);
  };

  const install = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Install linguisticPro"
      // md:hidden is a CSS-level backup so this can never render at desktop widths
      className="fixed inset-x-3 top-3 z-50 rounded-2xl border bg-background p-4 shadow-xl md:hidden"
    >
      <div className="flex items-start gap-3">
        <img src="/icons/icon-192x192.png" alt="" className="h-20 w-20 rounded-xl" />
        <div className="flex-1">
          <p className="font-semibold text-primary">Install linguisticPro</p>
          {showIOSHint ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Tap the <strong>Share</strong> button <span aria-hidden>(⬆️)</span> in
              Safari, then choose <strong>Add to Home Screen</strong>.
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              Add the app to your home screen for faster access.
            </p>
          )}
        </div>
        <button
          onClick={dismiss}
          aria-label="Close"
          className="text-muted-foreground"
        >
          ✕
        </button>
      </div>

      {!showIOSHint && (
        <button
          onClick={install}
          className="mt-3 w-full rounded-xl bg-[#33A7A1] py-2 font-medium text-white"
        >
          Install
        </button>
      )}
    </div>
  );
}