import immortal from "../assets/ranks/immortal.webp";
import legendary from "../assets/ranks/legendary.webp";

/** iMafia's rank gems (from imafia.org) for the two top titles. */
const GEMS: Record<string, string> = { immortal, legendary };

/** Letter ranks as `Ранг S` / `Rank S` (see playerTitle): the letter gets its own badge in iMafia's colours. */
const LETTER = /^\S+ ([SABC])$/;

/** A player's iMafia title: the gem or letter badge, then the name in the rank's colour. */
export default function RankTitle({ title, className }: { title: string; className: string }) {
  const key = title.trim().toLowerCase();
  const gem = GEMS[key];
  const letter = title.trim().match(LETTER)?.[1];
  const modifier = gem ? ` rank-title--${key}` : letter ? ` rank-title--${letter.toLowerCase()}` : "";
  return (
    <p className={`${className} rank-title${modifier}`}>
      {gem && <img className="rank-title__gem" src={gem} alt="" width={96} height={96} loading="lazy" decoding="async" />}
      {letter && (
        <span className="rank-title__letter" aria-hidden="true">
          <span>{letter}</span>
        </span>
      )}
      <span>{title}</span>
    </p>
  );
}
