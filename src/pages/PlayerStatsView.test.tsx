import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { ClubPlayer } from "../data/playerDirectory";
import type { PlayerPlace, PlayerStats } from "../data/playerStats";
import PlayerStatsView from "./PlayerStatsView";

const player: ClubPlayer = { nick: "Добряк", group: "guest", slug: "dobryak", imafiaId: "1" };

const place = (leagueId: string, leagueName: string, seasonId = ""): PlayerPlace => ({
  leagueId,
  leagueName,
  seasonId,
  seasonName: "",
  month: null,
  year: null,
  place: 5,
  of: 40,
  counted: true,
  points: 10,
  avg: 1,
  games: 10,
  wins: 5,
  extraSum: 0,
  donWins: 0,
  sheriffWins: 0,
});

const stats: PlayerStats = {
  id: "1",
  places: [place("1", "Годовой рейтинг IMafia 2026", "9"), place("2", "For Fun"), place("3", "IMafia Ranking", "7")],
  monthly: [],
  mvpMonths: 0,
  profile: null,
  updatedAt: "2026-12-01T00:00:00Z",
};

describe("PlayerStatsView", () => {
  it("leaves out the monthly chart and the table of every rating", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PlayerStatsView stats={stats} player={player} />
      </MemoryRouter>,
    );
    expect(html).not.toContain("places-title");
    expect(html).not.toContain("chart-title");
    expect(html).not.toContain("/rating?league=");
  });
});
