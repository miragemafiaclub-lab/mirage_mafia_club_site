// Tournament nominations (MVP, best citizen, sheriff, mafia, don) for the podium, from iMafia and MafGame.
// Only the winner of each nomination counts: the first name listed.
import { stripTags } from "./sources.mjs";

/** The awards the site shows, in display order. */
export const AWARDS = ["mvp", "citizen", "sheriff", "mafia", "don"];

// iMafia writes the nominations in Ukrainian (sometimes Russian); quotes vary.
const IMAFIA_NAMES = [
  [/^MVP$/i, "mvp"],
  [/^(Кращий|Лучший)\s*["«]?(Мирний|Мирный)/i, "citizen"],
  [/^(Кращий|Лучший)\s*["«]?Шериф/i, "sheriff"],
  [/^(Кращий|Лучший)\s*["«]?(Мафія|Мафия)/i, "mafia"],
  [/^(Кращий|Лучший)\s*["«]?Дон/i, "don"],
];

/**
 * The nominations table of an iMafia tournament page: a map from the winner's iMafia id to their awards.
 * Rows the site doesn't show (team players, most killed) are skipped; no table gives an empty map.
 */
export function parseImafiaAwards(html) {
  const head = html.search(/<th[^>]*>\s*(Номінація|Номинация)\s*<\/th>/);
  const won = new Map();
  if (head === -1) return won;
  const table = html.slice(head, html.indexOf("</table>", head));
  for (const row of table.matchAll(/<tr>(.*?)<\/tr>/gs)) {
    const cells = [...row[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((cell) => cell[1]);
    if (cells.length < 2) continue;
    const label = stripTags(cells[0]).trim();
    const award = IMAFIA_NAMES.find(([pattern]) => pattern.test(label))?.[1];
    const winner = cells[1].match(/href="\/u\/(\d+)"/)?.[1];
    if (award && winner) won.set(winner, [...(won.get(winner) ?? []), award]);
  }
  return won;
}

// MafGame keeps the nominations in the tournament's `stats`: the first of each top three.
const MAFGAME_KEYS = {
  mvp: "mvp_1_user_id",
  citizen: "mv_red_1_user_id",
  sheriff: "mv_sheriff_1_user_id",
  mafia: "mv_black_1_user_id",
  don: "mv_don_1_user_id",
};

/** A map from the winner's MafGame user id to their awards; no stats (not closed yet) gives an empty map. */
export function parseMafgameAwards(stats) {
  const won = new Map();
  if (!stats || typeof stats !== "object") return won;
  for (const award of AWARDS) {
    const winner = stats[MAFGAME_KEYS[award]];
    if (winner === null || winner === undefined) continue;
    won.set(winner, [...(won.get(winner) ?? []), award]);
  }
  return won;
}
