import logo from "../assets/logo.jpeg";
import { careerStats, finalWins, type CareerStats } from "../data/hallOfFame";
import type { ClubPlayer } from "../data/playerDirectory";
import { latestMonthPlace, type PlayerPlace, type PlayerStats } from "../data/playerStats";
import { DEFAULT_LEAGUE_NAME, formatNumber, formatSigned } from "../data/ratingView";
import type { Lang } from "../i18n/lang";
import { profile as dict } from "../i18n/profile";
import { rating as ratingDict } from "../i18n/rating";
import { SITE_URL } from "../site";
import type { StoryCardData } from "./storyCard";

type Stat = { label: string; value: string };

/** Badges on the card: MVP first, then the roles by count. */
const CARD_AWARDS = ["mvp", "citizen", "sheriff", "mafia", "don"] as const;

/** "iMafia 2023, 2024 · iMafia USA 2025" (EN: "iMafia Final …") from the finals' names. */
function championTitles(finals: string[], lang: Lang): string {
  const byRegion = new Map<string, string[]>();
  for (const name of finals) {
    const region = name.match(/\b(USA|UA|Swipeal)\b/i)?.[1].toUpperCase() ?? "";
    const year = name.match(/\d{4}/)?.[0] ?? "";
    byRegion.set(region, [...(byRegion.get(region) ?? []), year]);
  }
  const base = lang === "ru" ? "iMafia" : "iMafia Final";
  return [...byRegion].map(([region, years]) => [base, region, years.join(", ")].filter(Boolean).join(" ")).join(" · ");
}

/**
 * The career card: tournament wins, MVPs and podiums matter far more than a club month, so they lead.
 * Headline: a big-final title, else tournament wins, top 3s or 30+ tournaments. Three numbers below it
 * (never repeating the headline), and the nomination badges.
 */
function careerCard(career: CareerStats, nick: string, lang: Lang): Pick<StoryCardData, "period" | "headline" | "stats" | "awards" | "gold"> {
  const t = dict[lang].story;
  const titles = finalWins(nick);
  const [headline, used] = titles.length
    ? [t.champion(championTitles(titles, lang)), ""]
    : career.gold > 0
      ? [t.careerWins(career.gold), "gold"]
      : career.top3 > 0
        ? [t.careerTop3(career.top3), "top3"]
        : [t.careerTournaments(career.t30), "t30"];
  const numbers: [string, number, string][] = [
    ["gold", career.gold, t.winsLabel],
    ["top3", career.top3, t.top3Label],
    ["finals", career.finals, t.finalsLabel],
    ["t30", career.t30, t.tournamentsLabel],
    ["maxElo", career.maxElo, t.peakEloLabel],
  ];
  return {
    period: t.career,
    headline: career.t30 > 0 || titles.length ? headline : "",
    gold: titles.length > 0,
    stats: numbers
      .filter(([key, value]) => key !== used && value > 0)
      .slice(0, 3)
      .map(([, value, label]) => ({ label, value: String(value) })),
    awards: CARD_AWARDS.filter((award) => career[award] > 0).map((award) => ({ award, count: career[award], label: t.awardShort[award] })),
  };
}

/**
 * The month's third number: the role the player won most with (Sheriff first on a tie), or extras per game
 * when they won neither as the Don nor as the Sheriff.
 */
function roleStat(place: PlayerPlace, lang: Lang): Stat {
  const t = dict[lang].story;
  if (place.sheriffWins > 0 && place.sheriffWins >= place.donWins) return { label: t.asSheriff, value: String(place.sheriffWins) };
  if (place.donWins > 0) return { label: t.asDon, value: String(place.donWins) };
  return { label: t.extraPerGame, value: formatSigned(place.games ? place.extraSum / place.games : 0, 2) };
}

/**
 * What the 9:16 story card says: the whole career when the club has it (see careerCard); otherwise the latest counted month (place, average, wins of games, best role);
 * without one, the annual place with the year's numbers.
 */
export function storyCardData(player: ClubPlayer, stats: PlayerStats | undefined, lang: Lang): StoryCardData {
  const t = dict[lang].story;
  const months = ratingDict[lang].months;
  const month = latestMonthPlace(stats, { countedOnly: true });
  const annual = stats?.places.find((p) => DEFAULT_LEAGUE_NAME.test(p.leagueName));
  const annualYear = annual?.leagueName.match(/(\d{4})$/)?.[1] ?? "";
  const base = { nick: player.nick, photo: player.photo ?? logo, logo, footer: SITE_URL.replace(/^https?:\/\//, "") };
  const career = careerStats(player.nick);
  if (career) return { ...base, ...careerCard(career, player.nick, lang) };

  if (month) {
    return {
      ...base,
      period: `${months[month.month!]} ${month.year}`,
      headline: t.monthPlace(month.place),
      stats: [
        { label: t.perGame, value: formatNumber(month.avg) },
        { label: t.wins, value: `${month.wins}/${month.games}` },
        roleStat(month, lang),
      ],
    };
  }
  if (annual) {
    const winRate = stats?.profile?.winRate;
    return {
      ...base,
      period: annualYear,
      headline: t.annualPlace(annual.place, annualYear),
      stats: [
        { label: t.perGame, value: formatNumber(annual.avg) },
        { label: t.wins, value: `${annual.wins}/${annual.games}` },
        ...(winRate != null ? [{ label: t.winRate, value: `${Math.round(winRate)}%` }] : []),
      ],
    };
  }
  return { ...base, period: "", headline: "", stats: [] };
}
