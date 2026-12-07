import type { Translations } from "./lang";

/** The home page's league block (HomeLeague.tsx). */
export const league: Translations<{
  eyebrow: string;
  title: string;
  lead: string;
  allHof: string;
  allMonths: string;
  nominationsLabel: string;
}> = {
  ru: {
    eyebrow: "Лига клуба",
    title: "Лучшие в Mirage",
    lead: "Зал славы за всю карьеру и игрок прошлого месяца. Каждый член клуба может сюда попасть.",
    allHof: "Весь Зал славы",
    allMonths: "Все победители месяцев",
    nominationsLabel: "Номинации Зала славы",
  },
  uk: {
    eyebrow: "Ліга клубу",
    title: "Найкращі в Mirage",
    lead: "Зала слави за всю кар'єру й гравець минулого місяця. Кожен член клубу може сюди потрапити.",
    allHof: "Уся Зала слави",
    allMonths: "Усі переможці місяців",
    nominationsLabel: "Номінації Зали слави",
  },
  en: {
    eyebrow: "Club league",
    title: "The best at Mirage",
    lead: "The Hall of Fame across whole careers, and last month's player of the month. Any club member can get here.",
    allHof: "Full Hall of Fame",
    allMonths: "All monthly winners",
    nominationsLabel: "Hall of Fame categories",
  },
};
