import { Link } from "react-router";
import MonthlyChart, { type MonthBar } from "../components/MonthlyChart";
import type { ClubPlayer } from "../data/playerDirectory";
import { latestMonthPlace, totalGames, trophies, type PlayerPlace, type PlayerStats } from "../data/playerStats";
import { DEFAULT_LEAGUE_NAME, formatDate, formatNumber, formatSigned } from "../data/ratingView";
import { useLang, useT, type Lang } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";
import { rating as ratingDict } from "../i18n/rating";
import { localize } from "../routes";
import MonthCard from "./MonthCard";
import TournamentPath from "./TournamentPath";
import TrophyCabinet from "./TrophyCabinet";

/** Fewer months than this read better as a line of text than as a near-empty chart. */
const CHART_MIN_MONTHS = 3;

function leagueName(place: PlayerPlace, lang: Lang) {
  const t = ratingDict[lang];
  const year = place.leagueName.match(/^Годовой рейтинг IMafia (\d{4})$/)?.[1];
  return year ? t.annual(year) : (t.leagueNames[place.leagueName] ?? place.leagueName);
}

function seasonName(place: PlayerPlace, lang: Lang) {
  const t = ratingDict[lang];
  if (place.month !== null && place.year !== null) return `${t.months[place.month]} ${place.year}`;
  if (!place.seasonName) return t.allTime;
  return /^Годовой рейтинг/.test(place.seasonName) ? "—" : t.season(place.seasonName);
}

function ratingHref(place: PlayerPlace, lang: Lang) {
  const query = new URLSearchParams({ league: place.leagueId, ...(place.seasonId && { season: place.seasonId }) });
  return `${localize("/rating", lang)}?${query}`;
}

/** The numbers part of a profile: iMafia tiles, the club season, tournament path, trophy cabinet, monthly chart, every rating. */
export default function PlayerStatsView({ stats, player }: { stats: PlayerStats; player: ClubPlayer }) {
  const monthPlace = latestMonthPlace(stats);
  const t = useT(dict);
  const { lang } = useLang();
  const months = ratingDict[lang].months;
  const annual = stats.places.find((p) => DEFAULT_LEAGUE_NAME.test(p.leagueName));
  const annualYear = annual?.leagueName.match(/(\d{4})$/)?.[1];
  const lastMonth = stats.places.find((p) => p.month !== null);
  const profile = stats.profile;
  const games = profile ? totalGames(profile) : 0;

  const bars: MonthBar[] = stats.monthly.map((m) => ({
    label: months[m.month].slice(0, 3),
    fullLabel: `${months[m.month]} ${m.year}`,
    points: m.points,
    place: m.place,
    counted: m.counted,
  }));
  const chartTip = (bar: MonthBar) => t.chartTip(bar.fullLabel, formatNumber(bar.points), bar.place, bar.counted);

  return (
    <div className="player-stats">
      {profile && (
        <section className="player-stats__block player-stats__block--first" aria-labelledby="alltime-title">
          <h2 className="player-stats__eyebrow" id="alltime-title">
            {t.allTime}
          </h2>
          <dl className="player-stats__tiles">
            <div className="player-stats__tile">
              <dt>{t.tournaments}</dt>
              <dd>{profile.tournaments}</dd>
            </div>
            <div className="player-stats__tile">
              <dt>{t.prizePlaces}</dt>
              <dd className="is-orange">{trophies(profile).length}</dd>
            </div>
            {profile.cups != null && (
              <div className="player-stats__tile">
                <dt>{t.cups}</dt>
                <dd className="is-gold">{profile.cups}</dd>
              </div>
            )}
            {games > 0 && (
              <div className="player-stats__tile">
                <dt>{t.totalGames}</dt>
                <dd>{games}</dd>
              </div>
            )}
            {profile.firstBlood != null && (
              <div className="player-stats__tile">
                <dt>{t.firstBlood}</dt>
                <dd>{formatNumber(profile.firstBlood)}%</dd>
              </div>
            )}
            {lastMonth && lastMonth.month !== null && (
              <div className="player-stats__tile">
                <dt>{t.monthPlace(months[lastMonth.month])}</dt>
                <dd>
                  <Link to={ratingHref(lastMonth, lang)}>№{lastMonth.place}</Link> <span>{t.of(lastMonth.of)}</span>
                </dd>
              </div>
            )}
          </dl>
          <p className="player-stats__note">{t.rolesNote}</p>
        </section>
      )}

      {annual && (
        <section className="player-stats__season" aria-labelledby="season-title">
          <h2 className="player-stats__season-title" id="season-title">
            {annualYear ? t.clubSeason(annualYear) : t.annualPlace}
          </h2>
          <dl className="player-stats__season-list">
            <div>
              <dt>{t.clubPlace}</dt>
              <dd>
                <Link to={ratingHref(annual, lang)}>{annual.place}</Link>
                <span> / {annual.of}</span>
              </dd>
            </div>
            <div>
              <dt>{t.winsOfGames}</dt>
              <dd>
                {annual.wins}
                <span> / {annual.games}</span>
              </dd>
            </div>
            <div>
              <dt>{t.avgPerGame}</dt>
              <dd>{formatNumber(annual.avg)}</dd>
            </div>
            <div>
              <dt>{t.extra}</dt>
              <dd>{formatSigned(annual.extraSum, 1)}</dd>
            </div>
            <div>
              <dt>{t.donSheriff}</dt>
              <dd>
                {annual.donWins} · {annual.sheriffWins}
              </dd>
            </div>
            {stats.mvpMonths > 0 && (
              <div>
                <dt>{t.mvp}</dt>
                <dd>×{stats.mvpMonths}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {profile && <TournamentPath profile={profile} />}

      {profile && (
        <section className="player-stats__block" aria-labelledby="trophies-title">
          <h2 className="player-page__about" id="trophies-title">
            {t.trophiesTitle}
          </h2>
          <TrophyCabinet profile={profile} />
          <p className="player-stats__note">
            {t.prizesNote(profile.tournaments)} {t.updated(formatDate(profile.fetchedAt))}
          </p>
        </section>
      )}

      {bars.length > 0 && (
        <section className="player-stats__block" aria-labelledby="chart-title">
          <h2 className="player-page__about" id="chart-title">
            {t.chartTitle}
          </h2>
          {bars.length < CHART_MIN_MONTHS ? (
            <p className="player-stats__months">{bars.map(chartTip).join(" · ")}</p>
          ) : (
            <MonthlyChart bars={bars} caption={t.chartTitle} tooltip={chartTip} />
          )}
        </section>
      )}

      {stats.places.length > 0 && (
        <section className="player-stats__block" aria-labelledby="places-title">
          <h2 className="player-page__about" id="places-title">
            {t.placesTitle}
          </h2>
          <div className={`player-stats__places-grid${monthPlace ? " has-card" : ""}`}>
          {monthPlace && <MonthCard player={player} place={monthPlace} />}
          {/* Phones: each row becomes a small card (player-stats.css), so nothing hides past the right edge. */}
          <div className="rating-table__wrap player-stats__places-wrap">
            <table className="rating-table player-stats__places">
              <thead>
                <tr>
                  <th scope="col">{t.league}</th>
                  <th scope="col">{t.season}</th>
                  <th scope="col" className="rating-table__num">
                    {t.place}
                  </th>
                  <th scope="col" className="rating-table__num">
                    {t.points}
                  </th>
                  <th scope="col" className="rating-table__num is-narrow">
                    <abbr title={ratingDict[lang].columns.avg.full}>{ratingDict[lang].columns.avg.short}</abbr>
                  </th>
                  <th scope="col" className="rating-table__num is-narrow">
                    <abbr title={ratingDict[lang].columns.games.full}>{ratingDict[lang].columns.games.short}</abbr>
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.places.map((p) => (
                  <tr key={`${p.leagueId}/${p.seasonId}`}>
                    <td className="player-stats__league">{leagueName(p, lang)}</td>
                    <td className="player-stats__season">{seasonName(p, lang)}</td>
                    <td
                      className={`rating-table__num player-stats__place${p.counted && p.place <= 3 ? ` player-stats__podium is-top-${p.place}` : ""}`}
                    >
                      {/* The whole "3 / 25" is the link, padded to a 44px target. */}
                      <Link className="rating-table__player player-stats__place-link" to={ratingHref(p, lang)}>
                        {p.place}
                        <span className="player-stats__of">&nbsp;/ {p.of}</span>
                      </Link>
                    </td>
                    <td className="rating-table__num player-stats__points" data-label={t.points}>
                      {formatNumber(p.points)}
                    </td>
                    <td className="rating-table__num is-narrow">{formatNumber(p.avg)}</td>
                    <td className="rating-table__num is-narrow">{p.games}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </section>
      )}

      {!profile && <p className="player-stats__note">{t.noStats}</p>}
    </div>
  );
}
