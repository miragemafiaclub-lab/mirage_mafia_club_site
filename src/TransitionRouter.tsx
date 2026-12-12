import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  Router,
  UNSAFE_createBrowserHistory as createBrowserHistory,
  type Location,
  type NavigationType,
  type Navigator,
} from "react-router";
import { splitLang } from "./routes";
import { keyLandingEntry, withKeptScroll } from "./scrollMemory";

type HistoryState = { action: NavigationType; location: Location };

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => {
    ready: Promise<void>;
    finished: Promise<void>;
    updateCallbackDone: Promise<void>;
  };
};

/** A cross-fade only when another page opens: not for a #section jump or the language switch on the same page. */
function opensAnotherPage(from: Location, to: Location) {
  return splitLang(from.pathname).path !== splitLang(to.pathname).path;
}

/** The pages in the header menu's order (home first): the wipe follows the menu line, right for a page further along. */
const PAGE_ORDER = ["/", "/players", "/rating", "/tournaments", "/hall-of-fame", "/first-time"];

function pageIndex(location: Location) {
  const path = splitLang(location.pathname).path;
  const index = PAGE_ORDER.findIndex((page) => page !== "/" && (path === page || path.startsWith(`${page}/`)));
  return index === -1 ? (path === "/" ? 0 : PAGE_ORDER.length) : index;
}

/**
 * The new page's high-priority picture (the home hero photo), decoded before the browser takes its snapshot,
 * so the page does not wipe in without it. Never waits longer than a beat: a slow network gets the page anyway.
 */
function firstImageReady(): Promise<void> {
  const img = document.querySelector<HTMLImageElement>('#main img[fetchpriority="high"]');
  if (!img || (img.complete && img.naturalWidth > 0)) return Promise.resolve();
  return Promise.race([img.decode().catch(() => undefined), new Promise((done) => setTimeout(done, 350))]).then(() => undefined);
}

function canAnimate() {
  const doc = document as ViewTransitionDocument;
  return (
    typeof doc.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * BrowserRouter, plus a View Transition between pages (styles in motion.css). The page swap is
 * rendered synchronously inside document.startViewTransition, so the browser snapshots the old
 * page, then the new one already scrolled to its place by App. Without support, or with reduced
 * motion, pages simply change. The first render is the same as BrowserRouter's, so hydration is untouched.
 */
export default function TransitionRouter({ children }: { children: ReactNode }) {
  const [history] = useState(() => {
    keyLandingEntry();
    return createBrowserHistory({ v5Compat: true });
  });
  // The history as the router's navigator, except that a move asking to keep the scroll says so in its entry (App).
  const [navigator] = useState<Navigator>(() => ({
    createHref: history.createHref,
    createURL: history.createURL,
    encodeLocation: history.encodeLocation,
    go: history.go,
    push: (to, state, opts) => history.push(to, withKeptScroll(state, opts?.preventScrollReset)),
    replace: (to, state, opts) => history.replace(to, withKeptScroll(state, opts?.preventScrollReset)),
  }));
  const [state, setState] = useState<HistoryState>({ action: history.action, location: history.location });
  const shown = useRef(state.location);

  useLayoutEffect(
    () =>
      history.listen((update) => {
        let next = update;
        // A plain #anchor link (the hero's arrow, the logo on the home page) adds a history entry of the browser's own,
        // without state: the router would name it "default", like every other such entry, and Back/Forward would open
        // it at the scroll left on another one. It gets a key of its own, as the landing entry does.
        if (next.location.key === "default") {
          keyLandingEntry();
          next = { ...next, location: history.location };
        }
        const from = shown.current;
        shown.current = next.location;
        if (opensAnotherPage(from, next.location) && canAnimate()) {
          // Back towards the start of the menu wipes from the left (motion.css reads it).
          document.documentElement.dataset.pageDir = pageIndex(next.location) < pageIndex(from) ? "back" : "forward";
          const transition = (document as ViewTransitionDocument).startViewTransition!(() => {
            flushSync(() => setState(next));
            return firstImageReady();
          });
          // A quick Back skips the running transition, and its promises reject ("Transition was skipped"). The page
          // swap still happens, so the rejections are expected: catch them so they don't land in the console.
          const ignore = () => {};
          transition?.ready?.catch(ignore);
          transition?.finished?.catch(ignore);
          transition?.updateCallbackDone?.catch(ignore);
        } else {
          setState(next);
        }
      }),
    [history],
  );

  return (
    <Router location={state.location} navigationType={state.action} navigator={navigator}>
      {children}
    </Router>
  );
}
