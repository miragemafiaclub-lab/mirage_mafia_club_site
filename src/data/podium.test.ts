import { describe, expect, it } from "vitest";
import { imafiaIdFrom, podiumCards, podiumTotals, type PodiumResult, type PodiumTournament } from "./podium";

function tournament(title: string, end: string, results: Partial<PodiumResult>[]): PodiumTournament {
  return {
    source: "iMafia",
    title,
    url: `https://imafia.org/tournament/${title}`,
    start: end,
    end,
    location: "Warsaw",
    format: results.some((result) => result.team) ? "team" : "single",
    players: 10,
    results: results.map((result) => ({
      nick: "x",
      group: "ЧК",
      place: 10,
      team: null,
      profileUrl: null,
      ...result,
    })),
  };
}

describe("podiumCards", () => {
  it("keeps only places 1-3 and drops tournaments without one", () => {
    const cards = podiumCards([
      tournament("a", "2026-11-20", [
        { nick: "Second", place: 2 },
        { nick: "Fourth", place: 4 },
        { nick: "First", place: 1 },
      ]),
      tournament("b", "2026-11-21", [{ nick: "Ninth", place: 9 }]),
    ]);
    expect(cards).toHaveLength(1);
    expect(cards[0].rows.map((row) => row.nick)).toEqual(["First", "Second"]);
  });

  it("counts a team prize when the personal place is outside the top three", () => {
    const [card] = podiumCards([
      tournament("t", "2026-11-20", [{ nick: "Mayor", place: 7, team: { name: "Brave", place: 1 } }]),
    ]);
    expect(card.rows[0]).toMatchObject({ medal: 1, personal: null, team: { name: "Brave", place: 1 } });
  });

  it("uses the personal place as the medal and keeps the team prize as a note", () => {
    const [card] = podiumCards([
      tournament("t", "2026-11-20", [{ nick: "Mayor", place: 3, team: { name: "Brave", place: 1 } }]),
    ]);
    expect(card.rows[0]).toMatchObject({ medal: 3, personal: 3, team: { place: 1 } });
  });

  it("ignores a team outside the top three", () => {
    const [card] = podiumCards([
      tournament("t", "2026-11-20", [{ nick: "A", place: 2, team: { name: "Slow", place: 5 } }]),
    ]);
    expect(card.rows[0].team).toBeNull();
  });

  it("puts the latest tournament first and keeps the order of same-day ones", () => {
    const cards = podiumCards([
      tournament("old", "2026-11-18", [{ place: 1 }]),
      tournament("new-1", "2026-11-29", [{ place: 1 }]),
      tournament("new-2", "2026-11-29", [{ place: 2 }]),
    ]);
    expect(cards.map((card) => card.tournament.title)).toEqual(["new-1", "new-2", "old"]);
  });
});

describe("podiumTotals", () => {
  it("counts tournaments and one medal per row", () => {
    const cards = podiumCards([
      tournament("a", "2026-11-20", [{ place: 1 }, { place: 2 }, { place: 3 }, { place: 4 }]),
      tournament("b", "2026-11-21", [{ place: 1 }, { place: 9, team: { name: "T", place: 3 } }]),
      tournament("c", "2026-11-22", [{ place: 5 }]),
    ]);
    expect(podiumTotals(cards)).toEqual({ tournaments: 2, gold: 2, silver: 1, bronze: 2 });
  });

  it("is all zeros with no cards", () => {
    expect(podiumTotals([])).toEqual({ tournaments: 0, gold: 0, silver: 0, bronze: 0 });
  });
});

describe("imafiaIdFrom", () => {
  it("reads the id from an iMafia profile link", () => {
    expect(imafiaIdFrom("https://imafia.org/u/911")).toBe("911");
    expect(imafiaIdFrom("https://mafgame.org/users/5")).toBeUndefined();
    expect(imafiaIdFrom(null)).toBeUndefined();
  });
});
