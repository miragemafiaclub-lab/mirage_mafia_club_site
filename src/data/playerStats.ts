import { isMonthOver, unpackSeason, type StoredRating } from "./rating";

type RoleStat = { wins: number; games: number };

/** One iMafia profile as kept by scripts/sync-profiles.mjs (all the player's games on iMafia, not only the club's). */
export type ProfileRecord = {
  fetchedAt: string;
  rank: string;
  winRate: number | null;
  roles: { don: RoleStat; mafia: RoleStat; civilian: RoleStat; sheriff: RoleStat };
  firstBlood: number | null;
  cups: number | null;
  awards: { year: number; name: string }[];
  tournaments: number;
  prizes: { date: string; id: string; name: string; type: string; level: string; place: number; players: number | null }[];
  avatar: string | null;
};

/** The player's line in one rating table. */
export type PlayerPlace = {
  leagueId: string;
  leagueName: string;
  seasonId: string;
  seasonName: string;
  month: number | null;
  year: number | null;
  place: number;
  /** Players in that table. */
  of: number;
  counted: boolean;
  points: number;
  avg: number;
  games: number;
  wins: number;
  extraSum: number;
  donWins: number;
  sheriffWins: number;
};

/** Everything a profile page shows about a player, computed at build time and shipped with that page only. */
export type PlayerStats = {
  id: string;
  /** Every table the player appears in, leagues in iMafia's order, newest season first. */
  places: PlayerPlace[];
  /** Month Rating, oldest month first: points and place each month the player played. */
  monthly: { year: number; month: number; points: number; place: number; games: number; counted: boolean }[];
  /** Months in which the player was the season's MVP (iMafia's first nominee). */
  mvpMonths: number;
  profile: ProfileRecord | null;
  updatedAt: string;
};

export const MONTH_LEAGUE = "Month Rating";

/** The player's line in the newest monthly rating they played in (counted or not; `counted` says which). */
export function latestMonthPlace(stats: PlayerStats | undefined, { countedOnly = false } = {}): PlayerPlace | undefined {
  return stats?.places.find(
    (p) => p.leagueName === MONTH_LEAGUE && p.month !== null && p.year !== null && (!countedOnly || p.counted),
  );
}

export function buildPlayerStats(rating: StoredRating, profiles: Record<string, ProfileRecord>, id: string): PlayerStats {
  const places: PlayerPlace[] = [];
  const monthly: PlayerStats["monthly"] = [];
  let mvpMonths = 0;

  for (const league of rating.leagues) {
    for (const stored of league.seasons) {
      const season = unpackSeason(stored);
      const row = season.rows.find((r) => r.id === id);
      // Only finished months: the month in progress can still change its MVP.
      if (league.name === MONTH_LEAGUE && season.mvp[0] === id && isMonthOver(season, rating.updatedAt)) mvpMonths += 1;
      if (!row) continue;
      places.push({
        leagueId: league.id,
        leagueName: league.name,
        seasonId: season.id,
        seasonName: season.name,
        month: season.month,
        year: season.year,
        place: row.place,
        of: season.rows.length,
        counted: row.counted,
        points: row.points,
        avg: row.avg,
        games: row.games,
        wins: row.wins,
        extraSum: row.extraSum,
        donWins: row.donWins,
        sheriffWins: row.sheriffWins,
      });
      if (league.name === MONTH_LEAGUE && season.month !== null && season.year !== null) {
        monthly.push({ year: season.year, month: season.month, points: row.points, place: row.place, games: row.games, counted: row.counted });
      }
    }
  }

  monthly.sort((a, b) => a.year * 12 + a.month - (b.year * 12 + b.month));
  const profile = profiles[id];
  return {
    id,
    places,
    monthly,
    mvpMonths,
    profile: profile ? { ...profile, awards: uniqueAwards(profile.awards) } : null,
    updatedAt: rating.updatedAt,
  };
}

/** iMafia's profile page lists some awards twice (same year, same name): keep the first of each, in order. */
export function uniqueAwards(awards: ProfileRecord["awards"]): ProfileRecord["awards"] {
  const seen = new Set<string>();
  return awards.filter((award) => {
    const key = `${award.year}|${award.name.trim()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export type Prize = ProfileRecord["prizes"][number];

/** One step on the "tournament path": a prize place (exact date) or an iMafia award (a year only). */
export type PathEvent =
  | { kind: "prize"; key: string; date: string; year: number; prize: Prize }
  | { kind: "award"; key: string; date: string; year: number; name: string };

const isPodium = (prize: Prize) => prize.place >= 1 && prize.place <= 3;
const byDateDesc = <T extends { date: string }>(a: T, b: T) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

/**
 * Titles and prize places, newest first. An award has only a year, and iMafia hands awards out once the
 * season is over, so it stands at the end of that year (after the year's last tournament).
 */
export function tournamentPath(profile: Pick<ProfileRecord, "prizes" | "awards">): PathEvent[] {
  const awards: PathEvent[] = uniqueAwards(profile.awards).map((award) => ({
    kind: "award",
    key: `award-${award.year}-${award.name.trim()}`,
    // "~" sorts after any day of December: the award comes after that year's tournaments.
    date: `${award.year}-12-31~`,
    year: award.year,
    name: award.name,
  }));
  const prizes: PathEvent[] = profile.prizes.filter(isPodium).map((prize, index) => ({
    kind: "prize",
    key: `prize-${prize.id}-${prize.place}-${index}`,
    date: prize.date,
    year: Number(prize.date.slice(0, 4)),
    prize,
  }));
  // Stable sort: on the same date iMafia's own order stays.
  return [...awards, ...prizes].sort(byDateDesc);
}

/** Every prize place 1–3 as a trophy for the cabinet, newest first. Other places (if iMafia ever sends any) are left out. */
export function trophies(profile: Pick<ProfileRecord, "prizes">): Prize[] {
  return profile.prizes.filter(isPodium).sort(byDateDesc);
}

/** All the player's games on iMafia: the four roles added up. */
export function totalGames(profile: Pick<ProfileRecord, "roles">): number {
  const { don, mafia, civilian, sheriff } = profile.roles;
  return don.games + mafia.games + civilian.games + sheriff.games;
}
