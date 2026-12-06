import { Link } from "react-router";
import { NOMINATIONS, rankNomination } from "../data/hallOfFame";
import { LATEST_WINNER_MONTH } from "../data/latestWinner";
import { useLang, useT } from "../i18n/lang";
import { hallOfFame } from "../i18n/hallOfFame";
import { league as dict } from "../i18n/league";
import { localize } from "../routes";
import AwardIcon from "./AwardIcon";
import HofPodium from "./HofPodium";
import "./HomeLeague.css";

// The Hall of Fame's first nomination (most MVPs at 30+ tournaments), on the same steps as its own page.
const NOMINATION = NOMINATIONS[0];
const ROWS = rankNomination(NOMINATION, false);

/**
 * Home: the club as a league. The Hall of Fame podium, with ways to the full Hall of Fame and to the monthly
 * winners (last month's winner is the gold card in the hero).
 */
export default function HomeLeague() {
  const { lang } = useLang();
  const t = useT(dict);
  const hof = useT(hallOfFame);
  if (ROWS.length < 3) return null;

  return (
    <section className="league" aria-labelledby="league-title">
      <div className="league__head">
        <p className="league__eyebrow">{t.eyebrow}</p>
        <h2 className="league__title" id="league-title">
          {t.title}
        </h2>
        <p className="league__lead">{t.lead}</p>
      </div>

      <div className="hof league__hof">
        <h3 className="league__sub">
          {NOMINATION.award && <AwardIcon award={NOMINATION.award} size={28} />}
          {hof.nominations[NOMINATION.id].name}
        </h3>
        <HofPodium rows={ROWS} nomination={NOMINATION} />
        <div className="league__actions">
          <Link className="page__btn league__more" to={localize("/hall-of-fame", lang)}>
            {t.allHof} <span aria-hidden="true">→</span>
          </Link>
          {LATEST_WINNER_MONTH && (
            <Link className="page__btn league__more" to={`${localize("/rating", lang)}#winners`}>
              {t.allMonths} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
