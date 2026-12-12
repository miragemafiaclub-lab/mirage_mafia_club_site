import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";
import LangProvider from "./i18n/LangProvider";
import { browserPrefersUk, savedLang } from "./i18n/lang";
import { applyHead, headTags, pageMeta } from "./meta";
import Podium from "./components/Podium";
import Videos from "./components/Videos";
import Winners from "./components/Winners";
import ComparePage from "./pages/ComparePage";
import FirstTimePage from "./pages/FirstTimePage";
import HallOfFamePage from "./pages/HallOfFamePage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import PlayersPage from "./pages/PlayersPage";
import PageLayout from "./pages/PageLayout";
import PlayerPage from "./pages/PlayerPage";
import RatingPage from "./pages/RatingPage";
import TournamentsPage from "./pages/TournamentsPage";
import { RouteContext } from "./RouteContext";
import { keepsScroll, rememberScroll, restoreScroll, savedScroll } from "./scrollMemory";
import { checkRelease } from "./staleTab";
import { STATIC_PAGES, localize, resolveRoute, safeDecode, type Route } from "./routes";

/** Home-page sections that moved to pages of their own: old "/#podium" or "/#schedule" links still find them. */
const MOVED_SECTIONS: Record<string, string> = {
  "#podium": STATIC_PAGES.tournaments,
  "#winners": STATIC_PAGES.rating,
  "#videos": STATIC_PAGES.rating,
  "#schedule": STATIC_PAGES.firstTime,
  "#join": STATIC_PAGES.firstTime,
  "#players": STATIC_PAGES.players,
};

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case "home":
      return <HomePage />;
    case "player":
      return (
        <PageLayout>
          <PlayerPage player={route.player} />
        </PageLayout>
      );
    case "rating":
      return (
        <PageLayout
          after={
            <>
              <Winners />
              <Videos />
            </>
          }
        >
          <RatingPage />
        </PageLayout>
      );
    case "compare":
      return (
        <PageLayout>
          <ComparePage />
        </PageLayout>
      );
    case "firstTime":
      return (
        <PageLayout>
          <FirstTimePage />
        </PageLayout>
      );
    case "players":
      return <PlayersPage />;
    case "hallOfFame":
      return (
        <PageLayout>
          <HallOfFamePage />
        </PageLayout>
      );
    case "tournaments":
      return (
        <PageLayout after={<Podium />}>
          <TournamentsPage />
        </PageLayout>
      );
    case "notFound":
      return (
        <PageLayout>
          <NotFoundPage />
        </PageLayout>
      );
  }
}

export default function App() {
  const { pathname, hash, key, state } = useLocation();
  const navType = useNavigationType();
  const navigate = useNavigate();
  const route = useMemo(() => resolveRoute(pathname), [pathname]);

  // Title, description and link-preview tags follow the page when moving around without a reload.
  useEffect(() => {
    applyHead(headTags(pageMeta(route)));
  }, [route]);

  // Someone who switched language earlier gets that home page next time; a first visit from a Ukrainian
  // browser gets the Ukrainian one. Old links to
  // home-page sections that moved to their own pages (MOVED_SECTIONS) are sent there.
  useEffect(() => {
    if (route.page !== "home") return;
    const saved = savedLang();
    const lang = route.lang !== "ru" ? route.lang : (saved ?? (browserPrefersUk() ? "uk" : "ru"));
    const movedTo = Object.hasOwn(MOVED_SECTIONS, hash) ? MOVED_SECTIONS[hash] : undefined;
    if (movedTo) {
      // "#join" was the home page's joining band; on the newcomers page that block is "#ft-join".
      navigate(localize(movedTo, lang) + (hash === "#join" ? "#ft-join" : hash), { replace: true });
    } else if (lang !== route.lang) {
      navigate(localize("/", lang) + hash, { replace: true });
    }
    // Only on arrival: later switches go through the language switch itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After each move to another page: is this tab still on the live build? (staleTab.ts)
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) checkRelease();
    arrived.current = true;
  }, [key]);

  // Remember how far down each page the reader is, per history entry, for Back and Forward.
  const entry = useRef(key);
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => rememberScroll(entry.current, window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // After moving to another page: start at the top, or at the section in the #hash. Back and Forward (and a
  // reload) return to where the reader was on that page.
  const first = useRef(true);
  const shown = useRef(route);
  useLayoutEffect(() => {
    const prev = shown.current;
    shown.current = route;
    entry.current = key;
    const saved = navType === "POP" ? savedScroll(key) : undefined;
    if (saved !== undefined) {
      restoreScroll(saved);
      first.current = false;
      return;
    }
    if (first.current) {
      first.current = false;
      return;
    }
    // The language switch opens the same page in the other language: stay where the reader was.
    if (route.lang !== prev.lang && route.path === prev.path) return;
    // A filter, a league or a pair to compare changes the address but not the page (preventScrollReset): stay too.
    if (navType !== "POP" && keepsScroll(state)) return;
    const target = hash && document.getElementById(safeDecode(hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, hash, key, navType, state]);

  return (
    <RouteContext.Provider value={route}>
      <LangProvider lang={route.lang}>
        <Page route={route} />
      </LangProvider>
    </RouteContext.Provider>
  );
}
