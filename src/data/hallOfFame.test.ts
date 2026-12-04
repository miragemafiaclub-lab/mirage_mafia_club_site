import { describe, expect, it } from "vitest";
import { MIN_TOURNAMENTS_FOR_SHARE, NOMINATIONS, rankNomination, type CareerStats } from "./hallOfFame";
import { hallOfFame } from "../i18n/hallOfFame";

const nomination = (id: string) => NOMINATIONS.find((n) => n.id === id)!;
const player = (nick: string, stats: Partial<CareerStats>): CareerStats =>
  ({ nick, games: 500, t30: 50, mvp: 0, winrate: 50, years: 1, ...stats }) as CareerStats;

describe("rankNomination", () => {
  it("ranks by the count, shares places for ties and leaves out players with none", () => {
    const rows = rankNomination(nomination("mvp"), false, [
      player("A", { mvp: 3 }),
      player("B", { mvp: 5 }),
      player("C", { mvp: 3 }),
      player("D", { mvp: 0 }),
    ]);
    expect(rows.map((r) => [r.stats.nick, r.place])).toEqual([
      ["B", 1],
      ["A", 2],
      ["C", 2],
    ]);
  });

  it("ranks awards per 30+ tournament, only for players with enough of them", () => {
    const rows = rankNomination(nomination("mvp"), true, [
      player("Many", { mvp: 10, t30: 100 }),
      player("Sharp", { mvp: 6, t30: 30 }),
      player("Few", { mvp: 2, t30: MIN_TOURNAMENTS_FOR_SHARE - 1 }),
    ]);
    expect(rows.map((r) => [r.stats.nick, r.value])).toEqual([
      ["Sharp", 20],
      ["Many", 10],
    ]);
  });

  it("keeps rates to players with enough games", () => {
    const rows = rankNomination(nomination("winrate"), false, [player("Lucky", { winrate: 70, games: 50 }), player("Steady", { winrate: 54 })]);
    expect(rows.map((r) => r.stats.nick)).toEqual(["Steady"]);
  });

  it("finds every member of the export on the site", () => {
    const rows = rankNomination(nomination("games"));
    expect(rows.length).toBeGreaterThan(40);
    expect(rows.filter((r) => !r.player).map((r) => r.stats.nick)).toEqual([]);
  });

  it("has words for every nomination in both languages", () => {
    for (const n of NOMINATIONS) {
      expect(hallOfFame.ru.nominations[n.id]?.name).toBeTruthy();
      expect(hallOfFame.en.nominations[n.id]?.name).toBeTruthy();
    }
  });
});
