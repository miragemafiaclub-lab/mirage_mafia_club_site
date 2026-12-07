import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router";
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

/** How many nominations take turns, how often the next one comes, and how long one dissolves into the next. */
const COUNT = 12;
const STAY_MS = 4000;
const FADE_MS = 1400;

/** The ways one nomination can turn into the next; the preview picks one with ?anim=1..5 while we choose. */
const ANIMS = [
  { id: "fade", label: "1 · Растворение" },
  { id: "blur", label: "2 · Расфокус" },
  { id: "zoom", label: "3 · Наплыв" },
  { id: "wipe", label: "4 · Шторка" },
  { id: "spot", label: "5 · Прожектор" },
] as const;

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
 * Home: the Hall of Fame as a show. A random set of nominations, a new one on every visit, takes turns while the
 * block is on screen: every few seconds the current podium slowly dissolves and the next one appears through it.
 * Only the current nomination's name is shown (what comes next is a surprise). The arrows step through by hand.
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  const [params] = useSearchParams();
  // A random set for this visit, shown once the page is live (the server HTML and the first render agree on FIRST).
  const hydrated = useHydrated();
  const [random] = useState(randomSet);
  const shown = hydrated ? random : FIRST;
  const pick = hydrated ? Number(params.get("anim")) : 0;
  const anim = ANIMS[pick >= 1 && pick <= ANIMS.length ? pick - 1 : 0].id;
  // The turn counter: the current slide is keyed by it, so each turn mounts a fresh one that fades in, while
  // the one before it (prev) stays on top of it, fading out, for FADE_MS.
  const [turn, setTurn] = useState({ index: 0, seq: 0, prev: null as number | null });
  const [onScreen, setOnScreen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const fadeTimer = useRef<number | undefined>(undefined);
  const count = shown.length;

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** The given nomination comes; the current one dissolves under it. */
  const show = (next: number) => {
    window.clearTimeout(fadeTimer.current);
    setTurn((cur) => ({ index: ((next % count) + count) % count, seq: cur.seq + 1, prev: cur.index }));
    fadeTimer.current = window.setTimeout(() => setTurn((cur) => ({ ...cur, prev: null })), FADE_MS);
  };

  // The next nomination after STAY_MS, counted again after every turn (by hand too) and only while on screen.
  useEffect(() => {
    if (!onScreen || !hydrated || count < 2) return;
    const id = window.setTimeout(() => show((turn.index + 1) % count), STAY_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onScreen, hydrated, turn.seq, count]);

  useEffect(() => () => window.clearTimeout(fadeTimer.current), []);

  if (count === 0) return null;
  const current = shown[turn.index % count];
  const before = turn.prev === null ? null : shown[turn.prev % count];

  const name = ({ nomination }: Shown) => (
    <>
      {nomination.award && <AwardIcon award={nomination.award} size={30} />}
      {hof.nominations[nomination.id].name}
    </>
  );
  const body = ({ nomination, rows }: Shown) => (
    <>
      <p className="league__about">{hof.nominations[nomination.id].about}</p>
      <HofPodium rows={rows} nomination={nomination} />
    </>
  );

  return (
    <section className="league" aria-labelledby="league-title">
      <div className="league__head">
        <p className="league__eyebrow">{t.eyebrow}</p>
        <h2 className="league__title" id="league-title">
          {t.title}
        </h2>
        <p className="league__lead">{t.lead}</p>
      </div>

      <div
        ref={root}
        className="hof league__hof"
        data-anim={anim}
        style={{ "--league-fade": `${FADE_MS}ms` } as CSSProperties}
      >
        {hydrated && params.has("anim") && (
          <div className="league__pick" role="group" aria-label="Анимация">
            {ANIMS.map((a, i) => (
              <Link
                key={a.id}
                className={`league__pick-btn${a.id === anim ? " is-on" : ""}`}
                to={`?anim=${i + 1}`}
                replace
                preventScrollReset
              >
                {a.label}
              </Link>
            ))}
          </div>
        )}
        <div className="league__now">
          <button type="button" className="league__arrow" aria-label={hof.prev} onClick={() => show(turn.index - 1)}>
            <Arrow back />
          </button>
          <div className="league__stack">
            {before && (
              <h3 className="league__name league__slide is-out" key={`out-${turn.seq}`} aria-hidden="true">
                {name(before)}
              </h3>
            )}
            <h3 className="league__name league__slide is-in" key={`in-${turn.seq}`}>
              {name(current)}
            </h3>
          </div>
          <button type="button" className="league__arrow" aria-label={hof.next} onClick={() => show(turn.index + 1)}>
            <Arrow />
          </button>
        </div>
        <div className="league__stack league__stage">
          {before && (
            <div className="league__slide is-out" key={`out-${turn.seq}`} aria-hidden="true" inert>
              {body(before)}
            </div>
          )}
          <div className="league__slide is-in" key={`in-${turn.seq}`}>
            {body(current)}
          </div>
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
