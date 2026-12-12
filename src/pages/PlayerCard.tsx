import { useEffect, type CSSProperties } from "react";
import championCup from "../assets/awards/imafia-champion.webp";
import NoPhoto from "../components/NoPhoto";
import type { ClubPlayer } from "../data/playerDirectory";
import type { ProfileRecord } from "../data/playerStats";
import { formatNumber } from "../data/ratingView";
import { awardName } from "../i18n/awards";
import { useLang, useT } from "../i18n/lang";
import { pages } from "../i18n/pages";
import { profile as dict } from "../i18n/profile";
import { players as playersDict } from "../i18n/players";
import { displayName, textLang } from "../i18n/translit";
import { nickSize } from "./nickSize";
import { photoProps } from "../data/playerPhoto";
import { careerStats } from "../data/hallOfFame";

/** Shown width of the photo, for picking the WebP copy. */
const PHOTO_SIZES = "(max-width: 900px) 100vw, 380px";

const ROLE_ORDER = ["don", "mafia", "civilian", "sheriff"] as const;
/** iMafia's top award, as its profile pages name it (in Ukrainian). */
const CHAMPION = "Чемпіон iMafia";

/**
 * Which championship a title was, where iMafia doesn't say: iMafia id → year → note shown after the year.
 * Kept by hand (the club tells us).
 */
const CHAMPION_NOTES: Record<string, Record<number, string>> = {
  "861": { 2025: "Online" }, // Логика
  "2330": { 2025: "USA" }, // filister
};

/**
 * The profile's trading card: photo, the iMafia win rate as the "overall" number, the iMafia rank,
 * the four roles as attributes and the iMafia awards. Without a profile (or before the stats arrive)
 * it is the photo, the nick and the club group.
 */

export default function PlayerCard({ player, profile }: { player: ClubPlayer; profile: ProfileRecord | null | undefined }) {
  const t = useT(dict);
  const page = useT(pages).player;
  const groups = useT(playersDict).groups;
  const { lang } = useLang();
  const hasRoles = !!profile && ROLE_ORDER.some((role) => profile.roles[role].games > 0);
  const allAwards = profile ? [...profile.awards].sort((a, b) => b.year - a.year) : [];
  // iMafia champions get their trophy on the card; the other awards stay chips.
  const championYears = [...new Set(allAwards.filter((a) => a.name.trim() === CHAMPION).map((a) => a.year))].sort((a, b) => a - b);
  const awards = allAwards.filter((a) => a.name.trim() !== CHAMPION);
  const immortal = profile?.rank?.trim().toLowerCase() === "immortal";
  // iMafia's win rate; when its profile has none, the whole-career one, so the page always shows a win rate.
  // Not while the stats load (undefined): the number would jump from one source to the other.
  const winRate = profile === undefined ? null : (profile?.winRate ?? careerStats(player)?.winrate ?? null);
  // The win rate is the only number up there (the iMafia rank is not on the card): without it the photo takes the width.
  const hasOverall = winRate != null;
  const group = player.group === "guest" ? page.guest : groups[player.group].shortTitle;

  // Arriving from a rating row (…/players/<slug>#roles): the stats may come after the page, so the browser's own jump misses.
  useEffect(() => {
    if (hasRoles && window.location.hash === "#roles") document.getElementById("roles")?.scrollIntoView({ block: "start" });
  }, [hasRoles]);

  return (
    <section
      className={`pcard${immortal ? " is-immortal" : ""}${championYears.length ? " is-champion" : ""}`}
      aria-label={t.playerCard.label(player.nick)}
    >
      <svg className="pcard__lines" viewBox="0 0 360 560" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 420 L380 120 M-20 460 L380 160 M-20 500 L380 200" />
      </svg>

      <div className={`pcard__top${hasOverall ? "" : " is-plain"}`}>
        <div className={`pcard__photo${player.photo ? "" : " is-empty"}`}>
          {player.photo ? (
            <img {...photoProps(player.photo, PHOTO_SIZES)} alt={page.photoAlt(player.nick)} width={480} height={640} />
          ) : (
            <NoPhoto />
          )}
        </div>

        {hasOverall && (
          <div className="pcard__overall">
            {winRate != null && (
              <p>
                <span className="pcard__ovr" aria-hidden="true">
                  {Math.round(winRate)}
                  <span className="pcard__pct">%</span>
                </span>
                <span className="pcard__ovr-label" aria-hidden="true">
                  {t.playerCard.winRateShort}
                </span>
                <span className="visually-hidden">
                  {profile?.winRate != null ? t.playerCard.winRate(formatNumber(winRate)) : `${t.career.winrate}: ${formatNumber(winRate)}%`}
                </span>
              </p>
            )}
          </div>
        )}
      </div>

      <p className="pcard__nick" lang={textLang(player.nick)} style={{ "--nick-size": nickSize(player.nick) } as CSSProperties}>
        {player.nick}
      </p>
      {player.name && (
        <p className="pcard__realname">
          {displayName(player.name, lang)}
        </p>
      )}
      <p className="pcard__group">{group} · Mirage Mafia Club</p>

      {championYears.length > 0 && (
        <div className="pcard__champion">
          <img className="pcard__champion-cup" src={championCup} alt="" width={149} height={280} loading="lazy" decoding="async" />
          <div className="pcard__champion-text">
            <p className="pcard__champion-title">{t.playerCard.champion(championYears.length)}</p>
            <p className="pcard__champion-years">
              {championYears
                .map((year) => {
                  const note = player.imafiaId ? CHAMPION_NOTES[player.imafiaId]?.[year] : undefined;
                  return note ? `${year} (${note})` : String(year);
                })
                .join(" · ")}
            </p>
          </div>
        </div>
      )}

      {profile && hasRoles && (
        <>
          <hr className="pcard__rule" />
          <ul className="pcard__roles" id="roles">
            {ROLE_ORDER.map((role) => {
              const r = profile.roles[role];
              const pct = r.games ? Math.round((r.wins / r.games) * 100) : 0;
              return (
                <li key={role} className="pcard__role">
                  <span aria-hidden="true">
                    <b>
                      {pct}
                      <span className="pcard__pct">%</span>
                    </b>
                    <span className="pcard__role-name">{t.roles[role]}</span>
                    <span className="pcard__role-line">{t.roleLine(r.wins, r.games)}</span>
                  </span>
                  <span className="visually-hidden">{t.playerCard.role(t.roles[role], pct, r.wins, r.games)}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {awards.length > 0 && (
        <>
          <hr className="pcard__rule" />
          <ul className="pcard__awards" aria-label={t.playerCard.awards}>
            {awards.map((award) => {
              const name = awardName(award.name, lang);
              return (
                <li key={`${award.year}-${award.name}`}>
                  <span className="pcard__award-year">{award.year}</span>
                  <span lang={name.lang}>{name.text}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Credit iMafia only for something it put on the card: an empty profile (no rank, no games) shows nothing of it. */}
      {(hasOverall || hasRoles || championYears.length > 0 || awards.length > 0) && <p className="pcard__source">{t.playerCard.source}</p>}
    </section>
  );
}
