/** What something is made with, or about: a plain comma-separated line. */
export function TagLine({ tags, className = "" }: { tags: string[]; className?: string }) {
    return <p className={`text-base text-ink-soft ${className}`}>{tags.join(", ")}</p>;
}

/** A project's real state (preview, concept, active), beside its name. */
export function StatusLabel({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex items-center gap-2 text-base whitespace-nowrap text-ink-soft">
            <span className="size-2 bg-signal" aria-hidden="true" />
            {children}
        </span>
    );
}
