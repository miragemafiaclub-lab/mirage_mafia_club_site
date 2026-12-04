import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// public/404.html is what Vercel serves for any unknown address, /ua/… and /en/… included: no React there.
const html = readFileSync(new URL("../public/404.html", import.meta.url), "utf8");

describe("the static 404 page", () => {
  it("leads back to the home page of every language", () => {
    for (const home of ["/", "/ua", "/en"]) expect(html, home).toContain(`href="${home}"`);
  });

  it("speaks Ukrainian to visitors of /ua", () => {
    expect(html).toContain('lang="uk"');
    expect(html).toContain("Цієї сторінки немає за столом");
  });
});
