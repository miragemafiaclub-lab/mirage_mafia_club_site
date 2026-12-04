/**
 * Badges for the Hall of Fame nominations that have no award badge (wins, finals, games, ELO…): the same
 * 24×24 disc as AwardIcon, dark with an orange line glyph, so the page uses one icon set instead of emoji.
 */
import { NOMINATION_GLYPHS as GLYPHS } from "./nominationGlyphs";

export default function NominationIcon({ id, size = 36, className }: { id: string; size?: number; className?: string }) {
  const d = GLYPHS[id];
  if (!d) return null;
  return (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <circle cx="12" cy="12" r="11.5" fill="#24170f" stroke="rgba(242,96,12,0.55)" strokeWidth="0.8" />
      <path d={d} fill="none" stroke="#f2600c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
