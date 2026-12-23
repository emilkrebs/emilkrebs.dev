import type { CSSProperties, ReactNode } from "react";
import { Analytics } from "./analytics";
import BackHeader from "./back-header";
import { JsonLd } from "./json-ld";
import { StatusLabel } from "./tag";
import type { Locale } from "../lib/i18n";
import type { RouteKey } from "../lib/routes";
import { projectPageSchema } from "../lib/structured-data";

/**
 * The parts /healthstack and /med-research-mcp set the same way: the page
 * shell, the head and its rows (button, jump row, metadata line with the
 * exits), the section, the prose measure and the captioned plate.
 * What is a page's own (the playground, spec tables and agent cards on
 * /healthstack, the README and skill cards on /med-research-mcp) stays in
 * that page.
 */

interface ProjectShellProps {
    route: RouteKey;
    locale?: Locale;
    /** Name, description and primary image for the page's JSON-LD node. */
    name: string;
    description: string;
    image: string;
    /**
     * Whether the page loads the site analytics script. Explicit on purpose:
     * /med-research-mcp must render with the network restricted to
     * emilkrebs.dev, so it opts out.
     */
    analytics: boolean;
    children: ReactNode;
}

export function ProjectShell({ route, locale = "en", name, description, image, analytics, children }: ProjectShellProps) {
    return (
        <main id="main" className="flex-1">
            {analytics && <Analytics />}
            <JsonLd data={projectPageSchema({ route, locale, name, description, image })} />
            <BackHeader route={route} locale={locale} />
            {children}
        </main>
    );
}

/** Each product's own mark, an SVG that keeps its colours, and the piece of the city it stands in (art/cuts.mjs). */
const MARKS = {
    "healthstack": { src: "/pictures/healthstack.svg", cut: "clock-tower" },
    "med-research": { src: "/pictures/med-research-mcp.svg", cut: "ceiling-lines" },
};

interface ProjectHeroProps {
    title: string;
    mark: keyof typeof MARKS;
    /** A real project state, under the name. */
    status?: string;
    lead: string;
    /** Page-specific rows under the lead. */
    children?: ReactNode;
}

/**
 * The head of a project page. The world is black and white, the product is
 * not: its mark stands in a cut-out of the city at the size of a building.
 */
export function ProjectHero({ title, mark, status, lead, children }: ProjectHeroProps) {
    return (
        <section className="project-head">
            {/* The names are Latin on every page, so the Chinese pages keep the poster face and its tracking. */}
            <h1 lang="en" className="display project-name" style={{ "--chars": title.length } as CSSProperties}>
                {title}
            </h1>
            <div className="project-words">
                {status && <StatusLabel>{status}</StatusLabel>}
                <p className="project-lead">{lead}</p>
                {children}
            </div>
            <div className={`project-scene scene-${mark}`} aria-hidden="true">
                <div className="scene-city paper-box">
                    <div className={`paper ${MARKS[mark].cut}`} />
                </div>
                <div className="scene-mark">
                    <div className="paper-box absolute inset-0">
                        <div className={`paper mark-${mark}`} />
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element -- brand mark: an SVG that must keep its own colours */}
                    <img src={MARKS[mark].src} alt="" width={400} height={400} />
                </div>
            </div>
        </section>
    );
}

/** The head's one button: into the page's main section. */
export function HeadLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a href={href} className="button mt-8">
            {children}
        </a>
    );
}

interface JumpRowProps {
    /** Accessible name of the row, e.g. "On this page". */
    label: string;
    items: { href: string; label: string }[];
}

/** The head's jump row into the page's own sections. */
export function JumpRow({ label, items }: JumpRowProps) {
    return (
        <nav
            aria-label={label}
            className="mt-9 flex flex-wrap items-baseline gap-x-6 gap-y-2.5"
        >
            {items.map((item) => (
                <a
                    key={item.href}
                    href={item.href}
                    className="link"
                >
                    {item.label}
                </a>
            ))}
        </nav>
    );
}

export interface HeadExit {
    label: string;
    href: string;
    /** Opens in a new tab: another site, not this one. */
    external?: boolean;
}

/** The head's quiet closing row: one metadata line beside the links out. */
export function HeadMeta({ meta, exits }: { meta: string; exits: HeadExit[] }) {
    return (
        <div className="mt-9">
            <p className="text-base text-ink-soft">{meta}</p>
            {exits.length > 0 && (
                <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                    {exits.map((exit) => (
                        <a
                            key={exit.label}
                            href={exit.href}
                            target={exit.external ? "_blank" : undefined}
                            rel={exit.external ? "noopener noreferrer" : undefined}
                            className="link font-bold"
                        >
                            {exit.label}
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Running prose on a project page. Everything there runs from margin to
 * margin on one left edge, aligned with the plates; only prose (paragraphs,
 * lists) stops here, so a line stays readable.
 */
export const PROSE_MEASURE = "max-w-[44rem]";
export const PROSE = `leading-relaxed lg:text-xl lg:leading-relaxed ${PROSE_MEASURE}`;

interface PageSectionProps {
    id?: string;
    /** The page's own vertical rhythm (padding), plus anything like scroll-mt. */
    className?: string;
    children: ReactNode;
}

/** The heading of every section of a project page, authored or vendored. */
export function DocHeading({ id, children }: { id?: string; children?: ReactNode }) {
    return <h2 id={id} className="display doc-heading">{children}</h2>;
}

/** The first line of a notice: a red mark and what kind of notice it is. */
export function AlertLabel({ children }: { children: ReactNode }) {
    return (
        <p className="mb-2 flex items-center gap-2 font-bold">
            <span className="size-2 bg-signal" aria-hidden="true" />
            {children}
        </p>
    );
}

/** A section on the site's full measure: margin to margin. */
export function PageSection({ id, className = "", children }: PageSectionProps) {
    return (
        <section id={id} className={`px-(--gutter) ${className}`}>
            {children}
        </section>
    );
}

interface PlateProps {
    caption: string;
    /** Sets the caption above the plate instead of under it. */
    captionAbove?: boolean;
    /** A link set at the far end of the caption row. */
    action?: ReactNode;
    /** The frame's aspect ratio and surface, e.g. "aspect-16/10 bg-panel". */
    className: string;
    /** The media, positioned absolutely or filling the frame. */
    children: ReactNode;
}

/** A plate with a caption: screenshots, recordings, live embeds, placeholders. */
export function Plate({ caption, captionAbove = false, action, className, children }: PlateProps) {
    const figcaption = (
        <figcaption
            className={`text-base text-ink-soft ${captionAbove ? "pb-3" : "pt-3"}${action ? " flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1" : ""}`}
        >
            {action ? <span>{caption}</span> : caption}
            {action}
        </figcaption>
    );
    return (
        <figure>
            {captionAbove && figcaption}
            <div className={`relative overflow-hidden ${className}`}>{children}</div>
            {!captionAbove && figcaption}
        </figure>
    );
}
