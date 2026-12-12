// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useLocation, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ComparePage from "./ComparePage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let search = "";
let go: (to: string) => void = () => {};
function Location() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    search = location.search;
    go = (to) => void navigate(to);
  }, [location, navigate]);
  return null;
}

let container: HTMLDivElement;
let root: Root;

function mount(url: string) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() =>
    root.render(
      <MemoryRouter initialEntries={[url]}>
        <ComparePage />
        <Location />
      </MemoryRouter>,
    ),
  );
}

const field = (n: number) => container.querySelectorAll<HTMLInputElement>(".compare__picker input")[n];

/** Types like a person: one input event per letter, as React listens for. */
function type(input: HTMLInputElement, text: string) {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  for (let i = 1; i <= text.length; i++) {
    act(() => {
      setValue.call(input, text.slice(0, i));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
}

beforeEach(() => {
  // The players' stats never arrive: the pickers are what is tested.
  vi.stubGlobal("fetch", () => new Promise(() => {}));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("ComparePage pickers", () => {
  it("keeps typing in the field when a shorter nick matches on the way ('J' before 'Jane')", () => {
    mount("/compare");
    const input = field(0);
    input.focus();
    type(input, "Jane");
    expect(field(0)).toBe(input);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("Jane");
    expect(new URLSearchParams(search).get("a")).toBe("jane");
  });

  it("keeps a player whose nick another player shares when the field is left untouched", () => {
    mount("/compare?a=calypso-1474&b=grib-958");
    expect(field(0).value).toBe("Calypso");
    act(() => {
      field(0).focus();
      field(0).blur();
      field(1).focus();
      field(1).blur();
    });
    const params = new URLSearchParams(search);
    expect(params.get("a")).toBe("calypso-1474");
    expect(params.get("b")).toBe("grib-958");
  });

  it("puts a player set from the address into the field", () => {
    mount("/compare?a=jane");
    expect(field(0).value).toBe("Jane");
  });

  it("fills the field when the address later brings back the player once picked in it", () => {
    mount("/compare");
    type(field(0), "Jane");
    expect(new URLSearchParams(search).get("a")).toBe("jane");
    // A ready-made pair (a link) puts another player there, then one with the first player again.
    act(() => go("/compare?a=grib-958&b=calypso-1474"));
    expect(field(0).value).not.toBe("Jane");
    act(() => go("/compare?a=jane&b=calypso-1474"));
    expect(field(0).value).toBe("Jane");
  });

  it("empties the fields when the address loses its players (Back from a ready-made pair)", () => {
    mount("/compare");
    act(() => go("/compare?a=grib-958&b=calypso-1474"));
    expect(field(0).value).not.toBe("");
    act(() => go("/compare"));
    expect(field(0).value).toBe("");
    expect(field(1).value).toBe("");
  });

  it("takes a player out of the comparison when their nick is erased", () => {
    mount("/compare?a=calypso-1474&b=grib-958");
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    act(() => {
      setValue.call(field(1), "");
      field(1).dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => {
      field(1).focus();
      field(1).blur();
    });
    const params = new URLSearchParams(search);
    expect(params.get("a")).toBe("calypso-1474");
    expect(params.has("b")).toBe(false);
    expect(field(1).value).toBe("");
    expect(container.querySelector(".compare__error")).toBeNull();
  });

  it("says a nick is unknown on Enter, without waiting for the field to lose focus", () => {
    mount("/compare");
    const input = field(1);
    type(input, "Nobody-at-all-xyz");
    expect(container.querySelector(".compare__error")).toBeNull();
    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    expect(container.querySelector(".compare__error")).not.toBeNull();
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });
});
