import { Link } from "react-router";
import { SIGNUP_URL } from "../data/schedule";
import { MIN_PRICE_ZL } from "../data/visit";
import { closingCta } from "../i18n/closingCta";
import { useLang, useT } from "../i18n/lang";
import { STATIC_PAGES, localize } from "../routes";
import NextGameTicket from "./NextGameTicket";
// The buttons reuse the hero's pill buttons.
import "./Hero.css";
import "./ClosingCta.css";

/** The last band on the home page, right before the footer: the way to sign up, and the next game as a ticket. */
export default function ClosingCta() {
  const t = useT(closingCta);
  const { lang } = useLang();

  return (
    <section className="closing-cta" aria-labelledby="closing-cta-title">
      <div className="closing-cta__inner">
        <div className="closing-cta__text">
          <p className="closing-cta__eyebrow">{t.eyebrow}</p>
          <h2 className="closing-cta__title" id="closing-cta-title">
            {t.title}
          </h2>
          <ul className="closing-cta__facts">
            <li>
              <span className="closing-cta__value closing-cta__value--accent">{t.fromPrice(MIN_PRICE_ZL)}</span>
            </li>
          </ul>

          <div className="closing-cta__actions">
            <a
              className="hero__btn hero__btn--primary"
              href={SIGNUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.signupLabel}
            >
              {t.signup} <span aria-hidden="true">↗</span>
            </a>
            <Link className="hero__btn hero__btn--ghost" to={localize(STATIC_PAGES.firstTime, lang)}>
              {t.firstTime}
            </Link>
          </div>
        </div>

        <NextGameTicket className="closing-cta__ticket" />
      </div>
    </section>
  );
}
