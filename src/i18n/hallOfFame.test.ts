import { describe, expect, it } from "vitest";
import { hallOfFame } from "./hallOfFame";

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
