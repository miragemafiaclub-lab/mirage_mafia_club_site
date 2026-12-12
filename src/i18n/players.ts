import type { Translations } from "./lang";

type GroupCopy = {
  shortTitle: string;
  /** One player of the group, for the label above a player's own page ("Член клуба", not "Члены клуба"). */
  one: string;
  /** The tab's words under the short one on phones ("ЧК" → "Члены клуба"); none where the short one is a word. */
  tabHint?: string;
  title: string;
  subtitle: string;
  description: string;
};

export const players: Translations<{
  eyebrow: string;
  tabsLabel: string;
  groups: Record<"chk" | "kchk", GroupCopy>;
  joined: string;
  about: string;
  back: string;
  search: { label: string; placeholder: string; empty: (query: string) => string };
}> = {
  ru: {
    eyebrow: "Игроки",
    tabsLabel: "Состав клуба",
    groups: {
      chk: {
        shortTitle: "ЧК",
        tabHint: "Члены клуба",
        one: "Член клуба",
        title: "Члены Клуба",
        subtitle: "Основной состав клуба",
        description:
          "Ядро Mirage: опытные игроки, которые представляют клуб на турнирах и вносят главный вклад в его жизнь.",
      },
      kchk: {
        shortTitle: "КЧК",
        tabHint: "Кандидаты",
        one: "Кандидат в члены клуба",
        title: "Кандидаты в Члены Клуба",
        subtitle: "Расширенный состав клуба",
        description:
          "Активные игроки клуба, которые создают атмосферу, развиваются и вносят важный вклад в жизнь Mirage.",
      },
    },
    joined: "В клубе с",
    about: "О себе",
    back: "Назад",
    search: { label: "Найти игрока", placeholder: "Ник или имя", empty: (q) => `Никого не нашли по запросу «${q}»` },
  },
  uk: {
    eyebrow: "Гравці",
    tabsLabel: "Склад клубу",
    groups: {
      chk: {
        shortTitle: "ЧК",
        tabHint: "Члени клубу",
        one: "Член клубу",
        title: "Члени Клубу",
        subtitle: "Основний склад клубу",
        description:
          "Ядро Mirage: досвідчені гравці, які представляють клуб на турнірах і роблять головний внесок у його життя.",
      },
      kchk: {
        shortTitle: "КЧК",
        tabHint: "Кандидати",
        one: "Кандидат у члени клубу",
        title: "Кандидати в Члени Клубу",
        subtitle: "Розширений склад клубу",
        description:
          "Активні гравці клубу, які створюють атмосферу, розвиваються та роблять вагомий внесок у життя Mirage.",
      },
    },
    joined: "У клубі з",
    search: { label: "Знайти гравця", placeholder: "Нік або ім’я", empty: (q) => `Нікого не знайшли за запитом «${q}»` },
    about: "Про себе",
    back: "Назад",
  },
  en: {
    eyebrow: "Players",
    tabsLabel: "Club roster",
    groups: {
      chk: {
        shortTitle: "Members",
        one: "Club member",
        title: "Club Members",
        subtitle: "The club's core roster",
        description:
          "The core of Mirage: experienced players who represent the club at tournaments and do the most to shape its life.",
      },
      kchk: {
        shortTitle: "Candidates",
        one: "Membership candidate",
        title: "Membership Candidates",
        subtitle: "The extended roster",
        description:
          "Active players who set the atmosphere, keep improving and make a real contribution to life at Mirage.",
      },
    },
    joined: "Member since",
    search: { label: "Find a player", placeholder: "Nick or name", empty: (q) => `No one found for “${q}”` },
    about: "About",
    back: "Back",
  },
};
