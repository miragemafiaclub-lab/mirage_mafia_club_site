import { nextGame, weekIndex } from "../data/schedule";
import { useClubNow } from "../hooks/useHydrated";
import { closingCta } from "../i18n/closingCta";
import { useT } from "../i18n/lang";
import { schedule } from "../i18n/schedule";
import "./NextGameTicket.css";

/** The next open evening as a ticket: the day big, then month and weekday, a tear line, the evening, time and place. */
export default function NextGameTicket({ className = "" }: { className?: string }) {
  const t = useT(closingCta);
  const s = useT(schedule);
  const game = nextGame(useClubNow());
  if (!game) return null;

  const day = game.date.getDate();
  const month = s.fullDate(game.date).replace(String(day), "").trim();
  const time = game.event.time ?? game.event.usualTime ?? s.timeTba;

  return (
    <div className={`ticket ${className}`.trim()}>
      <p className="ticket__label">{t.nextLabel}</p>
      <p className="ticket__date">
        <span className="ticket__day">{day}</span>
        <span className="ticket__month">
          {month}
          <br />
          {s.daysFull[weekIndex(game.date)]}
        </span>
      </p>
      <div className="ticket__tear" aria-hidden="true" />
      <p className="ticket__event">{s.events[game.event.kind]}</p>
      <p className="ticket__meta">
        <span className="ticket__time">{time}</span> · {t.place}
      </p>
    </div>
  );
}
