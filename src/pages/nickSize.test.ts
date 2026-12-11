import { describe, expect, it } from "vitest";
import { nickSize } from "./nickSize";

const cqi = (nick: string) => parseFloat(nickSize(nick));

describe("nickSize", () => {
  it("keeps short nicks at the full size", () => {
    expect(nickSize("Zolt")).toBe("14cqi");
    expect(nickSize("Joe Peck")).toBe("14cqi");
  });

  it("shrinks so the longest word fits on one line", () => {
    expect(cqi("Бесконечность")).toBeLessThan(14);
    expect(cqi("Donna_Warsaw")).toBeLessThan(14);
    expect(cqi("Бесконечность") * 13).toBeLessThanOrEqual(150.1);
  });

  it("shrinks a very long nick further", () => {
    const long = "ГигаЯльник и его молчаливый, но харизматичный спутник - МиниЯльник";
    expect(cqi(long)).toBeLessThan(cqi("Харизматичный"));
  });
});
