// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import ratingJson from "../data/rating.json";
import { CacheContext } from "../pageDataCache";
import RatingPage from "./RatingPage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("RatingPage", () => {
  it("keeps the nick being searched when another league or season is picked", () => {
    window.matchMedia ??= (() => ({ matches: true })) as unknown as typeof window.matchMedia;
    Element.prototype.scrollIntoView ??= () => {};
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    act(() =>
      root.render(
        <CacheContext.Provider value={new Map([["/data/rating.json", ratingJson]])}>
          <MemoryRouter initialEntries={["/rating"]}>
            <RatingPage />
          </MemoryRouter>
        </CacheContext.Provider>,
      ),
    );
    const input = () => container.querySelector<HTMLInputElement>("#find input[type=search]")!;
    const type = (value: string) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      act(() => {
        setter.call(input(), value);
        input().dispatchEvent(new Event("input", { bubbles: true }));
      });
    };
    type("а");
    expect(container.querySelector(".rating-find__hint")!.textContent).not.toBe("");

    const leagues = container.querySelectorAll<HTMLButtonElement>(".rating__league");
    expect(leagues.length).toBeGreaterThan(1);
    act(() => leagues[1].click());
    expect(leagues[1].getAttribute("aria-pressed")).toBe("true");
    expect(input().value).toBe("а");
    expect(container.querySelector(".rating-find__hint")!.textContent).not.toBe("");

    act(() => leagues[0].click());
    const season = container.querySelector<HTMLSelectElement>(".rating__field--season select")!;
    act(() => {
      season.value = season.options[1].value;
      season.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(season.value).toBe(season.options[1].value);
    expect(input().value).toBe("а");
    act(() => root.unmount());
    container.remove();
  });
});
