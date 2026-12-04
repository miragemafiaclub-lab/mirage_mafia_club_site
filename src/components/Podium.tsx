import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  PODIUM_TOURNAMENTS,
  PODIUM_PERIOD,
  imafiaIdFrom,
  playerPhoto,
  podiumCards,
  podiumTotals,
  type Award,
  type PodiumCard,
  type PodiumRow,
} from "../data/podium";
import { playerByImafiaId, thumbFor } from "../data/playerDirectory";
import { useLang, useT, type Lang } from "../i18n/lang";
import { podiumText, type Forms } from "../i18n/podium";
import { ruPlural } from "../i18n/plural";
import { textLang } from "../i18n/translit";
import { localize } from "../routes";
import { useInView } from "../hooks/useInView";
import NoPhoto from "./NoPhoto";
import "./Podium.css";

// Cards the prerendered page shows as fully in view, before the browser has measured anything.
const FIRST_VISIBLE = 3;

function plural(count: number, forms: Forms, lang: Lang) {
  return lang === "en" ? (count === 1 ? forms[0] : forms[1]) : ruPlural(count, forms);
}

function counted(count: number, forms: Forms, lang: Lang) {
  return `${count} ${plural(count, forms, lang)}`;
}

function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month: month - 1, day };
}

function formatDay(iso: string, months: string[]) {
  const { month, day } = parseDate(iso);
  return `${day} ${months[month]}`;
}

function formatRange(start: string, end: string, months: string[]) {
  if (start === end) return formatDay(start, months);
  const from = parseDate(start);
  const to = parseDate(end);
  if (from.month === to.month) return `${from.day}–${to.day} ${months[to.month]}`;
  return `${formatDay(start, months)} – ${formatDay(end, months)}`;
}

// Played at the club itself (iMafia gives the club's name as the place).
const isHome = (location: string) => /mirage/i.test(location);

/** The club-approved photo, then the site profile photo, then the small rating thumb; the lion otherwise. */
function Avatar({ row }: { row: PodiumRow }) {
  const id = imafiaIdFrom(row.profileUrl);
  const src = playerPhoto(row.nick, row.profileUrl) ?? (id ? (playerByImafiaId(id)?.photo ?? thumbFor(id)) : undefined);
  return (
    <span className={`podium-row__photo${row.group === "ЧК" ? " is-member" : ""}`} aria-hidden="true">
      {src ? <img src={src} alt="" width={44} height={44} loading="lazy" decoding="async" /> : <NoPhoto />}
    </span>
  );
}

/** Facet tones per medal, light to dark: a cut gem like the iMafia rank gems, in gold, silver or bronze. */
const GEM_TONES: Record<number, [string, string, string, string]> = {
  1: ["#f8dc86", "#e3b447", "#b5832a", "#7a5512"],
  2: ["#f3f5f8", "#cdd2d9", "#979da6", "#646a73"],
  3: ["#f3b98d", "#cd8550", "#975a2d", "#6a3a1a"],
};

/** Octagon points around (24, 24). */
function ring(r: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = ((i * 45 - 112.5) * Math.PI) / 180;
    return [24 + r * Math.cos(a), 24 + r * Math.sin(a)] as const;
  });
}
const OUTER = ring(23);
const TABLE = ring(13);
const pts = (list: readonly (readonly [number, number])[]) => list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
// Facets lit from the top left: the upper-left ones lightest, the lower-right ones darkest.
const FACET_TONE = [1, 0, 0, 1, 2, 3, 3, 2];

function Gem({ place }: { place: number }) {
  const tones = GEM_TONES[place] ?? GEM_TONES[3];
  return (
    <svg className="podium-gem" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <polygon points={pts(OUTER)} fill={tones[3]} />
      {OUTER.map((p, i) => {
        const q = OUTER[(i + 1) % 8];
        return <polygon key={i} points={pts([p, q, TABLE[(i + 1) % 8], TABLE[i]])} fill={tones[FACET_TONE[i]]} />;
      })}
      <polygon points={pts(TABLE)} fill={tones[1]} />
      <polygon points={pts([TABLE[7], TABLE[0], TABLE[1], [24, 24]])} fill={tones[0]} opacity="0.55" />
      <text x="24" y="30.5" textAnchor="middle" className="podium-gem__num" fill={tones[3]}>
        {place}
      </text>
    </svg>
  );
}

/** Nomination badges, after the signs the club uses in its Telegram posts. */
const AWARD_ICONS: Record<Award, { bg: string; fg: string; path: ReactNode }> = {
  mvp: {
    bg: "#f5b400",
    fg: "#3a2400",
    path: <path d="M8 4h8v3a4 4 0 0 1-8 0V4Zm0 1H5.5a2.5 2.5 0 0 0 2.6 3M16 5h2.5a2.5 2.5 0 0 1-2.6 3M12 11v3m-3 3h6m-5-3h4l.5 3h-5l.5-3Z" />,
  },
  citizen: {
    bg: "#e5484d",
    fg: "#fff",
    path: <path d="M12 18.5s-6-3.6-6-8A3.2 3.2 0 0 1 12 8.4a3.2 3.2 0 0 1 6 2.1c0 4.4-6 8-6 8Z" fill="currentColor" />,
  },
  sheriff: {
    bg: "#f5c518",
    fg: "#3a2a00",
    path: <path d="m12 5 1.9 4.3 4.6.4-3.5 3 1.1 4.6L12 14.9l-4.1 2.4 1.1-4.6-3.5-3 4.6-.4L12 5Z" fill="currentColor" />,
  },
  mafia: {
    bg: "#2b2b2b",
    fg: "#fff",
    path: <path d="M5 9h13v3h-6l-1 2.5H8.5L9 12H5V9Zm13 0h1.5M9 12l-1.5 5h-2l1-5" />,
  },
  don: {
    bg: "#2b2b2b",
    fg: "#fff",
    path: <path d="M4.5 15c2 1.3 13 1.3 15 0M8 14.6 8.8 8c.2-1.2 2-1.6 3.2-.6 1.2-1 3-.6 3.2.6l.8 6.6M8.3 12.5c2.3.7 5.1.7 7.4 0" />,
  },
};

function AwardIcon({ award }: { award: Award }) {
  const icon = AWARD_ICONS[award];
  return (
    <svg className="podium-award__icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill={icon.bg} />
      <g fill="none" stroke={icon.fg} color={icon.fg} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {icon.path}
      </g>
    </svg>
  );
}

function Row({ row, index }: { row: PodiumRow; index: number }) {
  const { lang } = useLang();
  const t = podiumText[lang];
  const id = imafiaIdFrom(row.profileUrl);
  const page = id ? playerByImafiaId(id) : undefined;
  const group = t.groups[row.group];
  const nick = (
    <span className="podium-row__nick" lang={textLang(row.nick)}>
      {row.nick}
    </span>
  );
  const team = row.team && (row.personal ? t.teamAlso(row.team.name, row.team.place) : t.teamOnly(row.team.name));

  return (
    <li className="podium-row" style={{ ["--i" as string]: index }}>
      <span className={`podium-row__medal podium-row__medal--${row.medal ?? "none"}`}>
        {row.medal !== null && (
          <>
            <Gem place={row.medal} />
            <span className="visually-hidden">{t.placeLabel(row.medal)}:</span>
          </>
        )}
      </span>
      <Avatar row={row} />
      <span className="podium-row__who">
        {page ? (
          <Link className="podium-row__link" to={localize(`/players/${page.slug}`, lang)}>
            {nick}
          </Link>
        ) : (
          nick
        )}
        <span className="podium-row__meta">
          {group && (
            <abbr className={`podium-row__group${row.group === "ЧК" ? " is-member" : ""}`} title={group.full}>
              {group.short}
            </abbr>
          )}
          {team && <span className="podium-row__team">{team}</span>}
        </span>
        {row.awards.length > 0 && (
          <ul className="podium-row__awards">
            {row.awards.map((award) => (
              <li className="podium-award" key={award}>
                <AwardIcon award={award} />
                {t.awards[award]}
              </li>
            ))}
          </ul>
        )}
      </span>
    </li>
  );
}

function Card({ card }: { card: PodiumCard }) {
  const { lang } = useLang();
  const t = podiumText[lang];
  const { tournament, rows } = card;
  const home = isHome(tournament.location);
  // The medals pop in one after another the first time the card is on screen (in the carousel too).
  const [ref, inView] = useInView<HTMLElement>(0.4);

  return (
    <article ref={ref} className={`podium-event${home ? " is-home" : ""}${inView ? " is-in" : ""}`}>
      <div className="podium-event__top">
        <time className="podium-event__date" dateTime={tournament.end}>
          {formatRange(tournament.start, tournament.end, t.monthsAfterDay)}
        </time>
        <span className="podium-event__chips">
          {home && <span className="podium-event__chip is-home">{t.home}</span>}
          <span className="podium-event__chip">{t.formats[tournament.format]}</span>
        </span>
      </div>
      <h3 className="podium-event__title" lang={textLang(tournament.title)}>
        <a href={tournament.url} target="_blank" rel="noreferrer">
          {tournament.title}
        </a>
      </h3>
      <p className="podium-event__facts">
        {tournament.location && (
          <>
            <span lang={textLang(tournament.location)}>{tournament.location}</span>
            {" · "}
          </>
        )}
        {counted(tournament.players, t.players, lang)}
      </p>
      <ol className="podium-event__rows">
        {rows.map((row, index) => (
          <Row row={row} index={index} key={`${row.nick}-${row.medal}`} />
        ))}
      </ol>
    </article>
  );
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Which cards are mostly on screen, and whether the strip is at either end; kept up to date on scroll and resize. */
function useCarousel(count: number) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => Array.from({ length: count }, (_, i) => i < FIRST_VISIBLE));
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(count <= FIRST_VISIBLE);

  const measure = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const box = scroller.getBoundingClientRect();
    const cards = [...scroller.querySelectorAll<HTMLElement>(".podium-slide")];
    setVisible(
      cards.map((card) => {
        const rect = card.getBoundingClientRect();
        const shown = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
        return shown / rect.width > 0.6;
      }),
    );
    setAtStart(scroller.scrollLeft <= 2);
    setAtEnd(scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    const resize = new ResizeObserver(onScroll);
    resize.observe(scroller);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      resize.disconnect();
    };
  }, [measure]);

  const cardAt = (index: number) => scrollerRef.current?.querySelectorAll<HTMLElement>(".podium-slide")[index];

  // To a card: its left edge lands where the first card starts.
  const goTo = (index: number) => {
    const scroller = scrollerRef.current;
    const first = cardAt(0);
    const card = cardAt(index);
    if (!scroller || !first || !card) return;
    scroller.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  // One card back or forward.
  const step = (direction: 1 | -1) => {
    const first = visible.indexOf(true);
    const from = first === -1 ? 0 : first;
    goTo(Math.max(0, Math.min(count - 1, from + direction)));
  };

  return { scrollerRef, visible, atStart, atEnd, goTo, step };
}

export default function Podium() {
  const { lang } = useLang();
  const t = useT(podiumText);
  const cards = podiumCards(PODIUM_TOURNAMENTS);
  const totals = podiumTotals(cards);
  const { scrollerRef, visible, atStart, atEnd, goTo, step } = useCarousel(cards.length);
  const scrolls = !(atStart && atEnd);
  const medals = [totals.gold, totals.silver, totals.bronze];

  return (
    <section className="podium" id="podium" aria-labelledby="podium-title">
      <div className="podium__head">
        <div className="podium__intro">
          <p className="podium__eyebrow">{t.eyebrow}</p>
          <h2 className="podium__title" id="podium-title">
            {t.title}
          </h2>
          <p className="podium__period">
            {formatRange(PODIUM_PERIOD.start, PODIUM_PERIOD.end, t.monthsAfterDay)} {parseDate(PODIUM_PERIOD.end).year}
          </p>
          <p className="podium__lead">{t.lead}</p>
        </div>

        {cards.length > 0 && (
          <div className="podium__bar">
            <p className="podium__totals">
              <span>
                <b>{totals.tournaments}</b> {plural(totals.tournaments, t.tournaments, lang)}
              </span>
              {medals.map((value, i) => (
                <span className={`podium__medal podium__medal--${i + 1}`} key={i}>
                  <span className="podium__medal-dot" aria-hidden="true" />
                  {value}
                  <span className="visually-hidden"> {t.medals[i]}</span>
                </span>
              ))}
            </p>
            {scrolls && (
              <div className="podium__arrows">
                <button type="button" className="podium__arrow" aria-label={t.prev} disabled={atStart} onClick={() => step(-1)}>
                  <Arrow back />
                </button>
                <button type="button" className="podium__arrow" aria-label={t.next} disabled={atEnd} onClick={() => step(1)}>
                  <Arrow />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {cards.length === 0 ? (
        <p className="podium__empty">{t.empty}</p>
      ) : (
        <>
          {/* Focusable, so the arrow keys scroll it; touch swipes it natively. */}
          <div className="podium__scroller" ref={scrollerRef} role="region" aria-label={t.carousel} tabIndex={0}>
            <ul className="podium__track">
              {cards.map((card) => (
                <li className="podium-slide" key={card.tournament.url}>
                  <Card card={card} />
                </li>
              ))}
            </ul>
          </div>

          {scrolls && (
            <div className="podium__dots">
              {cards.map((card, i) => (
                <button
                  type="button"
                  className={`podium__dot${visible[i] ? " is-active" : ""}`}
                  aria-label={t.goTo(card.tournament.title)}
                  aria-current={visible[i] && visible.indexOf(true) === i ? "true" : undefined}
                  onClick={() => goTo(i)}
                  key={card.tournament.url}
                >
                  <span aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
