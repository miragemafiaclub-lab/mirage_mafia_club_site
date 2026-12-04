/** Russian noun after a number: 1 игра, 3 игры, 5 игр, 21 игра, 12 игр. */
export function ruPlural(n: number, [one, few, many]: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/**
 * Ukrainian neuter ordinal in digits ("місце"): the ending's last syllable follows the last word of the
 * spelled-out number — 1-ше (перше), 2-ге, 3-тє, 5-те, 7-ме, 11-те, 21-ше, 40-ве (сорокове), 100-те, 1000-не.
 */
export function ukOrdinalNeuter(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  let ending: string;
  if (mod100 >= 10 && mod100 <= 19) ending = "те";
  else if (mod10 !== 0) ending = ["", "ше", "ге", "тє", "те", "те", "те", "ме", "ме", "те"][mod10];
  else if (mod100 === 40) ending = "ве";
  else if (mod100 !== 0) ending = "те";
  else ending = n % 1000 === 0 && n > 0 ? "не" : "те";
  return `${n}-${ending}`;
}
