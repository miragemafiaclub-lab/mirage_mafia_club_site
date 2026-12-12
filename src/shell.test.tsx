// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import TransitionRouter from "./TransitionRouter";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let current = "";
let go: NavigateFunction;

/** Reports the router's address and hands out navigate(), like the browser's address bar and Back button. */
function Spy() {
  const loc = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    current = loc.pathname + loc.search + loc.hash;
    go = navigate;
  });
  return null;
}

function mount(entries: string[]) {
  act(() => {
    root.render(
      <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
        <Spy />
        <App />
      </MemoryRouter>,
    );
  });
}

const click = (el: Element | null) => act(() => (el as HTMLElement).click());

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  Element.prototype.scrollIntoView = vi.fn();
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
  // The tournaments page carries the podium carousel, which watches its own size.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  act(() => root.unmount());
  container.remove();
  document.body.style.overflow = "";
  localStorage.clear();
});

describe("language switch", () => {
  it("keeps the query string, so a comparison or a chosen rating table survives the switch", () => {
    mount(["/tournaments?league=chk&season=2026#top"]);
    click(container.querySelector('.header__lang button[lang="en"]'));
    expect(current).toBe("/en/tournaments?league=chk&season=2026#top");
  });

  it("does not jump to the top: it is the same page in the other language", () => {
    mount(["/tournaments"]);
    click(container.querySelector('.header__lang button[lang="en"]'));
    expect(current).toBe("/en/tournaments");
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});

describe("old links to sections that left the home page", () => {
  it.each([
    ["/#podium", "/tournaments#podium"],
    ["/#winners", "/rating#winners"],
    ["/#videos", "/rating#videos"],
    ["/en#winners", "/en/rating#winners"],
    ["/#schedule", "/first-time#schedule"],
    ["/#join", "/first-time#ft-join"],
    ["/#players", "/players#players"],
  ])("%s opens %s", (from, to) => {
    mount([from]);
    expect(current).toBe(to);
    const section = container.querySelector(to.slice(to.indexOf("#")));
    expect(section).not.toBeNull();
    expect(section!.scrollIntoView).toHaveBeenCalled();
  });

  it("keeps the saved English choice", () => {
    localStorage.setItem("mmc-lang", "en");
    mount(["/#podium"]);
    expect(current).toBe("/en/tournaments#podium");
  });

  it("opens the Ukrainian home page for a first visit from a Ukrainian browser", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["uk-UA", "ru"]);
    mount(["/"]);
    expect(current).toBe("/ua");
  });

  it("keeps a saved choice over the browser's language", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["uk-UA", "ru"]);
    localStorage.setItem("mmc-lang", "ru");
    mount(["/"]);
    expect(current).toBe("/");
  });

  it("leaves links to sections still on the home page alone", () => {
    mount(["/#about"]);
    expect(current).toBe("/#about");
  });
});

describe("burger menu", () => {
  it("closes and unlocks the page when the browser goes back to another page", () => {
    mount(["/compare", "/tournaments"]);
    const burger = () => container.querySelector(".header__burger")!;
    click(burger());
    expect(burger().getAttribute("aria-expanded")).toBe("true");
    expect(document.body.style.overflow).toBe("hidden");

    act(() => void go(-1));
    expect(current).toBe("/compare");
    expect(burger().getAttribute("aria-expanded")).toBe("false");
    expect(document.body.style.overflow).toBe("");
  });
});

describe("filters on a page", () => {
  it("keep the reader's place: a tournaments filter changes the address without a jump to the top", () => {
    window.history.replaceState(null, "", "/tournaments");
    act(() =>
      root.render(
        <TransitionRouter>
          <App />
        </TransitionRouter>,
      ),
    );
    vi.mocked(window.scrollTo).mockClear();
    const other = [...container.querySelectorAll(".tournaments__filter")].find((b) => b.getAttribute("aria-pressed") === "false");
    click(other!);
    expect(window.location.pathname + window.location.search).toMatch(/^\/tournaments\?f=/);
    expect(window.scrollTo).not.toHaveBeenCalled();
    window.history.replaceState(null, "", "/");
  });
});
