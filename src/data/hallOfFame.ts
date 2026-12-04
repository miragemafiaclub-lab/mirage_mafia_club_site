import finalsData from "./finals.json";
import data from "./hallOfFame.json";
import type { Award } from "./podium";
import { CLUB_PLAYERS, nickKey, type ClubPlayer } from "./playerDirectory";

/** One club member's career numbers (markery.online export, see hallOfFame.json `source`). */
export type CareerStats = (typeof data.players)[number];
type StatKey = Exclude<keyof CareerStats, "nick">;

export type NominationGroup = "tournaments" | "games" | "rating";
export const NOMINATION_GROUPS: NominationGroup[] = ["tournaments", "games", "rating"];

/**
 * A ranked list: `key` is the number that ranks, `side` the number shown beside it.
 * `minGames` keeps out players with too few games for a rate to mean much; `digits` is for decimals.
 */
export type Nomination = {
  id: string;
  group: NominationGroup;
  key: StatKey;
  side: StatKey;
  icon: string;
  /** Drawn as the podium's nomination badge instead of the emoji. */
  award?: Award;
  minGames?: number;
  digits?: number;
};

export const NOMINATIONS: Nomination[] = [
  { id: "mvp", group: "tournaments", key: "mvp", side: "t30", icon: "🏆", award: "mvp" },
  { id: "gold", group: "tournaments", key: "gold", side: "t30", icon: "🥇" },
  { id: "top3", group: "tournaments", key: "top3", side: "t30", icon: "🏅" },
  { id: "finals", group: "tournaments", key: "finals", side: "t30", icon: "🎯" },
  { id: "citizen", group: "tournaments", key: "citizen", side: "t30", icon: "❤️", award: "citizen" },
  { id: "sheriff", group: "tournaments", key: "sheriff", side: "t30", icon: "⭐", award: "sheriff" },
  { id: "mafia", group: "tournaments", key: "mafia", side: "t30", icon: "🔫", award: "mafia" },
  { id: "don", group: "tournaments", key: "don", side: "t30", icon: "🎩", award: "don" },
  { id: "killed", group: "tournaments", key: "killed", side: "t30", icon: "💔" },
  { id: "t30", group: "games", key: "t30", side: "years", icon: "🗓️" },
  { id: "games", group: "games", key: "games", side: "t30", icon: "🃏" },
  { id: "gameWins", group: "games", key: "gameWins", side: "games", icon: "✌️" },
  { id: "winrate", group: "games", key: "winrate", side: "games", icon: "📈", minGames: 300, digits: 1 },
  { id: "wrMafia", group: "games", key: "wrMafia", side: "games", icon: "🔫", award: "mafia", minGames: 300, digits: 1 },
  { id: "wrDon", group: "games", key: "wrDon", side: "games", icon: "🎩", award: "don", minGames: 300, digits: 1 },
  { id: "wrSheriff", group: "games", key: "wrSheriff", side: "games", icon: "⭐", award: "sheriff", minGames: 300, digits: 1 },
  { id: "elo", group: "rating", key: "elo", side: "t30", icon: "⚡" },
  { id: "maxElo", group: "rating", key: "maxElo", side: "t30", icon: "🚀" },
  { id: "years", group: "rating", key: "years", side: "t30", icon: "⏳", digits: 1 },
  { id: "cities", group: "rating", key: "cities", side: "t30", icon: "✈️" },
];

/** For the "% of tournaments" view: only players with at least this many 30+ tournaments. */
export const MIN_TOURNAMENTS_FOR_SHARE = 20;

export type HallRow = {
  stats: CareerStats;
  player?: ClubPlayer;
  /** Shared places for ties: 1, 2, 2, 4. */
  place: number;
  /** The ranked number: the count, or the percentage of 30+ tournaments in the share view. */
  value: number;
};

const BY_NICK = new Map(CLUB_PLAYERS.filter((p) => p.group !== "guest").map((p) => [nickKey(p.nick), p]));
export type FinalResult = { nick: string; place: number; awards: string[] };
export type Final = { name: string; players: number; results: FinalResult[] };

const AWARD_KEYS = ["mvp", "citizen", "sheriff", "mafia", "don"] as const;

/**
 * The markery export counts only tournaments of 30+ players; the big finals (10–12 players) come on top from
 * finals.json: each final adds a tournament, a win or a top-3 by place, and the nominations won there.
 * Members missing from the export are left out: one final is not a career.
 */
export function withFinals(players: CareerStats[], finals: Final[]): CareerStats[] {
  const results = new Map<string, FinalResult[]>();
  for (const final of finals)
    for (const result of final.results) results.set(nickKey(result.nick), [...(results.get(nickKey(result.nick)) ?? []), result]);
  return players.map((player) => {
    const own = results.get(nickKey(player.nick));
    if (!own) return player;
    const added = { ...player, t30: player.t30 + own.length };
    for (const result of own) {
      if (result.place === 1) added.gold += 1;
      if (result.place <= 3) added.top3 += 1;
      for (const award of AWARD_KEYS) if (result.awards.includes(award)) added[award] += 1;
    }
    return added;
  });
}

/** Every member's career: the export plus the big finals. */
export const CAREERS: CareerStats[] = withFinals(data.players, finalsData.finals);

const CAREER_BY_NICK = new Map(CAREERS.map((s) => [nickKey(s.nick), s]));

/**
 * A club member's career across federations (iMafia, MafGame and others), if the export has them.
 * Guests never get one: a guest's iMafia account can share a member's nick (two «Гриб»).
 */
export function careerStats(player: Pick<ClubPlayer, "nick" | "group">): CareerStats | undefined {
  return player.group === "guest" ? undefined : CAREER_BY_NICK.get(nickKey(player.nick));
}

/** Rank club members for a nomination. `share` ranks tournament awards per 30+ tournament instead of the total. */
export function rankNomination(nomination: Nomination, share = false, players: CareerStats[] = CAREERS): HallRow[] {
  const perTournament = share && nomination.group === "tournaments";
  const rows = players
    .filter((s) => !nomination.minGames || s.games >= nomination.minGames)
    .filter((s) => !perTournament || s.t30 >= MIN_TOURNAMENTS_FOR_SHARE)
    .map((stats) => ({ stats, value: perTournament ? (stats[nomination.key] / stats.t30) * 100 : stats[nomination.key] }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value || b.stats[nomination.side] - a.stats[nomination.side]);
  // Ties as the page shows them: the share is printed as a whole percentage, so 6.7% and 7.1% share "7%".
  const shown = (value: number) => (perTournament ? Math.round(value) : value);
  let place = 1;
  return rows.map((row, i) => {
    if (i > 0 && shown(row.value) !== shown(rows[i - 1].value)) place = i + 1;
    return { ...row, place, player: BY_NICK.get(nickKey(row.stats.nick)) };
  });
}

/** The big finals a member won, e.g. ["iMafia Final 2023", "iMafia Final 2024"], oldest first. */
export function finalWins(nick: string, finals: Final[] = finalsData.finals): string[] {
  return finals.filter((f) => f.results.some((r) => r.place === 1 && nickKey(r.nick) === nickKey(nick))).map((f) => f.name);
}
