import { Link } from "react-router";
import { playerByImafiaId, thumbFor } from "../data/playerDirectory";
import { photoProps } from "../data/playerPhoto";
import type { RatingRow, Season } from "../data/rating";
import { formatNumber, podiumRows, winRate, type RankMetric } from "../data/ratingView";
import { useLang, useT } from "../i18n/lang";
import { rating as dict } from "../i18n/rating";
import { textLang } from "../i18n/translit";
import { localize } from "../routes";
import NoPhoto from "../components/NoPhoto";
import MemberBadge from "../components/MemberBadge";

/** The profile photo when there is one; the small table thumb otherwise; the club's lion as a last resort. */
function PlayerPhoto({ id, size }: { id: string; size: number }) {
  const src = playerByImafiaId(id)?.photo ?? thumbFor(id);
  return (
    <span className="top3__photo" aria-hidden="true">
      {src ? <img {...photoProps(src, `${size}px`)} alt="" width={size} height={size} decoding="async" /> : <NoPhoto />}
    </span>
  );
}

/** A player's numbers, all one size: none of them is the headline. Points come first where the places follow them. */
function TopStats({ row, metric }: { row: RatingRow; metric: RankMetric | null }) {
  const t = useT(dict).podium.stats;
  const items: [string, string][] = [
    [t.avg, row.avg.toFixed(2)],
    [t.points, formatNumber(row.points)],
    [t.games, String(row.games)],
    [t.wins, String(row.wins)],
    [t.winRate, `${Math.round(winRate(row))}%`],
  ];
  if (metric === "points") items.unshift(items.splice(1, 1)[0]);
  return (
    <dl className="top-stats">
      {items.map(([label, value]) => (
        <div className="top-stats__item" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The nick, linking to the player's page when there is one; a long one wraps to two lines (the title has it whole). */
function TopName({ row }: { row: RatingRow }) {
  const { lang } = useLang();
  const player = playerByImafiaId(row.id);
  const className = "top-name";
  const nick = (
    <>
      <span className="top-name__text" lang={textLang(row.nick)}>
        {row.nick}
      </span>
      <MemberBadge id={row.id} />
    </>
  );
  return player ? (
    <Link className={className} to={localize(`/players/${player.slug}`, lang)} title={row.nick}>
      {nick}
    </Link>
  ) : (
    <span className={className} title={row.nick}>
      {nick}
    </span>
  );
}

/**
 * The shown table's top three (counted rows) on a podium: steps of different heights, 2 · 1 · 3 on wide screens
 * (1 · 2 · 3 for screen readers), first place on top on phones. Above each step the photo, the nick and the numbers, all the same size.
 */
export default function RatingPodium({ season, metric }: { season: Season; metric: RankMetric | null }) {
  const t = useT(dict);
  const top = podiumRows(season);
  if (top.length < 3) return null;

  return (
    <section className="top3" aria-label={t.podium.title}>
      <ol className="top3__list">
        {top.map((row, i) => (
          <li key={row.id} className={`top3__item is-${i + 1}`}>
            <PlayerPhoto id={row.id} size={160} />
            <div className="top3__body">
              <p className="visually-hidden">{t.podium.place(row.place)}</p>
              <TopName row={row} />
              <TopStats row={row} metric={metric} />
            </div>
            <div className="top3__step" aria-hidden="true">
              {row.place}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
