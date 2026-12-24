import type { MDXComponents } from "mdx/types";
import { Children, isValidElement } from "react";
import { ProjectCard } from "./project-card";
import { SmartLink } from "./smart-link";
import { storyCopy, type Locale } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";

/** The cards' rendered widths: two or three beside each other in the column right of the strip. */
const CARD_SIZES = "(min-width: 48rem) 34vw, 100vw";
const COMPACT_CARD_SIZES = "(min-width: 64rem) 22vw, (min-width: 48rem) 34vw, 7rem";

interface EraProps {
    id: string;
    period: string;
    title: string;
    children: React.ReactNode;
}

/** One chapter: its period on the paper strip, everything told about it beside the strip. */
function Era({ id, period, title, children }: EraProps) {
    return (
        <section id={id} className="era">
            <div className="era-paper">
                {/* The dash stays with the word before it: no line of a period starts with one. */}
                <p className="era-period">{period.replace(" - ", "\u00a0- ")}</p>
            </div>
            <div className="era-text">
                {/* The length lets the phone size a long title down to two lines (city/story.css). */}
                <h2 className="display era-title" style={{ "--chars": title.length } as React.CSSProperties}>{title}</h2>
                {children}
            </div>
        </section>
    );
}

interface TimelineProps {
    children: React.ReactNode;
    locale?: Locale;
}

function Timeline({ children, locale = "en" }: TimelineProps) {
    const eras = Children.toArray(children).filter(
        (child): child is React.ReactElement<EraProps> =>
            isValidElement(child) && child.type === Era
    );

    return (
        <>
            <Contents
                locale={locale}
                items={eras.map((era) => ({
                    href: `#${era.props.id}`,
                    period: era.props.period,
                    title: era.props.title,
                }))}
            />
            <div className="eras">{children}</div>
        </>
    );
}

interface ContentsProps {
    items: { href: string; period: string; title: string }[];
    locale: Locale;
}

function Contents({ items, locale }: ContentsProps) {
    const t = storyCopy[locale];
    return (
        <nav aria-label={t.contents} className="story-contents">
            <ul>
                {items.map((item) => (
                    <li key={item.href}>
                        <span className="text-ink-soft">{item.period}</span>
                        <a href={item.href} className="link">{item.title}</a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

interface ShowcaseProps {
    name: string;
    description: string;
    /** External URL. */
    href?: string;
    /** Internal page, linked in the story's locale. */
    route?: RouteKey;
    notice?: boolean;
    status?: string;
    /** Comma-separated. */
    tags?: string;
    image?: string;
    /** Until there is a photo to pass as `image`. */
    photoPending?: boolean;
    /** One of the small early projects. */
    compact?: boolean;
    /** Work under NDA. */
    confidential?: boolean;
    locale?: Locale;
}

/** ProjectCard as written in MDX. */
function Showcase({ tags, route, href, compact, confidential, locale = "en", ...card }: ShowcaseProps) {
    return (
        <ProjectCard
            {...card}
            tags={tags ? tags.split(",").map((tag) => tag.trim()) : []}
            href={route ? routePath(route, locale) : href}
            variant={confidential ? "confidential" : compact ? "compact" : "story"}
            sizes={compact ? COMPACT_CARD_SIZES : CARD_SIZES}
            locale={locale}
        />
    );
}

/** Showcases beside each other: pairs, or up to three of the compact ones. */
function ShowcaseGrid({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
    return (
        <div className={`mt-12 grid grid-cols-1 gap-x-6 md:grid-cols-2 ${compact ? "gap-y-10 lg:grid-cols-3" : "gap-y-14"}`}>
            {children}
        </div>
    );
}

function TagRow({ label, items }: { label: string; items: string }) {
    return <p className="mt-5 text-base text-ink-soft">{label}: {items}</p>;
}

interface EventRowProps {
    date: string;
    name: string;
    place: string;
    role?: string;
    href?: string;
}

function EventRow({ date, name, place, role, href }: EventRowProps) {
    return (
        <li>
            <span className="event-date">{date}</span>
            <span className="event-what">
                {href ? (
                    <SmartLink href={href} className="link font-bold">
                        {name}
                    </SmartLink>
                ) : (
                    <span className="font-bold">{name}</span>
                )}
                <span className="text-ink-soft">
                    {place}
                    {role && `, ${role}`}
                </span>
            </span>
        </li>
    );
}

/** Waterkant Festival in Kiel, a yearly stop on the timeline. */
function Waterkant({ date, locale = "en" }: { date: string; locale?: Locale }) {
    const t = storyCopy[locale].waterkant;
    return <EventRow date={date} name="Waterkant Festival" place={t.place} role={t.role} href="https://waterkant.sh" />;
}

interface EventListProps {
    children: React.ReactNode;
    locale?: Locale;
}

/** The events of an era: a tab of the strip, reaching into the story with the dates still on it. */
function EventList({ children, locale = "en" }: EventListProps) {
    return (
        <ul aria-label={storyCopy[locale].events} className="events on-paper">
            {children}
        </ul>
    );
}

function Lead({ children }: { children: React.ReactNode }) {
    return (
        <p className="story-lead">{children}</p>
    );
}

/** Who is telling this, before the first chapter. */
function Intro({ children }: { children: React.ReactNode }) {
    return (
        <div className="story-intro">{children}</div>
    );
}

function PullQuote({ children }: { children: React.ReactNode }) {
    return (
        <blockquote className="story-quote">{children}</blockquote>
    );
}

const shared = { Era, ShowcaseGrid, TagRow, EventRow, Lead, Intro, PullQuote };

/**
 * The /story grammar per locale. English is the default set that
 * mdx-components.tsx provides to every MDX file; a localized story page
 * passes its set as the `components` prop, which MDX merges over it.
 */
export const storyComponents: Record<Locale, MDXComponents> = {
    en: { ...shared, Timeline, Showcase, EventList, Waterkant },
    zh: {
        ...shared,
        Timeline: (props: TimelineProps) => <Timeline {...props} locale="zh" />,
        Showcase: (props: ShowcaseProps) => <Showcase {...props} locale="zh" />,
        EventList: (props: EventListProps) => <EventList {...props} locale="zh" />,
        Waterkant: (props: { date: string }) => <Waterkant {...props} locale="zh" />,
    },
};
