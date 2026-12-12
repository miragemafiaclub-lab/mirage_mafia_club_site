// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let mediaListeners: (() => void)[] = [];
let phone = true;

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  mediaListeners = [];
  phone = true;
  window.matchMedia = vi.fn((query: string) => ({
    get matches() {
      return query.includes("max-width") ? phone : false;
    },
    addEventListener: (_: string, listener: () => void) => mediaListeners.push(listener),
    removeEventListener() {},
  })) as never;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<MemoryRouter initialEntries={["/players"]}><App /></MemoryRouter>));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

const nicks = () => [...container.querySelectorAll(".players-card__nick")].map((n) => n.textContent);

function type(text: string) {
  const input = container.querySelector<HTMLInputElement>(".players__search input")!;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    setter.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

describe("players search", () => {
  it("finds a player in either group by nick, ё or е alike, without Latin look-alikes", () => {
    type("мед");
    expect(nicks()).toEqual(["Мёд"]);
    type("бесконеч");
    expect(nicks()).toEqual(["Бесконечность"]);
  });

  it("finds by the real name and says when nobody matches", () => {
    type("Pitalenko");
    expect(nicks()).toEqual(["Walle"]);
    type("zzzz");
    expect(nicks()).toEqual([]);
    expect(container.querySelector(".players__empty")?.textContent).toContain("zzzz");
  });

  it("a tab picked during a search shows that group, not the old results", () => {
    type("мед");
    const tabs = container.querySelectorAll<HTMLButtonElement>(".players__tab");
    act(() => tabs[1].click());
    expect(nicks()).toContain("Мэр города");
    expect(nicks()).not.toContain("Мёд");
    expect(container.querySelector<HTMLInputElement>(".players__search input")!.value).toBe("");
  });

  it("a phone turned sideways (field hidden past 640px) drops the search instead of keeping its results", () => {
    type("мед");
    expect(nicks()).toEqual(["Мёд"]);
    phone = false;
    act(() => mediaListeners.forEach((listener) => listener()));
    expect(nicks().length).toBeGreaterThan(1);
  });

  it("the status line is in the page before the search, so screen readers hear it", () => {
    expect(container.querySelector(".players__empty[role='status']")).not.toBeNull();
    expect(container.querySelector(".players__empty")!.textContent).toBe("");
  });
});
