import type { Route } from "./routes";

/** The suggested pairs on the empty compare page (a few slugs, worked out from the rating at build time). */
export const COMPARE_PAIRS_URL = "/data/compare-pairs.json";

/**
 * The home page's "best players of the month" (five rows worked out from the rating at build time). The block is
 * hidden for now (src/components/MonthTop.tsx is kept), so no page ships this data: showing the block again means
 * returning the home page to pageDataUrl below and to src/server/pageData.ts (monthTop()).
 */
export const MONTH_TOP_URL = "/data/month-top.json";

/** Where a page's data lives, or null for pages without any. */
export function pageDataUrl(route: Route): string | null {
  if (route.page === "rating") return "/data/rating.json";
  if (route.page === "compare") return COMPARE_PAIRS_URL;
  if (route.page === "player" && route.player.imafiaId) return `/data/players/${route.player.slug}.json`;
  return null;
}

/** Reads the data the build embedded in this page, if any. */
export function readEmbeddedPageData(): Map<string, unknown> {
  const cache = new Map<string, unknown>();
  const script = document.getElementById("page-data");
  if (script?.textContent) {
    try {
      const { url, data } = JSON.parse(script.textContent) as { url: string; data: unknown };
      cache.set(url, data);
    } catch {
      // A broken embed only means the page fetches its data instead.
    }
  }
  return cache;
}
