interface PlaceholderPlateProps {
    label: string;
}

/**
 * The shared pending-screenshot plate, rendered inline wherever a product
 * screenshot is promised but not yet supplied: project cards and feature
 * sections. A blank sheet of photographic paper. The frame never lies: it
 * reads "Screenshot pending" until a real image replaces it in the data.
 */
export function PlaceholderPlate({ label }: PlaceholderPlateProps) {
    return (
        <div
            role="img"
            aria-label={`Placeholder for a ${label} screenshot`}
            className="sheet on-paper absolute inset-0 flex flex-col justify-end gap-1 p-6 md:p-8"
        >
            <p className="text-ink-soft">Screenshot pending</p>
            <p className="display text-3xl md:text-4xl">{label}</p>
        </div>
    );
}
