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

/**
 * useState that comes back on Back/Forward. The first render is always `initial` (the prerendered HTML and hydration
 * match); the saved choice is put back before the page is painted. Only the reader's own changes are saved.
 */
export function useRemembered<T>(name: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const { key } = useLocation();
  const [value, setValue] = useState(initial);
  const start = useRef(value);
  const changed = useRef(false);

  useLayoutEffect(() => {
    changed.current = false;
    const saved = read()[key];
    setValue(saved && name in saved ? (saved[name] as T) : start.current);
  }, [key, name]);

  useEffect(() => {
    if (changed.current) write(key, name, value);
  }, [key, name, value]);

  const set = useCallback<Dispatch<SetStateAction<T>>>((next) => {
    changed.current = true;
    setValue(next);
  }, []);

  return [value, set];
}
