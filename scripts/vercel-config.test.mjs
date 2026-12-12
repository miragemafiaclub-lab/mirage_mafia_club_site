import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));

/** The Cache-Control vercel.json sets for a path, or undefined (Vercel's default: revalidate every time). */
function cacheControl(path) {
  for (const rule of config.headers ?? []) {
    const source = new RegExp(`^${rule.source.replace("(.*)", ".*")}$`);
    if (!source.test(path)) continue;
    const header = rule.headers.find((h) => h.key.toLowerCase() === "cache-control");
    if (header) return header.value;
  }
  return undefined;
}

describe("vercel.json caching", () => {
  // Vite names every built file by its content hash: a new release means a new name, so the old file can be
  // kept for a year. Without this, Vercel sends max-age=0 and every page view re-asks for the scripts,
  // the stylesheet, the fonts and the photos.
  it("keeps the hashed build files for a year", () => {
    expect(cacheControl("/assets/index-oNPZYZ8S.js")).toBe("public, max-age=31536000, immutable");
    expect(cacheControl("/assets/golos-text-cyrillic-400-normal-B3p0dK8Q.woff2")).toMatch(/immutable/);
  });

  // Pages, page data and unhashed photos change under the same address with every release.
  it("leaves pages, data and unhashed files to revalidate", () => {
    for (const path of ["/", "/rating", "/data/rating.json", "/players/5693.jpg", "/thumbs/274.jpg", "/sitemap.xml"]) {
      expect(cacheControl(path)).toBeUndefined();
    }
  });
});
