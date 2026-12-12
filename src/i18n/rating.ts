import type { RecordId } from "../data/records";
import type { Translations } from "./lang";
import { ruPlural, ukOrdinalNeuter } from "./plural";

/**
 * Rating columns. The first eight are the table's, in order (most important first); the others are only in a
 * row's details. `short` is the header, `full` the tooltip and the legend.
 */
export type ColumnId =
  | "avg"
  | "games"
  | "wins"
  | "base"
  | "extra"
  | "extraPerGame"
  | "donWins"
  | "sheriffWins"
  | "points"
  | "firstKilled"
  | "ci";

/** `phone`: a clearer label where the phone table has room for it (it shows only these two columns). */
type Column = { short: string; full: string; phone?: string };


const enPlural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const rating: Translations<{
  eyebrow: string;
  title: string;
  lead: string;
  leagueLabel: string;
  seasonLabel: string;
  allTime: string;
  season: (name: string) => string;
  annual: (year: string) => string;
  leagueNames: Record<string, string>;
  months: string[];
  seasonGames: (n: number) => string;
  countedFrom: (n: number) => string;
  updated: (date: string) => string;
  source: string;
  place: string;
  change: string;
  player: string;
  columns: Record<ColumnId, Column>;
  cutoff: (games: number, percent: number) => string;
  showAll: (n: number) => string;
  empty: string;
  newEntry: string;
  up: (n: number) => string;
  down: (n: number) => string;
  same: string;
  legendTitle: string;
  legendArrows: string;
  legendDetails: string;
  /** What the lion after a nick stands for. */
  member: Record<"chk" | "kchk", string>;
  legendMembers: string;
  tableTitle: string;
  rankedBy: { avg: string; points: string };
  find: {
    label: string;
    placeholder: string;
    submit: string;
    clear: string;
    found: (nick: string, place: number, counted: boolean) => string;
    notFound: (query: string) => string;
    more: string;
  };
  podium: {
    title: string;
    place: (n: number) => string;
    perGame: string;
    points: string;
    games: (n: number) => string;
    wins: (n: number) => string;
    winRate: string;
    /** The top three's numbers, all one size: labels. */
    stats: { avg: string; points: string; games: string; wins: string; winRate: string };
  };
  details: {
    column: string;
    toggle: (nick: string) => string;
    won: string;
    winRate: (pct: string) => string;
    rolesTitle: string;
    winsTotal: string;
    asDon: string;
    asSheriff: string;
    asOther: string;
    firstKilled: string;
    rolesNote: string;
    rolesAllTime: string;
    leader: string;
    leadOver: (nick: string) => string;
    gapTo: (place: number, nick: string) => string;
    tieWith: (place: number, nick: string) => string;
    perGame: string;
    pointsUnit: string;
    uncounted: (games: number) => string;
    threshold: (games: number) => string;
    pointsTitle: string;
    pointsTotal: string;
    base: string;
    extra: string;
    extraPlus: string;
    extraMinus: string;
    discipline: string;
    bestMoves: string;
    extraPerGame: string;
    ci: string;
    profile: string;
  };
  recordsTitle: string;
  /** "По месячным рейтингам с февраля 2026": where the records come from. */
  recordsLead: (since: string) => string;
  records: Record<RecordId, string>;
  /** Value of the MVP record: "2 раза". */
  times: (n: number) => string;
  /** Month names for "since …" (0 = January): "февраля". */
  monthsSince: string[];
  mvp: string;
  loading: string;
  loadFailed: string;
}> = {
  ru: {
    eyebrow: "Рейтинг",
    title: "Рейтинг клуба",
    lead: "Места игроков Mirage по лигам и сезонам iMafia. Найдите себя и посмотрите, сколько не хватает до следующего места. Данные сверяются с iMafia каждый день.",
    leagueLabel: "Лига",
    seasonLabel: "Сезон",
    allTime: "Весь период",
    season: (name) => name.replace(/^Season\b/, "Сезон"),
    annual: (year) => `Годовой рейтинг ${year}`,
    leagueNames: { "Month Rating": "Рейтинг месяца", "IMafia Ranking": "iMafia Ranking", "Top 10 Battle": "Top 10 Battle", "For Fun": "For Fun" },
    months: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
    seasonGames: (n) => `Игр в сезоне: ${n}`,
    countedFrom: (n) => `В зачёте от ${n} ${ruPlural(n, ["игры", "игр", "игр"])}`,
    updated: (date) => `Последнее изменение ${date}`,
    source: "Источник: iMafia",
    place: "Место",
    change: "Изменение места",
    player: "Игрок",
    columns: {
      avg: { short: "Ср.", full: "Средний балл за игру", phone: "Ср. балл" },
      games: { short: "Игр", full: "Сыграно игр" },
      wins: { short: "Поб", full: "Количество побед" },
      base: { short: "Осн.", full: "Основные баллы: все баллы без дополнительных" },
      extra: { short: "Доп", full: "Дополнительные баллы: сумма всех доп. баллов" },
      extraPerGame: { short: "Доп/и", full: "Дополнительные баллы в среднем за игру", phone: "Доп. за игру" },
      donWins: { short: "Дон", full: "Победы за роль Дона" },
      sheriffWins: { short: "Шер", full: "Победы за роль Шерифа" },
      points: { short: "Бал", full: "Сумма всех баллов" },
      firstKilled: { short: "ПУ", full: "Игры, в которых игрок убит в первую ночь" },
      ci: { short: "Ci", full: "Компенсационные баллы за отстрелы (Ci)" },
    },
    // Genitive after "меньше": 1, 21, 31… игры; everything else игр.
    cutoff: (games, percent) =>
      `Ниже: меньше ${games} ${games % 10 === 1 && games % 100 !== 11 ? "игры" : "игр"} (${percent}% игр сезона): вне зачёта`,
    showAll: (n) => `Показать всех (${n})`,
    empty: "В этом сезоне пока нет игр",
    newEntry: "Новый в таблице",
    up: (n) => `Поднялся на ${n}`,
    down: (n) => `Опустился на ${n}`,
    same: "Без изменений",
    legendTitle: "Что значат колонки",
    legendArrows: "Стрелки показывают, как изменилось место с прошлого обновления таблицы.",
    legendDetails: "Нажмите на строку: победы по ролям, разрыв до следующего места и все баллы игрока.",
    member: { chk: "член клуба", kchk: "кандидат в члены клуба" },
    legendMembers: "Оранжевый лев у ника означает члена клуба (ЧК), серый означает кандидата в члены клуба (КЧК).",
    tableTitle: "Вся таблица",
    rankedBy: { avg: "Место считается по среднему баллу за игру", points: "Место считается по сумме баллов" },
    find: {
      label: "Найди себя",
      placeholder: "Ваш ник",
      submit: "Найти",
      clear: "Очистить",
      found: (nick, place, counted) => `${nick}: ${place}-е место${counted ? "" : " (вне зачёта)"}.`,
      notFound: (query) => `«${query}» нет в этой таблице. Проверьте ник или выберите другую лигу.`,
      more: "Ещё совпадения:",
    },
    podium: {
      title: "Тройка лидеров",
      place: (n) => `${n} место`,
      perGame: "за игру",
      points: "баллов",
      games: (n) => `${n} ${ruPlural(n, ["игра", "игры", "игр"])}`,
      wins: (n) => `${n} ${ruPlural(n, ["победа", "победы", "побед"])}`,
      winRate: "побед",
      stats: { avg: "Ср. балл", points: "Баллы", games: "Игры", wins: "Победы", winRate: "Винрейт" },
    },
    details: {
      column: "Подробнее",
      toggle: (nick) => `Подробнее: ${nick}`,
      won: "побед",
      winRate: (pct) => `Выиграно ${pct}% игр`,
      rolesTitle: "Победы по ролям",
      winsTotal: "Победы всего",
      asDon: "Доном",
      asSheriff: "Шерифом",
      asOther: "Мирным или мафией",
      firstKilled: "Первым убит",
      rolesNote: "iMafia считает по сезону только победы Доном и Шерифом; остальные считаются за мирного или мафию, без разбивки.",
      rolesAllTime: "Все четыре роли за всю историю есть в профиле →",
      leader: "Лидер таблицы.",
      leadOver: (nick) => `Отрыв от 2-го места (${nick}):`,
      gapTo: (place, nick) => `До ${place}-го места (${nick}):`,
      tieWith: (place, nick) => `Столько же, сколько у ${place}-го места (${nick})`,
      perGame: "за игру",
      pointsUnit: "балл.",
      uncounted: (games) => `Сыграйте ещё ${games} ${ruPlural(games, ["игру", "игры", "игр"])}, чтобы попасть в зачёт.`,
      threshold: (games) => `Сейчас порог: ${games} ${ruPlural(games, ["игра", "игры", "игр"])}; он растёт вместе с числом игр сезона.`,
      pointsTitle: "Баллы",
      pointsTotal: "Всего",
      base: "Основные",
      extra: "Доп. баллы",
      extraPlus: "плюс",
      extraMinus: "штрафы",
      discipline: "дисциплинарные",
      bestMoves: "лучший ход",
      extraPerGame: "Доп. за игру",
      ci: "Ci (компенсация)",
      profile: "Профиль игрока",
    },
    recordsTitle: "Рекорды клуба",
    recordsLead: (since) => `Лучшие результаты в месячных рейтингах клуба на iMafia с ${since}.`,
    records: {
      points: "Больше всего баллов за месяц",
      wins: "Больше всего побед за месяц",
      games: "Больше всего игр за месяц",
      extra: "Больше всего доп. баллов за месяц",
      extraPerGame: "Лучший доп. балл за игру за месяц",
      mvp: "Чаще всех MVP месяца",
    },
    times: (n) => `${n} ${ruPlural(n, ["раз", "раза", "раз"])}`,
    monthsSince: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    mvp: "MVP сезона",
    loading: "Загружаем рейтинг…",
    loadFailed: "Не удалось загрузить рейтинг. Обновите страницу.",
  },
  uk: {
    eyebrow: "Рейтинг",
    title: "Рейтинг клубу",
    lead: "Місця гравців Mirage за лігами та сезонами iMafia. Знайдіть себе й подивіться, скільки бракує до наступного місця. Дані звіряються з iMafia щодня.",
    leagueLabel: "Ліга",
    seasonLabel: "Сезон",
    allTime: "Увесь період",
    season: (name) => name.replace(/^Season\b/, "Сезон"),
    annual: (year) => `Річний рейтинг ${year}`,
    leagueNames: { "Month Rating": "Рейтинг місяця", "IMafia Ranking": "iMafia Ranking", "Top 10 Battle": "Top 10 Battle", "For Fun": "For Fun" },
    months: ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"],
    seasonGames: (n) => `Ігор у сезоні: ${n}`,
    countedFrom: (n) => `У заліку від ${n} ${ruPlural(n, ["гри", "ігор", "ігор"])}`,
    updated: (date) => `Остання зміна ${date}`,
    source: "Джерело: iMafia",
    place: "Місце",
    change: "Зміна місця",
    player: "Гравець",
    columns: {
      avg: { short: "Сер.", full: "Середній бал за гру", phone: "Сер. бал" },
      games: { short: "Ігор", full: "Зіграно ігор" },
      wins: { short: "Пер", full: "Кількість перемог" },
      base: { short: "Осн.", full: "Основні бали: усі бали без додаткових" },
      extra: { short: "Дод", full: "Додаткові бали: сума всіх дод. балів" },
      extraPerGame: { short: "Дод/г", full: "Додаткові бали в середньому за гру", phone: "Дод. за гру" },
      donWins: { short: "Дон", full: "Перемоги в ролі Дона" },
      sheriffWins: { short: "Шер", full: "Перемоги в ролі Шерифа" },
      points: { short: "Бал", full: "Сума всіх балів" },
      firstKilled: { short: "ПВ", full: "Ігри, у яких гравця вбили першої ночі" },
      ci: { short: "Ci", full: "Компенсаційні бали за відстріли (Ci)" },
    },
    // Genitive after "менше": 1, 21, 31… гри; everything else ігор.
    cutoff: (games, percent) =>
      `Нижче: менше ${games} ${games % 10 === 1 && games % 100 !== 11 ? "гри" : "ігор"} (${percent}% ігор сезону): поза заліком`,
    showAll: (n) => `Показати всіх (${n})`,
    empty: "У цьому сезоні ще немає ігор",
    newEntry: "Новий у таблиці",
    up: (n) => `Піднявся на ${n}`,
    down: (n) => `Опустився на ${n}`,
    same: "Без змін",
    legendTitle: "Що означають колонки",
    legendArrows: "Стрілки показують, як змінилося місце від попереднього оновлення таблиці.",
    legendDetails: "Натисніть на рядок: перемоги за ролями, відрив до наступного місця та всі бали гравця.",
    member: { chk: "член клубу", kchk: "кандидат у члени клубу" },
    legendMembers: "Помаранчевий лев біля ніка означає члена клубу (ЧК), сірий означає кандидата в члени клубу (КЧК).",
    tableTitle: "Уся таблиця",
    rankedBy: { avg: "Місце рахується за середнім балом за гру", points: "Місце рахується за сумою балів" },
    find: {
      label: "Знайди себе",
      placeholder: "Ваш нік",
      submit: "Знайти",
      clear: "Очистити",
      found: (nick, place, counted) => `${nick}: ${ukOrdinalNeuter(place)} місце${counted ? "" : " (поза заліком)"}.`,
      notFound: (query) => `«${query}» немає в цій таблиці. Перевірте нік або виберіть іншу лігу.`,
      more: "Ще збіги:",
    },
    podium: {
      title: "Трійка лідерів",
      place: (n) => `${n} місце`,
      perGame: "за гру",
      points: "балів",
      games: (n) => `${n} ${ruPlural(n, ["гра", "гри", "ігор"])}`,
      wins: (n) => `${n} ${ruPlural(n, ["перемога", "перемоги", "перемог"])}`,
      winRate: "перемог",
      stats: { avg: "Сер. бал", points: "Бали", games: "Ігри", wins: "Перемоги", winRate: "Вінрейт" },
    },
    details: {
      column: "Докладніше",
      toggle: (nick) => `Докладніше: ${nick}`,
      won: "перемог",
      winRate: (pct) => `Виграно ${pct}% ігор`,
      rolesTitle: "Перемоги за ролями",
      winsTotal: "Перемог загалом",
      asDon: "Доном",
      asSheriff: "Шерифом",
      asOther: "Мирним або мафією",
      firstKilled: "Убитий першим",
      rolesNote: "iMafia рахує за сезон лише перемоги Доном і Шерифом; решта рахуються за мирного або мафію, без розбивки.",
      rolesAllTime: "Усі чотири ролі за всю історію є в профілі →",
      leader: "Лідер таблиці.",
      leadOver: (nick) => `Відрив від 2-го місця (${nick}):`,
      gapTo: (place, nick) => `До ${place}-го місця (${nick}):`,
      tieWith: (place, nick) => `Стільки ж, скільки в ${place}-го місця (${nick})`,
      perGame: "за гру",
      pointsUnit: "бал.",
      uncounted: (games) => `Зіграйте ще ${games} ${ruPlural(games, ["гру", "гри", "ігор"])}, щоб потрапити в залік.`,
      threshold: (games) => `Зараз поріг: ${games} ${ruPlural(games, ["гра", "гри", "ігор"])}; він зростає разом із кількістю ігор сезону.`,
      pointsTitle: "Бали",
      pointsTotal: "Усього",
      base: "Основні",
      extra: "Дод. бали",
      extraPlus: "плюс",
      extraMinus: "штрафи",
      discipline: "дисциплінарні",
      bestMoves: "найкращий хід",
      extraPerGame: "Дод. за гру",
      ci: "Ci (компенсація)",
      profile: "Профіль гравця",
    },
    recordsTitle: "Рекорди клубу",
    recordsLead: (since) => `Найкращі результати в місячних рейтингах клубу на iMafia з ${since}.`,
    records: {
      points: "Найбільше балів за місяць",
      wins: "Найбільше перемог за місяць",
      games: "Найбільше ігор за місяць",
      extra: "Найбільше дод. балів за місяць",
      extraPerGame: "Найкращий дод. бал за гру за місяць",
      mvp: "Найчастіше MVP місяця",
    },
    times: (n) => `${n} ${ruPlural(n, ["раз", "рази", "разів"])}`,
    monthsSince: ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"],
    mvp: "MVP сезону",
    loading: "Завантажуємо рейтинг…",
    loadFailed: "Не вдалося завантажити рейтинг. Оновіть сторінку.",
  },
  en: {
    eyebrow: "Rating",
    title: "Club rating",
    lead: "Mirage players' places by iMafia league and season. Find yourself and see how much you need for the next place. Checked against iMafia every day.",
    leagueLabel: "League",
    seasonLabel: "Season",
    allTime: "All time",
    season: (name) => name,
    annual: (year) => `Annual rating ${year}`,
    leagueNames: { "Month Rating": "Monthly rating", "IMafia Ranking": "iMafia Ranking", "Top 10 Battle": "Top 10 Battle", "For Fun": "For Fun" },
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    seasonGames: (n) => `Games this season: ${n}`,
    countedFrom: (n) => `Counted from ${n} ${enPlural(n, "game", "games")}`,
    updated: (date) => `Last change ${date}`,
    source: "Source: iMafia",
    place: "Place",
    change: "Change of place",
    player: "Player",
    columns: {
      avg: { short: "Avg", full: "Average points per game", phone: "Avg pts" },
      games: { short: "GP", full: "Games played" },
      wins: { short: "Wins", full: "Wins" },
      base: { short: "Base", full: "Base points: all points without the extra points" },
      extra: { short: "Extra", full: "Extra points: all extra points together" },
      extraPerGame: { short: "Ex/G", full: "Extra points per game on average", phone: "Extra/game" },
      donWins: { short: "Don", full: "Wins as the Don" },
      sheriffWins: { short: "Sher", full: "Wins as the Sheriff" },
      points: { short: "Pts", full: "Total points" },
      firstKilled: { short: "FK", full: "Games in which the player was killed on the first night" },
      ci: { short: "Ci", full: "Compensation points for being shot" },
    },
    cutoff: (games, percent) => `Below: fewer than ${games} ${games === 1 ? "game" : "games"} (${percent}% of the season's games), not counted`,
    showAll: (n) => `Show all (${n})`,
    empty: "No games in this season yet",
    newEntry: "New in the table",
    up: (n) => `Up ${n}`,
    down: (n) => `Down ${n}`,
    same: "No change",
    legendTitle: "What the columns mean",
    legendArrows: "Arrows show how the place changed since the table's previous update.",
    legendDetails: "Open a row for wins by role, the gap to the next place and all of the player's points.",
    member: { chk: "club member", kchk: "membership candidate" },
    legendMembers: "An orange lion after a nick marks a club member, a grey one a membership candidate.",
    tableTitle: "Full table",
    rankedBy: { avg: "Places follow the average points per game", points: "Places follow the total points" },
    find: {
      label: "Find yourself",
      placeholder: "Your nick",
      submit: "Find",
      clear: "Clear",
      found: (nick, place, counted) => `${nick}: place ${place}${counted ? "" : " (not counted)"}.`,
      notFound: (query) => `"${query}" is not in this table. Check the nick or pick another league.`,
      more: "Other matches:",
    },
    podium: {
      title: "Top three",
      place: (n) => `${n}${["st", "nd", "rd"][n - 1] ?? "th"} place`,
      perGame: "per game",
      points: "points",
      games: (n) => `${n} ${enPlural(n, "game", "games")}`,
      wins: (n) => `${n} ${enPlural(n, "win", "wins")}`,
      winRate: "won",
      stats: { avg: "Avg", points: "Points", games: "Games", wins: "Wins", winRate: "Win rate" },
    },
    details: {
      column: "Details",
      toggle: (nick) => `Details: ${nick}`,
      won: "won",
      winRate: (pct) => `Won ${pct}% of games`,
      rolesTitle: "Wins by role",
      winsTotal: "All wins",
      asDon: "As the Don",
      asSheriff: "As the Sheriff",
      asOther: "As a civilian or mafia",
      firstKilled: "Killed first",
      rolesNote: "Per season iMafia only counts wins as the Don and as the Sheriff; the rest are as a civilian or mafia, not split further.",
      rolesAllTime: "All four roles over the whole history are in the profile →",
      leader: "Leads the table.",
      leadOver: (nick) => `Ahead of 2nd place (${nick}) by`,
      gapTo: (place, nick) => `To place ${place} (${nick}):`,
      tieWith: (place, nick) => `Level with place ${place} (${nick})`,
      perGame: "per game",
      pointsUnit: "pts",
      uncounted: (games) => `Play ${games} more ${enPlural(games, "game", "games")} to be counted.`,
      threshold: (games) => `The line is ${games} ${enPlural(games, "game", "games")} now; it rises with the season's games.`,
      pointsTitle: "Points",
      pointsTotal: "Total",
      base: "Base",
      extra: "Extra points",
      extraPlus: "bonus",
      extraMinus: "fines",
      discipline: "discipline",
      bestMoves: "best move",
      extraPerGame: "Extra per game",
      ci: "Ci (compensation)",
      profile: "Player profile",
    },
    recordsTitle: "Club records",
    recordsLead: (since) => `Best results in the club's monthly iMafia ratings since ${since}.`,
    records: {
      points: "Most points in a month",
      wins: "Most wins in a month",
      games: "Most games in a month",
      extra: "Most extra points in a month",
      extraPerGame: "Best extra points per game in a month",
      mvp: "Most times MVP of the month",
    },
    times: (n) => (n === 1 ? "once" : `${n} times`),
    monthsSince: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    mvp: "Season MVP",
    loading: "Loading the rating…",
    loadFailed: "Could not load the rating. Please reload the page.",
  },
};
