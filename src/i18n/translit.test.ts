import { describe, expect, it } from "vitest";
import { textLang } from "./translit";

describe("textLang", () => {
  it("marks Russian text as Russian and Latin text as the page's own", () => {
    expect(textLang("Логика")).toBe("ru");
    expect(textLang("Мёд")).toBe("ru");
    expect(textLang("Mr. Waggi")).toBeUndefined();
  });

  it("marks text with Ukrainian-only letters as Ukrainian, not Russian", () => {
    expect(textLang("Космічна")).toBe("uk");
    expect(textLang("Чемпіонат Європи 2023")).toBe("uk");
    expect(textLang("Ґанок")).toBe("uk");
    expect(textLang("Їжак")).toBe("uk");
  });
});
