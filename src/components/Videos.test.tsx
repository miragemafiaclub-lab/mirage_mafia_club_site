// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Videos from "./Videos";

vi.mock("../hooks/useYoutube", () => ({
  useYoutube: () => ({
    live: null,
    upcoming: null,
    latest: [{ id: "abc", title: "Финал сезона", date: "2026-11-30T18:00:00Z", thumb: "/t.jpg" }],
  }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("video cards", () => {
  it("are named by their visible title and date, then the hidden YouTube hint", () => {
    act(() => root.render(<Videos />));
    const card = container.querySelector<HTMLAnchorElement>(".videos__card")!;
    // No aria-label: the name is the visible text, so voice control finds the card by what is on screen.
    expect(card.hasAttribute("aria-label")).toBe(false);
    const name = card.textContent ?? "";
    expect(name.startsWith("Финал сезона")).toBe(true);
    expect(name).toContain(container.querySelector(".videos__date")!.textContent!);
    expect(name).toMatch(/смотреть на YouTube \(откроется в новой вкладке\)$/);
  });
});
