import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import LangProvider from "./i18n/LangProvider";
import { savedLang } from "./i18n/lang";
import { applyHead, headTags, pageMeta } from "./meta";
import Podium from "./components/Podium";
import Winners from "./components/Winners";
import ComparePage from "./pages/ComparePage";
import FirstTimePage from "./pages/FirstTimePage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import PlayersPage from "./pages/PlayersPage";
import PageLayout from "./pages/PageLayout";
import PlayerPage from "./pages/PlayerPage";
import RatingPage from "./pages/RatingPage";
import TournamentsPage from "./pages/TournamentsPage";
import { RouteContext } from "./RouteContext";
import { STATIC_PAGES, localize, resolveRoute, type Route } from "./routes";

/** Home-page sections that moved to the tournaments page: old "/#podium" links still find them. */
const MOVED_TO_TOURNAMENTS = ["#podium", "#winners"];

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
        <PageLayout>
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
    case "tournaments":
      return (
        <PageLayout
          after={
            <>
              <Podium />
              <Winners />
            </>
          }
        >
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
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const route = useMemo(() => resolveRoute(pathname), [pathname]);

  // Title, description and link-preview tags follow the page when moving around without a reload.
  useEffect(() => {
    applyHead(headTags(pageMeta(route)));
  }, [route]);

  // Someone who switched to English earlier gets the English home page next time. Old links to the podium and the
  // month winners (once home-page sections, now on the tournaments page) are sent there.
  useEffect(() => {
    if (route.page !== "home") return;
    const lang = route.lang === "ru" && savedLang() === "en" ? "en" : route.lang;
    if (MOVED_TO_TOURNAMENTS.includes(hash)) {
      navigate(localize(STATIC_PAGES.tournaments, lang) + hash, { replace: true });
    } else if (lang !== route.lang) {
      navigate(localize("/", lang) + hash, { replace: true });
    }
    // Only on arrival: later switches go through the language switch itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After moving to another page: start at the top, or at the section in the #hash.
  const first = useRef(true);
  const shown = useRef(route);
  useLayoutEffect(() => {
    const prev = shown.current;
    shown.current = route;
    if (first.current) {
      first.current = false;
      return;
    }
    // The language switch opens the same page in the other language: stay where the reader was.
    if (route.lang !== prev.lang && route.path === prev.path) return;
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, hash]);

  return (
    <RouteContext.Provider value={route}>
      <LangProvider lang={route.lang}>
        <Page route={route} />
      </LangProvider>
    </RouteContext.Provider>
  );
}
