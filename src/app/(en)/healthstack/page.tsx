import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { existsSync } from "fs";
import { join } from "path";
import content from "../../content/healthstack.json";
import { PlaceholderPlate } from "../../components/placeholder-plate";
import {
    DOC_HEADING,
    HeadLink,
    HeadMeta,
    JumpRow,
    PageSection,
    Plate,
    PROSE,
    ProjectHero,
    ProjectShell,
} from "../../components/project-layout";
import { LINK_CLASS } from "../../components/readme";
import { PLAYGROUND_PATH } from "../../lib/constants";
import { copy } from "../../lib/i18n";
import { pageMetadata } from "../../lib/metadata";
import { ROUTES, routePath, type RouteKey } from "../../lib/routes";

/**
 * The Healthstack page, set in the same record grammar as /med-research-mcp
 * (DESIGN.md > Pages): a head with the mark in the city, the lead shared
 * with the landing card, one button, the jump row and the metadata line
 * with its exit; then one document, its h2s opening the sections.
 * Headings, facts, agents and the evidence (the live playground
 * and the dev-build screenshots) all run the section's full measure, aligned
 * with each other; only running prose stops at the prose measure. The agents
 * close the document, as the skills close the record page.
 */

interface Spec {
    label: string;
    value: string;
}

interface CapabilitySection {
    /** Heading slug: the jump row's target. */
    id: string;
    heading: string;
    /** The jump row's label. */
    short: string;
    /** `*accent*` renders in bold, `` `code` `` as inline code. */
    body: string;
    specs: Spec[];
    /** Screenshot path; until one exists, `placeholder` labels the pending plate. */
    image?: string;
    /** What the screenshot shows; required once `image` is set. */
    imageAlt?: string;
    placeholder: string;
    caption: string;
}

interface Agent {
    name: string;
    role: string;
    /** Also takes `[label](route:<RouteKey>)` links. */
    description: string;
}

interface HealthstackContent {
    meta: { title: string; description: string; imageAlt: string };
    head: {
        status: string;
        tryLanguage: string;
        contentsAria: string;
        stack: string[];
        playgroundExit: string;
    };
    intro: string;
    preview: { label: string; body: string };
    language: {
        id: string;
        heading: string;
        short: string;
        body: string;
        caption: string;
        openFullScreen: string;
        iframeTitle: string;
        fallbackLabel: string;
        fallbackBody: string;
    };
    sections: CapabilitySection[];
    agents: {
        id: string;
        heading: string;
        short: string;
        body: string;
        list: Agent[];
        image: string;
        imageAlt: string;
        caption: string;
    };
}

const page: HealthstackContent = content;

/** The one-sentence lead, shared with the landing card so they cannot drift. */
function healthstackLead(): string {
    const flagship = copy.en.flagships.find((candidate) => candidate.id === "healthstack");
    if (!flagship) throw new Error("Missing landing copy for flagship \"healthstack\"");
    return flagship.description;
}

// JPEG copy of the landing plate: link unfurlers do not reliably render WebP.
const OG_IMAGE = {
    url: "/og/healthstack.jpg",
    width: 1280,
    height: 800,
    alt: page.meta.imageAlt,
};

export const metadata: Metadata = pageMetadata({
    route: "healthstack",
    title: page.meta.title,
    description: page.meta.description,
    image: OG_IMAGE,
});

/**
 * In development the playground runs from the Vite dev server (hot reload)
 * and is assumed to be up. In a static build the bundled playground exists
 * only if the build chain produced public/playground/index.html; when it is
 * missing, the section renders an honest fallback instead of a dead iframe.
 */
function playgroundIsBuilt(): boolean {
    if (process.env.NEXT_PUBLIC_PLAYGROUND_URL) return true;
    return existsSync(join(process.cwd(), "public", "playground", "index.html"));
}

function isRouteKey(key: string): key is RouteKey {
    return key in ROUTES;
}

/**
 * Authored copy in the README's inline grammar: `*accent*` in
 * bold, `` `code` `` as the code chip, `[label](route:<key>)` as a link to
 * a page of this site, resolved through the route table.
 */
function InlineText({ text }: { text: string }) {
    return text.split(/(\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(route:[a-z_]+\))/).map((part, i) => {
        if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
            return <em key={i}>{part.slice(1, -1)}</em>;
        }
        if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
            return (
                <code key={i} className="bg-panel font-mono text-[0.85em] px-1.5 py-0.5">
                    {part.slice(1, -1)}
                </code>
            );
        }
        const link = /^\[([^\]]+)\]\(route:([a-z_]+)\)$/.exec(part);
        if (link) {
            const [, label, route] = link;
            if (!isRouteKey(route)) throw new Error(`Unknown route "${route}" in Healthstack copy`);
            return (
                <Link key={i} href={routePath(route)} className={LINK_CLASS}>
                    {label}
                </Link>
            );
        }
        return part;
    });
}

/** An h2 set like the README's on /med-research-mcp. */
function DocHeading({ id, children }: { id: string; children: string }) {
    return (
        <h2 id={id} className={DOC_HEADING}>
            {children}
        </h2>
    );
}

/** A capability's facts, in the columns the prose leaves free. */
function SpecTable({ specs }: { specs: Spec[] }) {
    return (
        <dl className="max-md:mt-8 md:col-span-5 lg:col-start-9 lg:col-span-4">
            {specs.map((spec) => (
                <div key={spec.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 py-1">
                    <dt className="text-ink-soft">
                        {spec.label}
                    </dt>
                    <dd className="font-bold [overflow-wrap:anywhere]">
                        {spec.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

interface ShotProps {
    src?: string;
    alt: string;
    caption: string;
    placeholder?: string;
}

/** A body paragraph: full-measure left edge, stopped at the prose measure. */
function Prose({ text, className = "" }: { text: string; className?: string }) {
    return (
        <p className={className ? `${PROSE} ${className}` : PROSE}>
            <InlineText text={text} />
        </p>
    );
}

/** A dev-build screenshot on the full measure, so the UI keeps a legible size. */
function Shot({ src, alt, caption, placeholder }: ShotProps) {
    return (
        <div className="mt-10">
            <Plate caption={caption} className="aspect-16/10 bg-ground">
                {src ? (
                    <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes="100vw"
                        className="object-cover object-center"
                    />
                ) : (
                    <PlaceholderPlate label={placeholder ?? ""} />
                )}
            </Plate>
        </div>
    );
}

function Capability({ section }: { section: CapabilitySection }) {
    return (
        <>
            <DocHeading id={section.id}>{section.heading}</DocHeading>
            <div className="gap-x-6 md:grid md:grid-cols-12">
                <Prose text={section.body} className="md:col-span-7" />
                <SpecTable specs={section.specs} />
            </div>
            <Shot
                src={section.image}
                alt={section.imageAlt ?? `${section.heading} in the Healthstack dev build`}
                caption={section.caption}
                placeholder={section.placeholder}
            />
        </>
    );
}

/** The live editor: same-origin, lazy, no consent gate (DESIGN.md > Pages > /playground). */
function Playground({ built }: { built: boolean }) {
    const { language } = page;
    return (
        <div className="mt-10">
            <Plate
                caption={language.caption}
                captionAbove
                action={
                    built && (
                        // A separate Vite app, not a Next.js route: a plain anchor, no client routing.
                        <a href={PLAYGROUND_PATH} className="link">
                            {language.openFullScreen}
                        </a>
                    )
                }
                className="h-120 bg-ground md:h-168"
            >
                {built ? (
                    <iframe
                        src={`${PLAYGROUND_PATH}?sample=type-system`}
                        title={language.iframeTitle}
                        loading="lazy"
                        className="absolute inset-0 block size-full"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
                        <p className="text-base text-ink-soft">
                            {language.fallbackLabel}
                        </p>
                        <p className="max-w-[52ch] text-base">
                            {language.fallbackBody}
                        </p>
                    </div>
                )}
            </Plate>
        </div>
    );
}

function AgentEntry({ agent }: { agent: Agent }) {
    return (
        <article>
            <h3 className="display text-[1.75rem] md:text-3xl">{agent.name}</h3>
            <p className="mt-3 max-w-[34rem]">
                <InlineText text={agent.description} />
            </p>
            <p className="mt-2 text-base text-ink-soft">{agent.role}</p>
        </article>
    );
}

export default function HealthstackPage() {
    const { head, preview, language, sections, agents } = page;
    const lead = healthstackLead();
    const playgroundBuilt = playgroundIsBuilt();
    const contents = [language, ...sections, agents].map((section) => ({
        href: `#${section.id}`,
        label: section.short,
    }));
    return (
        <ProjectShell
            route="healthstack"
            name={page.meta.title}
            description={lead}
            image="/pictures/healthstack-dashboard.webp"
            analytics
        >
            <ProjectHero title={page.meta.title} mark="healthstack" status={head.status} lead={lead}>
                <HeadLink href={`#${language.id}`}>{head.tryLanguage}</HeadLink>
                <JumpRow label={head.contentsAria} items={contents} />
                <HeadMeta
                    meta={head.stack.join(", ")}
                    exits={playgroundBuilt ? [{ label: head.playgroundExit, href: PLAYGROUND_PATH }] : []}
                />
            </ProjectHero>

            <PageSection className="pb-28 md:pb-40">
                <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
                    <Prose text={page.intro} className="lg:col-span-6" />
                    {/* Set like the README's [!IMPORTANT] alert on /med-research-mcp. */}
                    <aside className="bg-panel p-6 md:p-7 lg:col-span-6">
                        <p className="mb-2 flex items-center gap-2 font-bold">
                            <span className="size-2 bg-signal" aria-hidden="true" />
                            {preview.label}
                        </p>
                        <Prose text={preview.body} />
                    </aside>
                </div>

                <DocHeading id={language.id}>{language.heading}</DocHeading>
                <Prose text={language.body} />
                <Playground built={playgroundBuilt} />

                {sections.map((section) => (
                    <Capability key={section.id} section={section} />
                ))}

                <DocHeading id={agents.id}>{agents.heading}</DocHeading>
                <Prose text={agents.body} />
                <div className="mt-14 mb-16 grid gap-x-6 gap-y-12 md:grid-cols-2">
                    {agents.list.map((agent) => (
                        <AgentEntry key={agent.name} agent={agent} />
                    ))}
                </div>
                <Shot src={agents.image} alt={agents.imageAlt} caption={agents.caption} />
            </PageSection>
        </ProjectShell>
    );
}
