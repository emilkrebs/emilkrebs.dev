import { slug } from "github-slugger";
import type { Element, Root } from "hast";
import type { ReactNode } from "react";
import Markdown from "react-markdown";
import { SmartLink } from "./smart-link";

interface MarkdownProps {
    content: string;
}

/** "§ 5" never breaks after the sign. */
function keepParagraphSigns(children: ReactNode) {
    return typeof children === "string" ? children.replaceAll("§ ", "§\u00a0") : children;
}

/** Puts every heading and what follows it into one section, so the page can set them beside each other. */
function rehypeSections() {
    return (tree: Root) => {
        const page: Root["children"] = [];
        let text: Element | undefined;
        for (const node of tree.children) {
            if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
                text = { type: "element", tagName: "div", properties: {}, children: [] };
                page.push({ type: "element", tagName: "section", properties: {}, children: [node, text] });
            } else if (text && node.type !== "doctype") {
                // Not the line breaks between blocks: a heading without text of its own keeps an empty column.
                if (node.type !== "text") text.children.push(node);
            } else {
                page.push(node);
            }
        }
        tree.children = page;
    };
}

// Each renderer picks only the props it needs: react-markdown also passes its
// hast `node`, which must not be spread onto DOM elements.
export default function RenderMarkdown(props: MarkdownProps) {
    return (
        <div className="legal">
            <Markdown
                rehypePlugins={[rehypeSections]}
                components={{
                    h1: ({ children }) => (
                        <h1 className="display">{children}</h1>
                    ),
                    h2: ({ children }) => (
                        <h2 id={slug(String(children))} className="scroll-mt-24 text-xl leading-snug font-bold text-balance lg:text-2xl lg:leading-snug">{keepParagraphSigns(children)}</h2>
                    ),
                    h3: ({ children }) => (
                        <h3 className="text-xl leading-snug font-bold">{children}</h3>
                    ),
                    a: ({ children, href }) => (
                        <SmartLink
                            href={href ?? ""}
                            className="link"
                        >
                            {children}
                        </SmartLink>
                    ),
                    p: ({ children }) => <p className="mb-4 leading-relaxed last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="pl-6 mb-4 list-disc space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="pl-6 mb-4 list-decimal space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                    hr: () => <hr className="my-10 border-0" />,
                    sup: ({ children }) => <sup className="font-bold px-1 text-ink-soft">{children}</sup>,
                    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                    em: ({ children }) => <em>{children}</em>,
                    code: ({ children }) => (
                        <code className="bg-panel font-mono text-[0.85em] px-1.5 py-0.5">{children}</code>
                    ),
                }}
            >
                {props.content}
            </Markdown>
        </div>
    );
}
