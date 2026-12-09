import { useId } from "react";
import { trophies, type ProfileRecord } from "../data/playerStats";
import { formatDate } from "../data/ratingView";
import { useT } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";
import { useRemembered } from "../pageMemory";

/** Cups shown before "show all": two shelves on desktop. */
const SHOWN = 12;

/** One laurel branch along an arc of the wreath: the stem and pairs of outlined leaves (all in currentColor). */
function branch(cx: number, cy: number, r: number, a0: number, a1: number, sweep: 0 | 1, n: number, leaf: number) {
  const rad = (a: number) => (a * Math.PI) / 180;
  const at = (a: number) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))] as const;
  const [x0, y0] = at(a0);
  const [x1, y1] = at(a1);
  const parts = [<path key="stem" d={`M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}`} />];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const [x, y] = at(a);
    const tangent = a + (a1 > a0 ? 90 : -90);
    for (const side of [-1, 1]) {
      parts.push(
        <ellipse
          key={`${i}${side}`}
          rx={leaf}
          ry={(leaf * 0.36).toFixed(1)}
          transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(tangent + side * 38).toFixed(1)}) translate(${leaf} 0)`}
        />,
      );
    }
  }
  return parts;
}

const LAUREL = [...branch(80, 72, 56, 112, 232, 1, 6, 8), ...branch(80, 72, 56, 68, -52, 0, 6, 8)];

/** The place as a large numeral inside a thin laurel wreath, in its metal's colour (the .trophy's --medal). */
function Wreath({ place }: { place: number }) {
  return (
    <svg className="trophy__wreath" viewBox="0 0 160 150" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.1">
        {LAUREL}
        <line x1="62" y1="132" x2="98" y2="132" />
      </g>
      <text x="80" y="98" textAnchor="middle" className="trophy__numeral" fill="currentColor">
        {place}
      </text>
    </svg>
  );
}

/** Every prize place 1–3 as a laurel-wreath numeral, newest first; the newest dozen until "show all". */
export default function TrophyCabinet({ profile }: { profile: ProfileRecord }) {
  const t = useT(dict);
  const listId = useId();
  const [showAll, setShowAll] = useRemembered("trophies-all", false);
  const cups = trophies(profile);
  if (cups.length === 0) return <p className="player-stats__note">{t.prizesNone}</p>;

  return (
    <div className="trophies">
      <ol className="trophies__shelves" id={listId}>
        {(showAll ? cups : cups.slice(0, SHOWN)).map((prize, index) => {
          const date = formatDate(`${prize.date}T12:00:00Z`);
          return (
            <li key={`${prize.id}-${prize.place}-${index}`} className={`trophy is-top-${prize.place}`}>
              <div className="trophy__stand">
                <Wreath place={prize.place} />
              </div>
              <a
                className="trophy__name"
                href={`https://imafia.org/tournament/${prize.id}`}
                target="_blank"
                rel="noopener noreferrer"
                title={prize.name}
              >
                <span className="line-text">{prize.name}</span>
              </a>
              <p className="trophy__meta">
                <span className="trophy__place">{t.medal(prize.place)}</span>
                <span>{date}</span>
              </p>
            </li>
          );
        })}
      </ol>
      {cups.length > SHOWN && (
        <button
          type="button"
          className="page__btn player-stats__more"
          aria-expanded={showAll}
          aria-controls={listId}
          onClick={() => setShowAll((v) => !v)}
        >
          {showAll ? t.showFewer : t.showAll(cups.length)}
        </button>
      )}
    </div>
  );
}
