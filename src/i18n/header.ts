import type { Translations } from "./lang";

export type NavId = "players" | "schedule";
export type NavPage = "rating" | "tournaments" | "firstTime";

export const header: Translations<{
  skip: string;
  homeLabel: string;
  logoAlt: string;
  navLabel: string;
  nav: Record<NavId, string>;
  /** Links to separate pages in the menu (see NAV in Header.tsx). */
  pages: Record<NavPage, string>;
  cta: string;
  ctaShort: string;
  menuOpen: string;
  menuClose: string;
  menuLabel: string;
  langLabel: string;
  langNames: { ru: string; en: string };
}> = {
  ru: {
    skip: "К содержанию",
    homeLabel: "Mirage Mafia Club — на главную",
    logoAlt: "Логотип Mirage Mafia Club",
    navLabel: "Основное меню",
    nav: {
      players: "Игроки",
      schedule: "Расписание",
    },
    pages: { rating: "Рейтинг", tournaments: "Турниры", firstTime: "Первый раз?" },
    cta: "Записаться на игру",
    ctaShort: "Записаться",
    menuOpen: "Открыть меню",
    menuClose: "Закрыть меню",
    menuLabel: "Меню",
    langLabel: "Язык сайта",
    langNames: { ru: "Русский", en: "English" },
  },
  en: {
    skip: "Skip to content",
    homeLabel: "Mirage Mafia Club — home",
    logoAlt: "Mirage Mafia Club logo",
    navLabel: "Main menu",
    nav: {
      players: "Players",
      schedule: "Schedule",
    },
    pages: { rating: "Rating", tournaments: "Tournaments", firstTime: "First time?" },
    cta: "Join the game",
    ctaShort: "Join",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    menuLabel: "Menu",
    langLabel: "Site language",
    langNames: { ru: "Русский", en: "English" },
  },
};
