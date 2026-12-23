import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { existsSync } from "fs";
import { join } from "path";
import content from "../../content/healthstack.json";
import { PlaceholderPlate } from "../../components/placeholder-plate";
import {
    HeadLink,
    HeadMeta,
    JumpRow,
    PageSection,
    Plate,
    PROSE_MEASURE,
    ProjectHero,
    ProjectShell,
} from "../../components/project-layout";
import { LINK_CLASS } from "../../components/readme";
import { PLAYGROUND_PATH } from "../../lib/constants";
import { copy } from "../../lib/i18n";
import { FULL_WIDTH_SIZES } from "../../lib/image-sizes";
import { pageMetadata } from "../../lib/metadata";
import { ROUTES, routePath, type RouteKey } from "../../lib/routes";

/**
 * The Healthstack page, set in the same record grammar as /med-research-mcp
 * (DESIGN.md > Pages): a head with the mark beside the name, the lead shared
 * with the landing card, one button, the jump row and the metadata line
 * with its exit; then one document, its h2s opening the sections.
 * Headings, spec tables, cards and the evidence (the live playground
 * and the dev-build screenshots) all run the section's full measure, aligned
 * with each other; only running prose stops at the prose measure. The agents
 * close the document as a card group, as the skills close the record page.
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
    /** `*accent*` renders in italic, `` `code` `` as inline code. */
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
 * italic, `` `code` `` as the code chip, `[label](route:<key>)` as a link to
 * a page of this site, resolved through the route table.
 */
function InlineText({ text }: { text: string }) {
    return text.split(/(\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(route:[a-z_]+\))/).map((part, i) => {
        if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
            return <em key={i} className="italic">{part.slice(1, -1)}</em>;
        }
        if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
            return (
                <code key={i} className="bg-shoal font-mono text-[0.85em] px-1.5 py-0.5">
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
        <h2
            id={id}
            className="display mt-20 mb-4 scroll-mt-18 text-4xl md:mt-28 md:text-5xl"
        >
            {children}
        </h2>
    );
}

/** A capability's facts, label over value. */
function SpecTable({ specs }: { specs: Spec[] }) {
    return (
        <dl className="mt-8 grid grid-cols-2 gap-x-10 gap-y-5 md:grid-cols-3">
            {specs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                    <dt className="text-base text-ink-soft">
                        {spec.label}
                    </dt>
                    <dd className="leading-snug [overflow-wrap:anywhere]">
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
        <p className={className ? `leading-relaxed ${PROSE_MEASURE} ${className}` : `leading-relaxed ${PROSE_MEASURE}`}>
            <InlineText text={text} />
        </p>
    );
}

/** A dev-build screenshot on the full measure, so the UI keeps a legible size. */
function Shot({ src, alt, caption, placeholder }: ShotProps) {
    return (
        <div className="mt-10">
            <Plate caption={caption} className="aspect-16/10 bg-water">
                {src ? (
                    <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes={FULL_WIDTH_SIZES}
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
            <Prose text={section.body} />
            <SpecTable specs={section.specs} />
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
                        <a href={PLAYGROUND_PATH} className="squiggle">
                            {language.openFullScreen}
                        </a>
                    )
                }
                className="h-120 bg-water md:h-168"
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

/** A framed card, the anatomy of the skill cards on /med-research-mcp. */
function AgentCard({ agent }: { agent: Agent }) {
    return (
        <article className="flex h-full flex-col border-2 border-hairline">
            <div className="flex-1 p-5">
                <h3 className="text-xl font-bold [overflow-wrap:anywhere]">{agent.name}</h3>
                <p className="mt-3 text-base">
                    <InlineText text={agent.description} />
                </p>
            </div>
            <div className="border-t border-hairline px-5 py-3 text-base text-ink-soft">
                {agent.role}
            </div>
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
            <ProjectHero title={page.meta.title} mark="/pictures/healthstack.svg" status={head.status} lead={lead}>
                <HeadLink href={`#${language.id}`}>{head.tryLanguage}</HeadLink>
                <JumpRow label={head.contentsAria} items={contents} />
                <HeadMeta
                    meta={head.stack.join(", ")}
                    exits={playgroundBuilt ? [{ label: head.playgroundExit, href: PLAYGROUND_PATH }] : []}
                />
            </ProjectHero>

            <PageSection className="pt-6 pb-40 md:pt-8 md:pb-56">
                <Prose text={page.intro} className="mb-6" />
                {/* Set like the README's [!IMPORTANT] alert on /med-research-mcp. */}
                <aside className="pixel-corners bg-shoal p-6 md:p-7">
                    <p className="mb-2 flex items-center gap-2 font-bold">
                        <span className="size-2 bg-crab" aria-hidden="true" />
                        {preview.label}
                    </p>
                    <Prose text={preview.body} />
                </aside>

                <DocHeading id={language.id}>{language.heading}</DocHeading>
                <Prose text={language.body} />
                <Playground built={playgroundBuilt} />

                {sections.map((section) => (
                    <Capability key={section.id} section={section} />
                ))}

                <DocHeading id={agents.id}>{agents.heading}</DocHeading>
                <Prose text={agents.body} />
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                    {agents.list.map((agent) => (
                        <AgentCard key={agent.name} agent={agent} />
                    ))}
                </div>
                <Shot src={agents.image} alt={agents.imageAlt} caption={agents.caption} />
            </PageSection>
        </ProjectShell>
    );
}
