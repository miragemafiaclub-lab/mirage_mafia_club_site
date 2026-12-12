// Pure helpers for scripts/sync-rating.mjs (tested in rating.test.mjs).
import { isPlaceholderGuest } from "./profiles.mjs";

/** Compact row for rating.json: [place, id, points, avg, extraSum, extraPlus, extraMinus, discipline, bestMoves, ci, wins, donWins, sheriffWins, firstKilled, games]. */
export const ROW_FIELDS = [
  "place", "id", "points", "avg", "extraSum", "extraPlus", "extraMinus", "discipline",
  "bestMoves", "ci", "wins", "donWins", "sheriffWins", "firstKilled", "games",
];

const pack = (row) => ROW_FIELDS.map((field) => row[field]);

/**
 * The season as stored, with `prev`: each player's place before the last change of this table,
 * so the site can show arrows. An unchanged table keeps the old `prev`; a changed one takes the old places.
 */
export function mergeSeason(fresh, old) {
  const rows = fresh.rows.map(pack);
  const nicks = Object.fromEntries(fresh.rows.map((row) => [row.id, row.nick]));
  const same = old && JSON.stringify(old.rows) === JSON.stringify(rows);
  const prev = same ? (old.prev ?? {}) : old ? Object.fromEntries(old.rows.map((row) => [row[1], row[0]])) : {};
  return {
    id: fresh.id,
    name: fresh.name,
    month: fresh.month,
    year: fresh.year,
    games: fresh.games,
    cutoff: fresh.cutoff ?? null,
    mvp: fresh.mvp,
    nicks,
    rows,
    prev,
  };
}

/** "2026-10" for a monthly season. */
export const monthKey = (season) => `${season.year}-${String(season.month + 1).padStart(2, "0")}`;

/**
 * Finished months whose winner is not recorded yet: the player in first place right now. iMafia's shared guest
 * accounts ("Гость1") are not players: the site drops them from the table (src/data/rating.ts), so the best real
 * player below one is the month's first place.
 */
export function newWinners(monthSeasons, recorded, now) {
  const currentMonth = now.getFullYear() * 12 + now.getMonth();
  return monthSeasons
    .filter((season) => season.month !== null && season.year * 12 + season.month < currentMonth)
    .filter((season) => !recorded[monthKey(season)])
    .flatMap((season) => {
      const first = season.rows.find((row) => !isPlaceholderGuest(season.nicks[row[1]] ?? ""));
      return first ? [{ key: monthKey(season), id: first[1], nick: season.nicks[first[1]] }] : [];
    });
}

/**
 * Records each new winner in `winners` (by month key) with what `load(winner)` returns. A winner whose
 * profile or photo cannot be read is left out, to be tried again on the next run: one bad avatar must not
 * stop the whole rating from being saved. Returns the winners that could not be recorded.
 */
export async function recordWinners(candidates, winners, load) {
  const failed = [];
  for (const winner of candidates) {
    try {
      winners[winner.key] = await load(winner);
    } catch (error) {
      failed.push({ ...winner, error });
    }
  }
  return failed;
}
