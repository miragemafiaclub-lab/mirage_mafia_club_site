import type { Translations } from "./lang";

const RU_MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const UK_MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Day and month in Warsaw time, so the prerender and every visitor agree. Null for a missing or broken date:
 * Intl throws on an invalid Date, which would take the whole page down.
 */
function warsawParts(iso: string) {
  if (Number.isNaN(Date.parse(iso))) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: Number(get("day")), month: Number(get("month")) - 1, year: Number(get("year")), time: `${get("hour")}:${get("minute")}` };
}

export const videos: Translations<{
  eyebrow: string;
  title: string;
  lead: string;
  channel: string;
  channelLabel: string;
  live: string;
  liveWatch: string;
  upcoming: (iso: string) => string;
  date: (iso: string) => string;
  /** Read after the visible title and date, so the link's name still starts with what is on screen. */
  watchHint: string;
  /** Read at the end of the live / upcoming banner, which opens YouTube in a new tab. */
  newTab: string;
  /** Header badge on the YouTube icon. */
  liveBadge: string;
  /** The badge's visible text. */
  liveShort: string;
}> = {
  ru: {
    eyebrow: "YouTube",
    title: "Смотрите наши игры",
    lead: "Трансляции и записи игр клуба: можно посмотреть, как играют опытные игроки, до первого визита.",
    channel: "Все видео на YouTube",
    channelLabel: "Все видео на YouTube, канал клуба (откроется в новой вкладке)",
    live: "Сейчас в эфире",
    liveWatch: "Смотреть трансляцию",
    upcoming: (iso) => {
      const d = warsawParts(iso);
      if (!d) return "Трансляция";
      return `Трансляция ${d.day} ${RU_MONTHS[d.month]} в ${d.time}`;
    },
    date: (iso) => {
      const d = warsawParts(iso);
      if (!d) return "";
      return `${d.day} ${RU_MONTHS[d.month]} ${d.year}`;
    },
    watchHint: " — смотреть на YouTube (откроется в новой вкладке)",
    newTab: " (откроется в новой вкладке)",
    liveBadge: "Сейчас в эфире на YouTube (откроется в новой вкладке)",
    liveShort: "В эфире",
  },
  uk: {
    eyebrow: "YouTube",
    title: "Дивіться наші ігри",
    lead: "Трансляції та записи ігор клубу: ще до першого візиту можна подивитися, як грають досвідчені гравці.",
    channel: "Усі відео на YouTube",
    channelLabel: "Усі відео на YouTube, канал клубу (відкриється в новій вкладці)",
    live: "Зараз в ефірі",
    liveWatch: "Дивитися трансляцію",
    upcoming: (iso) => {
      const d = warsawParts(iso);
      if (!d) return "Трансляція";
      return `Трансляція ${d.day} ${UK_MONTHS[d.month]} о ${d.time}`;
    },
    date: (iso) => {
      const d = warsawParts(iso);
      if (!d) return "";
      return `${d.day} ${UK_MONTHS[d.month]} ${d.year}`;
    },
    watchHint: " — дивитися на YouTube (відкриється в новій вкладці)",
    newTab: " (відкриється в новій вкладці)",
    liveBadge: "Зараз в ефірі на YouTube (відкриється в новій вкладці)",
    liveShort: "В ефірі",
  },
  en: {
    eyebrow: "YouTube",
    title: "Watch our games",
    lead: "Streams and recordings of club games: see how experienced players play before your first visit.",
    channel: "All videos on YouTube",
    channelLabel: "All videos on YouTube, the club's channel (opens in a new tab)",
    live: "Live now",
    liveWatch: "Watch the stream",
    upcoming: (iso) => {
      const d = warsawParts(iso);
      if (!d) return "Upcoming stream";
      return `Stream on ${EN_MONTHS[d.month]} ${d.day} at ${d.time}`;
    },
    date: (iso) => {
      const d = warsawParts(iso);
      if (!d) return "";
      return `${EN_MONTHS[d.month]} ${d.day}, ${d.year}`;
    },
    watchHint: " — watch on YouTube (opens in a new tab)",
    newTab: " (opens in a new tab)",
    liveBadge: "Live now on YouTube (opens in a new tab)",
    liveShort: "Live",
  },
};
