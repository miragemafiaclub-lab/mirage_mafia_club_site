import { useSyncExternalStore } from "react";
import { warsawNow } from "../data/schedule";
import { BUILD_TIME } from "../site";

const subscribe = () => () => {};

/**
 * False while React is turning the prerendered HTML into a live page, true right after.
 * Anything that depends on the visitor's clock or browser renders its final state only once this is true,
 * so the first render matches the HTML made at build time.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

const MINUTE_MS = 60_000;
/** How often an open page checks whether the minute has changed. */
const CLOCK_CHECK_MS = 15_000;

/** The current minute (ms since the epoch, rounded down to a whole minute). */
const currentMinute = () => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;

/** Re-renders on a new minute, and at once when the tab comes back, so a page left open does not keep an old "now". */
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, CLOCK_CHECK_MS);
  document.addEventListener("visibilitychange", onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

/**
 * Warsaw wall-clock time: the build time in the prerendered HTML, the real time once the page is live,
 * kept current to the minute while the page stays open (tonight's game is no longer offered once it has started).
 */
export function useClubNow(): Date {
  const minute = useSyncExternalStore(subscribeClock, currentMinute, () => null);
  return warsawNow(new Date(minute ?? BUILD_TIME));
}
