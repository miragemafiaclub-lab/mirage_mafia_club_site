// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { drawStoryCard } from "./storyCard";

/** A 2D context that accepts every call; text measures as zero wide. */
const ctx = new Proxy(
  {},
  {
    get: (_, key) =>
      key === "measureText" ? () => ({ width: 0 }) : key.toString().startsWith("create") ? () => ({ addColorStop() {} }) : () => {},
    set: () => true,
  },
);

class LoadedImage {
  width = 100;
  height = 100;
  onload: (() => void) | null = null;
  set src(_: string) {
    queueMicrotask(() => this.onload?.());
  }
}

afterEach(() => vi.unstubAllGlobals());

describe("story card fonts", () => {
  it("asks for the fonts with the card's own text, so a Cyrillic nick gets the Cyrillic subset", async () => {
    const load = vi.fn(() => Promise.resolve([]));
    Object.defineProperty(document, "fonts", { value: { load }, configurable: true });
    vi.stubGlobal("Image", LoadedImage);
    vi.stubGlobal("Path2D", class {});
    const canvas = { getContext: () => ctx } as unknown as HTMLCanvasElement;

    await drawStoryCard(canvas, {
      nick: "Белоснежка",
      photo: "/p.jpg",
      logo: "/l.jpg",
      period: "",
      headline: "4 место в рейтинге месяца",
      stats: [{ label: "игр", value: "12" }],
    });

    expect(load).toHaveBeenCalled();
    for (const call of load.mock.calls as unknown as [string, string?][]) {
      expect(call[1]).toContain("БЕЛОСНЕЖКА");
      expect(call[1]).toContain("ИГР");
    }
  });
});
