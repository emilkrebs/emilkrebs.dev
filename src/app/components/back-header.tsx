import Link from "next/link";
import { RouteLocaleSwitcher } from "./route-locale-switcher";
import { backHeaderCopy, type Locale } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";

interface BackHeaderProps {
    /** The page this header sits on; decides whether a language switcher shows. */
    route: RouteKey;
    locale?: Locale;
}

/** The subpages' bar: one way back, on the landing page's margin and height. */
export default function BackHeader({ route, locale = "en" }: BackHeaderProps) {
    const t = backHeaderCopy[locale];
    return (
        <nav aria-label={t.label} className="sticky top-0 z-50 w-full bg-ground">
            <div className="flex h-(--nav) items-center justify-between px-(--gutter)">
                <Link href={routePath("home", locale)} className="link py-2">
                    {t.label}
                </Link>
                <RouteLocaleSwitcher route={route} locale={locale} />
            </div>
        </nav>
    );
}
