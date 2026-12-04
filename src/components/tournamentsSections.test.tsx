import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import LangProvider from "../i18n/LangProvider";
import type { Lang } from "../i18n/lang";
import { PODIUM_TOURNAMENTS, podiumCards } from "../data/podium";
import Podium from "./Podium";
import Winners from "./Winners";

function render(node: ReactNode, lang: Lang) {
  return renderToString(
    <MemoryRouter>
      <LangProvider lang={lang}>{node}</LangProvider>
    </MemoryRouter>,
  );
}

describe("sections under the tournaments list", () => {
  it("the month buttons say which month is shown, not only by colour", () => {
    const html = render(<Winners />, "ru");
    const buttons = html.match(/<button[^>]*class="winners__month[^"]*"[^>]*>/g) ?? [];
    expect(buttons.length).toBeGreaterThan(0);
    const pressed = buttons.filter((b) => b.includes('aria-pressed="true"'));
    expect(pressed).toHaveLength(1);
    expect(pressed[0]).toContain("is-active");
    expect(buttons.filter((b) => b.includes('aria-pressed="false"'))).toHaveLength(buttons.length - 1);
  });

  it("Russian tournament titles and places on the English podium are marked as Russian", () => {
    const html = render(<Podium />, "en");
    for (const { tournament } of podiumCards(PODIUM_TOURNAMENTS)) {
      if (!/[а-яё]/i.test(tournament.title)) continue;
      expect(html).toMatch(new RegExp(`<h3 class="podium-event__title" lang="ru"><a href="${tournament.url.replace(/[.?]/g, "\\$&")}"`));
    }
    for (const { tournament } of podiumCards(PODIUM_TOURNAMENTS)) {
      if (/[а-яё]/i.test(tournament.location)) expect(html).toContain(`<span lang="ru">${tournament.location}</span>`);
    }
  });
});
