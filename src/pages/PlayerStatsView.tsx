import AwardIcon from "../components/AwardIcon";
import { countsForCareer } from "../data/careerRules";
import { careerStats, type CareerStats } from "../data/hallOfFame";
import type { ClubPlayer } from "../data/playerDirectory";
import { totalGames, trophies, type PlayerStats } from "../data/playerStats";
import { formatDate, formatNumber } from "../data/ratingView";
import { useT } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";
import TournamentPath from "./TournamentPath";
import TrophyCabinet from "./TrophyCabinet";

/** The nominations shown in the awards strip, MVP first. */
const CAREER_AWARDS = ["mvp", "citizen", "sheriff", "mafia", "don"] as const;

/**
 * Whole career across federations (markery.online export plus the iMafia finals): numbers, then the awards strip.
 * The win rate is iMafia's when the profile has one, the same number as on the player card above.
 */
function CareerBlock({ career, imafiaWinRate }: { career: CareerStats; imafiaWinRate?: number | null }) {
  const t = useT(dict).career;
  const tiles: [string, string, string?][] = [
    [t.tournaments30, String(career.t30)],
    [t.wins, String(career.gold), "is-gold"],
    [t.top3, String(career.top3), "is-orange"],
    [t.finals, String(career.finals)],
    [t.games, String(career.games)],
    [t.winrate, `${formatNumber(imafiaWinRate ?? career.winrate)}%`],
    [t.elo, String(career.elo)],
    [t.peakElo, String(career.maxElo)],
  ];
  const awards = CAREER_AWARDS.filter((key) => career[key] > 0);
  return (
    <section className="player-stats__block player-stats__block--first" aria-labelledby="career-title">
      <h2 className="player-stats__eyebrow" id="career-title">
        {t.title}
      </h2>
      <dl className="player-stats__tiles player-stats__tiles--four">
        {tiles.map(([label, value, tone]) => (
          <div className="player-stats__tile" key={label}>
            <dt>{label}</dt>
            <dd className={tone}>{value}</dd>
          </div>
        ))}
      </dl>
      {awards.length > 0 && (
        <div className="career-awards">
          <h3 className="career-awards__title">{t.awardsTitle}</h3>
          <ul className="career-awards__list">
            {awards.map((key) => (
              <li key={key} className={`career-awards__item${key === "mvp" ? " is-mvp" : ""}`}>
                <AwardIcon award={key} size={30} className="career-awards__icon" />
                <b>{career[key]}</b>
                <span>{t.awardNames[key]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="player-stats__note">{t.note}</p>
    </section>
  );
}

/** The numbers part of a profile: iMafia tiles, the club season, tournament path, trophy cabinet. */
export default function PlayerStatsView({ stats, player }: { stats: PlayerStats; player: ClubPlayer }) {
  const t = useT(dict);
  const profile = stats.profile;
  const games = profile ? totalGames(profile) : 0;
  const career = careerStats(player);
  // Trophies follow the career rules too: 30+ players or a big final, never series or the Captain's Table.
  const counted = profile && { ...profile, prizes: profile.prizes.filter(countsForCareer) };

  return (
    <div className="player-stats">
      {career && <CareerBlock career={career} imafiaWinRate={profile?.winRate} />}
      {profile && !career && (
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
              <dd className="is-orange">{trophies(counted!).length}</dd>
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
          </dl>
          <p className="player-stats__note">{t.rolesNote}</p>
        </section>
      )}

      {counted && <TournamentPath profile={counted} />}

      {counted && (
        <section className="player-stats__block" aria-labelledby="trophies-title">
          <h2 className="player-page__about" id="trophies-title">
            {t.trophiesTitle}
          </h2>
          <TrophyCabinet profile={counted} />
          <p className="player-stats__note">
            {t.prizesNote} {t.updated(formatDate(counted.fetchedAt))}
          </p>
        </section>
      )}

      {!profile && <p className="player-stats__note">{t.noStats}</p>}
    </div>
  );
}
