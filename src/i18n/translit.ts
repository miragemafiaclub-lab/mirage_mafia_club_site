import type { Lang } from "./lang";

/** Spellings the players chose themselves; they win over the automatic transliteration. */
const NAME_OVERRIDES: Record<string, string> = {
  "Эльвира Вейзгейм": "Elvira Vezgeim",
};

const MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ґ: "g", д: "d", е: "e", ё: "yo", є: "ye", ж: "zh", з: "z",
  и: "i", і: "i", ї: "yi", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "",
  ы: "y", ь: "", э: "e", ю: "yu", я: "ya", "’": "", "'": "",
};

export function transliterate(text: string): string {
  return [...text]
    .map((ch) => {
      const lower = ch.toLowerCase();
      const out = MAP[lower];
      if (out === undefined) return ch;
      return ch === lower || !out ? out : out[0].toUpperCase() + out.slice(1);
    })
    .join("");
}

/** A player's real name for display: as written (Cyrillic) in Russian and Ukrainian, Latin letters in English. Nicks are never passed here. */
export function displayName(name: string, lang: Lang): string {
  if (lang !== "en" || !name) return name;
  return NAME_OVERRIDES[name] ?? transliterate(name);
}

/**
 * The language of Cyrillic text, so the browser hyphenates (and screen readers pronounce) it correctly even on
 * another language's page: "uk" when it has letters only Ukrainian uses (і, ї, є, ґ), else "ru".
 */
export function textLang(text: string): "ru" | "uk" | undefined {
  if (/[іїєґ]/i.test(text)) return "uk";
  return /[а-яё]/i.test(text) ? "ru" : undefined;
}

/** URL-safe Latin slug: "Логика" → "logika", "Mr. Waggi" → "mr-waggi". Empty for text with no letters or digits. */
export function slugify(text: string): string {
  return transliterate(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
