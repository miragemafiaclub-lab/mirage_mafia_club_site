import { useState } from "react";
import { Link } from "react-router";
import AwardIcon from "../components/AwardIcon";
import NominationIcon from "../components/NominationIcon";
import NoPhoto from "../components/NoPhoto";
import RankTitle from "../components/RankTitle";
import {
  MIN_TOURNAMENTS_FOR_SHARE,
  NOMINATION_GROUPS,
  NOMINATIONS,
  rankNomination,
  type HallRow,
  type Nomination,
} from "../data/hallOfFame";
import { playerTitle } from "../data/players";
import { LOCALE, useLang, useT, type Lang } from "../i18n/lang";
import { hallOfFame as dict, unitFor } from "../i18n/hallOfFame";
import { displayName, textLang } from "../i18n/translit";
import { localize } from "../routes";
import "./hall-of-fame.css";
import { photoProps } from "../data/playerPhoto";

/** Shown width of the photo, for picking the WebP copy. */
const PHOTO_SIZES = "120px";

type Dict = (typeof dict)["ru"];

/** Rows shown next to the podium before "show all". */
const LIST_PREVIEW = 6;

const format = (n: number, lang: Lang, digits = 0) =>
  n.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });

function Crown() {
  return (
    <svg className="hof__crown" viewBox="0 0 34 26" fill="currentColor" aria-hidden="true">
      <path d="M2 8l7 6 8-12 8 12 7-6-3 16H5z" />
    </svg>
  );
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

function Photo({ row }: { row: HallRow }) {
  const photo = row.player?.photo;
  return (
    <span className="hof__photo">
      {photo ? <img {...photoProps(photo, PHOTO_SIZES)} alt="" width={120} height={120} loading="lazy" decoding="async" /> : <NoPhoto />}
    </span>
  );
}

/** The highlighted 30+ tournaments (or games / years) and, for tournament awards, "N of M · X%". */
function Stat({ row, nomination, t, lang }: { row: HallRow; nomination: Nomination; t: Dict; lang: Lang }) {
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

function Who({ row, lang, big }: { row: HallRow; lang: Lang; big?: boolean }) {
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

export default function HallOfFamePage() {
  const { lang } = useLang();
  const t = useT(dict);
  const [nominationId, setNominationId] = useState(NOMINATIONS[0].id);
  const [share, setShare] = useState(false);
  const [open, setOpen] = useState(false);

  const nomination = NOMINATIONS.find((n) => n.id === nominationId)!;
  const inGroup = NOMINATIONS.filter((n) => n.group === nomination.group);
  const index = inGroup.indexOf(nomination);
  const perTournament = share && nomination.group === "tournaments";
  const rows = rankNomination(nomination, perTournament);
  const text = t.nominations[nomination.id];
  const unit = (row: HallRow) =>
    perTournament ? t.shareUnit : unitFor(text.unit, row.value, lang, (nomination.digits ?? 0) > 0);
  const value = (row: HallRow) =>
    perTournament ? `${Math.round(row.value)}%` : format(row.value, lang, nomination.digits ?? 0);

  const choose = (id: string) => {
    setNominationId(id);
    setOpen(false);
  };
  const step = (by: number) => choose(inGroup[(index + by + inGroup.length) % inGroup.length].id);

  const podium = [rows[1], rows[0], rows[2]].filter(Boolean);
  const rest = rows.slice(3);
  const shown = open ? rest : rest.slice(0, LIST_PREVIEW);

  return (
    <div className="hof">
      <p className="page__eyebrow">{t.eyebrow}</p>
      <h1 className="page__title">{t.title}</h1>
      <p className="page__lead">{t.lead}</p>

      <div className="hof__groups" role="group" aria-label={t.pick}>
        {NOMINATION_GROUPS.map((group) => (
          <button
            key={group}
            type="button"
            className="hof__group"
            aria-pressed={group === nomination.group}
            onClick={() => choose(NOMINATIONS.find((n) => n.group === group)!.id)}
          >
            <b>{t.groups[group]}</b>
            <span>{t.nominationsCount(NOMINATIONS.filter((n) => n.group === group).length)}</span>
          </button>
        ))}
      </div>

      <div className="hof__picker">
        <button type="button" className="hof__arrow" aria-label={t.prev} onClick={() => step(-1)}>
          <Arrow back />
        </button>
        <label className="hof__pick">
          <span className="hof__icon" aria-hidden="true">
            {nomination.award ? (
              <AwardIcon award={nomination.award} size={36} className="hof__award" />
            ) : (
              <NominationIcon id={nomination.id} size={36} className="hof__award" />
            )}
          </span>
          <span className="hof__pick-text">
            <span className="hof__pick-name">
              {text.name}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </span>
            <span className="hof__pick-about">{text.about}</span>
          </span>
          <select aria-label={t.pick} value={nomination.id} onChange={(e) => choose(e.target.value)}>
            {inGroup.map((n) => (
              <option key={n.id} value={n.id}>
                {t.nominations[n.id].name}
              </option>
            ))}
          </select>
        </label>
        <span className="hof__count">
          {t.position(index + 1, inGroup.length)}
          <br />
          {t.playersCount(rows.length)}
        </span>
        <button type="button" className="hof__arrow" aria-label={t.next} onClick={() => step(1)}>
          <Arrow />
        </button>
      </div>

      {nomination.group === "tournaments" && (
        <div className="hof__mode">
          <span>{t.countBy}</span>
          <div className="hof__seg" role="group" aria-label={t.countBy}>
            <button type="button" aria-pressed={!share} onClick={() => (setShare(false), setOpen(false))}>
              {t.modes.total}
            </button>
            <button type="button" aria-pressed={share} onClick={() => (setShare(true), setOpen(false))}>
              {t.modes.share}
            </button>
          </div>
          <span className="hof__mode-note">{share ? t.modeNotes.share(MIN_TOURNAMENTS_FOR_SHARE) : t.modeNotes.total}</span>
        </div>
      )}

      <div className="hof__stage" key={`${nomination.id}-${perTournament}`}>
        <div className="hof__steps">
          {podium.map((row) => (
            <div key={row.stats.nick} className={`hof__step is-${Math.min(row.place, 3)}`}>
              {row.place === 1 && <Crown />}
              <Photo row={row} />
              <Who row={row} lang={lang} big />
              <Stat row={row} nomination={nomination} t={t} lang={lang} />
              <div className="hof__block">
                <span className="hof__place">{t.place(row.place)}</span>
                <span className="hof__value">{value(row)}</span>
                <span className="hof__unit">{unit(row)}</span>
              </div>
            </div>
          ))}
        </div>

        <div>
          <ol className="hof__list" start={4}>
            {shown.map((row) => (
              <li key={row.stats.nick} className="hof__row">
                <span className="hof__row-place">{row.place}</span>
                <Photo row={row} />
                <Who row={row} lang={lang} />
                <Stat row={row} nomination={nomination} t={t} lang={lang} />
                <span className="hof__row-value">
                  <span className="hof__value">{value(row)}</span> <span className="hof__unit">{unit(row)}</span>
                </span>
              </li>
            ))}
          </ol>
          {rest.length > LIST_PREVIEW && (
            <button type="button" className="hof__more" aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? t.collapse : t.showAll(rows.length)}
            </button>
          )}
        </div>
      </div>

      <p className="hof__note">{t.note}</p>
    </div>
  );
}
