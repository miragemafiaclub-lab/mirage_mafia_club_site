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
