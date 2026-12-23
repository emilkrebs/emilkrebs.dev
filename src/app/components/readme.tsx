import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { rehypeProjectDoc } from "../lib/rehype-project-doc";
import { DOC_HEADING, PROSE, PROSE_MEASURE } from "./project-layout";
import { SmartLink } from "./smart-link";

/**
 * Renders the vendored GitHub-flavoured project documents (the READMEs and
 * the SKILL.md files) as sections of this site: GFM tables and alerts, raw
 * HTML, GitHub heading slugs, links pinned to the vendored SHA. The transforms
 * live in lib/rehype-project-doc.ts.
 *
 * rehype-raw widens what the renderer accepts. That is acceptable only because
 * the input is a vendored copy of our own repo at a pinned SHA
 * (scripts/sync-project.mjs): never point it at a URL, a PR branch or a fork.
 */

const PROVENANCE = /^<!-- vendored from [^\n]*-->\n/;
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;
const CENTERED_BLOCK = /<p align="center">([\s\S]*?)<\/p>/g;
const ANCHOR_LINK = /<a href="(#[^"]+)">([^<]+)<\/a>/g;

/**
 * The README's own in-page contents line (the centered paragraph with links to
 * its sections), so the page head can carry it as a jump row with the README's
 * own localized labels. Its link to the website is this page, so only the
 * section links are taken. Returns [] when no such line exists; the renderer
 * then keeps the line in the body as a fallback.
 */
export function parseContents(content: string): { href: string; label: string }[] {
    const text = content.replace(PROVENANCE, "");
    for (const block of text.matchAll(CENTERED_BLOCK)) {
        const inner = block[1];
        if (/<img/i.test(inner)) continue;
        const links = [...inner.matchAll(ANCHOR_LINK)].map((match) => ({
            href: match[1],
            label: match[2].trim(),
        }));
        if (links.length > 0) return links;
    }
    return [];
}

/** The vendored SKILL.md split into its frontmatter description and body. */
export function parseSkill(content: string): { description: string; body: string } {
    const text = content.replace(PROVENANCE, "");
    const match = FRONTMATTER.exec(text);
    if (!match) return { description: "", body: text };
    const description = /^description:[ \t]*(.*)$/m.exec(match[1])?.[1] ?? "";
    return { description, body: text.slice(match[0].length) };
}

/** The document link style, shared with the authored record copy on /healthstack. */
export const LINK_CLASS = "link [overflow-wrap:anywhere]";

/** Shared by both documents; the plugin decides what survives and how. */
const components = {
    h2: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
        <h2 id={id} className={DOC_HEADING}>{children}</h2>
    ),
    h3: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
        <h3 id={id} className="mt-12 mb-3 text-2xl font-bold leading-snug">{children}</h3>
    ),
    h4: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
        <h4 id={id} className="mt-6 mb-2 text-xl font-bold">{children}</h4>
    ),
    h5: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
        <h5 id={id} className="mt-4 mb-2 text-base font-bold">{children}</h5>
    ),
    h6: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
        <h6 id={id} className="mt-4 mb-2 text-base font-bold text-ink/85">{children}</h6>
    ),
    p: ({ children, className }: { children?: React.ReactNode; className?: string }) => {
        if (className?.includes("readme-contents")) {
            return (
                <p className="mb-6 flex flex-wrap gap-x-2 gap-y-1 text-base text-ink-soft">
                    {children}
                </p>
            );
        }
        if (className?.includes("readme-alert-label")) {
            return (
                <p className="mb-2 flex items-center gap-2 font-bold">
                    <span className="size-2 bg-signal" aria-hidden="true" />
                    <span className="inline-block lowercase first-letter:uppercase">{children}</span>
                </p>
            );
        }
        return <p className={`mb-5 ${PROSE}`}>{children}</p>;
    },
    a: ({ children, href }: { children?: React.ReactNode; href?: string }) => (
        <SmartLink href={href ?? ""} className={LINK_CLASS}>{children}</SmartLink>
    ),
    ul: ({ children }: { children?: React.ReactNode }) => (
        <ul className={`mb-5 list-disc space-y-2 pl-6 ${PROSE}`}>{children}</ul>
    ),
    ol: ({ children }: { children?: React.ReactNode }) => (
        <ol className={`mb-5 list-decimal space-y-2 pl-6 ${PROSE}`}>{children}</ol>
    ),
    li: ({ children }: { children?: React.ReactNode }) => <li>{children}</li>,
    strong: ({ children }: { children?: React.ReactNode }) => <strong className="font-bold">{children}</strong>,
    em: ({ children }: { children?: React.ReactNode }) => <em>{children}</em>,
    del: ({ children }: { children?: React.ReactNode }) => <del className="line-through">{children}</del>,
    code: ({ children }: { children?: React.ReactNode }) => (
        <code className="bg-panel font-mono text-[0.85em] px-1.5 py-0.5 [overflow-wrap:anywhere]">{children}</code>
    ),
    pre: ({ children }: { children?: React.ReactNode }) => (
        <pre className="mt-1 mb-6 overflow-x-auto bg-panel px-5 py-4.5 font-mono text-base leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[length:inherit]">{children}</pre>
    ),
    blockquote: ({ children, className }: { children?: React.ReactNode; className?: string }) =>
        className?.includes("readme-alert") ? (
            <aside className="mt-10 mb-6 max-w-[47.5rem] bg-panel p-6 md:p-7 [&>p:last-child]:mb-0">{children}</aside>
        ) : (
            <blockquote className={`mb-4 bg-panel px-6 py-5 ${PROSE_MEASURE}`}>{children}</blockquote>
        ),
    hr: () => <hr className="my-10 border-0" />,
    table: ({ children }: { children?: React.ReactNode }) => (
        <div className="mt-2 mb-8 overflow-x-auto">
            {/* The min-width keeps columns legible on phones: the wrapper
                scrolls, the page never widens. */}
            <table className="w-full min-w-[560px] border-collapse text-base md:[&_td:first-child_code]:whitespace-nowrap">{children}</table>
        </div>
    ),
    thead: ({ children }: { children?: React.ReactNode }) => <thead>{children}</thead>,
    th: ({ children }: { children?: React.ReactNode }) => (
        <th className="border-b-2 border-ink py-2.5 pr-8 text-left font-bold">{children}</th>
    ),
    td: ({ children }: { children?: React.ReactNode }) => (
        <td className="border-b border-hairline py-3 pr-8 align-top leading-normal [overflow-wrap:anywhere]">{children}</td>
    ),
    // The plugin drops images; this keeps any survivor from reaching the DOM.
    img: () => null,
};

interface ReadmeProps {
    /** Vendored markdown, provenance comment included. */
    content: string;
    sha: string;
    /** The page head carries the contents line (see parseContents). */
    liftContents?: boolean;
}

/** The project README, GitHub chrome stripped, anchors and all. */
export function Readme({ content, sha, liftContents }: ReadmeProps) {
    return (
        <div className="readme-doc project-readme">
            <Markdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, [rehypeProjectDoc, { sha, mode: "readme", liftContents }]]}
                components={components}
            >
                {content.replace(PROVENANCE, "")}
            </Markdown>
        </div>
    );
}

interface SkillBodyProps extends ReadmeProps {
    /** The skill's slug; prefixes heading ids so the three documents stay apart. */
    slug: string;
}

/** A SKILL.md body, headings demoted one level under the page's h1. */
export function SkillBody({ content, sha, slug }: SkillBodyProps) {
    return (
        <div className="readme-doc">
            <Markdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, [rehypeProjectDoc, { sha, mode: "skill", idPrefix: slug }]]}
                components={components}
            >
                {parseSkill(content).body}
            </Markdown>
        </div>
    );
}
