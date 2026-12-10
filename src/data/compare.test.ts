import { describe, expect, it } from "vitest";
import { betterSide, COMPARE_ROWS, compareValues, suggestedPairs } from "./compare";
import { playerByImafiaId } from "./playerDirectory";
import type { RatingRow, Season } from "./rating";
import type { PlayerStats } from "./playerStats";

const stats = (annualPlace: number, games: number, winRate: number | null): PlayerStats => ({
  id: "x",
  places: [{ leagueId: "140", leagueName: "Годовой рейтинг IMafia 2026", seasonId: "536", seasonName: "", month: null, year: null, place: annualPlace, of: 100, counted: true, points: 0, avg: 0, games, wins: 1, extraSum: 0, donWins: 0, sheriffWins: 0 }],
  monthly: [],
  mvpMonths: 0,
  profile: winRate === null ? null : ({ winRate, roles: { don: { wins: 1, games: 2 }, mafia: { wins: 0, games: 0 }, civilian: { wins: 0, games: 0 }, sheriff: { wins: 0, games: 0 } }, prizes: [], cups: 0 } as unknown as PlayerStats["profile"]),
  updatedAt: "",
});
const row = (id: string) => COMPARE_ROWS.find((r) => r.id === id)!;

describe("betterSide", () => {
  it("prefers the lower place and the higher count", () => {
    expect(betterSide(row("annual"), stats(3, 10, 50), stats(7, 20, 40))).toBe("a");
    expect(betterSide(row("games"), stats(3, 10, 50), stats(7, 20, 40))).toBe("b");
    expect(betterSide(row("winRate"), stats(3, 10, 50), stats(7, 20, 40))).toBe("a");
  });

  it("calls no winner on a tie or a missing value", () => {
    expect(betterSide(row("games"), stats(1, 10, 50), stats(2, 10, 50))).toBe(null);
    expect(betterSide(row("winRate"), stats(1, 10, null), stats(2, 10, 50))).toBe(null);
    expect(betterSide(row("mafia"), stats(1, 10, 50), stats(2, 10, 50))).toBe(null);
  });

  it("sets month places against each other only within the same month", () => {
    const monthPlace = (month: number, place: number) =>
      ({ leagueId: "106", leagueName: "Month Rating", seasonId: `m${month}`, seasonName: "", month, year: 2026, place, of: 30, counted: true, points: 0, avg: 0, games: 1, wins: 0, extraSum: 0, donWins: 0, sheriffWins: 0 }) as PlayerStats["places"][number];
    const withMonths = (...months: [number, number][]): PlayerStats => ({ ...stats(1, 1, 50), places: months.map(([m, p]) => monthPlace(m, p)) });
    // A played December (5th) and November (2nd); B only November (1st): B's November is not "better" than A's December.
    const a = withMonths([11, 5], [10, 2]);
    const b = withMonths([10, 1]);
    expect(compareValues(row("month"), a, b)).toEqual([5, null]);
    expect(betterSide(row("month"), a, b)).toBe(null);
    expect(betterSide(row("month"), b, a)).toBe(null);
    // Both in December: compared there.
    expect(betterSide(row("month"), a, withMonths([11, 3], [10, 9]))).toBe("b");
  });

  it("reads role win rates from the profile", () => {
    expect(row("don").value(stats(1, 1, 50))).toBe(50);
  });

  it("counts prize places as the player page does: podiums of 30+ tournaments and big finals, no series", () => {
    const prize = (name: string, place: number, players: number | null, type = "single") =>
      ({ date: "2025-01-01", id: name, name, type, level: "", place, players });
    const s = stats(1, 1, 50);
    s.profile!.prizes = [
      prize("Чемпионат Европы 2025", 1, 120),
      prize("IMAFIA FINAL 2025", 2, 12),
      prize("High Level Games 2025. Krakow. Series 7", 2, 10, "series"),
      prize("Капитанский стол", 3, 40),
      prize("Small Cup", 1, 16),
    ];
    expect(row("prizes").value(s)).toBe(2);
  });
});

describe("suggestedPairs", () => {
  const rowFor = (place: number, id: string) => ({ place, id, nick: id, counted: true }) as unknown as RatingRow;
  const season = (rows: RatingRow[], month: number | null = null): Season => ({
    id: "s",
    name: "",
    month,
    year: month === null ? null : 2026,
    games: 1,
    cutoff: null,
    mvp: [],
    rows,
    hasHistory: false,
  });
  const leagues = [
    { id: "140", name: "Годовой рейтинг IMafia 2026", seasons: [season([rowFor(1, "1243"), rowFor(2, "2768"), rowFor(3, "143")])] },
    { id: "106", name: "Month Rating", seasons: [season([rowFor(1, "5068"), rowFor(2, "143")], 9)] },
  ];
  const slug = (id: string) => playerByImafiaId(id)!.slug;
  const won = (id: string) => ({ profileUrl: `https://imafia.org/u/${id}` });

  it("offers the year's and the month's top two and the two leaders", () => {
    // The last two players of the month are the month's top two here: offered once.
    expect(suggestedPairs(leagues, { "2026-09": won("143"), "2026-10": won("5068") })).toEqual([
      { kind: "annual", a: slug("1243"), b: slug("2768") },
      { kind: "month", a: slug("5068"), b: slug("143") },
      { kind: "leaders", a: slug("1243"), b: slug("5068") },
    ]);
  });

  it("skips a player without a page (a shared guest account) instead of dropping the pair", () => {
    // 568 is iMafia's "Гость": no page on the site. The month's top two with pages are 5068 and 143.
    const withGuest = [
      leagues[0],
      { id: "106", name: "Month Rating", seasons: [season([rowFor(1, "568"), rowFor(2, "5068"), rowFor(3, "143")], 9)] },
    ];
    expect(playerByImafiaId("568")).toBeUndefined();
    expect(suggestedPairs(withGuest, {})).toEqual([
      { kind: "annual", a: slug("1243"), b: slug("2768") },
      { kind: "month", a: slug("5068"), b: slug("143") },
      { kind: "leaders", a: slug("1243"), b: slug("5068") },
    ]);
  });

  it("adds the last two different players of the month", () => {
    const winners = { "2026-08": won("143"), "2026-09": won("2768"), "2026-10": won("2768") };
    expect(suggestedPairs(leagues, winners).at(-1)).toEqual({ kind: "winners", a: slug("2768"), b: slug("143") });
  });
});
