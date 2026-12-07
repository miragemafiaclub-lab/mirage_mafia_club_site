import { Link } from "react-router";
import { hero } from "../i18n/hero";
import { useLang, useT } from "../i18n/lang";
import { STATIC_PAGES, localize, scheduleHref } from "../routes";
import MonthWinnerCard from "./MonthWinnerCard";
import "./Hero.css";
import { HERO_IMAGE } from "./heroImage";

export default function Hero() {
  const t = useT(hero);
  const { lang } = useLang();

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

        <div className="hero__actions">
          <Link className="hero__btn hero__btn--primary" to={scheduleHref(lang)}>
            {t.play} <span aria-hidden="true">→</span>
          </Link>
          <Link className="hero__btn hero__btn--ghost" to={localize(STATIC_PAGES.firstTime, lang)}>
            {t.firstTime}
          </Link>
        </div>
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
