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
    title: "Зал славы",
    lead: "Лучшие члены клуба за всю карьеру, по номинациям. Каждый член клуба может сюда попасть.",
    allHof: "Весь Зал славы",
    allMonths: "Все победители месяцев",
    nominationsLabel: "Номинации Зала славы",
  },
  uk: {
    eyebrow: "Ліга клубу",
    title: "Зала слави",
    lead: "Найкращі члени клубу за всю кар'єру, за номінаціями. Кожен член клубу може сюди потрапити.",
    allHof: "Уся Зала слави",
    allMonths: "Усі переможці місяців",
    nominationsLabel: "Номінації Зали слави",
  },
  en: {
    eyebrow: "Club league",
    title: "Hall of Fame",
    lead: "The club's best across whole careers, category by category. Any club member can get here.",
    allHof: "Full Hall of Fame",
    allMonths: "All monthly winners",
    nominationsLabel: "Hall of Fame categories",
  },
};
