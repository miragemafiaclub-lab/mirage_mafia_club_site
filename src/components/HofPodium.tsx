import { Link } from "react-router";
import NoPhoto from "./NoPhoto";
import RankTitle from "./RankTitle";
import type { HallRow, Nomination } from "../data/hallOfFame";
import { playerTitle } from "../data/players";
import { photoProps } from "../data/playerPhoto";
import { LOCALE, useLang, useT, type Lang } from "../i18n/lang";
import { hallOfFame as dict, unitFor } from "../i18n/hallOfFame";
import { displayName, textLang } from "../i18n/translit";
import { localize } from "../routes";
import "../pages/hall-of-fame.css";

/** Shown width of the photo, for picking the WebP copy. */
const PHOTO_SIZES = "120px";

type Dict = (typeof dict)["ru"];

const format = (n: number, lang: Lang, digits = 0) =>
  n.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });

function Crown() {
  return (
    <svg className="hof__crown" viewBox="0 0 34 26" fill="currentColor" aria-hidden="true">
      <path d="M2 8l7 6 8-12 8 12 7-6-3 16H5z" />
    </svg>
  );
}

/**
 * The round photo. On the podium (`link`) it also leads to the player's page: a second way to the same place
 * as the nick, so it is left out of the tab order; it carries the nick as its name, so no link is nameless.
 */
export function Photo({ row, link = false }: { row: HallRow; link?: boolean }) {
  const { lang } = useLang();
  const photo = row.player?.photo;
  const image = photo ? (
    <img {...photoProps(photo, PHOTO_SIZES)} alt="" width={120} height={120} loading="lazy" decoding="async" />
  ) : (
    <NoPhoto />
  );
  if (link && row.player) {
    return (
      <Link
        className="hof__photo hof__photo--link"
        to={localize(`/players/${row.player.slug}`, lang)}
        tabIndex={-1}
        aria-label={row.stats.nick}
      >
        {image}
      </Link>
    );
  }
  return <span className="hof__photo">{image}</span>;
}

/** The highlighted 30+ tournaments (or games / years) and, for tournament awards, "N of M · X%". */
export function Stat({ row, nomination, t, lang }: { row: HallRow; nomination: Nomination; t: Dict; lang: Lang }) {
  const { stats } = row;
  const side = stats[nomination.side];
  const label =
    nomination.side === "t30"
      ? t.tournaments30(side)
      : nomination.side === "years"
        ? t.yearsInMafia(format(side, lang, 1))
        : t.gamesCount(side);
  const won = stats[nomination.key];
  return (
    <span className="hof__stat">
      <span className="hof__chip">
        <b>{format(side, lang, nomination.side === "years" ? 1 : 0)}</b> {label}
      </span>
      {nomination.group === "tournaments" && stats.t30 > 0 && (
        <span className="hof__share">{t.outOf(won, stats.t30, Math.round((won / stats.t30) * 100))}</span>
      )}
    </span>
  );
}

export function Who({ row, lang, big }: { row: HallRow; lang: Lang; big?: boolean }) {
  const { player, stats } = row;
  const title = player ? playerTitle(player, lang) : null;
  const nick = player ? (
    <Link className="hof__nick" to={localize(`/players/${player.slug}`, lang)} lang={textLang(stats.nick)}>
      {stats.nick}
    </Link>
  ) : (
    <span className="hof__nick" lang={textLang(stats.nick)}>
      {stats.nick}
    </span>
  );
  const name = player?.name ? displayName(player.name, lang) : "";
  return big ? (
    <>
      {nick}
      {name && <span className="hof__name">{name}</span>}
      {title && <RankTitle className="hof__rank" title={title} />}
    </>
  ) : (
    <span className="hof__who">
      {nick}
      <span className="hof__who-line">
        {title && <RankTitle className="hof__rank" title={title} />}
        {name && <span className="hof__name">{name}</span>}
      </span>
    </span>
  );
}


/** The top three on steps (2nd, 1st, 3rd): the Hall of Fame page and the home page's league block. */
export default function HofPodium({
  rows,
  nomination,
  perTournament = false,
}: {
  rows: HallRow[];
  nomination: Nomination;
  perTournament?: boolean;
}) {
  const { lang } = useLang();
  const t = useT(dict);
  const text = t.nominations[nomination.id];
  const podium = [rows[1], rows[0], rows[2]].filter(Boolean);
  return (
    <div className="hof__steps">
      {podium.map((row) => (
        <div key={row.stats.nick} className={`hof__step is-${Math.min(row.place, 3)}`}>
          {row.place === 1 && <Crown />}
          <Photo row={row} link />
          <Who row={row} lang={lang} big />
          <Stat row={row} nomination={nomination} t={t} lang={lang} />
          <div className="hof__block">
            <span className="hof__place">{t.place(row.place)}</span>
            <span className="hof__value">
              {perTournament ? `${Math.round(row.value)}%` : format(row.value, lang, nomination.digits ?? 0)}
            </span>
            <span className="hof__unit">
              {perTournament ? t.shareUnit : unitFor(text.unit, row.value, lang, (nomination.digits ?? 0) > 0)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
