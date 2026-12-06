/**
 * A photo that fails to load (a dropped connection, a removed avatar) is hidden instead of showing the browser's
 * broken-image icon: what stays is the dark backing its frame already has. Covers images that failed before the
 * scripts ran (the prerendered page) and every later one (load errors do not bubble, so this listens on capture).
 */
export function hideBrokenImages(doc: Document = document) {
  const mark = (img: HTMLImageElement) => img.classList.add("is-broken");
  doc.querySelectorAll("img").forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) mark(img);
  });
  doc.addEventListener(
    "error",
    (event) => {
      if (event.target instanceof HTMLImageElement) mark(event.target);
    },
    true,
  );
  // A new src (another month's winner) gets its own chance.
  doc.addEventListener(
    "load",
    (event) => {
      if (event.target instanceof HTMLImageElement) event.target.classList.remove("is-broken");
    },
    true,
  );
}
