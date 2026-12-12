/*
 * "Add to home screen" support.
 * Android/Chrome fire `beforeinstallprompt` early, so we catch it at startup
 * (startInstallCapture in main.jsx) and replay it when the user taps Install.
 * iPhone Safari has no prompt: we show Share → Add to Home Screen steps.
 */
import { useEffect, useState } from "react";

export const INSTALL_EVENT = "bh:install";

/** Open the install flow from any button (handled by <InstallPrompt />). */
export const requestInstall = () => window.dispatchEvent(new Event(INSTALL_EVENT));

let deferred = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

export function startInstallCapture() {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

export const isStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function useInstall() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const fn = () => setTick((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  const installed = isStandalone();
  const ios = isIOS();
  return {
    installed,
    ios,
    // Something to offer: a real prompt (Android/desktop Chrome) or the iPhone steps.
    available: !installed && (Boolean(deferred) || ios),
    async install() {
      if (!deferred) return "ios";
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      notify();
      return outcome;
    },
  };
}
