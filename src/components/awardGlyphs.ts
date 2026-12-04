import type { Award } from "../data/podium";

/**
 * Nomination badges, after the signs the club uses in its Telegram posts: a coloured disc with a 24×24 glyph.
 * Plain path strings, so the site (AwardIcon) and the story card's canvas draw the same badge.
 */
export const AWARD_GLYPHS: Record<Award, { bg: string; fg: string; d: string; filled?: boolean }> = {
  mvp: {
    bg: "#f5b400",
    fg: "#3a2400",
    d: "M8 4h8v3a4 4 0 0 1-8 0V4Zm0 1H5.5a2.5 2.5 0 0 0 2.6 3M16 5h2.5a2.5 2.5 0 0 1-2.6 3M12 11v3m-3 3h6m-5-3h4l.5 3h-5l.5-3Z",
  },
  citizen: {
    bg: "#e5484d",
    fg: "#fff",
    d: "M12 18.5s-6-3.6-6-8A3.2 3.2 0 0 1 12 8.4a3.2 3.2 0 0 1 6 2.1c0 4.4-6 8-6 8Z",
    filled: true,
  },
  sheriff: {
    bg: "#f5c518",
    fg: "#3a2a00",
    d: "m12 5 1.9 4.3 4.6.4-3.5 3 1.1 4.6L12 14.9l-4.1 2.4 1.1-4.6-3.5-3 4.6-.4L12 5Z",
    filled: true,
  },
  mafia: { bg: "#2b2b2b", fg: "#fff", d: "M5 9h13v3h-6l-1 2.5H8.5L9 12H5V9Zm13 0h1.5M9 12l-1.5 5h-2l1-5" },
  don: {
    bg: "#2b2b2b",
    fg: "#fff",
    d: "M4.5 15c2 1.3 13 1.3 15 0M8 14.6 8.8 8c.2-1.2 2-1.6 3.2-.6 1.2-1 3-.6 3.2.6l.8 6.6M8.3 12.5c2.3.7 5.1.7 7.4 0",
  },
};

/** Dark badges (mafia, don) get a thin light ring so they show on a dark background. */
export const isDarkGlyph = (award: Award) => AWARD_GLYPHS[award].bg === "#2b2b2b";
