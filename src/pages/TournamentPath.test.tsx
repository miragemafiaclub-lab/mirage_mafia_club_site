// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { ProfileRecord } from "../data/playerStats";
import TournamentPath from "./TournamentPath";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const prize = (i: number) => ({
  date: `2025-0${(i % 9) + 1}-1${i % 10}`,
  id: String(100 + i),
  name: `Cup ${i}`,
  type: "single",
  level: "",
  place: 1,
  players: 40,
});

const profile = { prizes: Array.from({ length: 12 }, (_, i) => prize(i)), awards: [] } as unknown as ProfileRecord;

let container: HTMLDivElement;
let root: Root;

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("TournamentPath", () => {
  it("keeps the keyboard in the path when 'Show more' goes away", () => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    act(() =>
      root.render(
        <MemoryRouter>
          <TournamentPath profile={profile} />
        </MemoryRouter>,
      ),
    );
    act(() => container.querySelector<HTMLButtonElement>(".tpath__toggle")!.click());
    const more = container.querySelector<HTMLButtonElement>(".tpath__more")!;
    more.focus();
    act(() => more.click());
    expect(container.querySelector(".tpath__more")).toBeNull();
    expect(document.activeElement).toBe(container.querySelector(".tpath__scroller"));
  });
});
