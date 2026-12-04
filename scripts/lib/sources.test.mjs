import { describe, expect, it } from "vitest";
import { lastPeriod, warsawToday } from "./sources.mjs";

describe("warsawToday", () => {
  it("is Warsaw's date, not the machine's", () => {
    // 23:40 UTC on 4 December is 00:40 on the 5th in Warsaw (winter, UTC+1).
    expect(warsawToday(new Date(Date.UTC(2026, 11, 4, 23, 40)))).toBe("2026-12-05");
    // 22:30 UTC on 30 June is 00:30 on 1 July in Warsaw (summer, UTC+2).
    expect(warsawToday(new Date(Date.UTC(2026, 5, 30, 22, 30)))).toBe("2026-07-01");
  });
});

describe("lastPeriod", () => {
  it("covers the 14 days up to yesterday", () => {
    expect(lastPeriod(new Date(Date.UTC(2026, 11, 4, 5, 0)))).toEqual({ start: "2026-11-20", end: "2026-12-03" });
  });

  // The evening sync (cron 23:30 UTC) is meant to bring in that night's games.
  it("counts yesterday in Warsaw for the evening run before UTC midnight", () => {
    expect(lastPeriod(new Date(Date.UTC(2026, 11, 4, 23, 40)))).toEqual({ start: "2026-11-21", end: "2026-12-04" });
  });

  it("crosses month and year ends", () => {
    expect(lastPeriod(new Date(Date.UTC(2027, 0, 1, 5, 0)))).toEqual({ start: "2026-12-18", end: "2026-12-31" });
  });
});
