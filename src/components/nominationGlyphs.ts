/** Line glyphs (24×24) for the Hall of Fame nominations without an award badge; drawn by NominationIcon. */
export const NOMINATION_GLYPHS: Record<string, string> = {
  gold: "M9 4l2 5M15 4l-2 5M12 9.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z",
  top3: "M4 18h16M9.5 18V9h5v9M4 18v-5h5.5M20 18v-6.5h-5.5",
  finals: "M7 20V5M7 5h10l-2 3.5 2 3.5H7",
  killed: "M12 18.5s-6-3.6-6-8A3.2 3.2 0 0 1 12 8.4a3.2 3.2 0 0 1 6 2.1c0 4.4-6 8-6 8ZM12 8.4l-1.5 3.5 2.5 1.5-1.5 3",
  t30: "M5 7h14v12H5zM5 10.5h14M9 5v3.5M15 5v3.5",
  games: "M7 6h7v11H7zM14 8.5l3.5 1-2.6 9.6-3-.8",
  gameWins: "M7 12.5l3 3 7-7",
  winrate: "M5 18h14M7 15l3.5-4 3 2.5L18 8M15 8h3v3",
  elo: "M13 4 7 13h4.5L10 20l7-9.5h-4.5L13 4Z",
  maxElo: "M4 18l5-8 3 4 2.5-3.5L19 18ZM15.5 5v4M13.5 7l2-2 2 2",
  years: "M8 5h8M8 19h8M9 5c0 4 6 5 6 7s-6 3-6 7M15 5c0 4-6 5-6 7s6 3 6 7",
  cities: "M3.5 13.5 20 6.5l-4 12-4.5-3.5-3 3v-4.5l7.5-6.5",
};

export function hasNominationIcon(id: string): boolean {
  return id in NOMINATION_GLYPHS;
}
