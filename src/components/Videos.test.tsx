// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Videos from "./Videos";

const video = { id: "abc", title: "Финал сезона", date: "2026-11-30T18:00:00Z", thumb: "/t.jpg" };
const feed = vi.hoisted(() => ({ live: null as unknown, upcoming: null as unknown }));

vi.mock("../hooks/useYoutube", () => ({
  useYoutube: () => ({ live: feed.live, upcoming: feed.upcoming, latest: [video] }),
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

describe("the live and upcoming banners", () => {
  afterEach(() => {
    feed.live = null;
    feed.upcoming = null;
  });

  it("say that YouTube opens in a new tab, like the cards", () => {
    feed.live = { ...video, id: "live1", title: "Игровой вечер" };
    act(() => root.render(<Videos />));
    expect(container.querySelector(".videos__live")!.textContent).toMatch(/\(откроется в новой вкладке\)$/);

    feed.live = null;
    feed.upcoming = { ...video, id: "soon1", title: "Турнир" };
    act(() => root.render(<Videos />));
    expect(container.querySelector(".videos__live--upcoming")!.textContent).toMatch(/\(откроется в новой вкладке\)$/);
  });
});
