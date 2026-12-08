import { useState } from "react";
import AwardIcon from "../components/AwardIcon";
import HofPodium, { Photo, Stat, Who } from "../components/HofPodium";
import NominationIcon from "../components/NominationIcon";
import {
  MIN_TOURNAMENTS_FOR_SHARE,
  NOMINATION_GROUPS,
  NOMINATIONS,
  rankNomination,
  type HallRow,
} from "../data/hallOfFame";
import { LOCALE, useLang, useT, type Lang } from "../i18n/lang";
import { hallOfFame as dict, unitFor } from "../i18n/hallOfFame";
import "./hall-of-fame.css";

/** Rows shown next to the podium before "show all". */
const LIST_PREVIEW = 6;

const format = (n: number, lang: Lang, digits = 0) =>
  n.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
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

  const rest = rows.slice(3);
  const shown = open ? rest : rest.slice(0, LIST_PREVIEW);

  return (
    <div className="hof">
      <div className="hof__head">
        <p className="page__eyebrow">{t.eyebrow}</p>
        <h1 className="page__title">{t.title}</h1>
        <p className="page__lead">{t.lead}</p>
      </div>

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
        <HofPodium rows={rows} nomination={nomination} perTournament={perTournament} />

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
