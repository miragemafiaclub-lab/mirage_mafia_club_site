// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { GROUP_URL, SIGNUP_URL } from "../data/schedule";
import { firstTime } from "../i18n/firstTime";
import { LANGS } from "../i18n/lang";
import JoinClub from "./JoinClub";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("JoinClub", () => {
  it("links the bot and the group in new tabs, and the first-time page when asked", () => {
    const container = document.createElement("div");
    const root = createRoot(container);
    act(() =>
      root.render(
        <MemoryRouter>
          <JoinClub id="join" band more />
        </MemoryRouter>,
      ),
    );
    const section = container.querySelector("section#join")!;
    expect(section.getAttribute("aria-labelledby")).toBe("join-title");
    expect(container.querySelectorAll(".join__step")).toHaveLength(3);
    for (const href of [SIGNUP_URL, GROUP_URL]) {
      const link = container.querySelector(`a[href="${href}"]`)!;
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("aria-label")).toMatch(/новой вкладке/);
      expect(link.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    }
    expect(container.querySelector("a.join__more")!.getAttribute("href")).toBe("/first-time");
    expect(container.querySelector(".join__phone")!.getAttribute("aria-hidden")).toBe("true");
    act(() => root.unmount());
  });
});

describe("first-time rules", () => {
  it("are the same eight cards in both languages", () => {
    const icons = LANGS.map((lang) => firstTime[lang].rules.map((rule) => rule.icon));
    expect(icons[0]).toHaveLength(8);
    expect(icons[1]).toEqual(icons[0]);
    expect(new Set(icons[0]).size).toBe(8);
  });
});
