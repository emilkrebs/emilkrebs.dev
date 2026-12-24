import Image from "next/image";
import Link from "next/link";
import { Analytics } from "./analytics";
import { CutUp } from "./cut-up";
import { FoldedRoom } from "./folded-room";
import { JsonLd } from "./json-ld";
import { ProjectCard } from "./project-card";
import { RouteLocaleSwitcher } from "./route-locale-switcher";
import { SmartLink } from "./smart-link";
import { TagLine } from "./tag";
import { Waterfront } from "./waterfront";
import { WeChatLink } from "./wechat-link";
import { CITY } from "../lib/city";
import { EMAIL_ADDRESS, GITHUB_URL, LINKEDIN_URL, PLAYGROUND_PATH } from "../lib/constants";
import { copy, type LandingCopy, type Locale, type ProjectCopy } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";
import { profilePageSchema } from "../lib/structured-data";

interface ProjectBase {
    id: string;
    /** External URL. */
    href?: string;
    /** Internal page, linked in the current locale. */
    route?: RouteKey;
    tags: string[];
    /** One picture, or one per language where it shows this site's own page. */
    image?: string | Record<Locale, string>;
    /** A third-party live page, loaded on click over the image. */
    preview?: string;
    /** The one language whose page lays eyes on the image. */
    watched?: Locale;
    notice?: boolean;
    /** Target of the card's second link; its label comes from the copy. */
    extraHref?: string;
}

type Project = ProjectBase & ProjectCopy;

const FLAGSHIP_BASE: ProjectBase[] = [
    {
        id: "prami",
        href: "https://prami.app",
        tags: ["Next.js", "PWA", "TypeScript"],
        image: "/pictures/prami.webp",
        notice: true,
    },
    {
        id: "healthstack",
        route: "healthstack",
        tags: ["Theia", "Langium", "TypeScript", "Electron"],
        image: "/pictures/healthstack-dashboard.webp",
        extraHref: PLAYGROUND_PATH,
    },
];

// Langium Showcase sits near the end: little visual impact, so it never leads.
const PROJECT_BASE: ProjectBase[] = [
    {
        id: "vailnote",
        href: "https://vailnote.com/",
        tags: ["TypeScript", "Fresh", "Deno", "MongoDB"],
        image: "/pictures/vailnote.webp",
        // Never on the Chinese page: there they would be a comment on a real city. DESIGN.md > The eyes.
        watched: "en",
    },
    {
        id: "med-research-mcp",
        route: "project_med_research",
        tags: ["TypeScript", "MCP", "Node.js", "AI-Tool"],
        image: "/pictures/med-research-mcp.svg",
    },
    {
        id: "watchlock",
        href: "https://github.com/emilkrebs/WatchLock",
        tags: ["Kotlin", "Android", "WearOS"],
        image: "/pictures/watchlock.webp",
    },
    {
        id: "bipoc",
        href: "https://github.com/emilkrebs/bipoc-website",
        tags: ["Next.js", "TypeScript", "Localization"],
        image: "/pictures/bipoc.webp",
    },
    {
        id: "langium-showcase",
        href: "https://langium.org/showcase/",
        tags: ["Langium", "TypeScript", "DSLs"],
        image: "/pictures/langium-minilogo.webp",
        preview: "https://langium.org/showcase/minilogo/",
    },
    {
        id: "this-site",
        href: "https://github.com/emilkrebs/emilkrebs.dev",
        tags: ["Next.js", "TypeScript", "Tailwind CSS"],
        image: { en: "/pictures/this-site.webp", zh: "/pictures/this-site-zh.webp" },
    },
];

function mergeProjects(base: ProjectBase[], copies: ProjectCopy[]): Project[] {
    return base.map((project) => {
        const projectCopy = copies.find((c) => c.id === project.id);
        if (!projectCopy) {
            throw new Error(`Missing landing copy for project "${project.id}"`);
        }
        return { ...project, ...projectCopy };
    });
}

const H2 = "display text-[15vw] leading-[0.8] md:text-[clamp(3.5rem,7.4vw,9rem)]";

function Nav({ t, locale }: { t: LandingCopy; locale: Locale }) {
    const linkClass = "py-2 hover:underline hover:decoration-orange hover:decoration-2 hover:underline-offset-[0.3em]";
    return (
        <nav aria-label={t.navAria} className="nav-sky sticky top-0 z-50">
            <div className="flex h-(--nav) items-center gap-3 px-(--gutter) max-md:justify-between md:gap-11">
                <a href="#top" className="py-2 font-bold" lang="en">
                    emil.krebs
                </a>
                <div className="flex items-center gap-4 max-sm:text-base md:gap-7">
                    <Link href={routePath("story", locale)} className={linkClass}>
                        {t.nav.story}
                    </Link>
                    <a href="#work" className={linkClass}>
                        {t.nav.work}
                    </a>
                    <a href="#projects" className={linkClass}>
                        {t.nav.projects}
                    </a>
                    {/* Narrow phones skip it: the first screen's Email button and the closing section already cover contact. */}
                    <a href="#contact" className={`${linkClass} max-[23rem]:hidden`}>
                        {t.nav.contact}
                    </a>
                    <RouteLocaleSwitcher route="home" locale={locale} />
                </div>
            </div>
        </nav>
    );
}

function Hero({ t, locale }: { t: LandingCopy; locale: Locale }) {
    return (
        <CutUp name="Emil Krebs" city={CITY[locale]} portraitAlt={t.portraitAlt} thinking={t.thinking} television={t.television}>
            <p className="cutup-claim">{t.heroTagline}</p>
            <div className="cutup-links">
                <SmartLink href={GITHUB_URL} className="link">
                    {t.ctas.github}
                </SmartLink>
                <SmartLink href={LINKEDIN_URL} className="link">
                    {t.ctas.linkedin}
                </SmartLink>
                {t.wechat && <WeChatLink copy={t.wechat} className="link" />}
                <a href={`mailto:${EMAIL_ADDRESS}`} className="button">
                    {t.ctas.email}
                </a>
            </div>
        </CutUp>
    );
}

const PROOF_LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/;

/** A proof line; one inline markdown link becomes an anchor, the rest stays text. */
function Proof({ text }: { text: string }) {
    const parts = text.split(PROOF_LINK);
    if (parts.length < 4) return <>{text}</>;
    return (
        <>
            {parts[0]}
            <SmartLink href={parts[2]} className="link">
                {parts[1]}
            </SmartLink>
            {parts[3]}
        </>
    );
}

function WhatIDo({ t }: { t: LandingCopy }) {
    return (
        <section className="relative overflow-clip pt-28 pb-24 md:pt-36 md:pb-36 px-(--gutter)">
            <h2 className={`${H2} max-md:mb-8 md:absolute md:z-1`}>{t.strengthsHeading}</h2>
            <Waterfront label={t.waterfrontAlt} />
            <ul className="waterfront-words mt-7 gap-y-9 md:mt-5">
                {t.strengths.map((strength) => (
                    <li key={strength.title} className="md:pr-5">
                        <h3 className="text-2xl leading-tight font-bold lg:text-[clamp(1.2rem,1.66vw,1.75rem)]">{strength.title}</h3>
                        <p className="mt-2 max-w-[40ch] text-pretty md:text-base">
                            <Proof text={strength.proof} />
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
}

const WORK_TAGS = ["TypeScript", "LSP", "React", "Next.js", "Langium", "Theia", "Node.js"];

/**
 * The white side of the paper: here the page itself is the sky over the city.
 * It is Kiel in every language, because the picture is the building where TypeFox has its office.
 */
function Work({ t }: { t: LandingCopy }) {
    return (
        <section id="work" data-city="kiel" className="work on-paper relative overflow-clip">
            <div className="work-words relative z-1 grid content-start gap-x-6 gap-y-10 pt-24 md:grid-cols-12 md:pt-32 px-(--gutter)">
                <h2 className={`${H2} md:col-span-6`}>{t.workHeading}</h2>
                <div className="md:col-span-6 lg:col-span-5 lg:col-start-8 xl:pl-6">
                    <h3>
                        <Image
                            src="/pictures/typefox-logo.svg"
                            alt="TypeFox GmbH"
                            width={11813}
                            height={2600}
                            unoptimized
                            className="h-auto w-52 brightness-0"
                        />
                    </h3>
                    <p className="mt-6 max-w-[46ch] text-xl leading-normal text-pretty">{t.workBlurb}</p>
                    <TagLine tags={WORK_TAGS} className="mt-4" />
                </div>
            </div>
            <div className="work-city paper-box" aria-hidden="true">
                <div className="paper town" />
            </div>
        </section>
    );
}

interface ProjectEntryProps {
    project: Project;
    locale: Locale;
    sizes: string;
    flagship?: boolean;
    mirrored?: boolean;
}

function ProjectEntry({ project, locale, sizes, flagship, mirrored }: ProjectEntryProps) {
    const href = project.route ? routePath(project.route, locale) : project.href;
    const image = typeof project.image === "string" ? project.image : project.image?.[locale];
    return (
        <ProjectCard
            name={project.name}
            description={project.description}
            status={project.status}
            tags={project.tags}
            href={href}
            notice={project.notice}
            image={image}
            preview={project.preview}
            watched={project.watched === locale}
            linkLabel={project.linkLabel}
            extraLink={
                project.extraHref && project.extraLinkLabel
                    ? { href: project.extraHref, label: project.extraLinkLabel }
                    : undefined
            }
            variant={flagship ? "flagship" : undefined}
            mirrored={mirrored}
            sizes={sizes}
            locale={locale}
        />
    );
}

/** A flagship's plate takes eight of twelve columns. With a bare `NNvw` next/image drops every width below 640 × NN%. */
const FLAGSHIP_SIZES = "(min-width: 768px) 60vw, 100vw";

/** The smaller projects run in pairs, the wider plate changing sides. */
const WIDE = { column: "md:col-span-7", sizes: "(min-width: 768px) 53vw, 100vw" };
const NARROW = { column: "md:col-span-5", sizes: "(min-width: 768px) 38vw, 100vw" };
const PAIRS = [WIDE, NARROW, NARROW, WIDE];

function Projects({ t, locale }: { t: LandingCopy; locale: Locale }) {
    const flagships = mergeProjects(FLAGSHIP_BASE, t.flagships);
    const projects = mergeProjects(PROJECT_BASE, t.projects);
    return (
        <section id="projects" className="pt-24 pb-28 md:pt-36 md:pb-40 px-(--gutter)">
            <h2 className={H2}>{t.projectsHeading}</h2>

            <div className="mt-12 grid gap-y-20 md:mt-20 md:gap-y-28">
                {flagships.map((project, index) => (
                    <ProjectEntry
                        key={project.id}
                        project={project}
                        locale={locale}
                        sizes={FLAGSHIP_SIZES}
                        flagship
                        mirrored={index % 2 === 1}
                    />
                ))}
            </div>

            <div className="mt-20 grid gap-x-6 gap-y-20 md:mt-32 md:grid-cols-12 md:gap-y-24">
                {projects.map((project, index) => {
                    const { column, sizes } = PAIRS[index % PAIRS.length];
                    return (
                        <div key={project.id} className={column}>
                            <ProjectEntry project={project} locale={locale} sizes={sizes} />
                        </div>
                    );
                })}
            </div>

            {/* The project list continues on /story, back to the beginning. */}
            <p className="mt-24 text-2xl md:mt-32">
                <Link href={routePath("story", locale)} className="link">
                    {t.storyLink}
                </Link>
            </p>
        </section>
    );
}

function Contact({ t }: { t: LandingCopy }) {
    return (
        <FoldedRoom id="contact">
            <div>
                <h2 className="display room-heading">{t.contact.heading}</h2>
                <p className="room-lead max-w-[34ch] text-lg leading-snug md:text-2xl md:leading-snug">{t.contact.lead}</p>
            </div>
            <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="link link-lg display room-mail w-fit"
                lang="en"
            >
                {EMAIL_ADDRESS}
            </a>
        </FoldedRoom>
    );
}

export function Landing({ locale }: { locale: Locale }) {
    const t = copy[locale];

    return (
        <main id="main">
            <Analytics />
            <JsonLd data={profilePageSchema(locale)} />
            <Nav t={t} locale={locale} />
            <Hero t={t} locale={locale} />
            <WhatIDo t={t} />
            <Work t={t} />
            <Projects t={t} locale={locale} />
            <Contact t={t} />
        </main>
    );
}
