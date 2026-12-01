import { useId, useState } from "react";
import { trophies, type ProfileRecord } from "../data/playerStats";
import { formatDate } from "../data/ratingView";
import { useT } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";

/** Cups shown before "show all": two shelves on desktop. */
const SHOWN = 12;

const METALS = {
  gold: ["#6f4f0e", "#b8861f", "#f7df92", "#e3b341", "#7d5a12"],
  silver: ["#575b61", "#9da1a8", "#f5f6f8", "#c9ccd1", "#63676e"],
  bronze: ["#55300f", "#9c5f2a", "#f0b27c", "#c9844a", "#64391a"],
} as const;
type Metal = keyof typeof METALS;
const METAL_BY_PLACE: Record<number, Metal> = { 1: "gold", 2: "silver", 3: "bronze" };

/** Gradients for the three metals, drawn once per page and shared by every cup. */
function CupDefs({ prefix }: { prefix: string }) {
  return (
    <svg className="trophies__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {(Object.keys(METALS) as Metal[]).map((metal) => {
          const [edge, mid, shine, body, dark] = METALS[metal];
          return (
            <g key={metal}>
              {/* Across the cup: dark edges, a bright band left of centre — a turned, polished body. */}
              <linearGradient id={`${prefix}-${metal}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={edge} />
                <stop offset="0.22" stopColor={mid} />
                <stop offset="0.38" stopColor={shine} />
                <stop offset="0.55" stopColor={body} />
                <stop offset="0.85" stopColor={mid} />
                <stop offset="1" stopColor={dark} />
              </linearGradient>
              {/* Down the bowl: light from above. */}
              <linearGradient id={`${prefix}-${metal}-v`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
                <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.32" />
              </linearGradient>
              <linearGradient id={`${prefix}-${metal}-rim`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={mid} />
                <stop offset="0.4" stopColor={shine} />
                <stop offset="1" stopColor={mid} />
              </linearGradient>
            </g>
          );
        })}
        <linearGradient id={`${prefix}-base`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2c2520" />
          <stop offset="1" stopColor="#120f0d" />
        </linearGradient>
        <linearGradient id={`${prefix}-base-side`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** A classic two-handled cup on a dark plinth with an engraved plate. Decorative: the caption says the place. */
function Cup({ prefix, place }: { prefix: string; place: number }) {
  const metal = METAL_BY_PLACE[place];
  const fill = `url(#${prefix}-${metal})`;
  const shade = `url(#${prefix}-${metal}-v)`;
  return (
    <svg className="trophy__cup" viewBox="0 0 100 128" aria-hidden="true" focusable="false">
      {/* Handles */}
      <path d="M26 26c-14-1-17 9-14 16 3 7 11 10 18 11" fill="none" stroke={fill} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M74 26c14-1 17 9 14 16-3 7-11 10-18 11" fill="none" stroke={fill} strokeWidth="4.5" strokeLinecap="round" />
      {/* Bowl */}
      <path d="M22 18h56c0 25-8 44-28 48C30 62 22 43 22 18z" fill={fill} />
      <path d="M22 18h56c0 25-8 44-28 48C30 62 22 43 22 18z" fill={shade} />
      {/* A band round the bowl and a soft highlight down its left side */}
      <path d="M23.6 30h52.8" stroke="#000" strokeOpacity="0.22" strokeWidth="1.2" />
      <path d="M23.8 31.2h52.4" stroke="#fff" strokeOpacity="0.25" strokeWidth="0.6" />
      <path d="M31 22c0 16 4 30 13 38" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round" />
      {/* Rim and the dark inside of the cup */}
      <ellipse cx="50" cy="18" rx="28" ry="4.2" fill={`url(#${prefix}-${metal}-rim)`} />
      <ellipse cx="50" cy="18.4" rx="25" ry="2.6" fill="#000" fillOpacity="0.45" />
      {/* Stem: neck, knot, flared foot */}
      <path d="M45 65h10l-2 10h-6z" fill={fill} />
      <ellipse cx="50" cy="77" rx="7.5" ry="3" fill={fill} />
      <path d="M46.5 79h7c0 5 4 8 9 10H37.5c5-2 9-5 9-10z" fill={fill} />
      <path d="M46.5 79h7c0 5 4 8 9 10H37.5c5-2 9-5 9-10z" fill={shade} />
      <rect x="35" y="89" width="30" height="4" rx="1" fill={fill} />
      {/* Plinth with an engraved plate */}
      <rect x="27" y="93" width="46" height="34" rx="2" fill={`url(#${prefix}-base)`} />
      <rect x="27" y="93" width="46" height="34" rx="2" fill={`url(#${prefix}-base-side)`} />
      <path d="M27.5 93.6h45" stroke="#fff" strokeOpacity="0.14" strokeWidth="0.8" />
      <rect x="37" y="101" width="26" height="18" rx="1.5" fill={fill} />
      <rect x="38.2" y="102.2" width="23.6" height="15.6" rx="1" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="0.7" />
      <text x="50" y="115.6" textAnchor="middle" className="trophy__plate-num" fill="#fff" fillOpacity="0.35">
        {place}
      </text>
      <text x="50" y="115" textAnchor="middle" className="trophy__plate-num" fill="#2a1a06" fillOpacity="0.85">
        {place}
      </text>
    </svg>
  );
}

/** Every prize place 1–3 as a cup on a shelf, newest first; the newest dozen until "show all". */
export default function TrophyCabinet({ profile }: { profile: ProfileRecord }) {
  const t = useT(dict);
  const prefix = `cup${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const listId = useId();
  const [showAll, setShowAll] = useState(false);
  const cups = trophies(profile);
  if (cups.length === 0) return <p className="player-stats__note">{t.prizesNone}</p>;

  return (
    <div className="trophies">
      <CupDefs prefix={prefix} />
      <ol className="trophies__shelves" id={listId}>
        {(showAll ? cups : cups.slice(0, SHOWN)).map((prize, index) => {
          const date = formatDate(`${prize.date}T12:00:00Z`);
          return (
            <li key={`${prize.id}-${prize.place}-${index}`} className={`trophy is-top-${prize.place}`}>
              <div className="trophy__stand">
                <Cup prefix={prefix} place={prize.place} />
              </div>
              <a
                className="trophy__name"
                href={`https://imafia.org/tournament/${prize.id}`}
                target="_blank"
                rel="noopener noreferrer"
                title={prize.name}
              >
                {prize.name}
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
