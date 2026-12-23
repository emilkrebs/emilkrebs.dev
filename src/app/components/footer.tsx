import Link from "next/link";
import { CrabSprite } from "./crab-sprite";
import { WeChatLink } from "./wechat-link";
import { EMAIL_ADDRESS, GITHUB_URL, LINKEDIN_URL, PHOTO_CREDITS_ANCHOR, RESUME_PATH } from "../lib/constants";
import { copy, footerCopy, type Locale } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";

/** The page ends on a strip of white paper, and the crab lives on its edge. */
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
        <footer className="on-paper mt-auto w-full">
            <div className="relative px-(--gutter) pt-12 pb-10">
                <CrabSprite />
                <div className="flex flex-col justify-between gap-8 text-base md:flex-row">
                    <div>
                        <p>{t.location}</p>
                        <p className="mt-1">
                            © {new Date().getFullYear()} {t.copyright}
                        </p>
                    </div>
                    <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-3 md:max-w-[36rem] md:justify-end">
                        <li>
                            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="link">GitHub</a>
                        </li>
                        <li>
                            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link">LinkedIn</a>
                        </li>
                        <li>
                            <a href={`mailto:${EMAIL_ADDRESS}`} className="link">Email</a>
                        </li>
                        {wechat && (
                            <li>
                                <WeChatLink copy={wechat} className="link cursor-pointer" />
                            </li>
                        )}
                        <li>
                            <a href={RESUME_PATH} type="application/pdf" className="link">{t.resume}</a>
                        </li>
                        {pages.map(([route, label]) => (
                            <li key={route}>
                                <Link href={routePath(route, locale)} className="link">{label}</Link>
                            </li>
                        ))}
                        <li>
                            <Link href={`${routePath("imprint", locale)}#${PHOTO_CREDITS_ANCHOR}`} className="link">{t.links.photos}</Link>
                        </li>
                    </ul>
                </div>
            </div>
        </footer>
    );
}
