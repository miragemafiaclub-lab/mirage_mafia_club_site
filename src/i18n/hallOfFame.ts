import type { NominationGroup } from "../data/hallOfFame";
import type { Translations } from "./lang";
import { ruPlural } from "./plural";

type Nomination = { name: string; about: string; unit: string };

export const hallOfFame: Translations<{
  eyebrow: string;
  title: string;
  lead: string;
  groups: Record<NominationGroup, string>;
  nominationsCount: (n: number) => string;
  pick: string;
  prev: string;
  next: string;
  position: (i: number, total: number) => string;
  playersCount: (n: number) => string;
  countBy: string;
  modes: { total: string; share: string };
  modeNotes: { total: string; share: (min: number) => string };
  shareUnit: string;
  place: (n: number) => string;
  tournaments30: (n: number) => string;
  yearsInMafia: (n: string) => string;
  gamesCount: (n: number) => string;
  outOf: (won: number, total: number, pct: number) => string;
  showAll: (n: number) => string;
  collapse: string;
  note: string;
  nominations: Record<string, Nomination>;
}> = {
  ru: {
    eyebrow: "Mirage Mafia Club",
    title: "Зал славы",
    lead: "Лучшие из членов клуба за всю карьеру: награды на турнирах, сыгранные игры и рейтинг.",
    groups: { tournaments: "Турниры", games: "Игра", rating: "Рейтинг" },
    nominationsCount: (n) => `${n} ${ruPlural(n, ["номинация", "номинации", "номинаций"])}`,
    pick: "Номинация",
    prev: "Предыдущая номинация",
    next: "Следующая номинация",
    position: (i, total) => `${i} из ${total}`,
    playersCount: (n) => `${n} ${ruPlural(n, ["игрок", "игрока", "игроков"])}`,
    countBy: "Считать:",
    modes: { total: "Всего наград", share: "% наград от турниров" },
    modeNotes: {
      total: "Сколько раз получал награду.",
      share: (min) => `Награды ÷ турниры 30+. Считаем у тех, кто сыграл от ${min} таких турниров.`,
    },
    shareUnit: "турниров",
    place: (n) => `${n} место`,
    tournaments30: (n) => `${ruPlural(n, ["турнир", "турнира", "турниров"])} 30+`,
    yearsInMafia: () => "лет в мафии",
    gamesCount: (n) => ruPlural(n, ["игра", "игры", "игр"]),
    outOf: (won, total, pct) => `${won} из ${total} · ${pct}%`,
    showAll: (n) => `Показать всех (${n})`,
    collapse: "Свернуть",
    note: "Считаем турниры от 30 человек и финалы iMafia, без серий и Капитанского стола. Данные: markery.online и таблицы финалов iMafia.",
    nominations: {
      mvp: { name: "MVP", about: "Чаще всех признавали лучшим игроком турнира", unit: "MVP" },
      gold: { name: "Победы", about: "Больше всех первых мест на турнирах", unit: "побед" },
      top3: { name: "Топ-3", about: "Чаще всех поднимались на пьедестал", unit: "раз" },
      finals: { name: "Финалы", about: "Больше всех выходов в финал", unit: "финалов" },
      citizen: { name: "Лучший мирный", about: "Чаще всех лучший мирный турнира", unit: "раз" },
      sheriff: { name: "Лучший шериф", about: "Чаще всех лучший шериф турнира", unit: "раз" },
      mafia: { name: "Лучшая мафия", about: "Чаще всех лучшая мафия турнира", unit: "раз" },
      don: { name: "Лучший дон", about: "Чаще всех лучший дон турнира", unit: "раз" },
      killed: { name: "Смертник", about: "Чаще всех убивали первой ночью", unit: "раз" },
      t30: { name: "Больше всех турниров", about: "Больше всех турниров от 30 человек и финалов, без серий", unit: "турниров" },
      games: { name: "Больше всех игр", about: "Больше всех сыгранных игр", unit: "игр" },
      gameWins: { name: "Победы в играх", about: "Больше всех выигранных игр", unit: "побед" },
      winrate: { name: "Винрейт", about: "Процент побед, считаем от 300 игр", unit: "%" },
      wrMafia: { name: "Винрейт за мафию", about: "Процент побед за мафию, от 300 игр", unit: "%" },
      wrDon: { name: "Винрейт за дона", about: "Процент побед за дона, от 300 игр", unit: "%" },
      wrSheriff: { name: "Винрейт за шерифа", about: "Процент побед за шерифа, от 300 игр", unit: "%" },
      elo: { name: "ELO сейчас", about: "Самый высокий рейтинг прямо сейчас", unit: "ELO" },
      maxElo: { name: "Пик ELO", about: "Самый высокий рейтинг за всё время", unit: "ELO" },
      years: { name: "Стаж", about: "Дольше всех играют в спортивную мафию", unit: "лет" },
      cities: { name: "Путешественник", about: "Играли в большем числе городов", unit: "городов" },
    },
  },
  en: {
    eyebrow: "Mirage Mafia Club",
    title: "Hall of Fame",
    lead: "The best of the club's members over their whole careers: tournament awards, games played and rating.",
    groups: { tournaments: "Tournaments", games: "Games", rating: "Rating" },
    nominationsCount: (n) => `${n} ${n === 1 ? "award" : "awards"}`,
    pick: "Award",
    prev: "Previous award",
    next: "Next award",
    position: (i, total) => `${i} of ${total}`,
    playersCount: (n) => `${n} ${n === 1 ? "player" : "players"}`,
    countBy: "Count:",
    modes: { total: "Total awards", share: "% of tournaments" },
    modeNotes: {
      total: "How many times the award was won.",
      share: (min) => `Awards ÷ 30+ tournaments, for players with at least ${min} such tournaments.`,
    },
    shareUnit: "of tournaments",
    place: (n) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"} place`,
    tournaments30: (n) => `${n === 1 ? "tournament" : "tournaments"} 30+`,
    yearsInMafia: () => "years in mafia",
    gamesCount: (n) => (n === 1 ? "game" : "games"),
    outOf: (won, total, pct) => `${won} of ${total} · ${pct}%`,
    showAll: (n) => `Show all (${n})`,
    collapse: "Show less",
    note: "We count tournaments of 30+ players and iMafia finals, without series or the Captain's Table. Data: markery.online and iMafia final tables.",
    nominations: {
      mvp: { name: "MVP", about: "Named the best player of a tournament most often", unit: "MVP" },
      gold: { name: "Wins", about: "Most tournament wins", unit: "wins" },
      top3: { name: "Top 3", about: "On the podium most often", unit: "times" },
      finals: { name: "Finals", about: "Most finals reached", unit: "finals" },
      citizen: { name: "Best citizen", about: "Best citizen of a tournament most often", unit: "times" },
      sheriff: { name: "Best sheriff", about: "Best sheriff of a tournament most often", unit: "times" },
      mafia: { name: "Best mafia", about: "Best mafia of a tournament most often", unit: "times" },
      don: { name: "Best don", about: "Best don of a tournament most often", unit: "times" },
      killed: { name: "First blood", about: "Killed on the first night most often", unit: "times" },
      t30: { name: "Most tournaments", about: "Most tournaments of 30+ players, without series", unit: "tournaments" },
      games: { name: "Most games", about: "Most games played", unit: "games" },
      gameWins: { name: "Game wins", about: "Most games won", unit: "wins" },
      winrate: { name: "Win rate", about: "Share of games won, from 300 games", unit: "%" },
      wrMafia: { name: "Mafia win rate", about: "Wins as mafia, from 300 games", unit: "%" },
      wrDon: { name: "Don win rate", about: "Wins as don, from 300 games", unit: "%" },
      wrSheriff: { name: "Sheriff win rate", about: "Wins as sheriff, from 300 games", unit: "%" },
      elo: { name: "ELO now", about: "Highest rating right now", unit: "ELO" },
      maxElo: { name: "Peak ELO", about: "Highest rating ever", unit: "ELO" },
      years: { name: "Veteran", about: "Playing sports mafia the longest", unit: "years" },
      cities: { name: "Traveller", about: "Played in the most cities", unit: "cities" },
    },
  },
};
