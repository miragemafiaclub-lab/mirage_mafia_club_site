// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import TransitionRouter from "./TransitionRouter";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let keys: string[] = [];

function Probe() {
  const { key } = useLocation();
  useEffect(() => {
    keys.push(key);
  }, [key]);
  return null;
}

/** What the browser does on a plain <a href="#about">: a new entry without state, then popstate. */
function followAnchor(hash: string) {
  window.history.pushState(null, "", hash);
  window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
}

beforeEach(() => {
  keys = [];
  window.history.replaceState(null, "", "/");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root.render(
      <TransitionRouter>
        <Probe />
      </TransitionRouter>,
    ),
  );
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("TransitionRouter", () => {
  it("gives each entry made by a plain #anchor link a key of its own", () => {
    act(() => followAnchor("#about"));
    act(() => followAnchor("#home"));
    expect(keys).toHaveLength(3);
    expect(new Set(keys).size).toBe(3);
    expect(keys).not.toContain("default");
  });
});
