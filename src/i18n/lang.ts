import { createContext, useContext } from "react";

/** Interface languages: "uk" is Ukrainian (ISO 639-1), served under /ua and labelled UA. */
export type Lang = "ru" | "uk" | "en";

/** Every UI string or dictionary exists in each language. */
export type Translations<T> = Record<Lang, T>;

export const LANGS: Lang[] = ["ru", "uk", "en"];

/** The address prefix and switch label of each language: Ukrainian lives under /ua. */
export const LANG_PREFIX: Record<Lang, string> = { ru: "", uk: "ua", en: "en" };
export const LANG_LABEL: Record<Lang, string> = { ru: "RU", uk: "UA", en: "EN" };

/** Locale for numbers and dates. */
export const LOCALE: Record<Lang, string> = { ru: "ru-RU", uk: "uk-UA", en: "en-GB" };
export const STORAGE_KEY = "mmc-lang";

export interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export const LangContext = createContext<LangState>({ lang: "ru", setLang: () => {} });

/** Current language and its setter. */
export function useLang(): LangState {
  return useContext(LangContext);
}

/** Pick the current language's version of a dictionary: `const t = useT(dict)`. */
export function useT<T>(dict: Translations<T>): T {
  return dict[useContext(LangContext).lang];
}

/** The language the visitor picked with the switch, if they ever did. */
export function savedLang(): Lang | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ru" || saved === "uk" || saved === "en") return saved;
  } catch {
    // Storage can be blocked (private mode): nothing saved then.
  }
  return null;
}

/** Remembers the visitor's explicit choice, so the home page opens in that language next time. */
export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore blocked storage; the choice just won't be remembered.
  }
}

/** Ukrainian when the browser prefers it (first visit, nothing saved yet). */
export function browserPrefersUk(): boolean {
  try {
    return (navigator.languages ?? [navigator.language]).some((l) => /^uk\b/i.test(l));
  } catch {
    return false;
  }
}
