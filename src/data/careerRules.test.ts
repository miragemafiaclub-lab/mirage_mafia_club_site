import { describe, expect, it } from "vitest";
import { countsForCareer } from "./careerRules";

const counts = (name: string, players = 10, type = "single") => countsForCareer({ name, players, type });

describe("countsForCareer", () => {
  it("counts tournaments of 30+ players", () => {
    expect(counts("Mirage Mafia Open 2025", 84)).toBe(true);
    expect(counts("Чемпіонат Європи 2026", 90)).toBe(true);
    expect(counts("Some Cup", 29)).toBe(false);
  });

  it("counts the big finals whatever their size", () => {
    for (const name of ["iMafia Final 2023", "IMAFIA FINAL 2025", "iMafia Final UA 2025", "IMAFIA USA FINAL 2025", "iMafia Swipeal Final 2025", "Grossmasters 2025", "Золотая дюжина 2024", "PLM 2025 Final"])
      expect(counts(name), name).toBe(true);
  });

  it("leaves out qualifiers, semifinals, series and the Captain's Table", () => {
    expect(counts("Road to iMafia Final Online 2025. 1 season")).toBe(false);
    expect(counts("PLM EU 2025. Semifinal. Warsaw", 20)).toBe(false);
    expect(counts("Professional League of Mafia 2025", 30, "series")).toBe(false);
    expect(counts("Mirage Players Series FINAL", 11, "series")).toBe(false);
    expect(counts("Капитанский стол, Варшава", 40)).toBe(false);
    expect(counts("FINAL. Капитанский стол (3rd season)", 11)).toBe(false);
  });
});
