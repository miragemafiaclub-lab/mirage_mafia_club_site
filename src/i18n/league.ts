import type { Translations } from "./lang";

/** The home page's league block (HomeLeague.tsx). */
export const league: Translations<{
  eyebrow: string;
  title: string;
  lead: string;
  allHof: string;
  allMonths: string;
  hold: string;
}> = {
  ru: {
    eyebrow: "Лига клуба",
    title: "Зал славы",
    lead: "Лучшие члены клуба за всю карьеру, по номинациям. Каждый член клуба может сюда попасть.",
    allHof: "Весь Зал славы",
    allMonths: "Все победители месяцев",
    hold: "Остановить смену номинаций",
  },
  uk: {
    eyebrow: "Ліга клубу",
    title: "Зала слави",
    lead: "Найкращі члени клубу за всю кар'єру, за номінаціями. Кожен член клубу може сюди потрапити.",
    allHof: "Уся Зала слави",
    allMonths: "Усі переможці місяців",
    hold: "Зупинити зміну номінацій",
  },
  en: {
    eyebrow: "Club league",
    title: "Hall of Fame",
    lead: "The club's best across whole careers, category by category. Any club member can get here.",
    allHof: "Full Hall of Fame",
    allMonths: "All monthly winners",
    hold: "Pause the nominations",
  },
};
