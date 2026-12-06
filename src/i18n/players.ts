import type { Translations } from "./lang";

type GroupCopy = {
  shortTitle: string;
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
}> = {
  ru: {
    eyebrow: "Игроки",
    tabsLabel: "Состав клуба",
    groups: {
      chk: {
        shortTitle: "ЧК",
        title: "Члены Клуба",
        subtitle: "Основной состав клуба",
        description:
          "Ядро Mirage: опытные игроки, которые представляют клуб на турнирах и вносят главный вклад в его жизнь.",
      },
      kchk: {
        shortTitle: "КЧК",
        title: "Кандидаты в Члены Клуба",
        subtitle: "Расширенный состав клуба",
        description:
          "Активные игроки клуба, которые создают атмосферу, развиваются и вносят важный вклад в жизнь Mirage.",
      },
    },
    joined: "В клубе с",
    about: "О себе",
    back: "Назад",
  },
  uk: {
    eyebrow: "Гравці",
    tabsLabel: "Склад клубу",
    groups: {
      chk: {
        shortTitle: "ЧК",
        title: "Члени Клубу",
        subtitle: "Основний склад клубу",
        description:
          "Ядро Mirage: досвідчені гравці, які представляють клуб на турнірах і роблять головний внесок у його життя.",
      },
      kchk: {
        shortTitle: "КЧК",
        title: "Кандидати в Члени Клубу",
        subtitle: "Розширений склад клубу",
        description:
          "Активні гравці клубу, які створюють атмосферу, розвиваються та роблять вагомий внесок у життя Mirage.",
      },
    },
    joined: "У клубі з",
    about: "Про себе",
    back: "Назад",
  },
  en: {
    eyebrow: "Players",
    tabsLabel: "Club roster",
    groups: {
      chk: {
        shortTitle: "Members",
        title: "Club Members",
        subtitle: "The club's core roster",
        description:
          "The core of Mirage: experienced players who represent the club at tournaments and do the most to shape its life.",
      },
      kchk: {
        shortTitle: "Candidates",
        title: "Membership Candidates",
        subtitle: "The extended roster",
        description:
          "Active players who set the atmosphere, keep improving and make a real contribution to life at Mirage.",
      },
    },
    joined: "Member since",
    about: "About",
    back: "Back",
  },
};
