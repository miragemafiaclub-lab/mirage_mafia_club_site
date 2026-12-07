import { Link } from "react-router";
import { CLUB_PLACE, nextGame, weekIndex } from "../data/schedule";
import { MIN_PRICE_ZL } from "../data/visit";
import { useClubNow, useHydrated } from "../hooks/useHydrated";
import { hero } from "../i18n/hero";
import { useLang, useT } from "../i18n/lang";
import { STATIC_PAGES, localize, scheduleHref } from "../routes";
import MonthWinnerCard from "./MonthWinnerCard";
import "./Hero.css";
import { HERO_IMAGE } from "./heroImage";

function isoDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function Hero() {
  const t = useT(hero);
  const { lang } = useLang();
  // In the club's time zone. "Today/tomorrow" depends on the visitor's clock, so it appears once the page is live.
  const now = useClubNow();
  const hydrated = useHydrated();
  const game = hydrated ? nextGame(now) : null;

  let gameLine: string | null = null;
  if (game) {
    const dayDiff = Math.round(
      (game.date.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000,
    );
    const day = dayDiff === 0 ? t.today : dayDiff === 1 ? t.tomorrow : t.days[weekIndex(game.date)];
    // Street only: the floor in CLUB_PLACE.address is Russian-only.
    gameLine = [day, game.event.time ?? game.event.usualTime ?? t.timeTbd, CLUB_PLACE.address.split(",")[0]].join(", ");
  }

  return (
    <section className="hero" id="home">
      <img
        className="hero__bg"
        src={HERO_IMAGE.src}
        srcSet={HERO_IMAGE.srcSet}
        sizes={HERO_IMAGE.sizes}
        width={HERO_IMAGE.width}
        height={HERO_IMAGE.height}
        alt={t.bgAlt}
        fetchPriority="high"
      />
      <div className="hero__overlay" />

      <div className="hero__content">
        <p className="hero__eyebrow">{t.subtitle}</p>
        <h1 className="hero__title">
          Mirage{" "}
          <br />
          Mafia Club
        </h1>
        <p className="hero__script">{t.script}</p>
        <p className="hero__lead">
          {t.leadTitle}
          <br />
          {t.leadText}
        </p>

        {/* Until the page is live the next game is unknown: an invisible line of the same shape holds its place,
            so the hero text does not jump up when it appears (the hero is bottom-aligned). */}
        {!hydrated && (
          <p className="hero__next is-pending" aria-hidden="true">
            <span className="hero__next-dot" />
            {t.nextLabel}:{" "}
            <span className="hero__next-value">
              {[t.tomorrow, "18:30", CLUB_PLACE.address.split(",")[0]].join(", ")} · {t.fromPrice(MIN_PRICE_ZL)}
            </span>
          </p>
        )}

        {game && gameLine && (
          <p className="hero__next">
            <span className="hero__next-dot" aria-hidden="true" />
            {t.nextLabel}:{" "}
            {/* One flex item, so the price wraps together with the game rather than on its own. */}
            <span className="hero__next-value">
              <time dateTime={isoDate(game.date)}>{gameLine}</time> · {t.fromPrice(MIN_PRICE_ZL)}
            </span>
          </p>
        )}

        <div className="hero__actions">
          <Link className="hero__btn hero__btn--primary" to={scheduleHref(lang)}>
            {t.play} <span aria-hidden="true">→</span>
          </Link>
          <Link className="hero__btn hero__btn--ghost" to={localize(STATIC_PAGES.firstTime, lang)}>
            {t.firstTime}
          </Link>
        </div>

        {/* Narrower screens have no room for the card beside the text: a gold strip under the buttons instead. */}
        <MonthWinnerCard compact eager className="hero__strip" />
      </div>

      {/* Last month's winner, on the photo's open side: the league is the first thing seen. */}
      <div className="hero__card">
        <MonthWinnerCard eager />
      </div>

      <a className="hero__scroll" href="#about">
        <span className="hero__scroll-line" aria-hidden="true" />
        {t.scroll}
      </a>
    </section>
  );
}
