import { describe, expect, it } from "vitest";
import { displayName, slugify, textLang } from "./translit";

describe("displayName", () => {
  it("keeps the name as written in Russian and Ukrainian", () => {
    expect(displayName("Дмитро Піддубний", "uk")).toBe("Дмитро Піддубний");
  });

  it("spells Russian names in English by the Russian rules", () => {
    expect(displayName("Евгений Гришин", "en")).toBe("Evgeniy Grishin");
  });

  it("spells Ukrainian names in English by the Ukrainian rules, apostrophes of every kind dropped", () => {
    expect(displayName("Дмитро Піддубний", "en")).toBe("Dmytro Piddubnyi");
    expect(displayName("Євген Галактіонов", "en")).toBe("Yevhen Halaktionov");
    expect(displayName("Єлизавета Ярова", "en")).toBe("Yelyzaveta Yarova");
    expect(displayName("Дар‘я Сорокіна", "en")).toBe("Daria Sorokina");
    expect(displayName("Дмитро Армянішин", "en")).toBe("Dmytro Armianishyn");
    expect(displayName("Згурський Їжакевич", "en")).toBe("Zghurskyi Yizhakevych");
  });

  it("leaves the slugs of nicks as they were", () => {
    expect(slugify("Січень!")).toBe("sichen");
    expect(slugify("Гриша")).toBe("grisha");
  });
});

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
