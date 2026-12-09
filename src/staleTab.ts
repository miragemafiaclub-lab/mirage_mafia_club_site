/**
 * Two safety nets for a tab left open across a release.
 *
 * 1. Before it breaks: the tab asks the site which build is live (the home page names its script) when the reader
 *    comes back to it and after moving to another page, at most once a minute. A newer build reloads the tab, once.
 *    Phones keep a tab asleep for days and wake it with the old build: this is the case it catches.
 * 2. When it broke anyway: a tab left open across a release still asks for the old build's files (photos and scripts carry a hash in their
 * name), and those are gone: photos come up empty. When a built file fails and the site confirms it is gone (404),
 * the tab reloads itself once to pick up the new release; Back/scroll memory brings the reader back to the same place.
 * A dropped connection is not a reason: then the file is not confirmed gone and nothing happens.
 */
const GUARD = "mirage-stale-reload";
const QUIET_MS = 2 * 60 * 1000;

function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem(GUARD) ?? 0);
    if (Date.now() - last < QUIET_MS) return; // just reloaded: never loop
    sessionStorage.setItem(GUARD, String(Date.now()));
  } catch {
    return; // no storage, no safe way to avoid a loop
  }
  window.location.reload();
}

function isBuildFile(url: string) {
  try {
    const { origin, pathname } = new URL(url, window.location.href);
    return origin === window.location.origin && pathname.startsWith("/assets/");
  } catch {
    return false;
  }
}

let checking = false;

/** The entry script of the build this tab runs, e.g. /assets/index-CTfq1u-K.js (none in development). */
function ownBuild(doc: Document) {
  const src = doc.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]')?.getAttribute("src");
  return src ? new URL(src, window.location.href).pathname : null;
}

const CHECK_EVERY_MS = 60 * 1000;
let lastCheck = 0;

/** Asks which build is live; reloads once if it is not this tab's. Quiet on any failure. */
export function checkRelease(doc: Document = document) {
  const own = ownBuild(doc);
  if (!own || Date.now() - lastCheck < CHECK_EVERY_MS) return;
  lastCheck = Date.now();
  fetch("/", { cache: "no-store" })
    .then((res) => (res.ok ? res.text() : ""))
    .then((html) => {
      const live = html.match(/\/assets\/index-[\w-]+\.js/)?.[0];
      if (live && live !== own) reloadOnce();
    })
    .catch(() => undefined);
}

export function reloadStaleTab(doc: Document = document) {
  doc.addEventListener("visibilitychange", () => {
    if (doc.visibilityState === "visible") checkRelease(doc);
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) checkRelease(doc); // woken from the back/forward cache
  });
  doc.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement) || checking) return;
      const url = img.currentSrc || img.src;
      if (!isBuildFile(url)) return;
      checking = true;
      fetch(url, { method: "HEAD", cache: "no-store" })
        .then((res) => {
          if (res.status === 404) reloadOnce();
        })
        .catch(() => undefined)
        .finally(() => {
          checking = false;
        });
    },
    true,
  );
  // A page's code split into a separate file that is gone after a release: the same remedy.
  window.addEventListener("vite:preloadError", reloadOnce);
}
