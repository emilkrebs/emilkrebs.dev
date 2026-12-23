import Link from "next/link";
import { CrabSprite } from "./crab-sprite";
import { WeChatLink } from "./wechat-link";
import { EMAIL_ADDRESS, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from "../lib/constants";
import { copy, footerCopy, type Locale } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";

/** The seabed: the page ends on sand, and the crab lives there. */
export function Footer({ locale = "en" }: { locale?: Locale }) {
    const t = footerCopy[locale];
    const wechat = copy[locale].wechat;
    const pages: [RouteKey, string][] = [
        ["story", t.links.story],
        ["healthstack", t.links.healthstack],
        ["project_med_research", t.links.medResearch],
        ["imprint", t.links.imprint],
        ["privacy", t.links.privacy],
    ];
    return (
        <footer className="seabed mt-auto w-full">
            <div className="relative mx-auto w-full max-w-[76rem] px-5 pt-14 pb-10 md:px-8">
                <CrabSprite />
                <div className="flex flex-col justify-between gap-8 text-base md:flex-row">
                    <div>
                        <p>{t.location}</p>
                        <p className="mt-1">
                            © {new Date().getFullYear()} {t.copyright}
                        </p>
                    </div>
                    <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-3 md:max-w-[34rem] md:justify-end">
                        <li>
                            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="squiggle">GitHub</a>
                        </li>
                        <li>
                            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="squiggle">LinkedIn</a>
                        </li>
                        <li>
                            <a href={`mailto:${EMAIL_ADDRESS}`} className="squiggle">Email</a>
                        </li>
                        {wechat && (
                            <li>
                                <WeChatLink copy={wechat} className="squiggle" />
                            </li>
                        )}
                        <li>
                            <a href={RESUME_PATH} type="application/pdf" className="squiggle">{t.resume}</a>
                        </li>
                        {pages.map(([route, label]) => (
                            <li key={route}>
                                <Link href={routePath(route, locale)} className="squiggle">{label}</Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </footer>
    );
}
