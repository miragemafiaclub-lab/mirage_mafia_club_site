import type { Award, TournamentFormat } from "../data/podium";
import type { Translations } from "./lang";
import { ukOrdinalNeuter } from "./plural";

// Russian needs three plural forms ("1 место", "3 места", "8 мест"); English uses the first two.
export type Forms = [one: string, few: string, many: string];

export const podiumText: Translations<{
  // Month names as they read after a day number: "7 ноября", "7 November".
  monthsAfterDay: string[];
  formats: Record<TournamentFormat, string>;
  home: string;
  tournaments: Forms;
  players: Forms;
  groups: Record<string, { short: string; full: string }>;
  medals: [gold: string, silver: string, bronze: string];
  placeLabel: (place: number) => string;
  /** Nomination names under a player: "Лучший шериф". */
  awards: Record<Award, string>;
  /** The team's prize next to a personal one: "команда «X» — 1-е место". */
  teamAlso: (team: string, place: number) => string;
  /** The medal is the team's: "командой «X»". */
  teamOnly: (team: string) => string;
  carousel: string;
  prev: string;
  next: string;
  goTo: (title: string) => string;
  eyebrow: string;
  title: string;
  lead: string;
  empty: string;
}> = {
  ru: {
    monthsAfterDay: [
      "января",
      "февраля",
      "марта",
      "апреля",
      "мая",
      "июня",
      "июля",
      "августа",
      "сентября",
      "октября",
      "ноября",
      "декабря",
    ],
    formats: { single: "личный", team: "командный", series: "этап серии" },
    home: "дома",
    tournaments: ["турнир", "турнира", "турниров"],
    players: ["игрок", "игрока", "игроков"],
    groups: {
      ЧК: { short: "ЧК", full: "Член клуба" },
      КЧК: { short: "КЧК", full: "Кандидат в члены клуба" },
    },
    medals: ["золото", "серебро", "бронза"],
    placeLabel: (place) => `${place} место`,
    awards: { mvp: "MVP", citizen: "Лучший мирный", sheriff: "Лучший шериф", mafia: "Лучшая мафия", don: "Лучший дон" },
    teamAlso: (team, place) => `команда «${team}» — ${place}-е место`,
    teamOnly: (team) => `в команде «${team}»`,
    carousel: "Турниры с призовыми местами",
    prev: "Предыдущие турниры",
    next: "Следующие турниры",
    goTo: (title) => `К турниру ${title}`,
    eyebrow: "Турниры",
    title: "Пьедестал",
    lead: "Призовые места игроков Mirage на турнирах за последние две недели. Результаты с iMafia и MafGame, обновляются каждый день.",
    empty: "За эти две недели без призовых мест. Ждём следующих турниров!",
  },
  uk: {
    monthsAfterDay: [
      "січня",
      "лютого",
      "березня",
      "квітня",
      "травня",
      "червня",
      "липня",
      "серпня",
      "вересня",
      "жовтня",
      "листопада",
      "грудня",
    ],
    formats: { single: "особистий", team: "командний", series: "етап серії" },
    home: "вдома",
    tournaments: ["турнір", "турніри", "турнірів"],
    players: ["гравець", "гравці", "гравців"],
    groups: {
      ЧК: { short: "ЧК", full: "Член клубу" },
      КЧК: { short: "КЧК", full: "Кандидат у члени клубу" },
    },
    medals: ["золото", "срібло", "бронза"],
    placeLabel: (place) => `${place} місце`,
    awards: { mvp: "MVP", citizen: "Найкращий мирний", sheriff: "Найкращий шериф", mafia: "Найкраща мафія", don: "Найкращий дон" },
    teamAlso: (team, place) => `команда «${team}» — ${ukOrdinalNeuter(place)} місце`,
    teamOnly: (team) => `у команді «${team}»`,
    carousel: "Турніри з призовими місцями",
    prev: "Попередні турніри",
    next: "Наступні турніри",
    goTo: (title) => `До турніру ${title}`,
    eyebrow: "Турніри",
    title: "П’єдестал",
    lead: "Призові місця гравців Mirage на турнірах за останні два тижні. Результати з iMafia та MafGame, оновлюються щодня.",
    empty: "За ці два тижні без призових місць. Чекаємо на наступні турніри!",
  },
  en: {
    monthsAfterDay: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    formats: { single: "individual", team: "team", series: "series stage" },
    home: "at home",
    tournaments: ["tournament", "tournaments", "tournaments"],
    players: ["player", "players", "players"],
    groups: {
      ЧК: { short: "Member", full: "Club member" },
      КЧК: { short: "Candidate", full: "Membership candidate" },
    },
    medals: ["gold", "silver", "bronze"],
    placeLabel: (place) => `Place ${place}`,
    awards: { mvp: "MVP", citizen: "Best citizen", sheriff: "Best sheriff", mafia: "Best mafia", don: "Best don" },
    teamAlso: (team, place) => `team ${team} — place ${place}`,
    teamOnly: (team) => `with team ${team}`,
    carousel: "Tournaments with prize places",
    prev: "Previous tournaments",
    next: "Next tournaments",
    goTo: (title) => `Go to ${title}`,
    eyebrow: "Tournaments",
    title: "Podium",
    lead: "Prize places won by Mirage players at tournaments over the last two weeks. Results come from iMafia and MafGame and are updated every day.",
    empty: "No prize places in these two weeks. On to the next tournaments!",
  },
};
