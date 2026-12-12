// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CLUB_PLAYERS } from "../data/playerDirectory";
import StoryCardButton from "./StoryCardButton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The drawing never finishes: only the dialog is tested.
vi.mock("./storyCard", () => ({ drawStoryCard: () => new Promise(() => {}) }));

let go: (to: string) => void = () => {};
function Nav() {
  const navigate = useNavigate();
  useEffect(() => {
    go = (to) => void navigate(to);
  }, [navigate]);
  return null;
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  // jsdom has <dialog> without showModal/close.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("StoryCardButton", () => {
  it("closes the dialog when the reader moves to another history entry of the same player", () => {
    const player = CLUB_PLAYERS[0];
    act(() =>
      root.render(
        <MemoryRouter initialEntries={[`/players/${player.slug}`]}>
          <StoryCardButton player={player} stats={undefined} />
          <Nav />
        </MemoryRouter>,
      ),
    );
    const dialog = container.querySelector("dialog")!;
    act(() => container.querySelector<HTMLButtonElement>(".story__open")!.click());
    expect(dialog.hasAttribute("open")).toBe(true);
    act(() => go(`/en/players/${player.slug}`));
    expect(dialog.hasAttribute("open")).toBe(false);
  });
});
