import { describe, expect, it } from "vitest";
import { LANGS } from "./lang";
import { videos } from "./videos";

describe("video dates", () => {
  it("are given in Warsaw time", () => {
    // 23:30 UTC on Nov 30 is already Dec 1 in Warsaw.
    expect(videos.ru.date("2026-11-30T23:30:00Z")).toBe("1 декабря 2026");
    expect(videos.en.upcoming("2026-11-30T17:30:00Z")).toBe("Stream on Nov 30 at 18:30");
  });

  // The API sends "" when YouTube gives no time for a stream; Intl would throw and take the page down.
  it("survive a missing or broken date", () => {
    for (const lang of LANGS) {
      for (const iso of ["", "not a date"]) {
        expect(videos[lang].date(iso)).toBe("");
        expect(videos[lang].upcoming(iso)).not.toBe("");
      }
    }
  });
});
