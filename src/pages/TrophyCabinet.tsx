import { useId, useState } from "react";
import cupBronze from "../assets/trophies/cup-bronze.webp";
import cupGold from "../assets/trophies/cup-gold.webp";
import cupSilver from "../assets/trophies/cup-silver.webp";
import { trophies, type ProfileRecord } from "../data/playerStats";
import { formatDate } from "../data/ratingView";
import { useT } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";

/** Cups shown before "show all": two shelves on desktop. */
const SHOWN = 12;

/** 3D-rendered cups (satin metal on a black marble block with the place on a plate), one per medal. */
const CUP_BY_PLACE: Record<number, string> = { 1: cupGold, 2: cupSilver, 3: cupBronze };

/** Every prize place 1–3 as a cup on a shelf, newest first; the newest dozen until "show all". */
export default function TrophyCabinet({ profile }: { profile: ProfileRecord }) {
  const t = useT(dict);
  const listId = useId();
  const [showAll, setShowAll] = useState(false);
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
                <img
                  className="trophy__cup"
                  src={CUP_BY_PLACE[prize.place] ?? cupBronze}
                  alt=""
                  width={247}
                  height={420}
                  loading="lazy"
                  decoding="async"
                />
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
