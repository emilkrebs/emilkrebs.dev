import type { MDXComponents } from "mdx/types";
import { Children, isValidElement } from "react";
import { ProjectCard } from "./project-card";
import { SmartLink } from "./smart-link";
import { TagLine } from "./tag";
import { storyCopy, type Locale } from "../lib/i18n";
import { STORY_CARD_SIZES, STORY_COMPACT_CARD_SIZES } from "../lib/image-sizes";
import { routePath, type RouteKey } from "../lib/routes";

interface EraProps {
    id: string;
    period: string;
    title: string;
    children: React.ReactNode;
}

function Era({ id, period, title, children }: EraProps) {
    return (
        // --era-gutter: the indent between the rail and the text; event markers reach back across it.
        <section
            id={id}
            className="relative mt-20 [--era-gutter:2.5rem] md:mt-28 md:[--era-gutter:4rem] pl-(--era-gutter) first:mt-0"
        >
            <span className="absolute top-2 left-0 size-3 bg-crab" aria-hidden="true" />
            <p className="text-ink-soft">{period}</p>
            <h2 className="display mt-1 text-4xl md:text-5xl">{title}</h2>
            <div className="mt-5">{children}</div>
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
            <div className="relative mt-20 md:mt-28">
                {/* Before the eras, so their markers paint over the rail. */}
                <span className="mooring absolute top-2 bottom-0 left-[3.5px] w-[5px]" aria-hidden="true" />
                {children}
            </div>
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
        <nav aria-label={t.contents} className="mt-14">
            <ul className="grid gap-y-3">
                {items.map((item) => (
                    <li key={item.href} className="grid gap-x-8 md:grid-cols-[13rem_1fr]">
                        <span className="text-ink-soft">{item.period}</span>
                        <span>
                            <a href={item.href} className="squiggle">{item.title}</a>
                        </span>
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
            sizes={compact ? STORY_COMPACT_CARD_SIZES : STORY_CARD_SIZES}
            locale={locale}
        />
    );
}

function ShowcaseGrid({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
    return (
        <div
            className={`mt-10 grid grid-cols-1 ${compact ? "gap-x-6 gap-y-10 md:grid-cols-3" : "gap-x-7 gap-y-12 md:grid-cols-2"
            }`}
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
        <li className="relative flex items-baseline gap-x-4 text-base leading-7">
            {/*
              * A minor stop on the mooring line: hollow, smaller than the era mark.
              * Centered on the line (6px) from an EventList placed directly in an Era.
              */}
            <span
                className="absolute top-2.5 left-[calc(2px_-_var(--era-gutter))] size-2 border-2 border-ink-soft bg-water"
                aria-hidden="true"
            />
            <span className="w-24 shrink-0 text-ink-soft">
                {date}
            </span>
            <span className="flex flex-wrap items-baseline gap-x-4">
                {href ? (
                    <SmartLink href={href} className="squiggle">
                        {name}
                    </SmartLink>
                ) : (
                    <span className="text-ink">{name}</span>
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

function EventList({ label, children, locale = "en" }: EventListProps) {
    return (
        <ul aria-label={label ?? storyCopy[locale].events} className="my-8 space-y-2">
            {children}
        </ul>
    );
}

function Lead({ children }: { children: React.ReactNode }) {
    return (
        <p className="mt-5 mb-10 max-w-[40ch] text-balance text-xl leading-relaxed text-ink-soft md:text-2xl md:leading-relaxed">
            {children}
        </p>
    );
}

function PullQuote({ children }: { children: React.ReactNode }) {
    return (
        <blockquote className="mt-24 md:mt-32 [&>p]:mb-0 [&>p]:max-w-[34ch] [&>p]:text-2xl [&>p]:leading-snug md:[&>p]:text-3xl md:[&>p]:leading-snug">
            {children}
        </blockquote>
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
        // CJK has no true italic; the accent stays upright and is carried by weight.
        em: ({ children }) => <em className="font-bold not-italic">{children}</em>,
    },
};
