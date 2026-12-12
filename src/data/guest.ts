/** iMafia's placeholder accounts for one-off visitors ("Гость", "Гость1", "Гость 2.1"): no page, no place in tables. */
export const isPlaceholderGuest = (nick: string) => /^(гость|guest)\s*(\d+([.,]\d+)*)?$/i.test(nick.trim());
