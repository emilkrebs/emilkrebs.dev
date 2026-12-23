import Image from "next/image";
import Link from "next/link";
import { Analytics } from "./analytics";
import { Fjord } from "./fjord";
import { JsonLd } from "./json-ld";
import { ProjectCard } from "./project-card";
import { RouteLocaleSwitcher } from "./route-locale-switcher";
import { SmartLink } from "./smart-link";
import { TagLine } from "./tag";
import { WeChatLink } from "./wechat-link";
import { EMAIL_ADDRESS, GITHUB_URL, LINKEDIN_URL, PLAYGROUND_PATH } from "../lib/constants";
import { copy, type LandingCopy, type Locale, type ProjectCopy } from "../lib/i18n";
import { FLAGSHIP_SIZES, PROJECT_SIZES } from "../lib/image-sizes";
import { routePath, type RouteKey } from "../lib/routes";
import { profilePageSchema } from "../lib/structured-data";

interface ProjectBase {
    id: string;
    /** External URL. */
    href?: string;
    /** Internal page, linked in the current locale. */
    route?: RouteKey;
    tags: string[];
    image?: string;
    /** A third-party live page, loaded on click over the image. */
    preview?: string;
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
        href: "https://bipoclimatejusticenetwork.org/",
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
        image: "/pictures/this-site.webp",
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

const CONTAINER = "mx-auto w-full max-w-[76rem] px-5 md:px-8";

function Nav({ t, locale }: { t: LandingCopy; locale: Locale }) {
    const linkClass = "py-3 text-ink-soft hover:text-ink transition-colors duration-150";
    return (
        <nav aria-label={t.navAria} className="sticky top-0 z-50 bg-sky">
            <div className={`flex h-16 items-center justify-between ${CONTAINER}`}>
                <a href="#top" className="display py-2 text-3xl">
                    emil.krebs
                </a>
                <div className="flex items-center gap-4 text-base sm:gap-6 md:gap-8">
                    <Link href={routePath("story", locale)} className={linkClass}>
                        {t.nav.story}
                    </Link>
                    <a href="#work" className={linkClass}>
                        {t.nav.work}
                    </a>
                    <a href="#projects" className={linkClass}>
                        {t.nav.projects}
                    </a>
                    {/* Phones skip it: the hero's Email link and the closing section already cover contact. */}
                    <a href="#contact" className={`${linkClass} max-sm:hidden`}>
                        {t.nav.contact}
                    </a>
                    <RouteLocaleSwitcher route="home" locale={locale} />
                </div>
            </div>
        </nav>
    );
}

/** The portrait, a sign standing on the horizon beside the name. Its chip and reticle are identity: DESIGN.md > Portrait. */
function Portrait({ t }: { t: LandingCopy }) {
    return (
        <figure className="portrait relative w-fit shrink-0 pb-3 max-sm:mb-[calc(0.72*5.3125rem)] max-sm:ml-auto max-sm:min-[24rem]:mb-[calc(0.72*6.375rem)]">
            <div className="relative size-32 overflow-hidden border-[3px] border-ink bg-shoal sm:size-36 lg:size-48">
                <Image
                    src="/pictures/portrait.webp"
                    alt={t.portraitAlt}
                    width={224}
                    height={224}
                    preload
                    data-fjord-image
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="portrait-light pointer-events-none absolute inset-0" aria-hidden="true" />
                <div
                    className="absolute top-[36%] left-1/2 h-1/2 w-[43%] -translate-x-1/2 -translate-y-1/2 border-2 border-reticle/80 transition-colors hover:border-reticle/5"
                    aria-hidden="true"
                />
            </div>
            <p className="absolute -top-4 -right-3 z-20 border-2 border-reticle/70 bg-sky px-2 text-base leading-7">{t.thinking}</p>
            {/* The posts it stands on. */}
            <span className="absolute bottom-0 left-6 h-3 w-1.5 bg-ink" aria-hidden="true" />
            <span className="absolute right-6 bottom-0 h-3 w-1.5 bg-ink" aria-hidden="true" />
        </figure>
    );
}

function Hero({ t }: { t: LandingCopy }) {
    return (
        <Fjord className="flex min-h-[max(calc(100svh-4rem),44rem)] flex-col">
            <div className="fjord-sky" data-fjord-horizon>
                <div className={`relative flex h-full items-end justify-between max-sm:flex-col max-sm:justify-end ${CONTAINER}`}>
                    <h1
                        data-fjord-text
                        className="display-name text-[5.3125rem] max-sm:absolute max-sm:bottom-0 max-sm:left-5 min-[24rem]:text-[6.375rem] sm:text-[8.5rem] lg:text-[12.75rem] min-[83.75rem]:text-[15.9375rem]"
                    >
                        Emil Krebs
                    </h1>
                    <Portrait t={t} />
                </div>
            </div>
            <div className={`flex flex-1 flex-col justify-end pt-44 pb-20 md:pt-40 md:pb-24 ${CONTAINER}`}>
                <div data-fjord-calm className="w-fit">
                    <p className="max-w-[34ch] text-xl leading-snug md:text-2xl md:leading-snug">{t.heroTagline}</p>
                    <div className="mt-5 flex flex-wrap items-baseline gap-x-7 gap-y-2 font-bold">
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="squiggle">
                            {t.ctas.github}
                        </a>
                        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="squiggle">
                            {t.ctas.linkedin}
                        </a>
                        <a href={`mailto:${EMAIL_ADDRESS}`} className="squiggle">
                            {t.ctas.email}
                        </a>
                        {t.wechat && <WeChatLink copy={t.wechat} className="squiggle" />}
                    </div>
                </div>
            </div>
        </Fjord>
    );
}

interface SectionProps {
    id?: string;
    heading: string;
    children: React.ReactNode;
}

/** A section with its heading in the margin column and its content in the wide one. */
function Section({ id, heading, children }: SectionProps) {
    return (
        <section id={id} className={`grid gap-x-10 gap-y-8 py-16 md:grid-cols-12 md:py-24 ${CONTAINER}`}>
            <h2 className="display text-5xl md:col-span-4 md:text-6xl">{heading}</h2>
            <div className="md:col-span-8">{children}</div>
        </section>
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
            <SmartLink href={parts[2]} className="squiggle">
                {parts[1]}
            </SmartLink>
            {parts[3]}
        </>
    );
}

function WhatIDo({ t }: { t: LandingCopy }) {
    return (
        <Section heading={t.strengthsHeading}>
            <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
                {t.strengths.map((strength) => (
                    <div key={strength.title}>
                        <h3 className="text-2xl font-bold">{strength.title}</h3>
                        <p className="mt-2">
                            <Proof text={strength.proof} />
                        </p>
                    </div>
                ))}
            </div>
        </Section>
    );
}

const WORK_TAGS = ["TypeScript", "LSP", "React", "Next.js", "Langium", "Theia", "Node.js"];

function Work({ t }: { t: LandingCopy }) {
    return (
        <Section id="work" heading={t.workHeading}>
            <h3>
                <Image
                    src="/pictures/typefox-logo.svg"
                    alt="TypeFox GmbH"
                    width={11813}
                    height={2600}
                    unoptimized
                    className="typefox-logo"
                />
            </h3>
            <p className="mt-5 max-w-[58ch] text-xl leading-relaxed">{t.workBlurb}</p>
            <TagLine tags={WORK_TAGS} className="mt-4" />
        </Section>
    );
}

interface ProjectEntryProps {
    project: Project;
    locale: Locale;
    flagship?: boolean;
    mirrored?: boolean;
}

function ProjectEntry({ project, locale, flagship, mirrored }: ProjectEntryProps) {
    const href = project.route ? routePath(project.route, locale) : project.href;
    return (
        <ProjectCard
            name={project.name}
            description={project.description}
            status={project.status}
            tags={project.tags}
            href={href}
            notice={project.notice}
            image={project.image}
            preview={project.preview}
            linkLabel={project.linkLabel}
            linkOverride={project.linkOverride}
            extraLink={
                project.extraHref && project.extraLinkLabel
                    ? { href: project.extraHref, label: project.extraLinkLabel }
                    : undefined
            }
            variant={flagship ? "flagship" : undefined}
            mirrored={mirrored}
            sizes={flagship ? FLAGSHIP_SIZES : PROJECT_SIZES}
            locale={locale}
        />
    );
}

/** Where each smaller project hangs in the water: loose pairs, never on one line. */
const DRIFT = [
    "md:col-span-5 md:col-start-1",
    "md:col-span-5 md:col-start-8 md:mt-28",
    "md:col-span-5 md:col-start-2 md:mt-4",
    "md:col-span-5 md:col-start-7 md:mt-32",
    "md:col-span-5 md:col-start-1",
    "md:col-span-5 md:col-start-8 md:mt-20",
];

function Projects({ t, locale }: { t: LandingCopy; locale: Locale }) {
    const flagships = mergeProjects(FLAGSHIP_BASE, t.flagships);
    const projects = mergeProjects(PROJECT_BASE, t.projects);
    return (
        <section id="projects" className={`py-16 md:py-24 ${CONTAINER}`}>
            <h2 className="display text-5xl md:text-6xl">{t.projectsHeading}</h2>

            <div className="mt-10 grid gap-y-16 md:mt-14 md:gap-y-20">
                {flagships.map((project, index) => (
                    <ProjectEntry key={project.id} project={project} locale={locale} flagship mirrored={index % 2 === 1} />
                ))}
            </div>

            <div className="mt-16 grid gap-x-10 gap-y-16 md:mt-28 md:grid-cols-12 md:gap-y-12">
                {projects.map((project, index) => (
                    <div key={project.id} className={DRIFT[index % DRIFT.length]}>
                        <ProjectEntry project={project} locale={locale} />
                    </div>
                ))}
            </div>

            {/* The project list continues on /story, back to the beginning. */}
            <p className="mt-20 text-xl">
                <Link href={routePath("story", locale)} className="squiggle">
                    {t.storyLink}
                </Link>
            </p>
        </section>
    );
}

function Contact({ t }: { t: LandingCopy }) {
    return (
        <section id="contact" className={`pt-16 pb-40 md:pt-24 md:pb-56 ${CONTAINER}`}>
            <h2 className="display text-5xl md:text-6xl">{t.contact.heading}</h2>
            <p className="mt-5 max-w-[46ch] text-xl leading-relaxed">{t.contact.lead}</p>
            <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="squiggle squiggle-lg display mt-8 inline-block text-[clamp(2.25rem,8.5vw,6rem)]"
            >
                {EMAIL_ADDRESS}
            </a>
        </section>
    );
}

export function Landing({ locale }: { locale: Locale }) {
    const t = copy[locale];

    return (
        <main id="main">
            <Analytics />
            <JsonLd data={profilePageSchema(locale)} />
            <Nav t={t} locale={locale} />
            <Hero t={t} />
            <WhatIDo t={t} />
            <Work t={t} />
            <Projects t={t} locale={locale} />
            <Contact t={t} />
        </main>
    );
}
