import { Link } from "react-router";
import { GROUP_URL, SIGNUP_URL, TELEGRAM_URL } from "../data/schedule";
import { PRICES_ZL } from "../data/visit";
import { joinClub, type ChatItem } from "../i18n/joinClub";
import { useLang, useT } from "../i18n/lang";
import { STATIC_PAGES, localize } from "../routes";
import TelegramIcon from "./TelegramIcon";
import "./JoinClub.css";

/**
 * A real screenshot of the bot chat for the phone: drop it in as src/assets/join/bot-chat.webp (or .png/.jpg) and it
 * replaces the drawn chat below. The glob finds nothing while the file is missing, so the build never breaks.
 */
const SCREENSHOT = Object.values(
  import.meta.glob<string>("../assets/join/bot-chat.{webp,png,jpg,jpeg,avif}", {
    eager: true,
    import: "default",
  }),
)[0] as string | undefined;

const CHANNEL_HANDLE = `@${TELEGRAM_URL.split("/").pop()}`;

/** The drawn stand-in for the screenshot, from joinClub.chat. Delete it (and `chat`) once the screenshot is in. */
function ChatFallback() {
  const t = useT(joinClub);
  const bubble = (item: ChatItem, i: number) => {
    switch (item.kind) {
      case "bot":
      case "me":
        return (
          <p className={`join-chat__msg join-chat__msg--${item.kind}`} key={i}>
            {item.text}
          </p>
        );
      case "divider":
        return (
          <p className="join-chat__divider" key={i}>
            {item.text}
          </p>
        );
      case "poll": {
        const total = item.options.reduce((sum, option) => sum + option.votes, 0);
        return (
          <div className="join-chat__msg join-chat__msg--bot join-chat__poll" key={i}>
            <p className="join-chat__poll-label">{item.label}</p>
            <p className="join-chat__poll-question">{item.question}</p>
            {item.options.map((option) => (
              <div className={`join-chat__option${option.mine ? " is-mine" : ""}`} key={option.text}>
                <span className="join-chat__check" />
                <span className="join-chat__option-text">{option.text}</span>
                <span className="join-chat__votes">{option.votes}</span>
                {option.mine && (
                  <span className="join-chat__bar">
                    <span
                      style={{
                        width: `${Math.round((option.votes / total) * 100)}%`,
                      }}
                    />
                  </span>
                )}
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div className="join-chat">
      <div className="join-chat__top">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span className="join-chat__avatar">M</span>
        <span>
          <span className="join-chat__name">{t.chatName}</span>
          <span className="join-chat__sub">{t.chatSub}</span>
        </span>
      </div>
      <div className="join-chat__body">{t.chat(PRICES_ZL.newcomers).map(bubble)}</div>
      <div className="join-chat__input">
        <span>{t.chatInput}</span>
        <span className="join-chat__send">
          <TelegramIcon size={18} />
        </span>
      </div>
    </div>
  );
}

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
            {SCREENSHOT ? <img src={SCREENSHOT} alt="" loading="lazy" decoding="async" /> : <ChatFallback />}
          </div>
        </div>
      </div>
    </section>
  );
}
