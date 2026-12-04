import type { Translations } from "./lang";
import { ruPlural } from "./plural";

export const profile: Translations<{
  inClub: string;
  annualPlace: string;
  monthPlace: (month: string) => string;
  of: (n: number) => string;
  games: string;
  wins: string;
  winRate: string;
  mvp: string;
  rolesNote: string;
  roles: { don: string; mafia: string; civilian: string; sheriff: string };
  roleLine: (wins: number, games: number) => string;
  playerCard: {
    label: (nick: string) => string;
    winRate: (value: string) => string;
    winRateShort: string;
    rank: string;
    role: (role: string, pct: number, wins: number, games: number) => string;
    awards: string;
    source: string;
    /** The iMafia champion block on the card (with the award's trophy). */
    champion: (times: number) => string;
  };
  /** All federations, from the markery.online export (data/hallOfFame.json). */
  career: {
    title: string;
    tournaments30: string;
    wins: string;
    top3: string;
    mvp: string;
    finals: string;
    games: string;
    winrate: string;
    elo: string;
    peak: (elo: number) => string;
    roles: string;
    rolesLabel: { citizen: string; sheriff: string; mafia: string; don: string };
    note: string;
  };
  allTime: string;
  tournaments: string;
  prizePlaces: string;
  cups: string;
  totalGames: string;
  path: {
    button: string;
    title: string;
    award: string;
    team: string;
    scrollHint: string;
    more: string;
    /** Under the button: how many prize places and awards, and over which years. */
    summary: (prizes: number, awards: number, from: number, to: number) => string;
  };
  trophiesTitle: string;
  chartTitle: string;
  chartTip: (month: string, points: string, place: number, counted: boolean) => string;
  placesTitle: string;
  league: string;
  season: string;
  place: string;
  points: string;
  prizesNote: string;
  prizesNone: string;
  firstBlood: string;
  noStats: string;
  loading: string;
  loadFailed: string;
  medal: (place: number) => string;
  players: (n: number) => string;
  updated: (date: string) => string;
  showAll: (n: number) => string;
  showFewer: string;
  story: {
    button: string;
    title: string;
    preparing: string;
    failed: string;
    download: string;
    share: string;
    close: string;
    monthPlace: (place: number) => string;
    annualPlace: (place: number, year: string) => string;
    perGame: string;
    wins: string;
    asDon: string;
    asSheriff: string;
    extraPerGame: string;
    winRate: string;
  };
  card: {
    title: string;
    label: (month: string) => string;
    avg: string;
    place: (n: number) => string;
    of: (n: number) => string;
    uncounted: string;
    games: string;
    wins: string;
    winRate: string;
    extraPerGame: string;
    don: string;
    sheriff: string;
    open: string;
  };
  compareWith: string;
}> = {
  ru: {
    inClub: "В клубе",
    annualPlace: "Годовой рейтинг",
    monthPlace: (month) => `Рейтинг · ${month}`,
    of: (n) => `из ${n}`,
    games: "Игр в году",
    wins: "Побед в году",
    winRate: "Винрейт на iMafia",
    mvp: "MVP месяца",
    rolesNote: "По всем играм игрока на iMafia, не только клубным.",
    roles: { don: "Дон", mafia: "Мафия", civilian: "Мирный", sheriff: "Шериф" },
    roleLine: (wins, games) => `${wins} из ${games}`,
    playerCard: {
      label: (nick) => `Карточка игрока ${nick}`,
      champion: (n) => (n > 1 ? `${n}-кратный чемпион iMafia` : "Чемпион iMafia"),
      winRate: (value) => `Винрейт на iMafia: ${value}%`,
      winRateShort: "Винрейт",
      rank: "Ранг iMafia",
      role: (role, pct, wins, games) => `${role}: ${pct}% побед, ${wins} из ${games}`,
      awards: "Награды iMafia",
      source: "iMafia · все игры игрока",
    },
    career: {
      title: "Вся карьера",
      tournaments30: "Турниров 30+",
      wins: "Побед",
      top3: "В топ-3",
      mvp: "MVP",
      finals: "Финалов",
      games: "Игр",
      winrate: "Винрейт",
      elo: "ELO",
      peak: (elo) => `пик ${elo}`,
      roles: "Лучший по ролям",
      rolesLabel: { citizen: "лучший мирный", sheriff: "лучший шериф", mafia: "лучшая мафия", don: "лучший дон" },
      note: "iMafia, MafGame и другие федерации (markery.online) плюс финалы iMafia. Турниры от 30 человек и финалы, без серий и Капитанского стола.",
    },
    allTime: "На iMafia за всё время",
    tournaments: "Турниров",
    prizePlaces: "Призовых мест",
    cups: "Кубков и медалей",
    totalGames: "Игр всего",
    path: {
      button: "Путь по турнирам",
      title: "Путь по турнирам: титулы и призовые места",
      award: "Награда iMafia",
      team: "командный",
      scrollHint: "Листайте вбок — слева более ранние",
      more: "Показать ещё",
      summary: (prizes, awards, from, to) =>
        [
          prizes ? `${prizes} ${ruPlural(prizes, ["призовое место", "призовых места", "призовых мест"])}` : "",
          awards ? `${awards} ${ruPlural(awards, ["награда", "награды", "наград"])}` : "",
          from === to ? `${from}` : `${from}–${to}`,
        ]
          .filter(Boolean)
          .join(" · "),
    },
    trophiesTitle: "Призовые места",
    chartTitle: "Баллы в рейтинге месяца",
    chartTip: (month, points, place, counted) => `${month}: ${points} б., ${place} место${counted ? "" : " (вне зачёта)"}`,
    placesTitle: "Все рейтинги клуба",
    league: "Лига",
    season: "Сезон",
    place: "Место",
    points: "Баллы",
    prizesNote: "Призовые места на iMafia: турниры от 30 человек и финалы iMafia, без серий и Капитанского стола.",
    prizesNone: "Призовых мест на турнирах iMafia пока нет.",
    firstBlood: "Первый убитый",
    noStats: "Подробная статистика появится в ближайшие дни.",
    loading: "Загружаем статистику…",
    loadFailed: "Не удалось загрузить статистику. Обновите страницу.",
    medal: (place) => `${place} место`,
    players: (n) => {
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return `${n} участник`;
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} участника`;
      return `${n} участников`;
    },
    updated: (date) => `Данные iMafia на ${date}`,
    showAll: (n) => `Показать все (${n})`,
    showFewer: "Свернуть",
    story: {
      button: "Карточка для сторис",
      title: "Карточка для сторис",
      preparing: "Рисуем карточку…",
      failed: "Не получилось нарисовать карточку. Попробуйте ещё раз.",
      download: "Скачать",
      share: "Поделиться",
      close: "Закрыть",
      monthPlace: (place) => `${place} место в рейтинге месяца`,
      annualPlace: (place, year) => `${place} место в годовом рейтинге ${year}`,
      perGame: "за игру",
      wins: "побед",
      asDon: "доном",
      asSheriff: "шерифом",
      extraPerGame: "доп. за игру",
      winRate: "винрейт",
    },
    card: {
      title: "Карточка месяца",
      label: (month) => `Рейтинг месяца · ${month}`,
      avg: "Ср.",
      place: (n) => `${n} место`,
      of: (n) => `из ${n}`,
      uncounted: "вне зачёта",
      games: "Игр",
      wins: "Побед",
      winRate: "Винрейт",
      extraPerGame: "Доп/игра",
      don: "Дон",
      sheriff: "Шериф",
      open: "Открыть таблицу месяца",
    },
    compareWith: "Сравнить с другим игроком",
  },
  en: {
    inClub: "In the club",
    annualPlace: "Annual rating",
    monthPlace: (month) => `Rating · ${month}`,
    of: (n) => `of ${n}`,
    games: "Games this year",
    wins: "Wins this year",
    winRate: "iMafia win rate",
    mvp: "MVP of the month",
    rolesNote: "All the player's games on iMafia, not only the club's.",
    roles: { don: "Don", mafia: "Mafia", civilian: "Civilian", sheriff: "Sheriff" },
    roleLine: (wins, games) => `${wins} of ${games}`,
    playerCard: {
      label: (nick) => `${nick}'s player card`,
      champion: (n) => (n > 1 ? `${n}× iMafia champion` : "iMafia champion"),
      winRate: (value) => `iMafia win rate: ${value}%`,
      winRateShort: "Win rate",
      rank: "iMafia rank",
      role: (role, pct, wins, games) => `${role}: ${pct}% won, ${wins} of ${games}`,
      awards: "iMafia awards",
      source: "iMafia · all the player's games",
    },
    career: {
      title: "Whole career",
      tournaments30: "Tournaments 30+",
      wins: "Wins",
      top3: "Top 3",
      mvp: "MVP",
      finals: "Finals",
      games: "Games",
      winrate: "Win rate",
      elo: "ELO",
      peak: (elo) => `peak ${elo}`,
      roles: "Best by role",
      rolesLabel: { citizen: "best citizen", sheriff: "best sheriff", mafia: "best mafia", don: "best don" },
      note: "iMafia, MafGame and other federations (markery.online) plus the iMafia finals. Tournaments of 30+ players and finals, without series or the Captain's Table.",
    },
    allTime: "On iMafia, all-time",
    tournaments: "Tournaments",
    prizePlaces: "Prize places",
    cups: "Cups and medals",
    totalGames: "Games in total",
    path: {
      button: "Tournament path",
      title: "Tournament path: titles and prize places",
      award: "iMafia award",
      team: "team",
      scrollHint: "Scroll sideways — earlier ones are on the left",
      more: "Show more",
      summary: (prizes, awards, from, to) =>
        [
          prizes ? `${prizes} prize ${prizes === 1 ? "place" : "places"}` : "",
          awards ? `${awards} ${awards === 1 ? "award" : "awards"}` : "",
          from === to ? `${from}` : `${from}–${to}`,
        ]
          .filter(Boolean)
          .join(" · "),
    },
    trophiesTitle: "Prize places",
    chartTitle: "Points in the monthly rating",
    chartTip: (month, points, place, counted) => `${month}: ${points} pts, place ${place}${counted ? "" : " (not counted)"}`,
    placesTitle: "All club ratings",
    league: "League",
    season: "Season",
    place: "Place",
    points: "Points",
    prizesNote: "Podium places on iMafia: tournaments of 30+ players and iMafia finals, without series or the Captain's Table.",
    prizesNone: "No iMafia tournament prize places yet.",
    firstBlood: "First killed",
    noStats: "Detailed stats will appear in the next few days.",
    loading: "Loading stats…",
    loadFailed: "Could not load the stats. Please reload the page.",
    medal: (place) => `Place ${place}`,
    players: (n) => `${n} players`,
    updated: (date) => `iMafia data as of ${date}`,
    showAll: (n) => `Show all (${n})`,
    showFewer: "Show fewer",
    story: {
      button: "Story card",
      title: "Story card",
      preparing: "Drawing the card…",
      failed: "Could not draw the card. Please try again.",
      download: "Download",
      share: "Share",
      close: "Close",
      monthPlace: (place) => `Place ${place} in the monthly rating`,
      annualPlace: (place, year) => `Place ${place} in the annual rating ${year}`,
      perGame: "per game",
      wins: "wins",
      asDon: "as Don",
      asSheriff: "as Sheriff",
      extraPerGame: "extra per game",
      winRate: "win rate",
    },
    card: {
      title: "Card of the month",
      label: (month) => `Monthly rating · ${month}`,
      avg: "Avg",
      place: (n) => `Place ${n}`,
      of: (n) => `of ${n}`,
      uncounted: "not counted",
      games: "Games",
      wins: "Wins",
      winRate: "Win rate",
      extraPerGame: "Ex/game",
      don: "Don",
      sheriff: "Sheriff",
      open: "Open the month's table",
    },
    compareWith: "Compare with another player",
  },
};
