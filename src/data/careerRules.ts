/**
 * Which tournaments count towards a member's career (Hall of Fame, career block, trophies):
 * every tournament of 30+ players, plus the big finals however small; never series or the Captain's Table.
 */
type Event = { name: string; players: number | null; type?: string };

/** Series stages and the Captain's Table never count, even when the series itself is big. */
const EXCLUDED = /series|серия|серии|капитан|captain/i;

/** Finals that count whatever their size. "Road to iMafia Final" is a qualifier, not the final. */
const FINALS = [
  /\bimafia\s+(?:ua\s+|usa\s+|swipeal\s+)?final\b/i,
  /grossmaster|grandmaster|гроссмейстер|грандмастер/i,
  /golden\s+dozen|золот\S*\s+дюжин/i,
  /^(?=.*\b(?:plm|pro\s+league|professional\s+league)\b)(?=.*(?:\bfinal\b|финал))(?!.*(?:semi|полу))/i,
];
const QUALIFIER = /road\s+to/i;

export const MIN_PLAYERS = 30;

export function isCountedFinal(name: string): boolean {
  return !QUALIFIER.test(name) && FINALS.some((pattern) => pattern.test(name));
}

export function countsForCareer(event: Event): boolean {
  if (event.type === "series" || EXCLUDED.test(event.name)) return false;
  return (event.players ?? 0) >= MIN_PLAYERS || isCountedFinal(event.name);
}
