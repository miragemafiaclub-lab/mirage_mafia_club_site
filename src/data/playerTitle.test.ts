import { describe, expect, it } from "vitest";
import { playerTitle } from "./players";

describe("playerTitle", () => {
  it("shows named titles as they are and letter ranks with a word in front", () => {
    expect(playerTitle({ rank: "IMMORTAL" }, "ru")).toBe("IMMORTAL");
    expect(playerTitle({ rank: "S" }, "ru")).toBe("Ранг S");
    expect(playerTitle({ rank: "B" }, "en")).toBe("Rank B");
  });

  it("shows nothing when the rank is unknown", () => {
    expect(playerTitle({ rank: "" }, "ru")).toBeNull();
    expect(playerTitle({}, "en")).toBeNull();
  });
});
