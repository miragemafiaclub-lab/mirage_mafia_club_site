import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseImafiaAwards, parseMafgameAwards } from "./awards.mjs";

const nominations = readFileSync(new URL("../__fixtures__/tournaments/imafia-nominations.html", import.meta.url), "utf8");

describe("parseImafiaAwards", () => {
  it("gives each nomination to its first-listed player, skipping the ones the site doesn't show", () => {
    const won = parseImafiaAwards(nominations);
    expect(Object.fromEntries(won)).toEqual({
      2330: ["mvp", "citizen"],
      1484: ["sheriff", "mafia"],
      3917: ["don"],
    });
  });

  it("reads Russian labels too, and nothing from a page without the table", () => {
    const ru = nominations.replace('Кращий "Мирний"', "Лучший «Мирный»").replace("Номінація", "Номинация");
    expect(parseImafiaAwards(ru).get("2330")).toEqual(["mvp", "citizen"]);
    expect(parseImafiaAwards("<html></html>").size).toBe(0);
  });
});

describe("parseMafgameAwards", () => {
  it("takes the first of each top three from the stats", () => {
    const won = parseMafgameAwards({
      mvp_1_user_id: 201,
      mvp_2_user_id: 1398,
      mv_red_1_user_id: 201,
      mv_sheriff_1_user_id: 709,
      mv_black_1_user_id: 1333,
      mv_don_1_user_id: 480,
      most_killed_user_id: 650,
    });
    expect(Object.fromEntries(won)).toEqual({ 201: ["mvp", "citizen"], 709: ["sheriff"], 1333: ["mafia"], 480: ["don"] });
  });

  it("is empty before the organiser closes the tournament", () => {
    expect(parseMafgameAwards(null).size).toBe(0);
    expect(parseMafgameAwards({ mvp_1_user_id: null }).size).toBe(0);
  });
});
