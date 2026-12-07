import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { NOMINATIONS, rankNomination, type HallRow, type Nomination } from "../data/hallOfFame";
import { LATEST_WINNER_MONTH } from "../data/latestWinner";
import { useHydrated } from "../hooks/useHydrated";
import { useLang, useT } from "../i18n/lang";
import { hallOfFame } from "../i18n/hallOfFame";
import { league as dict } from "../i18n/league";
import { localize } from "../routes";
import AwardIcon from "./AwardIcon";
import HofPodium from "./HofPodium";
import "./HomeLeague.css";

type Shown = { nomination: Nomination; rows: HallRow[] };

/** How many nominations take turns, and how long each stays (the bar under its name runs this long). */
const COUNT = 12;
const STAY_MS = 3300;
/** The old podium steps down before the next one rises (the length of league-leave in HomeLeague.css). */
const LEAVE_MS = 220;

/** Every nomination with a full podium. */
const ELIGIBLE: Shown[] = NOMINATIONS.map((nomination) => ({ nomination, rows: rankNomination(nomination, false) })).filter(
  ({ rows }) => rows.length >= 3,
);

/** The prerendered page shows them in the Hall of Fame's order, MVP first; the browser swaps in a random set. */
const FIRST: Shown[] = ELIGIBLE.slice(0, COUNT);

function randomSet(): Shown[] {
  const pool = [...ELIGIBLE];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, COUNT);
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Home: the Hall of Fame as a show. A random set of nominations, a new one on every visit, takes turns on the
 * podium while the block is on screen. Only the current nomination's name is shown (what comes next is a
 * surprise): an orange bar fills under it, and when it is full the steps go down and the next nomination's
 * players rise onto them. The arrows step through by hand; the turns carry on from there.
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  // A random set for this visit, shown once the page is live (the server HTML and the first render agree on FIRST).
  const hydrated = useHydrated();
  const [random] = useState(randomSet);
  const shown = hydrated ? random : FIRST;
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const leaveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  if (shown.length === 0) return null;
  const count = shown.length;
  const { nomination, rows } = shown[index % count];

  /** Steps down, then the given nomination rises. */
  const show = (next: number) => {
    window.clearTimeout(leaveTimer.current);
    setLeaving(true);
    leaveTimer.current = window.setTimeout(() => {
      setIndex(((next % count) + count) % count);
      setLeaving(false);
    }, LEAVE_MS);
  };

  return (
    <section className="league" aria-labelledby="league-title">
      <div className="league__head">
        <p className="league__eyebrow">{t.eyebrow}</p>
        <h2 className="league__title" id="league-title">
          {t.title}
        </h2>
        <p className="league__lead">{t.lead}</p>
      </div>

      <div ref={root} className="hof league__hof" style={{ "--league-stay": `${STAY_MS}ms` } as CSSProperties}>
        <div className="league__now">
          <button type="button" className="league__arrow" aria-label={hof.prev} onClick={() => show(index - 1)}>
            <Arrow back />
          </button>
          <h3 className={`league__name${leaving ? " is-leaving" : ""}`} key={nomination.id}>
            {nomination.award && <AwardIcon award={nomination.award} size={30} />}
            {hof.nominations[nomination.id].name}
          </h3>
          <button type="button" className="league__arrow" aria-label={hof.next} onClick={() => show(index + 1)}>
            <Arrow />
          </button>
        </div>
        <div className="league__track" aria-hidden="true">
          {!leaving && (
            <span
              key={`${nomination.id}-${index}`}
              className={`league__bar${onScreen ? "" : " is-paused"}`}
              onAnimationEnd={() => show(index + 1)}
            />
          )}
        </div>
        <p className={`league__about${leaving ? " is-leaving" : ""}`} key={`about-${nomination.id}`}>
          {hof.nominations[nomination.id].about}
        </p>
        <div className={`league__stage${leaving ? " is-leaving" : ""}`} key={`stage-${nomination.id}`}>
          <HofPodium rows={rows} nomination={nomination} />
        </div>
        <div className="league__actions">
          <Link className="page__btn league__more" to={localize("/hall-of-fame", lang)}>
            {t.allHof} <span aria-hidden="true">→</span>
          </Link>
          {LATEST_WINNER_MONTH && (
            <Link className="page__btn league__more" to={`${localize("/rating", lang)}#winners`}>
              {t.allMonths} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
