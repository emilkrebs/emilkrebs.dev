import type { Locale } from "./i18n";

/** The cities the collage is cut from: their sheets are in src/app/city, their crops and cuts in art/cities. */
export type City = "kiel" | "qingdao";

/**
 * Which city a language's pages show. RootShell writes it on <html> as `data-city`, and the CSS picks the sheets by it.
 * The Work section on the landing page sets its own: the TypeFox office is in Kiel in every language.
 */
export const CITY: Record<Locale, City> = {
    en: "kiel",
    zh: "qingdao",
};
