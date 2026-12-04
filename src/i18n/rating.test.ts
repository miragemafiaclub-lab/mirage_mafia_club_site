import { describe, expect, it } from "vitest";
import { rating } from "./rating";

describe("the cutoff line", () => {
  it("agrees the noun with the number in Russian (меньше 1 игры, 3 игр, 21 игры)", () => {
    expect(rating.ru.cutoff(1, 30)).toBe("Ниже — меньше 1 игры (30% игр сезона): вне зачёта");
    expect(rating.ru.cutoff(21, 30)).toBe("Ниже — меньше 21 игры (30% игр сезона): вне зачёта");
    expect(rating.ru.cutoff(11, 30)).toBe("Ниже — меньше 11 игр (30% игр сезона): вне зачёта");
    expect(rating.ru.cutoff(3, 30)).toBe("Ниже — меньше 3 игр (30% игр сезона): вне зачёта");
  });

  it("says 'game' for one in English", () => {
    expect(rating.en.cutoff(1, 30)).toBe("Below: fewer than 1 game (30% of the season's games), not counted");
    expect(rating.en.cutoff(3, 30)).toBe("Below: fewer than 3 games (30% of the season's games), not counted");
  });
});

describe("the found-yourself line in Ukrainian", () => {
  it("writes the ordinal as Ukrainian spelling does (1-ше, 2-ге, 3-тє, 5-те, 7-ме, 11-те, 21-ше, 40-ве)", () => {
    expect(rating.uk.find.found("Нік", 1, true)).toBe("Нік: 1-ше місце.");
    expect(rating.uk.find.found("Нік", 2, true)).toBe("Нік: 2-ге місце.");
    expect(rating.uk.find.found("Нік", 3, true)).toBe("Нік: 3-тє місце.");
    expect(rating.uk.find.found("Нік", 5, true)).toBe("Нік: 5-те місце.");
    expect(rating.uk.find.found("Нік", 7, false)).toBe("Нік: 7-ме місце (поза заліком).");
    expect(rating.uk.find.found("Нік", 11, true)).toBe("Нік: 11-те місце.");
    expect(rating.uk.find.found("Нік", 21, true)).toBe("Нік: 21-ше місце.");
    expect(rating.uk.find.found("Нік", 40, true)).toBe("Нік: 40-ве місце.");
    expect(rating.uk.find.found("Нік", 100, true)).toBe("Нік: 100-те місце.");
  });
});
