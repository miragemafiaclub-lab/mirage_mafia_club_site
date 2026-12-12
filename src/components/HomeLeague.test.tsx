// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomeLeague from "./HomeLeague";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** The block is always on screen here, so the nominations take turns. */
class OnScreen {
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe(target: Element) {
    this.callback([{ target, isIntersecting: true }] as unknown as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
  }
  disconnect() {}
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", OnScreen);
  sessionStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root.render(
      <MemoryRouter>
        <HomeLeague />
      </MemoryRouter>,
    ),
  );
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const name = () => container.querySelector(".league__slide.is-in .league__name")?.textContent;

describe("home league", () => {
  it("turns to the next nomination by itself", () => {
    const first = name();
    act(() => vi.advanceTimersByTime(4500));
    expect(name()).not.toBe(first);
  });

  it("keeps the nomination, and keyboard focus, while a link on the card is focused", () => {
    const link = container.querySelector<HTMLAnchorElement>(".league__slide.is-in a")!;
    const first = name();
    act(() => link.focus());
    expect(document.activeElement).toBe(link);
    act(() => vi.advanceTimersByTime(10_000));
    expect(name()).toBe(first);
    expect(document.activeElement).toBe(link);

    // Focus leaves the card: the show goes on.
    act(() => link.blur());
    act(() => vi.advanceTimersByTime(4500));
    expect(name()).not.toBe(first);
  });
});
