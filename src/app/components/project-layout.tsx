import type { ReactNode } from "react";
import { Analytics } from "./analytics";
import BackHeader from "./back-header";
import { JsonLd } from "./json-ld";
import { StatusLabel } from "./tag";
import type { Locale } from "../lib/i18n";
import type { RouteKey } from "../lib/routes";
import { projectPageSchema } from "../lib/structured-data";

/**
 * The parts /healthstack and /med-research-mcp set the same way: the page
 * shell, the head and its rows (block-link, jump row, metadata line with the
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

interface ProjectHeroProps {
    title: string;
    /** The project's own mark beside the title: an SVG that keeps its own colours. */
    mark?: string;
    /** A real project state, set at the far end of the title row. */
    status?: string;
    lead: string;
    /** Page-specific rows under the lead. */
    children?: ReactNode;
}

export function ProjectHero({ title, mark, status, lead, children }: ProjectHeroProps) {
    return (
        <section className="mx-auto max-w-[76rem] px-5 pt-10 pb-10 md:px-8 md:pt-16 md:pb-14">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                    {mark && (
                        // eslint-disable-next-line @next/next/no-img-element -- brand mark: an SVG that must keep its own colours
                        <img src={mark} alt="" aria-hidden="true" width={48} height={48} className="size-12 shrink-0" />
                    )}
                    <h1 className="display text-5xl md:text-7xl">
                        {title}
                    </h1>
                </div>
                {status && <StatusLabel>{status}</StatusLabel>}
            </div>
            <p className="mt-5 max-w-[54ch] text-xl leading-relaxed">{lead}</p>
            {children}
        </section>
    );
}

/** The head's one button: into the page's main section. */
export function HeadLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a
            href={href}
            className="button pixel-corners mt-8 inline-block"
        >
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
            className="mt-7 flex flex-wrap items-baseline gap-x-6 gap-y-3"
        >
            {items.map((item) => (
                <a
                    key={item.href}
                    href={item.href}
                    className="squiggle"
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
        <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <span className="text-base text-ink-soft">{meta}</span>
            {exits.length > 0 && (
                <div className="flex flex-wrap items-baseline gap-x-6 md:ml-auto">
                    {exits.map((exit) => (
                        <a
                            key={exit.label}
                            href={exit.href}
                            target={exit.external ? "_blank" : undefined}
                            rel={exit.external ? "noopener noreferrer" : undefined}
                            className="squiggle font-bold"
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
 * The record pages' prose measure. Everything on a record page runs the
 * section's full measure, aligned with the plates; only running prose
 * (paragraphs, lists) stops here, so a line stays readable.
 */
export const PROSE_MEASURE = "max-w-4xl";

interface PageSectionProps {
    id?: string;
    /** The page's own vertical rhythm (padding), plus anything like scroll-mt. */
    className?: string;
    children: ReactNode;
}

/** A section on the site's full measure. */
export function PageSection({ id, className = "", children }: PageSectionProps) {
    return (
        <section id={id} className={`mx-auto max-w-[76rem] px-5 md:px-8 ${className}`}>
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
    /** The frame's aspect ratio and surface, e.g. "aspect-16/10 bg-shoal". */
    className: string;
    /** The media, positioned absolutely or filling the frame. */
    children: ReactNode;
}

/** A pixel-cornered plate with a caption: screenshots, recordings, live embeds, placeholders. */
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
            <div className={`pixel-corners relative overflow-hidden ${className}`}>{children}</div>
            {!captionAbove && figcaption}
        </figure>
    );
}
