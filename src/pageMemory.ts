import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { useLocation } from "react-router";

/**
 * What the reader chose on each page they visited (a tab, an open list, a search), by history entry, so Back and
 * Forward find the page as it was left, like the scroll position (scrollMemory.ts). Kept in sessionStorage: it
 * survives a reload and dies with the tab.
 */
const KEY = "mirage-page";
const LIMIT = 50;

type Entries = Record<string, Record<string, unknown>>;

function read(): Entries {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Entries;
  } catch {
    return {};
  }
}

function write(entry: string, name: string, value: unknown) {
  try {
    const all = read();
    const kept = { ...all[entry], [name]: value };
    delete all[entry];
    all[entry] = kept;
    const keys = Object.keys(all);
    for (const old of keys.slice(0, Math.max(0, keys.length - LIMIT))) delete all[old];
    sessionStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Private mode or storage full: Back simply shows the page as new.
  }
}

/** The entry the language switch came from (LangProvider puts it in the history state): the same page, as it was. */
function carriedFrom(state: unknown): string | undefined {
  const pageOf = state && typeof state === "object" && "pageOf" in state ? state.pageOf : undefined;
  return typeof pageOf === "string" ? pageOf : undefined;
}

/**
 * What the reader chose on this history entry. An entry opened by the language switch starts with the choices of the
 * entry it came from, copied as its own (so its later changes and Back/Forward keep all of them).
 */
export function savedEntry(entry: string, pageOf?: string): Record<string, unknown> | undefined {
  const all = read();
  if (all[entry] || !pageOf || !all[pageOf]) return all[entry];
  for (const [name, value] of Object.entries(all[pageOf])) write(entry, name, value);
  return all[pageOf];
}

/**
 * useState that comes back on Back/Forward. The first render is always `initial` (the prerendered HTML and hydration
 * match); the saved choice is put back before the page is painted. Only the reader's own changes are saved.
 */
export function useRemembered<T>(name: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const { key, state } = useLocation();
  const pageOf = carriedFrom(state);
  const [value, setValue] = useState(initial);
  const start = useRef(value);
  const changed = useRef(false);

  useLayoutEffect(() => {
    changed.current = false;
    const saved = savedEntry(key, pageOf);
    setValue(saved && name in saved ? (saved[name] as T) : start.current);
  }, [key, name, pageOf]);

  useEffect(() => {
    if (changed.current) write(key, name, value);
  }, [key, name, value]);

  const set = useCallback<Dispatch<SetStateAction<T>>>((next) => {
    changed.current = true;
    setValue(next);
  }, []);

  return [value, set];
}
