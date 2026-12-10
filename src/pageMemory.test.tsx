// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import LangProvider from "./i18n/LangProvider";
import { useLang, type Lang } from "./i18n/lang";
import { useRemembered } from "./pageMemory";
import { splitLang } from "./routes";
import { keyLandingEntry, rememberScroll, savedScroll } from "./scrollMemory";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let shown: { tab: string; path: string };
let choose: (tab: string) => void;
let switchTo: (lang: Lang) => void;
let go: NavigateFunction;

function Probe() {
  const [tab, setTab] = useRemembered("tab", "first");
  const { setLang } = useLang();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    shown = { tab, path: pathname };
    choose = setTab;
    switchTo = setLang;
    go = navigate;
  });
  return null;
}

function Page() {
  return (
    <LangProvider lang={splitLang(useLocation().pathname).lang}>
      <Probe />
    </LangProvider>
  );
}

beforeEach(() => {
  sessionStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root.render(
      <MemoryRouter initialEntries={["/hall-of-fame"]}>
        <Page />
      </MemoryRouter>,
    ),
  );
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  localStorage.clear();
});

describe("useRemembered and the language switch", () => {
  it("opens the same page in the other language as it was left, and keeps it for Back and Forward", () => {
    act(() => choose("second"));
    act(() => switchTo("en"));
    expect(shown).toEqual({ tab: "second", path: "/en/hall-of-fame" });

    act(() => choose("third"));
    act(() => go(-1));
    expect(shown).toEqual({ tab: "second", path: "/hall-of-fame" });
    act(() => go(1));
    expect(shown).toEqual({ tab: "third", path: "/en/hall-of-fame" });
  });

  it("still starts a page opened from a link afresh", () => {
    act(() => choose("second"));
    act(() => go("/en/hall-of-fame"));
    expect(shown.tab).toBe("first");
  });
});

describe("keyLandingEntry", () => {
  it("gives a fresh arrival its own key, so it does not open at another page's saved place", () => {
    rememberScroll("default", 2000);
    window.history.replaceState({ idx: 0 }, "");
    keyLandingEntry();
    const key = (window.history.state as { key?: string }).key;
    expect(key).toMatch(/^[a-z0-9]+$/);
    expect(key).not.toBe("default");
    expect(savedScroll(key!)).toBeUndefined();
    expect((window.history.state as { idx?: number }).idx).toBe(0);
  });

  it("keeps the key of an entry that has one (a reload returns to its place)", () => {
    window.history.replaceState({ idx: 3, key: "abc123" }, "");
    keyLandingEntry();
    expect(window.history.state).toEqual({ idx: 3, key: "abc123" });
  });
});
