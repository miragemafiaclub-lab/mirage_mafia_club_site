import { useId, useRef, type ReactNode } from "react";
import { tournamentPath, type ProfileRecord } from "../data/playerStats";
import { formatDate } from "../data/ratingView";
import { awardName } from "../i18n/awards";
import { useLang, useT } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";
import { useRemembered } from "../pageMemory";

/**
 * "Tournament path": a button that opens every title and prize place as a timeline. Desktop: a horizontal
 * line with the events above and below it in turn, oldest on the left, scrolled to the newest on the right.
 * Phones: a vertical list, newest first. The list itself is always newest first, for screen readers too.
 */
/** About this many events fit in the phone list before "Show more". */
const PHONE_FIRST = 8;

export default function TournamentPath({ profile }: { profile: ProfileRecord }) {
  const t = useT(dict);
  const { lang } = useLang();
  const [open, setOpen] = useRemembered("path-open", false);
  // Phones show the path as one long list: the newest part first, the rest behind "Show more" (CSS hides the button
  // on wider screens, where the path scrolls sideways instead).
  const [more, setMore] = useRemembered("path-more", false);
  const id = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const events = tournamentPath(profile);
  if (events.length === 0) return null;
  const prizeCount = events.filter((e) => e.kind !== "award").length;
  const awardCount = events.length - prizeCount;
  const years = events.map((e) => e.year);
  const firstYear = Math.min(...years);
  const lastYear = Math.max(...years);

  // Each year's events, then the year's marker: the track runs right to left on desktop (row-reverse), so the
  // marker lands at the left, where the year begins. On phones `--order` lifts it above the year's events instead.
  const items: ReactNode[] = [];
  let order = 0;
  let yearOrder = 0;
  const closeYear = (year: number) =>
    items.push(
      <li key={`year-${year}`} className="tpath__year" aria-hidden="true" style={{ ["--order" as string]: yearOrder }}>
        <span>{year}</span>
      </li>,
    );
  events.forEach((event, index) => {
    if (index > 0 && event.year !== events[index - 1].year) closeYear(events[index - 1].year);
    if (index === 0 || event.year !== events[index - 1].year) yearOrder = order++;
    const style = { ["--order" as string]: order++ };
    const side = index % 2 === 0 ? "is-up" : "is-down";
    if (event.kind === "award") {
      const name = awardName(event.name, lang);
      const gold = event.name.trim() === "Чемпіон iMafia";
      items.push(
        <li key={event.key} className={`tpath__event tpath__event--award ${side}${gold ? " is-gold" : ""}`} style={style}>
          <span className="tpath__dot" aria-hidden="true" />
          <div className="tpath__body">
            <p className="tpath__date">{event.year}</p>
            <p className="tpath__title" lang={name.lang}>
              {name.text}
            </p>
            <p className="tpath__meta">{t.path.award}</p>
          </div>
        </li>,
      );
      return;
    }
    const { prize } = event;
    const meta = [prize.level, prize.type === "team" ? t.path.team : "", prize.players ? t.players(prize.players) : ""].filter(Boolean);
    items.push(
      <li key={event.key} className={`tpath__event ${side} is-top-${prize.place}`} style={style}>
        <span className="tpath__dot" aria-hidden="true" />
        <div className="tpath__body">
          <p className="tpath__date">{formatDate(`${prize.date}T12:00:00Z`)}</p>
          <p className="tpath__prize">
            <span className="tpath__medal" aria-hidden="true">
              {prize.place}
            </span>
            <span className="visually-hidden">{t.medal(prize.place)}: </span>
            <a href={`https://imafia.org/tournament/${prize.id}`} target="_blank" rel="noopener noreferrer">
              {prize.name} <span aria-hidden="true">↗</span>
            </a>
          </p>
          {meta.length > 0 && <p className="tpath__meta">{meta.join(" · ")}</p>}
        </div>
      </li>,
    );
  });
  closeYear(events[events.length - 1].year);

  return (
    <div className={`tpath${!more && events.length > PHONE_FIRST ? " is-short" : ""}`}>
      <button
        type="button"
        className="tpath__toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="tpath__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="19" r="2.2" />
            <path d="M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7" />
            <path d="M16 2.5v6" />
            <path d="M16 2.5h4.5l-1.3 1.7 1.3 1.8H16" />
          </svg>
        </span>
        <span className="tpath__label">
          <span className="tpath__label-title">{t.path.button}</span>
          <span className="tpath__label-sub">{t.path.summary(prizeCount, awardCount, firstYear, lastYear)}</span>
        </span>
        <span className="tpath__chevron" aria-hidden="true">
          <svg viewBox="0 0 12 12" width="14" height="14">
            <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <div id={id} className="tpath__panel" hidden={!open}>
        <p className="tpath__hint">{t.path.scrollHint}</p>
        {/* Scrolls sideways on desktop: focusable so the keyboard can scroll it too. */}
        <div className="tpath__scroller" ref={scrollerRef} role="region" aria-label={t.path.title} tabIndex={0}>
          <ol className="tpath__track">{items}</ol>
        </div>
        {!more && events.length > PHONE_FIRST && (
          <button
            type="button"
            className="page__btn tpath__more"
            onClick={() => {
              // The button goes away: the keyboard stays in the path (not thrown back to the page's start).
              scrollerRef.current?.focus({ preventScroll: true });
              setMore(true);
            }}
          >
            {t.path.more}
          </button>
        )}
      </div>
    </div>
  );
}
