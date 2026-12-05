import { Link } from "react-router";
import { NOMINATIONS, rankNomination } from "../data/hallOfFame";
import { playerByImafiaId } from "../data/playerDirectory";
import { photoProps } from "../data/playerPhoto";
import { imafiaIdFrom } from "../data/podium";
import { warsawNow } from "../data/schedule";
import { buildMonths } from "../data/winners";
import { useLang, useT } from "../i18n/lang";
import { hallOfFame } from "../i18n/hallOfFame";
import { league as dict } from "../i18n/league";
import { textLang } from "../i18n/translit";
import { winnersText } from "../i18n/winners";
import { localize } from "../routes";
import { BUILD_TIME } from "../site";
import AwardIcon from "./AwardIcon";
import HofPodium from "./HofPodium";
import "./Winners.css";
import "./HomeLeague.css";

// Fixed at build time, like the rating page's winners (Winners.tsx), so the prerendered page and the live one agree.
const LATEST = [...buildMonths(warsawNow(new Date(BUILD_TIME)))].reverse().find((month) => month.winner);
// The Hall of Fame's first nomination (most MVPs at 30+ tournaments), on the same steps as its own page.
const NOMINATION = NOMINATIONS[0];
const ROWS = rankNomination(NOMINATION, false);

/**
 * Home: the club as a league. The Hall of Fame podium on the left and last month's winner as a gold
 * trading card on the right, each with a way to the full page.
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  const w = useT(winnersText);
  const winner = LATEST?.winner;
  const page = winner ? playerByImafiaId(imafiaIdFrom(winner.profileUrl) ?? "") : undefined;
  const ratingHref = `${localize("/rating", lang)}#winners`;

  if (ROWS.length < 3 && !winner) return null;

  return (
    <section className="league" aria-labelledby="league-title">
      <div className="league__head">
        <p className="league__eyebrow">{t.eyebrow}</p>
        <h2 className="league__title" id="league-title">
          {t.title}
        </h2>
        <p className="league__lead">{t.lead}</p>
      </div>

      <div className="league__grid">
        {ROWS.length >= 3 && (
          <div className="hof league__hof">
            <h3 className="league__sub">
              {NOMINATION.award && <AwardIcon award={NOMINATION.award} size={28} />}
              {hof.nominations[NOMINATION.id].name}
            </h3>
            <HofPodium rows={ROWS} nomination={NOMINATION} />
            <Link className="page__btn league__more" to={localize("/hall-of-fame", lang)}>
              {t.allHof} <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {LATEST && winner && (
          <div className="league__month">
            <h3 className="league__sub">{t.monthTitle}</h3>
            <Link
              className="winners__card league__card"
              to={page ? localize(`/players/${page.slug}`, lang) : ratingHref}
              aria-label={t.profile(winner.nick)}
            >
              <svg className="winners__card-lines" viewBox="0 0 360 480" preserveAspectRatio="none" aria-hidden="true">
                <path d="M-20 360 L380 100 M-20 400 L380 140 M-20 440 L380 180" />
              </svg>
              <span className="winners__frame">
                {winner.photo && (
                  <img {...photoProps(winner.photo, "340px")} alt="" width={360} height={480} loading="lazy" decoding="async" />
                )}
                <span className="winners__frame-overlay">
                  <span className="winners__frame-text">
                    <span className="winners__frame-month">
                      {w.months[LATEST.month]} {LATEST.year}
                    </span>
                    <span className="winners__frame-badge">{w.badge}</span>
                    <span className="winners__frame-nick" lang={textLang(winner.nick)}>
                      {winner.nick}
                    </span>
                  </span>
                </span>
                <span className="league__card-arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
            <Link className="page__btn league__more" to={ratingHref}>
              {t.allMonths} <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
