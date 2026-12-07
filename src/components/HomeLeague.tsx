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

/** How many nominations take turns, and how long each stays (the fill on its pill runs this long). */
const COUNT = 6;
const STAY_MS = 5000;
/** The old podium steps down before the next one rises (the length of league-leave in HomeLeague.css). */
const LEAVE_MS = 320;

/** Every nomination with a full podium. */
const ELIGIBLE: Shown[] = NOMINATIONS.map((nomination) => ({ nomination, rows: rankNomination(nomination, false) })).filter(
  ({ rows }) => rows.length >= 3,
);

/** The prerendered page shows the first six, MVP first; the browser swaps in a random six right away. */
const FIRST: Shown[] = ELIGIBLE.slice(0, COUNT);

function randomSix(): Shown[] {
  const pool = [...ELIGIBLE];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, COUNT);
}

/**
 * Home: the Hall of Fame as a show. Six nominations, a different random six on every visit, take turns on the
 * podium while the block is on screen: the current pill fills with orange, and when it is full the steps go
 * down and the next nomination's players rise onto them. Picking a pill shows it and stops the turns.
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  // A random six for this visit, shown once the page is live (the server HTML and the first render agree on FIRST).
  const hydrated = useHydrated();
  const [random] = useState(randomSix);
  const shown = hydrated ? random : FIRST;
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [auto, setAuto] = useState(true);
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

  /** Steps down, then the given nomination rises. */
  const show = (next: number) => {
    window.clearTimeout(leaveTimer.current);
    setLeaving(true);
    leaveTimer.current = window.setTimeout(() => {
      setIndex(next);
      setLeaving(false);
    }, LEAVE_MS);
  };

  if (shown.length === 0) return null;
  const { nomination, rows } = shown[Math.min(index, shown.length - 1)];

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
        <div className="league__noms" role="group" aria-label={t.nominationsLabel}>
          {shown.map(({ nomination: n }, i) => {
            const active = i === index;
            const counting = active && auto && !leaving;
            return (
              <button
                key={n.id}
                type="button"
                className={`league__nom${active ? " is-active" : ""}${counting ? " is-counting" : ""}`}
                aria-pressed={active}
                onClick={() => {
                  setAuto(false);
                  if (!active) show(i);
                }}
              >
                {counting && (
                  <span
                    key={`${n.id}-${index}`}
                    className={`league__fill${onScreen ? "" : " is-paused"}`}
                    aria-hidden="true"
                    onAnimationEnd={() => show((index + 1) % shown.length)}
                  />
                )}
                <span className="league__nom-text">
                  {n.award && <AwardIcon award={n.award} size={18} />}
                  {hof.nominations[n.id].name}
                </span>
              </button>
            );
          })}
        </div>
        <p className={`league__about${leaving ? " is-leaving" : ""}`} key={`about-${nomination.id}`}>
          {hof.nominations[nomination.id].about}
        </p>
        <div className={`league__stage${leaving ? " is-leaving" : ""}`} key={nomination.id}>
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
