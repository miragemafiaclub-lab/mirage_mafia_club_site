import { useEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { switchLang } from "../routes";
import { LangContext, saveLang, type Lang } from "./lang";

/** The language comes from the address (/en/… is English); switching it opens the same page in the other language. */
export default function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname, search, hash, key } = useLocation();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    saveLang(next);
    // The page's own choices (a tab, a search) come along: the same page, only in another language (pageMemory.ts).
    if (next !== lang) navigate(switchLang(pathname, next) + search + hash, { preventScrollReset: true, state: { pageOf: key } });
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}
