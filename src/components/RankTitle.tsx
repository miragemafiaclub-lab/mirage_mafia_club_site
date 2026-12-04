import immortal from "../assets/ranks/immortal.webp";
import legendary from "../assets/ranks/legendary.webp";

/** iMafia's rank gems (from imafia.org) for the two top titles; other titles stay plain text. */
const GEMS: Record<string, string> = { immortal, legendary };

/** A player's iMafia title: the gem and the name in the gem's colour for Immortal and Legendary. */
export default function RankTitle({ title, className }: { title: string; className: string }) {
  const key = title.trim().toLowerCase();
  const gem = GEMS[key];
  return (
    <p className={`${className} rank-title${gem ? ` rank-title--${key}` : ""}`}>
      {gem && <img className="rank-title__gem" src={gem} alt="" width={96} height={96} loading="lazy" decoding="async" />}
      <span>{title}</span>
    </p>
  );
}
