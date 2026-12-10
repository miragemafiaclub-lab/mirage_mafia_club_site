import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ClubPlayer } from "../data/playerDirectory";
import type { ProfileRecord } from "../data/playerStats";
import PlayerCard from "./PlayerCard";

const player: ClubPlayer = { nick: "Добряк", group: "guest", slug: "dobryak", imafiaId: "1" };
const none = { wins: 0, games: 0 };
const profile = (extra: Partial<ProfileRecord> = {}): ProfileRecord => ({
  fetchedAt: "2026-11-20T00:00:00Z",
  rank: "",
  winRate: null,
  roles: { don: none, mafia: none, civilian: none, sheriff: none },
  firstBlood: null,
  cups: null,
  awards: [],
  tournaments: 0,
  prizes: [],
  avatar: null,
  ...extra,
});

describe("PlayerCard", () => {
  it("does not credit iMafia when the profile put nothing on the card", () => {
    const html = renderToStaticMarkup(<PlayerCard player={player} profile={profile()} />);
    expect(html).not.toContain("pcard__source");
  });

  it("credits iMafia under its numbers", () => {
    const html = renderToStaticMarkup(<PlayerCard player={player} profile={profile({ rank: "B", winRate: 52.4 })} />);
    expect(html).toContain("pcard__source");
  });

  it("gives the photo the whole width when iMafia has a rank but no win rate (the rank is not on the card)", () => {
    const html = renderToStaticMarkup(<PlayerCard player={player} profile={profile({ rank: "C" })} />);
    expect(html).toContain("pcard__top is-plain");
    expect(html).not.toContain("pcard__overall");
    expect(html).not.toContain("pcard__source");
  });
});
