import { describe, expect, it } from "vitest";
import { podiumText } from "./podium";

describe("the team's place next to a personal one", () => {
  it("writes the Ukrainian ordinal as Ukrainian spelling does", () => {
    expect(podiumText.uk.teamAlso("X", 1)).toBe("команда «X» — 1-ше місце");
    expect(podiumText.uk.teamAlso("X", 2)).toBe("команда «X» — 2-ге місце");
    expect(podiumText.uk.teamAlso("X", 3)).toBe("команда «X» — 3-тє місце");
  });

  it("keeps the Russian one", () => {
    expect(podiumText.ru.teamAlso("X", 1)).toBe("команда «X» — 1-е место");
  });
});
