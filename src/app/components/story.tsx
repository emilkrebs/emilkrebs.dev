import type { MDXComponents } from "mdx/types";
import { Children, isValidElement } from "react";
import { ProjectCard } from "./project-card";
import { SmartLink } from "./smart-link";
import { TagLine } from "./tag";
import { storyCopy, type Locale } from "../lib/i18n";
import { routePath, type RouteKey } from "../lib/routes";

/** The cards' rendered widths: two or three beside each other in the column right of the strip. */
const CARD_SIZES = "(min-width: 48rem) 34vw, 100vw";
const COMPACT_CARD_SIZES = "(min-width: 64rem) 22vw, (min-width: 48rem) 34vw, 7rem";

/** Phones set the small early projects as a list, plate beside the words, and flatten the blank NDA plates. */
const COMPACT_ON_PHONES =
    "max-md:[&_article:not(:has(.redacted))]:grid max-md:[&_article:not(:has(.redacted))]:grid-cols-[6.5rem_1fr] max-md:[&_article:not(:has(.redacted))_h3]:text-[clamp(1rem,4.9vw,1.5rem)] max-md:[&_.redacted]:aspect-[5/2]";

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
                {/* The length lets the phone size a long title down to two lines (city/pages.css). */}
                <h2 className="display era-title" style={{ "--length": title.length } as React.CSSProperties}>{title}</h2>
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

interface ContentsItem {
    href: string;
    period: string;
    title: string;
}

interface ContentsProps {
    items: ContentsItem[];
    locale?: Locale;
}

function Contents({ items, locale = "en" }: ContentsProps) {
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
    confidential?: boolean;
    status?: string;
    /** Comma-separated. */
    tags?: string;
    image?: string;
    preview?: string;
    placeholder?: boolean;
    compact?: boolean;
    locale?: Locale;
}

/** ProjectCard as written in MDX: comma-separated tags, NDA work flagged by name, status, or tag. */
function Showcase({ tags, route, href, confidential, compact, locale = "en", ...card }: ShowcaseProps) {
    const tagList = tags ? tags.split(",").map((tag) => tag.trim()) : [];
    const isConfidential =
        confidential ||
        card.status?.toLowerCase() === "confidential" ||
        tagList.some((tag) => tag.toLowerCase() === "confidential") ||
        card.name.toLowerCase().includes("confidential");

    return (
        <ProjectCard
            {...card}
            tags={tagList}
            href={route ? routePath(route, locale) : href}
            confidential={isConfidential}
            variant={compact ? "compact" : undefined}
            sizes={compact ? COMPACT_CARD_SIZES : CARD_SIZES}
            locale={locale}
        />
    );
}

function ShowcaseGrid({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
    return (
        <div
            className={`mt-12 grid grid-cols-1 gap-x-6 ${compact
                ? `${COMPACT_ON_PHONES} gap-y-10 md:grid-cols-2 lg:grid-cols-3 md:[&_h3]:text-[clamp(1.125rem,1.8vw,1.5rem)]`
                : "gap-y-14 md:grid-cols-2 md:[&_h3]:text-[clamp(1.25rem,2.5vw,1.875rem)]"}`}
        >
            {children}
        </div>
    );
}

function TagRow({ label, items }: { label?: string; items: string }) {
    const tags = items.split(",").map((tag) => tag.trim());
    return <TagLine tags={label ? [`${label}: ${tags[0]}`, ...tags.slice(1)] : tags} className="mt-5" />;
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
    /** Accessible name; defaults to the locale's "Events". */
    label?: string;
    children: React.ReactNode;
    locale?: Locale;
}

/** The events of an era: a tab of the strip, reaching into the story with the dates still on it. */
function EventList({ label, children, locale = "en" }: EventListProps) {
    return (
        <ul aria-label={label ?? storyCopy[locale].events} className="events on-paper">
            {children}
        </ul>
    );
}

function Lead({ children }: { children: React.ReactNode }) {
    return (
        <p className="story-lead">{children}</p>
    );
}

function PullQuote({ children }: { children: React.ReactNode }) {
    return (
        <blockquote className="story-quote">{children}</blockquote>
    );
}

/**
 * The story page: the collage of its head, then the document. The road in the
 * picture runs down into the strip of paper that carries the periods
 * (city/pages.css > The story).
 */
export function StoryFrame({ children }: { children: React.ReactNode }) {
    return (
        <section className="story">
            <div className="story-art" aria-hidden="true">
                <div className="story-city paper-box">
                    <div className="paper story-road" />
                    <div className="paper story-road-small" />
                </div>
            </div>
            {children}
        </section>
    );
}

const shared = { Era, ShowcaseGrid, TagRow, EventRow, Lead, PullQuote };

/**
 * The /story grammar per locale. English is the default set that
 * mdx-components.tsx provides to every MDX file; a localized story page
 * passes its set as the `components` prop, which MDX merges over it.
 */
export const storyComponents: Record<Locale, MDXComponents> = {
    en: { ...shared, Timeline, Contents, Showcase, EventList, Waterkant },
    zh: {
        ...shared,
        Timeline: (props: TimelineProps) => <Timeline {...props} locale="zh" />,
        Contents: (props: ContentsProps) => <Contents {...props} locale="zh" />,
        Showcase: (props: ShowcaseProps) => <Showcase {...props} locale="zh" />,
        EventList: (props: EventListProps) => <EventList {...props} locale="zh" />,
        Waterkant: (props: { date: string }) => <Waterkant {...props} locale="zh" />,
        em: ({ children }) => <em className="font-bold">{children}</em>,
    },
};
