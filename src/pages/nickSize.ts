/**
 * The nick's font size on the card (in cqi of the card): the longest word fits on one line, so «Бесконечность» never
 * breaks as «Бесконечно / сть», and a very long nick shrinks instead of running down the card.
 */
export function nickSize(nick: string): string {
  const words = nick.trim().split(/\s+/).map((w) => Array.from(w).length);
  const longest = Math.max(1, ...words);
  const total = Array.from(nick.trim()).length;
  const size = Math.min(14, 150 / longest, 14 * Math.sqrt(20 / Math.max(20, total)));
  return `${Number(size.toFixed(2))}cqi`;
}
