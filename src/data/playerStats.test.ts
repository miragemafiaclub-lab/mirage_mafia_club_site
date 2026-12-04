import { describe, expect, it } from "vitest";
import { buildPlayerStats, totalGames, tournamentPath, trophies, uniqueAwards, type ProfileRecord } from "./playerStats";
import profiles from "./profiles.json";
import type { StoredRating } from "./rating";

const row = (place: number, id: string, points: number, games: number) => [place, id, points, points / games, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, games];
const rating: StoredRating = {
  updatedAt: "2026-11-18T05:00:00Z",
  members: [],
  leagues: [
    {
      id: "140",
      name: "Годовой рейтинг IMafia 2026",
      seasons: [{ id: "536", name: "Годовой рейтинг IMafia 2026", month: null, year: null, games: 9, cutoff: null, mvp: [], nicks: { 63: "Walle", 5: "Sima" }, rows: [row(1, "5", 20, 10), row(2, "63", 15, 9)], prev: {} }],
    },
    {
      id: "106",
      name: "Month Rating",
      seasons: [
        { id: "678", name: "Октябрь", month: 9, year: 2026, games: 5, cutoff: { percent: 30, games: 3, after: 1 }, mvp: ["63"], nicks: { 63: "Walle", 5: "Sima" }, rows: [row(1, "5", 9, 5), row(2, "63", 4, 2)], prev: {} },
        { id: "639", name: "Сентябрь", month: 8, year: 2026, games: 5, cutoff: null, mvp: ["63"], nicks: { 63: "Walle" }, rows: [row(1, "63", 11, 5)], prev: {} },
        { id: "630", name: "Август", month: 7, year: 2026, games: 5, cutoff: null, mvp: ["5"], nicks: { 5: "Sima" }, rows: [row(1, "5", 8, 4)], prev: {} },
      ],
    },
  ],
};

describe("buildPlayerStats", () => {
  const stats = buildPlayerStats(rating, {}, "63");

  it("lists every table the player is in, with the table size", () => {
    expect(stats.places.map((p) => [p.leagueName, p.seasonId, p.place, p.of])).toEqual([
      ["Годовой рейтинг IMafia 2026", "536", 2, 2],
      ["Month Rating", "678", 2, 2],
      ["Month Rating", "639", 1, 1],
    ]);
  });

  it("orders monthly points oldest first and marks uncounted months", () => {
    expect(stats.monthly).toEqual([
      { year: 2026, month: 8, points: 11, place: 1, games: 5, counted: true },
      { year: 2026, month: 9, points: 4, place: 2, games: 2, counted: false },
    ]);
  });

  it("counts finished months as MVP, even one where the player was below the line", () => {
    expect(stats.mvpMonths).toBe(2);
    // 23:30 on 31 October in Warsaw (22:30 UTC): October is still in progress.
    expect(buildPlayerStats({ ...rating, updatedAt: "2026-10-31T22:30:00Z" }, {}, "63").mvpMonths).toBe(1);
    expect(buildPlayerStats(rating, {}, "5").mvpMonths).toBe(1);
  });

  it("attaches the iMafia profile when there is one", () => {
    expect(stats.profile).toBe(null);
    const profile = { winRate: 50, awards: [] } as unknown as ProfileRecord;
    expect(buildPlayerStats(rating, { 63: profile }, "63").profile).toEqual(profile);
  });

  it("drops awards iMafia lists twice (same year and name), keeping their order", () => {
    const awards = [
      { year: 2025, name: "Чемпіон iMafia" },
      { year: 2024, name: "Кращий дон" },
      { year: 2025, name: "Чемпіон iMafia" },
      { year: 2024, name: "Чемпіон iMafia" },
    ];
    const profile = { winRate: 50, awards } as unknown as ProfileRecord;
    expect(buildPlayerStats(rating, { 63: profile }, "63").profile?.awards).toEqual([
      { year: 2025, name: "Чемпіон iMafia" },
      { year: 2024, name: "Кращий дон" },
      { year: 2024, name: "Чемпіон iMafia" },
    ]);
    expect(uniqueAwards([])).toEqual([]);
  });

  it("keeps every real profile's awards unique", () => {
    for (const profile of Object.values(profiles as unknown as Record<string, ProfileRecord>)) {
      const shaped = uniqueAwards(profile.awards).map((a) => `${a.year}|${a.name}`);
      expect(new Set(shaped).size).toBe(shaped.length);
    }
  });
});

const prize = (date: string, id: string, place: number) => ({ date, id, name: `T${id}`, type: "single", level: "", place, players: 10 });

describe("tournamentPath", () => {
  const path = tournamentPath({
    prizes: [prize("2026-01-16", "3", 1), prize("2025-12-23", "2", 2), prize("2025-03-01", "1", 4), prize("2024-05-05", "0", 3)],
    awards: [
      { year: 2025, name: "Чемпіон iMafia" },
      { year: 2024, name: "Легенда iMafia" },
      { year: 2025, name: "Чемпіон iMafia" },
    ],
  });

  it("puts titles and prize places newest first, each award at the end of its year, once", () => {
    expect(path.map((e) => (e.kind === "award" ? `${e.year} ${e.name}` : `${e.date} #${e.prize.place}`))).toEqual([
      "2026-01-16 #1",
      "2025 Чемпіон iMafia",
      "2025-12-23 #2",
      "2024 Легенда iMafia",
      "2024-05-05 #3",
    ]);
  });

  it("gives every event a unique key and its year", () => {
    expect(new Set(path.map((e) => e.key)).size).toBe(path.length);
    expect(path.map((e) => e.year)).toEqual([2026, 2025, 2025, 2024, 2024]);
  });

  it("handles a player with neither", () => {
    expect(tournamentPath({ prizes: [], awards: [] })).toEqual([]);
  });
});

describe("trophies", () => {
  it("keeps places 1–3 only, newest first", () => {
    const list = trophies({ prizes: [prize("2024-05-05", "0", 3), prize("2026-01-16", "3", 1), prize("2025-03-01", "1", 5)] });
    expect(list.map((p) => p.id)).toEqual(["3", "0"]);
  });

  it("gives every real profile's prize places a trophy", () => {
    for (const profile of Object.values(profiles as unknown as Record<string, ProfileRecord>)) {
      expect(trophies(profile).length).toBe(profile.prizes.filter((p) => p.place <= 3).length);
    }
  });
});

describe("totalGames", () => {
  it("adds the four roles up", () => {
    const roles = { don: { wins: 1, games: 2 }, mafia: { wins: 1, games: 3 }, civilian: { wins: 1, games: 4 }, sheriff: { wins: 0, games: 1 } };
    expect(totalGames({ roles })).toBe(10);
  });
});
