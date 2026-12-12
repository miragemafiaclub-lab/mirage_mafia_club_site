/**
 * Where the reader was on each page they visited (by history entry), so Back and Forward return them there.
 * Kept in sessionStorage: it survives a reload and dies with the tab.
 */
const KEY = "mirage-scroll";
const LIMIT = 50;

function read(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

/**
 * Gives the history entry the tab landed on a key of its own. The router names an entry without one "default", so
 * every fresh arrival in the same tab (a new link, a typed address, a search result) would share that name and open
 * at the scroll and choices left on another page. A reload keeps the entry's state, and so its key. Run before the
 * router reads the history.
 */
export function keyLandingEntry(history: History = window.history) {
  const state: unknown = history.state;
  if (state && typeof state === "object" && "key" in state && state.key) return;
  try {
    history.replaceState({ ...(state as object | null), key: Math.random().toString(36).slice(2, 10) }, "");
  } catch {
    // A browser that refuses replaceState: the entry stays "default".
  }
}

export function rememberScroll(entry: string, y: number) {
  try {
    const all = read();
    delete all[entry];
    all[entry] = Math.round(y);
    const keys = Object.keys(all);
    for (const old of keys.slice(0, Math.max(0, keys.length - LIMIT))) delete all[old];
    sessionStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Private mode or storage full: Back simply starts at the top.
  }
}

export function savedScroll(entry: string): number | undefined {
  return read()[entry];
}

/**
 * Scrolls to y, and again while the page below is still growing (images and late blocks): up to a second,
 * and never after the reader has scrolled themselves.
 */
export function restoreScroll(y: number) {
  window.scrollTo({ top: y, behavior: "instant" });
  const started = performance.now();
  let last = window.scrollY;
  const again = () => {
    if (window.scrollY !== last) return; // the reader moved: leave them be
    if (Math.abs(window.scrollY - y) <= 1 || performance.now() - started > 1000) return;
    window.scrollTo({ top: y, behavior: "instant" });
    last = window.scrollY;
    requestAnimationFrame(again);
  };
  requestAnimationFrame(again);
}

/**
 * A move made with `preventScrollReset` (a filter, a league, a ready-made pair) keeps the reader where they are: the
 * router's navigator writes it into the new entry's state (TransitionRouter), and App reads it before scrolling up.
 */
export function withKeptScroll(state: unknown, keep: boolean | undefined): unknown {
  if (!keep || (state != null && typeof state !== "object")) return state;
  return { ...(state as object | null | undefined), keepScroll: true };
}

export function keepsScroll(state: unknown): boolean {
  return !!state && typeof state === "object" && "keepScroll" in state && state.keepScroll === true;
}
