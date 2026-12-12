// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Stands in for the browser's IntersectionObserver: the test says which watched sections are in the middle band. */
class FakeObserver {
  static live = new Set<FakeObserver>();
  targets: Element[] = [];
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    this.options = options;
  }
  observe(el: Element) {
    this.targets.push(el);
    FakeObserver.live.add(this);
  }
  disconnect() {
    this.targets = [];
    FakeObserver.live.delete(this);
  }
  /** Like the browser, a node no longer in the document never intersects. */
  static show(...ids: string[]) {
    for (const observer of [...FakeObserver.live]) {
      const entries = observer.targets.map((target) => ({ target, isIntersecting: target.isConnected && ids.includes(target.id) }));
      observer.callback(entries as unknown as IntersectionObserverEntry[], observer as unknown as IntersectionObserver);
    }
  }
}

let container: HTMLDivElement;
let root: Root;
let go: NavigateFunction;
let locationKey: string;

function Nav() {
  const navigate = useNavigate();
  const { key } = useLocation();
  useEffect(() => {
    go = navigate;
    locationKey = key;
  });
  return null;
}

function mount(path: string) {
  act(() => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Nav />
        <App />
      </MemoryRouter>,
    );
  });
}

/** Desktop menu items marked as current: "true" for the scrollspy's section, "page" for the page being shown. */
const current = () =>
  [...container.querySelectorAll(".header__nav [aria-current]")].map((a) => `${a.textContent}:${a.getAttribute("aria-current")}`);

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  // Far from the bottom of the page, so the spy follows the observer rather than the "at the very bottom" rule.
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 100_000 });
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  Element.prototype.scrollTo = vi.fn() as typeof Element.prototype.scrollTo;
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  FakeObserver.live.clear();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("header menu", () => {
  it("lists the five pages and marks the one being shown", () => {
    mount("/rating");
    const items = [...container.querySelectorAll(".header__nav a")].map((a) => `${a.textContent}:${a.getAttribute("href")}`);
    expect(items).toEqual(["Члены клуба:/players", "Рейтинг:/rating", "Турниры:/tournaments", "Зал славы:/hall-of-fame", "Новичкам:/first-time"]);
    expect(current()).toEqual(["Рейтинг:page"]);
  });

  it("draws one sliding line, under the open page in the bar, none in the burger menu", () => {
    mount("/rating");
    const lines = [...container.querySelectorAll(".header__nav-line")];
    expect(lines).toHaveLength(1);
    expect(lines[0].closest("a")?.textContent).toBe("Рейтинг");
    expect(lines[0].closest(".header__nav")).not.toBeNull();
    act(() => go("/tournaments"));
    expect(container.querySelector(".header__nav-line")?.closest("a")?.textContent).toBe("Турниры");
  });

  it("marks nothing on the home page, and sends the sign-up button to the schedule on the newcomers page", () => {
    mount("/");
    expect(current()).toEqual([]);
    expect(container.querySelector(".header__cta")?.getAttribute("href")).toBe("/first-time#schedule");
  });
});

describe("header after a page change", () => {
  it("holds hover styles until the pointer moves, so the item under a resting pointer is not underlined", () => {
    mount("/first-time");
    const header = () => container.querySelector(".header")!;
    act(() => window.dispatchEvent(new Event("pointermove")));
    expect(header().classList.contains("is-pointer-idle")).toBe(false);

    act(() => go("/"));
    expect(header().classList.contains("is-pointer-idle")).toBe(true);
    expect(current()).toEqual([]);

    act(() => window.dispatchEvent(new Event("pointermove")));
    expect(header().classList.contains("is-pointer-idle")).toBe(false);
  });
});

describe("skip link", () => {
  it.each(["/", "/rating", "/first-time", "/players/ace", "/no-such-page"])("moves focus to #main on %s", (path) => {
    mount(path);
    const main = container.querySelector<HTMLElement>("#main");
    expect(main).not.toBeNull();
    const skip = container.querySelector<HTMLAnchorElement>(".header__skip")!;
    expect(skip.getAttribute("href")).toBe("#main");
    act(() => skip.click());
    expect(document.activeElement).toBe(main);
  });
});

describe("language menu", () => {
  const pick = (code: string) => {
    act(() => container.querySelector<HTMLButtonElement>(".lang-menu__toggle")!.click());
    const item = container.querySelector<HTMLButtonElement>(`.lang-menu__item[lang="${code}"]`)!;
    item.focus();
    act(() => item.click());
  };

  it("keeps keyboard focus on its button after a pick, not on the hidden item", () => {
    mount("/rating");
    pick("en");
    expect(container.querySelector(".lang-menu__list")?.hasAttribute("hidden")).toBe(true);
    expect(document.activeElement).toBe(container.querySelector(".lang-menu__toggle"));
    expect(container.querySelector(".lang-menu__toggle")?.textContent).toContain("EN");
  });
});

describe("logo", () => {
  const brand = () => container.querySelector<HTMLAnchorElement>(".header__brand")!;

  it("points at the bare home address, never #home", () => {
    mount("/rating");
    expect(brand().getAttribute("href")).toBe("/");
    act(() => go("/en/rating"));
    expect(brand().getAttribute("href")).toBe("/en");
  });

  it("on the home page scrolls to the top without adding #home", () => {
    mount("/");
    expect(brand().getAttribute("href")).toBe("/");
    act(() => brand().click());
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    expect(window.location.hash).toBe("");
  });

  it("the burger menu's «Главная» does the same: on the home page no new history entry, only a scroll to the top", () => {
    mount("/");
    const home = container.querySelector<HTMLAnchorElement>(".header__menu-home a")!;
    expect(home.getAttribute("aria-current")).toBe("page");
    const before = locationKey;
    act(() => home.click());
    expect(locationKey).toBe(before);
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0, behavior: "smooth" }));
  });
});
