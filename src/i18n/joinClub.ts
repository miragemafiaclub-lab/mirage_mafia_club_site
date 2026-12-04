import type { Translations } from "./lang";

type Step = { title: string; text: string };
/** A club status in the line under the steps: the abbreviation, its expansion for <abbr title>, and when. */
type Status = { abbr: string; full: string; text: string };

/** "How to join the club": the steps next to a phone with the bot chat, on the home page and the first-time page. */
export const joinClub: Translations<{
  eyebrow: string;
  /** The title in two parts: the second one is orange. */
  title: [string, string];
  lead: string;
  /** Register in the bot, sign up for an evening, come. */
  steps: [Step, Step, Step];
  /** "Первый раз: День новичка, 50 zł." after the last step. */
  newcomers: (zl: number) => string;
  bot: string;
  botLabel: string;
  group: string;
  groupLabel: string;
  statuses: [Status, Status];
  /** "Анонсы в канале" before the channel handle. */
  channel: string;
  channelLabel: string;
  more: string;
}> = {
  ru: {
    eyebrow: "Новичкам",
    title: ["Как попасть", "в клуб"],
    lead: "Вся запись идёт через Telegram: бот клуба и группа с опросами.",
    steps: [
      {
        title: "Зарегистрируйтесь в боте",
        text: "Напишите боту клуба @mirage_mafia_club_bot в Telegram и укажите свой ник. Без этого записаться на игру нельзя. Если есть вопросы до первого визита, можно написать и в Instagram.",
      },
      {
        title: "Запишитесь на вечер",
        text: "Запись идёт через опрос в группе клуба в Telegram: голосовать могут только те, кто зарегистрирован в боте. Оплата в боте.",
      },
      {
        title: "Приходите",
        text: "Ludna 2, 5 этаж (Wisla Plaza). Вечера начинаются в 18:30, точное время всегда в Telegram.",
      },
    ],
    newcomers: (zl) => `Первый раз: День новичка, ${zl}\u00a0zł.`,
    bot: "Открыть бота",
    botLabel: "Открыть бота клуба в Telegram (откроется в новой вкладке)",
    group: "Группа клуба",
    groupLabel: "Группа клуба в Telegram (откроется в новой вкладке)",
    statuses: [
      {
        abbr: "КЧК",
        full: "Кандидат в члены клуба",
        text: "через 3 месяца регулярной игры",
      },
      { abbr: "ЧК", full: "Член клуба", text: "через 6 месяцев" },
    ],
    channel: "Анонсы в канале",
    channelLabel: "Канал клуба @mirage_mafia_club в Telegram (откроется в новой вкладке)",
    more: "Подробнее для новичков",
  },
  uk: {
    eyebrow: "Новачкам",
    title: ["Як потрапити", "до клубу"],
    lead: "Увесь запис іде через Telegram: бот клубу та група з опитуваннями.",
    steps: [
      {
        title: "Зареєструйтеся в боті",
        text: "Напишіть боту клубу @mirage_mafia_club_bot у Telegram і вкажіть свій нік. Без цього записатися на гру не вийде. Якщо до першого візиту є запитання, можна написати й в Instagram.",
      },
      {
        title: "Запишіться на вечір",
        text: "Запис іде через опитування в групі клубу в Telegram: голосувати можуть лише ті, хто зареєстрований у боті. Оплата в боті.",
      },
      {
        title: "Приходьте",
        text: "Ludna 2, 5 поверх (Wisla Plaza). Вечори починаються о 18:30, точний час завжди в Telegram.",
      },
    ],
    newcomers: (zl) => `Уперше: «День новачка», ${zl} zł.`,
    bot: "Відкрити бота",
    botLabel: "Відкрити бота клубу в Telegram (відкриється в новій вкладці)",
    group: "Група клубу",
    groupLabel: "Група клубу в Telegram (відкриється в новій вкладці)",
    statuses: [
      {
        abbr: "КЧК",
        full: "Кандидат у члени клубу",
        text: "після 3 місяців регулярної гри",
      },
      { abbr: "ЧК", full: "Член клубу", text: "після 6 місяців" },
    ],
    channel: "Анонси в каналі",
    channelLabel: "Канал клубу @mirage_mafia_club у Telegram (відкриється в новій вкладці)",
    more: "Докладніше для новачків",
  },
  en: {
    eyebrow: "New here",
    title: ["How to join", "the club"],
    lead: "All sign-ups go through Telegram: the club bot and the group with polls.",
    steps: [
      {
        title: "Register in the bot",
        text: "Message the club bot @mirage_mafia_club_bot on Telegram and give your nickname. You can't sign up for a game without it. Questions before your first visit? Instagram works too.",
      },
      {
        title: "Sign up for a night",
        text: "Sign-up runs through polls in the club's Telegram group, and only people registered in the bot can vote. You pay in the bot.",
      },
      {
        title: "Come over",
        text: "Ludna 2, 5th floor (Wisla Plaza). Evenings start at 18:30; the exact time is always on Telegram.",
      },
    ],
    newcomers: (zl) => `First time: Newcomers' day, ${zl}\u00a0zł.`,
    bot: "Open the bot",
    botLabel: "Open the club bot on Telegram (opens in a new tab)",
    group: "Club group",
    groupLabel: "The club group on Telegram (opens in a new tab)",
    statuses: [
      {
        abbr: "KChK",
        full: "Candidate member",
        text: "after 3 months of regular play",
      },
      { abbr: "ChK", full: "Club member", text: "after 6 months" },
    ],
    channel: "News in the channel",
    channelLabel: "The club channel @mirage_mafia_club on Telegram (opens in a new tab)",
    more: "More for newcomers",
  },
};
