import { describe, expect, it } from "vitest";
import { unpackSeason, type StoredSeason } from "./rating";

const row = (place: number, id: string) => [place, id, 10, 2, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 5];

describe("unpackSeason", () => {
  it("leaves iMafia's shared guest accounts out and moves the players below them up", () => {
    const stored: StoredSeason = {
      id: "s",
      name: "s",
      month: 12,
      year: 2026,
      games: 10,
      cutoff: null,
      mvp: [],
      nicks: { "1": "Walle", "2": "Гость", "3": "Лоску", "4": "Гость1", "5": "Мёд" },
      rows: [row(1, "1"), row(2, "2"), row(3, "3"), row(4, "4"), row(5, "5")],
      prev: { "1": 2, "2": 1, "3": 3, "5": 4 },
    };
    const rows = unpackSeason(stored).rows;
    expect(rows.map((r) => [r.nick, r.place, r.prevPlace])).toEqual([
      ["Walle", 1, 1],
      ["Лоску", 2, 2],
      ["Мёд", 3, 3],
    ]);
  });
});
