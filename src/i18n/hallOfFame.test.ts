import { describe, expect, it } from "vitest";
import { hallOfFame, unitFor } from "./hallOfFame";

describe("years in mafia next to the 30+ tournaments", () => {
  // The page always prints the years with one decimal ("5,3", "2,0"): after a fraction the noun is genitive singular.
  it("says «года» after a fraction in Russian, not «лет»", () => {
    expect(hallOfFame.ru.yearsInMafia("5,3")).toBe("года в мафии");
    expect(hallOfFame.ru.yearsInMafia("2,0")).toBe("года в мафии");
  });

  it("says «року» after a fraction in Ukrainian, not «років»", () => {
    expect(hallOfFame.uk.yearsInMafia("5,3")).toBe("року в мафії");
    expect(hallOfFame.uk.yearsInMafia("1,0")).toBe("року в мафії");
  });

  it("agrees with a whole number", () => {
    expect(hallOfFame.ru.yearsInMafia("1")).toBe("год в мафии");
    expect(hallOfFame.ru.yearsInMafia("3")).toBe("года в мафии");
    expect(hallOfFame.ru.yearsInMafia("5")).toBe("лет в мафии");
    expect(hallOfFame.uk.yearsInMafia("21")).toBe("рік у мафії");
    expect(hallOfFame.uk.yearsInMafia("2")).toBe("роки в мафії");
    expect(hallOfFame.uk.yearsInMafia("5")).toBe("років у мафії");
  });
});

describe("unitFor", () => {
  const wins = hallOfFame.ru.nominations.gold.unit;
  it("agrees the unit with the number in every language", () => {
    expect([1, 2, 5, 11, 21].map((n) => unitFor(wins, n, "ru"))).toEqual(["победа", "победы", "побед", "побед", "победа"]);
    expect([1, 3, 21].map((n) => unitFor(hallOfFame.uk.nominations.top3.unit, n, "uk"))).toEqual(["раз", "рази", "раз"]);
    expect([1, 2].map((n) => unitFor(hallOfFame.en.nominations.gold.unit, n, "en"))).toEqual(["win", "wins"]);
  });
  it("uses the fraction form for numbers shown with decimals, and leaves fixed units alone", () => {
    expect(unitFor(hallOfFame.ru.nominations.years.unit, 12, "ru", true)).toBe("года");
    // Ukrainian: genitive singular after a fraction («5,3 року»), as in yearsInMafia.
    expect(unitFor(hallOfFame.uk.nominations.years.unit, 5.3, "uk", true)).toBe("року");
    expect(unitFor(hallOfFame.en.nominations.years.unit, 5.3, "en", true)).toBe("years");
    expect(unitFor(hallOfFame.ru.nominations.mvp.unit, 5, "ru")).toBe("MVP");
  });
});
