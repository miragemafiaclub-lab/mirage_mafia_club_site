import { Link } from "react-router";
import { playerByImafiaId } from "../data/playerDirectory";
import { photoProps } from "../data/playerPhoto";
import { imafiaIdFrom } from "../data/podium";
import { LATEST_WINNER_MONTH } from "../data/latestWinner";
import { useLang, useT } from "../i18n/lang";
import { textLang } from "../i18n/translit";
import { winnersText } from "../i18n/winners";
import { localize } from "../routes";
import "./Winners.css";
import "./MonthWinnerCard.css";

/**
 * Last month's winner as the gold trading card (the rating page's player-of-the-month look), linking to the
 * player's page, or to the winners on the rating page for someone without one. The link's name is its visible
 * text: month, "Player of the month", nick.
 */
export default function MonthWinnerCard({
  className = "",
  eager = false,
  compact = false,
}: {
  className?: string;
  eager?: boolean;
  /** A slim gold strip (round photo, month, nick, arrow) for screens without room for the card. */
  compact?: boolean;
}) {
  const { lang } = useLang();
  const w = useT(winnersText);
  const month = LATEST_WINNER_MONTH;
  const winner = month?.winner;
  if (!month || !winner) return null;
  const page = playerByImafiaId(imafiaIdFrom(winner.profileUrl) ?? "");
  const href = page ? localize(`/players/${page.slug}`, lang) : `${localize("/rating", lang)}#winners`;

  if (compact) {
    return (
      <Link className={`month-strip ${className}`} to={href}>
        <span className="month-strip__photo">
          {winner.photo && (
            <img {...photoProps(winner.photo, "56px")} alt="" width={56} height={56} loading={eager ? "eager" : "lazy"} decoding="async" />
          )}
        </span>
        <span className="month-strip__text">
          <span className="month-strip__badge">
            {w.badge} · {w.months[month.month]} {month.year}
          </span>
          <span className="month-strip__nick" lang={textLang(winner.nick)}>
            {winner.nick}
          </span>
        </span>
        <span className="month-strip__arrow" aria-hidden="true">
          →
        </span>
      </Link>
    );
  }

  return (
    <Link className={`winners__card month-card ${className}`} to={href}>
      <svg className="winners__card-lines" viewBox="0 0 360 480" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 360 L380 100 M-20 400 L380 140 M-20 440 L380 180" />
      </svg>
      <span className="winners__frame">
        {winner.photo && (
          <img
            {...photoProps(winner.photo, "340px")}
            alt=""
            width={360}
            height={480}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        )}
        <span className="winners__frame-overlay">
          <span className="winners__frame-text">
            <span className="winners__frame-month">
              {w.months[month.month]} {month.year}
            </span>
            <span className="winners__frame-badge">{w.badge}</span>
            <span className="winners__frame-nick" lang={textLang(winner.nick)}>
              {winner.nick}
            </span>
          </span>
        </span>
        <span className="month-card__arrow" aria-hidden="true">
          →
        </span>
      </span>
    </Link>
  );
}
