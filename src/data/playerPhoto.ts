// Card-size WebP copies of the player photos (made by `npm run images`, scripts/optimize-images.mjs).
// The JPEG stays as `src`: the fallback, and the og:image of profile pages.

const JPEGS = import.meta.glob<string>("../assets/players/*.{jpg,jpeg,png}", { eager: true, import: "default" });
const WEBPS = import.meta.glob<string>("../assets/players/web/*.webp", { eager: true, import: "default" });

const stem = (path: string) => path.split("/").pop()!.replace(/\.\w+$/, "");

/** Photo URL (as imported) → "…-320.webp 320w, …-640.webp 640w". */
const SRCSETS = new Map<string, string>();
for (const [path, url] of Object.entries(JPEGS)) {
  const name = stem(path);
  const copies = [320, 640].flatMap((w) => {
    const webp = WEBPS[`../assets/players/web/${name}-${w}.webp`];
    return webp ? [`${webp} ${w}w`] : [];
  });
  if (copies.length) SRCSETS.set(url, copies.join(", "));
}

/**
 * The `<img>` attributes for a player photo shown at `sizes` (CSS width): the light WebP copies when there are
 * any, with the JPEG as `src`. Photos without copies (guests' iMafia avatars) get just `src`.
 */
export function photoProps(src: string, sizes: string): { src: string; srcSet?: string; sizes?: string } {
  const srcSet = SRCSETS.get(src);
  return srcSet ? { src, srcSet, sizes } : { src };
}
