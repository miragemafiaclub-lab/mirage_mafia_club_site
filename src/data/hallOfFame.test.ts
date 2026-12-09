import { describe, expect, it } from "vitest";
import { hasNominationIcon } from "../components/nominationGlyphs";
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

  it("shares a place when the shown whole percentages are equal", () => {
    const tied = rankNomination(nomination("mvp"), true, [
      player("A", { mvp: 7, t30: 100 }),
      player("B", { mvp: 2, t30: 30 }),
      player("C", { mvp: 1, t30: 30 }),
    ]);
    // 7% and 6.67% are both shown as "7%": one shared place, the order kept.
    expect(tied.map((r) => [r.stats.nick, Math.round(r.value), r.place])).toEqual([
      ["A", 7, 1],
      ["B", 7, 1],
      ["C", 3, 3],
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

  it("says in every language that the tournament count includes the finals", () => {
    expect(hallOfFame.ru.nominations.t30.about).toMatch(/финал/);
    expect(hallOfFame.uk.nominations.t30.about).toMatch(/фінал/);
    expect(hallOfFame.en.nominations.t30.about).toMatch(/final/);
  });
});

describe("withFinals", () => {
  it("adds each final as a tournament, with its win, podium and nominations", async () => {
    const { withFinals } = await import("./hallOfFame");
    const base = { nick: "Walle", t30: 10, gold: 1, top3: 2, mvp: 0, citizen: 0, sheriff: 0, mafia: 0, don: 0 } as CareerStats;
    const [walle, other] = withFinals([base, { ...base, nick: "Other" }], [
      { name: "F1", players: 10, results: [{ nick: "walle", place: 1, awards: ["mvp", "mafia"] }] },
      { name: "F2", players: 10, results: [{ nick: "Walle", place: 7, awards: [] }] },
    ]);
    expect(walle).toMatchObject({ t30: 12, gold: 2, top3: 3, mvp: 1, mafia: 1 });
    expect(other).toEqual({ ...base, nick: "Other" });
  });
});

describe("careerStats", () => {
  it("gives the career to the club member, not to a guest who shares the nick", async () => {
    const { careerStats } = await import("./hallOfFame");
    const { findPlayer } = await import("./playerDirectory");
    // Two iMafia accounts are called «Гриб»: the member (1954) and a guest (958) with a page of their own.
    const member = findPlayer("grib")!;
    const guest = findPlayer("grib-958")!;
    expect(member.group).not.toBe("guest");
    expect(guest.group).toBe("guest");
    expect(careerStats(member)?.nick).toBe("Гриб");
    expect(careerStats(guest)).toBeUndefined();
  });
});

describe("nomination badges", () => {
  it("every nomination has an SVG badge: an award badge or its own glyph", () => {
    for (const n of NOMINATIONS) expect(Boolean(n.award) || hasNominationIcon(n.id), n.id).toBe(true);
  });
});
