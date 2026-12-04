import type { Award } from "../data/podium";
import { AWARD_GLYPHS, isDarkGlyph } from "./awardGlyphs";

/** A nomination badge; dark ones (mafia, don) get a thin ring so they show on the dark site. */
export default function AwardIcon({ award, size = 20, className = "podium-award__icon" }: { award: Award; size?: number; className?: string }) {
  const icon = AWARD_GLYPHS[award];
  return (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <circle cx="12" cy="12" r="11.5" fill={icon.bg} stroke={isDarkGlyph(award) ? "rgba(255,255,255,0.28)" : "none"} />
      <g fill="none" stroke={icon.fg} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={icon.d} fill={icon.filled ? icon.fg : undefined} />
      </g>
    </svg>
  );
}
