// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Schedule from "./Schedule";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

const card = () => container.querySelector(".schedule-next")!;
const click = (el: Element | null | undefined) => act(() => (el as HTMLElement).click());
const dayRow = (label: string) =>
  [...container.querySelectorAll("button.schedule-week__row")].find((row) => row.textContent?.startsWith(label));

beforeEach(() => {
  // Tuesday, 17 November 2026, 10:00 in Warsaw: tonight's open evening is the next game.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(Date.UTC(2026, 10, 17, 9, 0)));
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  Element.prototype.scrollIntoView = vi.fn();
  act(() => {
    root.render(
      <MemoryRouter initialEntries={["/"]}>
        <Schedule />
      </MemoryRouter>,
    );
  });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

describe("schedule card", () => {
  it("shows the evening's price and a Telegram sign-up", () => {
    expect(card().textContent).toContain("50 zł · оплата в боте");
    expect(card().querySelector("a.schedule-next__cta")?.textContent).toContain("Записаться в Telegram");
  });

  it("on the invite-only captains' table, offers the nearest open evening instead of sign-up", () => {
    click(dayRow("Чт"));
    expect(card().textContent).toContain("Стол по приглашению");
    expect(card().querySelector("a.schedule-next__cta")).toBeNull();
    const alt = card().querySelector("button.schedule-next__alt");
    expect(alt?.textContent).toContain("Ближайший открытый вечер: сегодня, 17 ноября");
    click(alt);
    expect(card().querySelector(".schedule-next__date")?.textContent).toBe("17 ноября");
    expect(card().querySelector("a.schedule-next__cta")).not.toBeNull();
  });

  it("has no Newcomers' day line under the week while there is no weekly Newcomers' day", () => {
    expect(container.querySelector(".schedule-week__hint")).toBeNull();
  });
});

describe("a page left open", () => {
  const cardDate = () => card().querySelector(".schedule-next__date")?.textContent;
  const cardDay = () => card().querySelector(".schedule-next__day")?.textContent;
  const weekRange = () => container.querySelector(".schedule-week__range")?.textContent;
  const returnToTab = (utc: Date) => {
    vi.setSystemTime(utc);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
  };

  it("stops offering tonight's game once it has started", () => {
    expect(cardDate()).toBe("17 ноября");
    returnToTab(new Date(Date.UTC(2026, 10, 17, 17, 31))); // 18:31 in Warsaw
    expect(cardDate()).toBe("20 ноября");
    expect(cardDay()).toBe("Пятница");
    expect(container.querySelector(".schedule-week__item.is-past")?.textContent).toContain("Вт 17");
  });

  it("keeps the week in step with the day after midnight", () => {
    // Sunday 22 November, 23:00 in Warsaw: the next game is Tuesday, in the week of 23–29 November.
    returnToTab(new Date(Date.UTC(2026, 10, 22, 22, 0)));
    expect(weekRange()).toBe("23 – 29 ноября");
    expect(cardDay()).toBe("Вторник");
    // Monday 00:30: still that week, and Tuesday is now "tomorrow".
    returnToTab(new Date(Date.UTC(2026, 10, 22, 23, 30)));
    expect(weekRange()).toBe("23 – 29 ноября");
    expect(cardDay()).toBe("Завтра");
  });
});
