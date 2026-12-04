import type { Lang } from "./lang";

/**
 * iMafia award names come from the site in Ukrainian (see scripts/lib/imafia.mjs). Every name met in
 * src/data/profiles.json so far, in Russian, Ukrainian and English. A new award iMafia adds shows in Ukrainian until it is added here.
 */
const AWARD_NAMES: Record<string, Record<Lang, string>> = {
  "Чемпіон iMafia": { ru: "Чемпион iMafia", uk: "Чемпіон iMafia", en: "iMafia Champion" },
  "Легенда iMafia": { ru: "Легенда iMafia", uk: "Легенда iMafia", en: "iMafia Legend" },
  "Кращий організатор": { ru: "Лучший организатор", uk: "Найкращий організатор", en: "Best organiser" },
  "Кращий першовбитий": { ru: "Лучший первый убитый", uk: "Найкращий першовбитий", en: "Best first-night victim" },
  "Кращий мирний": { ru: "Лучший мирный", uk: "Найкращий мирний", en: "Best civilian" },
  "Кращий дон": { ru: "Лучший дон", uk: "Найкращий дон", en: "Best Don" },
  "Кращий офлайн турнір": { ru: "Лучший офлайн-турнир", uk: "Найкращий офлайн-турнір", en: "Best offline tournament" },
  "Прорив року": { ru: "Прорыв года", uk: "Прорив року", en: "Breakthrough of the year" },
};

/** The award's name in the page's language, or iMafia's original (Ukrainian) name with `lang: "uk"` when unknown. */
export function awardName(name: string, lang: Lang): { text: string; lang?: "uk" } {
  const known = AWARD_NAMES[name.trim()];
  return known ? { text: known[lang] } : { text: name, lang: "uk" };
}
