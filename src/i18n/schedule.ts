import type { EventKind } from "../data/schedule";
import type { Translations } from "./lang";

type ScheduleStrings = {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Short weekday labels, Monday first (index = weekIndex()). */
  daysShort: string[];
  /** Full weekday names, Monday first. */
  daysFull: string[];
  events: Record<EventKind, string>;
  today: string;
  tomorrow: string;
  timeTba: string;
  place: string;
  timeTbaShort: string;
  usually: (time: string) => string;
  exactTime: string;
  noGame: string;
  selectedGame: string;
  weekGroup: string;
  prevWeek: string;
  nextWeek: string;
  signup: string;
  signupLabel: string;
  /** Price of the picked evening: "50 zł · оплата в боте". */
  price: (zl: number) => string;
  /** On a Newcomers' day: link to the first-visit guide. */
  firstTimeLink: string;
  /** Under the week: picks the next Newcomers' day. */
  newcomersHint: string;
  /** On an invite-only evening, instead of sign-up. */
  inviteOnlyText: string;
  /** Button that moves the card to the nearest open evening: (day label, date). */
  nearestOpen: (day: string, date: string) => string;
  photoAlt: string;
  caption: [string, string, string];
  /** "12 ноября" / "November 12". */
  fullDate: (date: Date) => string;
  /** Week switcher label, e.g. "10 – 16 ноября" / "November 10 – 16". */
  weekRange: (first: Date, last: Date) => string;
};

const RU_MONTHS_GENITIVE = [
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
];
// For a week that spans two months: the full names do not fit the week switcher.
const RU_MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

const UK_MONTHS_GENITIVE = [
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
];
const UK_MONTHS_SHORT = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];

const EN_MONTHS = [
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
];
const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ruFullDate = (date: Date) => `${date.getDate()} ${RU_MONTHS_GENITIVE[date.getMonth()]}`;
const ukFullDate = (date: Date) => `${date.getDate()} ${UK_MONTHS_GENITIVE[date.getMonth()]}`;
const enFullDate = (date: Date) => `${EN_MONTHS[date.getMonth()]} ${date.getDate()}`;

export const schedule: Translations<ScheduleStrings> = {
  ru: {
    eyebrow: "Расписание",
    title: "Ближайшая игра",
    subtitle: "Выбери день и запишись на игру",
    daysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    daysFull: ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"],
    events: {
      open: "Открытый игровой вечер",
      captains: "Капитанский стол",
      newcomers: "День новичка",
    },
    today: "Сегодня",
    tomorrow: "Завтра",
    timeTba: "Время в анонсе",
    place: "Ludna 2, 5 этаж, Варшава",
    timeTbaShort: "анонс",
    usually: (time) => time,
    exactTime: "Точное время в Telegram",
    noGame: "Нет игры",
    selectedGame: "Выбранная игра",
    weekGroup: "Расписание на неделю",
    prevWeek: "Предыдущая неделя",
    nextWeek: "Следующая неделя",
    signup: "Записаться в Telegram",
    signupLabel: "Записаться в Telegram через бот клуба (откроется в новой вкладке)",
    price: (zl) => `${zl} zł · оплата в боте`,
    firstTimeLink: "Для первого раза — как это проходит",
    newcomersHint: "Впервые? Приходите в воскресенье на День новичка",
    inviteOnlyText: "Стол по приглашению",
    nearestOpen: (day, date) => `Ближайший открытый вечер: ${day.toLowerCase()}, ${date}`,
    photoAlt: "Игрок в маске за столом Mirage во время ночной фазы",
    caption: ["Те же люди.", "Разные роли.", "Всегда в хорошем настроении."],
    fullDate: ruFullDate,
    weekRange: (first, last) =>
      first.getMonth() === last.getMonth()
        ? `${first.getDate()} – ${ruFullDate(last)}`
        : `${first.getDate()} ${RU_MONTHS_SHORT[first.getMonth()]} – ${last.getDate()} ${RU_MONTHS_SHORT[last.getMonth()]}`,
  },
  uk: {
    eyebrow: "Розклад",
    title: "Найближча гра",
    subtitle: "Обери день і запишися на гру",
    daysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
    daysFull: ["Понеділок", "Вівторок", "Середа", "Четвер", "П’ятниця", "Субота", "Неділя"],
    events: {
      open: "Відкритий ігровий вечір",
      captains: "Капітанський стіл",
      newcomers: "День новачка",
    },
    today: "Сьогодні",
    tomorrow: "Завтра",
    timeTba: "Час в анонсі",
    place: "Ludna 2, 5 поверх, Варшава",
    timeTbaShort: "анонс",
    usually: (time) => time,
    exactTime: "Точний час у Telegram",
    noGame: "Гри немає",
    selectedGame: "Обрана гра",
    weekGroup: "Розклад на тиждень",
    prevWeek: "Попередній тиждень",
    nextWeek: "Наступний тиждень",
    signup: "Записатися в Telegram",
    signupLabel: "Записатися в Telegram через бот клубу (відкриється в новій вкладці)",
    price: (zl) => `${zl} zł · оплата в боті`,
    firstTimeLink: "Уперше? Як усе відбувається",
    newcomersHint: "Уперше? Приходьте в неділю на «День новачка»",
    inviteOnlyText: "Стіл за запрошенням",
    nearestOpen: (day, date) => `Найближчий відкритий вечір: ${day.toLowerCase()}, ${date}`,
    photoAlt: "Гравець у масці за столом Mirage під час нічної фази",
    caption: ["Ті самі люди.", "Різні ролі.", "Завжди в гарному настрої."],
    fullDate: ukFullDate,
    weekRange: (first, last) =>
      first.getMonth() === last.getMonth()
        ? `${first.getDate()} – ${ukFullDate(last)}`
        : `${first.getDate()} ${UK_MONTHS_SHORT[first.getMonth()]} – ${last.getDate()} ${UK_MONTHS_SHORT[last.getMonth()]}`,
  },
  en: {
    eyebrow: "Schedule",
    title: "Next game",
    subtitle: "Pick a day and sign up for a game",
    daysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    daysFull: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    events: {
      open: "Open game night",
      captains: "Captains' table",
      newcomers: "Newcomers' day",
    },
    today: "Today",
    tomorrow: "Tomorrow",
    timeTba: "Time in the announcement",
    place: "Ludna 2, 5th floor, Warsaw",
    timeTbaShort: "TBA",
    usually: (time) => time,
    exactTime: "Exact time on Telegram",
    noGame: "No game",
    selectedGame: "Selected game",
    weekGroup: "Weekly schedule",
    prevWeek: "Previous week",
    nextWeek: "Next week",
    signup: "Sign up on Telegram",
    signupLabel: "Sign up on Telegram via the club bot (opens in a new tab)",
    price: (zl) => `${zl} zł · paid in the bot`,
    firstTimeLink: "First time? How the evening goes",
    newcomersHint: "First time? Come on Sunday for Newcomers' day",
    inviteOnlyText: "Table by invitation",
    nearestOpen: (day, date) => `Nearest open evening: ${day}, ${date}`,
    photoAlt: "A masked player at a Mirage table during the night phase",
    caption: ["Same people.", "Different roles.", "Always good vibes."],
    fullDate: enFullDate,
    weekRange: (first, last) =>
      first.getMonth() === last.getMonth()
        ? `${enFullDate(first)} – ${last.getDate()}`
        : `${EN_MONTHS_SHORT[first.getMonth()]} ${first.getDate()} – ${EN_MONTHS_SHORT[last.getMonth()]} ${last.getDate()}`,
  },
};
