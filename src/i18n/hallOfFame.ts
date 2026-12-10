import type { NominationGroup } from "../data/hallOfFame";
import type { Lang, Translations } from "./lang";
import { ruPlural } from "./plural";

/** "5,3" → a fraction (genitive singular: «5,3 года»), "5" → a whole number (ordinary plural). */
const yearsForm = (n: string, fraction: string, forms: [string, string, string]) =>
  /[.,]/.test(n) ? fraction : ruPlural(Number(n), forms);

/**
 * A unit after the number: fixed ("MVP", "%") or forms for 1 / 2–4 / 5+ (EN: 1 / other / other), plus the form after
 * a fraction when it is not the 2–4 one (Ukrainian: «5,3 року», not «роки»).
 */
type Unit = string | [string, string, string] | [string, string, string, string];
type Nomination = { name: string; about: string; unit: Unit };

/** The unit agreeing with the number: "1 победа", "21 победа", "5 побед"; after a fraction "5,3 года" / "5.3 years". */
export function unitFor(unit: Unit, n: number, lang: Lang, decimals = false): string {
  if (typeof unit === "string") return unit;
  if (decimals || !Number.isInteger(n)) return unit[3] ?? unit[1];
  if (lang === "en") return n === 1 ? unit[0] : unit[1];
  return ruPlural(n, [unit[0], unit[1], unit[2]]);
}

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
    modes: { total: "Всего наград", share: "% от турниров 30+" },
    modeNotes: {
      total: "Сколько раз получал награду.",
      share: (min) => `Награды ÷ турниры 30+. Считаем у тех, кто сыграл от ${min} таких турниров.`,
    },
    shareUnit: "турниров",
    place: (n) => `${n} место`,
    tournaments30: (n) => `${ruPlural(n, ["турнир", "турнира", "турниров"])} 30+`,
    yearsInMafia: (n) => yearsForm(n, "года в мафии", ["год в мафии", "года в мафии", "лет в мафии"]),
    gamesCount: (n) => ruPlural(n, ["игра", "игры", "игр"]),
    outOf: (won, total, pct) => `${won} из ${total} · ${pct}%`,
    showAll: (n) => `Показать всех (${n})`,
    collapse: "Свернуть",
    note: "Считаем турниры от 30 человек и финалы iMafia, без серий и Капитанского стола. Данные: markery.online и таблицы финалов iMafia.",
    nominations: {
      mvp: { name: "MVP", about: "Чаще всех признавали лучшим игроком турнира", unit: "MVP" },
      gold: { name: "Победы", about: "Больше всех первых мест на турнирах", unit: ["победа", "победы", "побед"] },
      top3: { name: "Топ-3", about: "Чаще всех поднимались на пьедестал", unit: ["раз", "раза", "раз"] },
      finals: { name: "Финалы", about: "Больше всех выходов в финал", unit: ["финал", "финала", "финалов"] },
      citizen: { name: "Лучший мирный", about: "Чаще всех лучший мирный турнира", unit: ["раз", "раза", "раз"] },
      sheriff: { name: "Лучший шериф", about: "Чаще всех лучший шериф турнира", unit: ["раз", "раза", "раз"] },
      mafia: { name: "Лучшая мафия", about: "Чаще всех лучшая мафия турнира", unit: ["раз", "раза", "раз"] },
      don: { name: "Лучший дон", about: "Чаще всех лучший дон турнира", unit: ["раз", "раза", "раз"] },
      killed: { name: "Смертник", about: "Чаще всех убивали первой ночью", unit: ["раз", "раза", "раз"] },
      t30: { name: "Больше всех турниров", about: "Больше всех турниров от 30 человек и финалов, без серий", unit: ["турнир", "турнира", "турниров"] },
      games: { name: "Больше всех игр", about: "Больше всех сыгранных игр", unit: ["игра", "игры", "игр"] },
      gameWins: { name: "Победы в играх", about: "Больше всех выигранных игр", unit: ["победа", "победы", "побед"] },
      winrate: { name: "Винрейт", about: "Процент побед, считаем от 300 игр", unit: "%" },
      wrMafia: { name: "Винрейт за мафию", about: "Процент побед за мафию, от 300 игр", unit: "%" },
      wrDon: { name: "Винрейт за дона", about: "Процент побед за дона, от 300 игр", unit: "%" },
      wrSheriff: { name: "Винрейт за шерифа", about: "Процент побед за шерифа, от 300 игр", unit: "%" },
      elo: { name: "ELO сейчас", about: "Самый высокий рейтинг прямо сейчас", unit: "ELO" },
      maxElo: { name: "Пик ELO", about: "Самый высокий рейтинг за всё время", unit: "ELO" },
      years: { name: "Стаж", about: "Дольше всех играют в спортивную мафию", unit: ["год", "года", "лет"] },
      cities: { name: "Путешественник", about: "Играли в большем числе городов", unit: ["город", "города", "городов"] },
    },
  },
  uk: {
    eyebrow: "Mirage Mafia Club",
    title: "Зала слави",
    lead: "Найкращі з членів клубу за всю кар’єру: нагороди на турнірах, зіграні ігри та рейтинг.",
    groups: { tournaments: "Турніри", games: "Гра", rating: "Рейтинг" },
    nominationsCount: (n) => `${n} ${ruPlural(n, ["номінація", "номінації", "номінацій"])}`,
    pick: "Номінація",
    prev: "Попередня номінація",
    next: "Наступна номінація",
    position: (i, total) => `${i} з ${total}`,
    playersCount: (n) => `${n} ${ruPlural(n, ["гравець", "гравці", "гравців"])}`,
    countBy: "Рахувати:",
    modes: { total: "Усього нагород", share: "% від турнірів 30+" },
    modeNotes: {
      total: "Скільки разів отримував нагороду.",
      share: (min) => `Нагороди ÷ турніри 30+. Рахуємо в тих, хто зіграв від ${min} таких турнірів.`,
    },
    shareUnit: "турнірів",
    place: (n) => `${n} місце`,
    tournaments30: (n) => `${ruPlural(n, ["турнір", "турніри", "турнірів"])} 30+`,
    yearsInMafia: (n) => yearsForm(n, "року в мафії", ["рік у мафії", "роки в мафії", "років у мафії"]),
    gamesCount: (n) => ruPlural(n, ["гра", "гри", "ігор"]),
    outOf: (won, total, pct) => `${won} з ${total} · ${pct}%`,
    showAll: (n) => `Показати всіх (${n})`,
    collapse: "Згорнути",
    note: "Рахуємо турніри від 30 гравців і фінали iMafia, без серій і «Капітанського столу». Дані: markery.online і таблиці фіналів iMafia.",
    nominations: {
      mvp: { name: "MVP", about: "Найчастіше визнавали найкращим гравцем турніру", unit: "MVP" },
      gold: { name: "Перемоги", about: "Найбільше перших місць на турнірах", unit: ["перемога", "перемоги", "перемог"] },
      top3: { name: "Топ-3", about: "Найчастіше піднімалися на п’єдестал", unit: ["раз", "рази", "разів"] },
      finals: { name: "Фінали", about: "Найбільше виходів у фінал", unit: ["фінал", "фінали", "фіналів"] },
      citizen: { name: "Найкращий мирний", about: "Найчастіше найкращий мирний турніру", unit: ["раз", "рази", "разів"] },
      sheriff: { name: "Найкращий шериф", about: "Найчастіше найкращий шериф турніру", unit: ["раз", "рази", "разів"] },
      mafia: { name: "Найкраща мафія", about: "Найчастіше найкраща мафія турніру", unit: ["раз", "рази", "разів"] },
      don: { name: "Найкращий дон", about: "Найчастіше найкращий дон турніру", unit: ["раз", "рази", "разів"] },
      killed: { name: "Смертник", about: "Найчастіше вбивали першої ночі", unit: ["раз", "рази", "разів"] },
      t30: { name: "Найбільше турнірів", about: "Найбільше турнірів від 30 гравців і фіналів, без серій", unit: ["турнір", "турніри", "турнірів"] },
      games: { name: "Найбільше ігор", about: "Найбільше зіграних ігор", unit: ["гра", "гри", "ігор"] },
      gameWins: { name: "Перемоги в іграх", about: "Найбільше виграних ігор", unit: ["перемога", "перемоги", "перемог"] },
      winrate: { name: "Вінрейт", about: "Відсоток перемог, рахуємо від 300 ігор", unit: "%" },
      wrMafia: { name: "Вінрейт за мафію", about: "Відсоток перемог за мафію, від 300 ігор", unit: "%" },
      wrDon: { name: "Вінрейт за дона", about: "Відсоток перемог за дона, від 300 ігор", unit: "%" },
      wrSheriff: { name: "Вінрейт за шерифа", about: "Відсоток перемог за шерифа, від 300 ігор", unit: "%" },
      elo: { name: "ELO зараз", about: "Найвищий рейтинг просто зараз", unit: "ELO" },
      maxElo: { name: "Пік ELO", about: "Найвищий рейтинг за весь час", unit: "ELO" },
      years: { name: "Стаж", about: "Найдовше грають у спортивну мафію", unit: ["рік", "роки", "років", "року"] },
      cities: { name: "Мандрівник", about: "Грали в найбільшій кількості міст", unit: ["місто", "міста", "міст"] },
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
    modes: { total: "Total awards", share: "% of 30+ events" },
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
      gold: { name: "Wins", about: "Most tournament wins", unit: ["win", "wins", "wins"] },
      top3: { name: "Top 3", about: "On the podium most often", unit: ["time", "times", "times"] },
      finals: { name: "Finals", about: "Most finals reached", unit: ["final", "finals", "finals"] },
      citizen: { name: "Best citizen", about: "Best citizen of a tournament most often", unit: ["time", "times", "times"] },
      sheriff: { name: "Best sheriff", about: "Best sheriff of a tournament most often", unit: ["time", "times", "times"] },
      mafia: { name: "Best mafia", about: "Best mafia of a tournament most often", unit: ["time", "times", "times"] },
      don: { name: "Best don", about: "Best don of a tournament most often", unit: ["time", "times", "times"] },
      killed: { name: "First blood", about: "Killed on the first night most often", unit: ["time", "times", "times"] },
      t30: { name: "Most tournaments", about: "Most tournaments of 30+ players and finals, without series", unit: ["tournament", "tournaments", "tournaments"] },
      games: { name: "Most games", about: "Most games played", unit: ["game", "games", "games"] },
      gameWins: { name: "Game wins", about: "Most games won", unit: ["win", "wins", "wins"] },
      winrate: { name: "Win rate", about: "Share of games won, from 300 games", unit: "%" },
      wrMafia: { name: "Mafia win rate", about: "Wins as mafia, from 300 games", unit: "%" },
      wrDon: { name: "Don win rate", about: "Wins as don, from 300 games", unit: "%" },
      wrSheriff: { name: "Sheriff win rate", about: "Wins as sheriff, from 300 games", unit: "%" },
      elo: { name: "ELO now", about: "Highest rating right now", unit: "ELO" },
      maxElo: { name: "Peak ELO", about: "Highest rating ever", unit: "ELO" },
      years: { name: "Veteran", about: "Playing sports mafia the longest", unit: ["year", "years", "years"] },
      cities: { name: "Traveller", about: "Played in the most cities", unit: ["city", "cities", "cities"] },
    },
  },
};
