import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { NOMINATIONS, rankNomination } from "../data/hallOfFame";
import { LATEST_WINNER_MONTH } from "../data/latestWinner";
import { useLang, useT } from "../i18n/lang";
import { hallOfFame } from "../i18n/hallOfFame";
import { league as dict } from "../i18n/league";
import { localize } from "../routes";
import AwardIcon from "./AwardIcon";
import HofPodium from "./HofPodium";
import "./HomeLeague.css";

/** A taste of the Hall of Fame: a few nominations that take turns on the steps. MVP first, as before. */
const SHOWN_IDS = ["mvp", "gold", "top3", "games", "winrate", "elo"];
const SHOWN = SHOWN_IDS.map((id) => NOMINATIONS.find((n) => n.id === id))
  .filter((n) => n !== undefined)
  .map((nomination) => ({ nomination, rows: rankNomination(nomination, false) }))
  .filter(({ rows }) => rows.length >= 3);

/**
 * Home: the club as a league. The Hall of Fame podium, with ways to the full Hall of Fame and to the monthly
 * winners (last month's winner is the gold card in the hero).
 *
 * The nominations change on their own while the block is on screen: an orange bar fills under the current one
 * (HomeLeague.css) and the next takes the steps when it is full. Pointing at or focusing
 * the block pauses it; picking a nomination stops it. With reduced motion the bar never runs, so nothing changes
 * unless the visitor picks.
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (SHOWN.length === 0) return null;
  const { nomination, rows } = SHOWN[index];
  const running = auto && onScreen && !held;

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
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false);
        }}
      >
        <div className="league__noms" role="group" aria-label={t.nominationsLabel}>
          {SHOWN.map(({ nomination: n }, i) => (
            <button
              key={n.id}
              type="button"
              className={`league__nom${i === index ? " is-active" : ""}`}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setAuto(false);
              }}
            >
              {n.award && <AwardIcon award={n.award} size={18} />}
              {hof.nominations[n.id].name}
              {i === index && auto && (
                <span
                  key={index}
                  className={`league__timer${running ? "" : " is-paused"}`}
                  aria-hidden="true"
                  onAnimationEnd={() => setIndex((current) => (current + 1) % SHOWN.length)}
                />
              )}
            </button>
          ))}
        </div>
        <p className="league__about" key={`about-${nomination.id}`}>
          {hof.nominations[nomination.id].about}
        </p>
        <div className="league__stage" key={nomination.id}>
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
