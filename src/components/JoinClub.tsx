import { Link } from "react-router";
import { GROUP_URL, SIGNUP_URL, TELEGRAM_URL } from "../data/schedule";
import { PRICES_ZL } from "../data/visit";
import { joinClub } from "../i18n/joinClub";
import { useLang, useT } from "../i18n/lang";
import { STATIC_PAGES, localize } from "../routes";
import TelegramIcon from "./TelegramIcon";
import botChat from "../assets/join/bot-chat.webp";
import "./JoinClub.css";

/** The real bot chat (a screenshot from the club's Telegram bot; the user's name replaced with a sample one). */
const CHANNEL_HANDLE = `@${TELEGRAM_URL.split("/").pop()}`;

/**
 * "How to join the club": three steps and the two Telegram buttons, next to a phone with the bot chat (under the steps
 * on narrow screens). The phone is decorative: the steps say everything. `band`: a home-page section of its own (side
 * padding, full width); without it the block sits inside a page's column. `more`: a link to the first-time page.
 */
export default function JoinClub({ id, band = false, more = false }: { id: string; band?: boolean; more?: boolean }) {
  const t = useT(joinClub);
  const { lang } = useLang();
  const titleId = `${id}-title`;

  return (
    <section className={band ? "join join--band" : "join"} id={id} aria-labelledby={titleId}>
      <div className="join__inner">
        <div className="join__text">
          <p className="join__eyebrow">{t.eyebrow}</p>
          <h2 className="join__title" id={titleId}>
            {t.title[0]} <span className="join__accent">{t.title[1]}</span>
          </h2>
          <p className="join__lead">{t.lead}</p>

          <ol className="join__steps">
            {t.steps.map((step, i) => (
              <li className="join__step" key={step.title}>
                <span className="join__num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>
                    {step.text}
                    {i === t.steps.length - 1 && (
                      <>
                        {" "}
                        <strong>{t.newcomers(PRICES_ZL.newcomers)}</strong>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="join__actions">
            <a
              className="join__btn join__btn--primary"
              href={SIGNUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.botLabel}
            >
              <TelegramIcon />
              {t.bot}
            </a>
            <a
              className="join__btn join__btn--ghost"
              href={GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.groupLabel}
            >
              <TelegramIcon />
              {t.group}
            </a>
          </div>

          <ul className="join__facts">
            {t.statuses.map((status) => (
              <li key={status.abbr}>
                <abbr title={status.full}>{status.abbr}</abbr> {status.text}
              </li>
            ))}
            <li>
              {t.channel}{" "}
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t.channelLabel}>
                {CHANNEL_HANDLE}
              </a>
            </li>
          </ul>

          {more && (
            <Link className="join__more" to={localize(STATIC_PAGES.firstTime, lang)}>
              {t.more} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>

        {/* Decorative: the steps carry the meaning, so the chat is hidden from screen readers. */}
        <div className="join__phone" aria-hidden="true">
          <div className="join__screen">
            <img src={botChat} alt="" width={700} height={1426} loading="lazy" decoding="async" />
          </div>
        </div>
      </div>
    </section>
  );
}
