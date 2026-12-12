import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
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
import ShareSwitch from "./ShareSwitch";
import "./HomeLeague.css";

/** A nomination and its top: by total awards, and (tournament awards only) by share of 30+ tournaments. */
type Shown = { nomination: Nomination; rows: HallRow[]; shareRows: HallRow[] | null };

/** How many nominations take turns, how often the next one comes, and how long one dissolves into the next. */
const COUNT = 12;
const STAY_MS = 4000;
const FADE_MS = 1400;

/** Every nomination with a full podium. */
const ELIGIBLE: Shown[] = NOMINATIONS.map((nomination) => {
  const shareRows = nomination.group === "tournaments" ? rankNomination(nomination, true) : [];
  return { nomination, rows: rankNomination(nomination, false), shareRows: shareRows.length >= 3 ? shareRows : null };
}).filter(({ rows }) => rows.length >= 3);

/** The prerendered page shows them in the Hall of Fame's order, MVP first; the browser swaps in a random set. */
const FIRST: Shown[] = ELIGIBLE.slice(0, COUNT);

/** This tab's set and the nomination on show, so coming back to the home page finds the card as it was left. */
const MEMORY = "mirage-league";
type Memory = { ids: string[]; index: number; share?: boolean };

function recall(): Memory | null {
  try {
    return typeof sessionStorage === "undefined" ? null : (JSON.parse(sessionStorage.getItem(MEMORY) ?? "null") as Memory | null);
  } catch {
    return null;
  }
}

function memorize(memory: Memory) {
  try {
    sessionStorage.setItem(MEMORY, JSON.stringify(memory));
  } catch {
    // Storage off: the next visit simply gets a new set.
  }
}

/** The set this tab already showed, else a new random one. */
function visitSet(): Shown[] {
  const ids = recall()?.ids;
  const kept = ids?.map((id) => ELIGIBLE.find((s) => s.nomination.id === id)).filter((s): s is Shown => !!s);
  return kept && kept.length === ids!.length && kept.length > 0 ? kept : randomSet();
}

function randomSet(): Shown[] {
  const pool = [...ELIGIBLE];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, COUNT);
}

/** Focus that came from the keyboard (a mouse click on a button is not :focus-visible, so it does not hold the show). */
function keyboardFocus(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

function HoldIcon({ held }: { held: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {held ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
    </svg>
  );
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
 * block is on screen: every few seconds the card turns over and the next nomination is on its back.
 * Only the current nomination's name is shown (what comes next is a surprise). The arrows step through by hand.
 * While the card is pressed (mouse button or finger down) the current nomination stays; let go and it goes on.
 * The pause button holds it until pressed again (for the keyboard).
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  // A random set for this visit, shown once the page is live (the server HTML and the first render agree on FIRST).
  const hydrated = useHydrated();
  const [random] = useState(visitSet);
  const shown = hydrated ? random : FIRST;
  // The turn counter: the current slide is keyed by it, so each turn mounts a fresh one that fades in, while
  // the one before it (prev) stays on top of it, fading out, for FADE_MS.
  const [turn, setTurn] = useState({ index: 0, seq: 0, prev: null as number | null });
  const [onScreen, setOnScreen] = useState(false);
  const [held, setHeld] = useState(false);
  const [pressed, setPressed] = useState(false);
  // Keyboard focus on the card (a nick, the count switch): a turn would unmount the focused element and drop focus
  // onto the page body, so the nomination stays while it is there.
  const [focused, setFocused] = useState(false);
  // Total awards or share of 30+ tournaments, kept across turns; nominations without a share ignore it.
  const [share, setShare] = useState(false);
  const restored = useRef(false);
  const stopped = held || pressed || focused;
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

  // Once live: back on the nomination (and the count) this tab left, before the page is painted.
  useLayoutEffect(() => {
    if (!hydrated || restored.current) return;
    restored.current = true;
    const memory = recall();
    if (memory && memory.index > 0 && memory.index < random.length) setTurn({ index: memory.index, seq: 0, prev: null });
    if (memory?.share) setShare(true);
  }, [hydrated, random.length]);

  useEffect(() => {
    if (hydrated && restored.current) memorize({ ids: random.map((s) => s.nomination.id), index: turn.index, share });
  }, [hydrated, random, turn.index, share]);

  /** The given nomination comes; the current one dissolves under it. */
  const show = (next: number) => {
    window.clearTimeout(fadeTimer.current);
    setTurn((cur) => ({ index: ((next % count) + count) % count, seq: cur.seq + 1, prev: cur.index }));
    fadeTimer.current = window.setTimeout(() => setTurn((cur) => ({ ...cur, prev: null })), FADE_MS);
  };

  // The next nomination after STAY_MS, counted again after every turn (by hand too) and only while on screen.
  useEffect(() => {
    if (stopped || !onScreen || !hydrated || count < 2) return;
    const id = window.setTimeout(() => show((turn.index + 1) % count), STAY_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopped, onScreen, hydrated, turn.seq, count]);

  useEffect(() => () => window.clearTimeout(fadeTimer.current), []);

  if (count === 0) return null;
  const current = shown[turn.index % count];
  const before = turn.prev === null ? null : shown[turn.prev % count];

  const slide = ({ nomination, rows, shareRows }: Shown) => {
    const perTournament = share && shareRows !== null;
    return (
    <>
      <h3 className="league__name">
        {nomination.award && <AwardIcon award={nomination.award} size={30} />}
        {hof.nominations[nomination.id].name}
      </h3>
      <p className="league__about">{hof.nominations[nomination.id].about}</p>
      {shareRows && <ShareSwitch className="league__switch" share={share} onChange={setShare} />}
      <HofPodium
        key={String(perTournament)}
        rows={perTournament ? shareRows : rows}
        nomination={nomination}
        perTournament={perTournament}
      />
    </>
    );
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

      <div
        ref={root}
        className="hof league__hof"
        style={{ "--league-fade": `${FADE_MS}ms` } as CSSProperties}
      >
        <div className="league__deck">
          <div className="league__nav">
            <button type="button" className="league__arrow" aria-label={hof.prev} onClick={() => show(turn.index - 1)}>
              <Arrow back />
            </button>
            <div className="league__nav-end">
              <button
                type="button"
                className={`league__arrow league__hold${held ? " is-held" : ""}`}
                aria-label={t.hold}
                aria-pressed={held}
                onClick={() => setHeld((h) => !h)}
              >
                <HoldIcon held={held} />
              </button>
              <button type="button" className="league__arrow" aria-label={hof.next} onClick={() => show(turn.index + 1)}>
                <Arrow />
              </button>
            </div>
          </div>
          {/* Pressing the card holds the nomination while it is pressed; the button above holds it by keyboard. */}
          <div
            className={`league__stack${stopped ? " is-held" : ""}`}
            onPointerDown={(e) => {
              if (e.button === 0) setPressed(true);
            }}
            onPointerUp={() => setPressed(false)}
            onPointerCancel={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onFocus={(e) => setFocused(keyboardFocus(e.target))}
            onBlur={(e) => {
              if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setFocused(false);
            }}
          >
            {before && (
              <div className="league__slide is-out" key={`out-${turn.seq}`} aria-hidden="true" inert>
                {slide(before)}
              </div>
            )}
            <div className="league__slide is-in" key={`in-${turn.seq}`}>
              {slide(current)}
            </div>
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
