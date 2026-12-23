import type { MDXComponents } from "mdx/types";
import { SmartLink } from "./src/app/components/smart-link";
import { storyComponents } from "./src/app/components/story";

export function useMDXComponents(components: MDXComponents): MDXComponents {
    return {
        ...components,
        h1: ({ children }) => (
            <h1 className="display story-title">{children}</h1>
        ),
        h2: ({ children }) => (
            <h2 className="display mb-4 mt-10 text-4xl md:text-5xl">{children}</h2>
        ),
        h3: ({ children }) => (
            <h3 className="text-xl font-bold mb-3 mt-8">{children}</h3>
        ),
        p: ({ children }) => <p className="mb-5 max-w-[42rem]">{children}</p>,
        em: ({ children }) => <em>{children}</em>,
        strong: ({ children }) => <strong className="font-bold">{children}</strong>,
        a: ({ children, href }) => (
            <SmartLink className="link" href={href ?? ""}>
                {children}
            </SmartLink>
        ),
        ul: ({ children }) => <ul className="pl-6 mb-4 list-disc space-y-1">{children}</ul>,
        ol: ({ children }) => <ol className="pl-6 mb-4 list-decimal space-y-1">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        hr: () => <hr className="my-10 border-0" />,
        blockquote: ({ children }) => (
            <blockquote className="mb-4 bg-panel px-6 py-5">{children}</blockquote>
        ),
        code: ({ children }) => (
            <code className="bg-panel font-mono text-[0.85em] px-1.5 py-0.5">{children}</code>
        ),
        ...storyComponents.en,
    };
}
