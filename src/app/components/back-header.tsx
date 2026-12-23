import Link from "next/link";
import { RouteLocaleSwitcher } from "./route-locale-switcher";
import { backHeaderCopy, type Locale } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";

type BackHeaderWidth = "3xl" | "4xl" | "280";

interface BackHeaderProps {
    /** The page this header sits on; decides whether a language switcher shows. */
    route: RouteKey;
    maxWidth?: BackHeaderWidth;
    locale?: Locale;
}

const WIDTH_CLASSES: Record<BackHeaderWidth, string> = {
    "3xl": "max-w-3xl",
    "4xl": "max-w-4xl",
    "280": "max-w-[76rem]",
};

export default function BackHeader({ route, maxWidth = "280", locale = "en" }: BackHeaderProps) {
    const t = backHeaderCopy[locale];
    return (
        <nav
            aria-label={t.label}
            className="sticky top-0 z-50 w-full bg-sky"
        >
            <div
                className={`mx-auto flex h-16 items-center justify-between px-5 md:px-8 ${WIDTH_CLASSES[maxWidth]}`}
            >
                <Link
                    href={routePath("home", locale)}
                    className="squiggle text-base"
                >
                    {t.label}
                </Link>
                <RouteLocaleSwitcher route={route} locale={locale} />
            </div>
        </nav>
    );
}
