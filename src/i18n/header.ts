import type { Translations } from "./lang";

export type NavPage = "firstTime" | "players" | "rating" | "tournaments" | "hallOfFame";

export const header: Translations<{
  skip: string;
  homeLabel: string;
  logoAlt: string;
  navLabel: string;
  /** Links to separate pages in the menu (see NAV in Header.tsx). */
  pages: Record<NavPage, string>;
  cta: string;
  ctaShort: string;
  menuOpen: string;
  menuClose: string;
  menuLabel: string;
  langLabel: string;
  langNames: { ru: string; en: string };
  instagram: string;
  telegram: string;
  youtube: string;
}> = {
  ru: {
    skip: "К содержанию",
    homeLabel: "Mirage Mafia Club — на главную",
    logoAlt: "Логотип Mirage Mafia Club",
    navLabel: "Основное меню",
    pages: { firstTime: "Новичкам", players: "Члены клуба", rating: "Рейтинг", tournaments: "Турниры", hallOfFame: "Зал славы" },
    cta: "Записаться на игру",
    ctaShort: "Записаться",
    menuOpen: "Открыть меню",
    menuClose: "Закрыть меню",
    menuLabel: "Меню",
    langLabel: "Язык сайта",
    langNames: { ru: "Русский", en: "English" },
    instagram: "Instagram клуба (откроется в новой вкладке)",
    telegram: "Telegram клуба (откроется в новой вкладке)",
    youtube: "YouTube клуба (откроется в новой вкладке)",
  },
  en: {
    skip: "Skip to content",
    homeLabel: "Mirage Mafia Club — home",
    logoAlt: "Mirage Mafia Club logo",
    navLabel: "Main menu",
    pages: { firstTime: "Newcomers", players: "Club members", rating: "Rating", tournaments: "Tournaments", hallOfFame: "Hall of Fame" },
    cta: "Join the game",
    ctaShort: "Join",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    menuLabel: "Menu",
    langLabel: "Site language",
    langNames: { ru: "Русский", en: "English" },
    instagram: "Club Instagram (opens in a new tab)",
    telegram: "Club Telegram (opens in a new tab)",
    youtube: "Club YouTube (opens in a new tab)",
  },
};
