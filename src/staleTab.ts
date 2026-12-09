/**
 * A tab left open across a release still asks for the old build's files (photos and scripts carry a hash in their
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

export function reloadStaleTab(doc: Document = document) {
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
