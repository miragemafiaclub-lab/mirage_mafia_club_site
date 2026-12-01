import type { Translations } from "./lang";

type Step = { title: string; text: string };
/** A club status in the line under the steps: the abbreviation, its expansion for <abbr title>, and when. */
type Status = { abbr: string; full: string; text: string };

/**
 * One line of the drawn bot chat in the phone. Only a stand-in until the real screenshot
 * (src/assets/join/bot-chat.*) is added; delete `chat` together with ChatFallback in JoinClub.tsx then.
 */
export type ChatItem =
  | { kind: "bot" | "me"; text: string }
  | { kind: "divider"; text: string }
  | {
      kind: "poll";
      label: string;
      question: string;
      options: { text: string; votes: number; mine?: boolean }[];
    };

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
  chatName: string;
  chatSub: string;
  chatInput: string;
  chat: (zl: number) => ChatItem[];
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
    chatName: "Mirage Mafia Club",
    chatSub: "бот",
    chatInput: "Сообщение",
    chat: (zl) => [
      {
        kind: "bot",
        text: "Привет! Это бот Mirage Mafia Club. Как вас записать? Напишите игровой ник.",
      },
      { kind: "me", text: "Шерлок" },
      {
        kind: "bot",
        text: "Готово, Шерлок, вы в базе клуба. Теперь можно голосовать в опросах группы, а вечера оплачивать здесь.",
      },
      { kind: "divider", text: "Группа клуба" },
      {
        kind: "poll",
        label: "Опрос",
        question: "Вечер во вторник, 18:30",
        options: [
          { text: "Иду", votes: 14, mine: true },
          { text: "Не смогу", votes: 3 },
        ],
      },
      {
        kind: "bot",
        text: `Вы записаны на вторник. Первый раз? День новичка, ${zl}\u00a0zł. Ludna 2, 5 этаж.`,
      },
    ],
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
    chatName: "Mirage Mafia Club",
    chatSub: "bot",
    chatInput: "Message",
    chat: (zl) => [
      {
        kind: "bot",
        text: "Hi! This is the Mirage Mafia Club bot. What should we call you? Send your nickname.",
      },
      { kind: "me", text: "Sherlock" },
      {
        kind: "bot",
        text: "Done, Sherlock, you're in the club list. You can now vote in the group's polls and pay for nights here.",
      },
      { kind: "divider", text: "Club group" },
      {
        kind: "poll",
        label: "Poll",
        question: "Tuesday night, 18:30",
        options: [
          { text: "I'm in", votes: 14, mine: true },
          { text: "Can't make it", votes: 3 },
        ],
      },
      {
        kind: "bot",
        text: `You're signed up for Tuesday. First time? Newcomers' day, ${zl}\u00a0zł. Ludna 2, 5th floor.`,
      },
    ],
  },
};
