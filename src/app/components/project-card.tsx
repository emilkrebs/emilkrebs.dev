import Image from "next/image";
import { ExternalNotice } from "./external-notice";
import { PlaceholderPlate } from "./placeholder-plate";
import { PreviewConsent } from "./preview-consent";
import { SmartLink } from "./smart-link";
import { StatusLabel, TagLine } from "./tag";
import { copy, storyCopy, type Locale } from "../lib/i18n";

export interface ProjectCardProps {
    name: string;
    description: string;
    locale: Locale;
    tags: string[];
    /** Internal path or external URL. Without one the card reads "Private". */
    href?: string;
    /** Gate the link behind the testing notice. */
    notice?: boolean;
    status?: string;
    image?: string;
    /** A third-party live page, loaded only on click; the image stays visible until then. */
    preview?: string;
    /** No screenshot yet: shows the shared pending plate instead. */
    placeholder?: boolean;
    /** Names the link's destination; falls back to the generic "Open". */
    linkLabel?: string;
    // Overrides the href with a different URL, if provided.
    linkOverride?: string;
    /** A second link beside the main one. A plain anchor: it may leave the Next app (e.g. /playground/). */
    extraLink?: { href: string; label: string };
    /** NDA work: a blank plate, no media, no details. */
    confidential?: boolean;
    /** flagship: large plate with the text beside it. compact: square media, smaller type. */
    variant?: "flagship" | "compact";
    /** Flagship only: the plate on the right, the text on the left. */
    mirrored?: boolean;
    /** The media's rendered width, for srcset selection. */
    sizes?: string;
}

/** The project card shared by the landing page and the story: a plate, and the words under or beside it. */
export function ProjectCard({
    name,
    description,
    locale,
    tags,
    href,
    notice,
    status,
    image,
    preview,
    placeholder,
    linkLabel,
    linkOverride,
    extraLink,
    confidential,
    variant,
    mirrored,
    sizes = "100vw",
}: ProjectCardProps) {
    const t = copy[locale];
    const compact = variant === "compact";
    const flagship = variant === "flagship";
    const label = linkLabel ?? t.open;
    const link = linkOverride ?? href;

    return (
        <article className={`group ${flagship ? "grid items-end gap-x-6 gap-y-6 md:grid-cols-12" : "flex flex-col gap-5"}`}>
            {(preview || image || placeholder || confidential) && (
                <div
                    className={`relative overflow-hidden ${compact ? "aspect-square" : "aspect-16/10"} ${confidential ? "redacted" : "bg-panel"} ${flagship ? `md:col-span-8 ${mirrored ? "md:order-last" : ""}` : ""}`}
                >
                    {confidential ? (
                        <div className="absolute inset-0 grid place-items-center p-6">
                            <p className="bg-ground px-3 py-2 text-center text-base">{storyCopy[locale].confidentialNotice}</p>
                        </div>
                    ) : preview ? (
                        <PreviewConsent
                            id={`consent-${name.toLowerCase().replace(/\s+/g, "-")}`}
                            src={preview}
                            title={`${name}${t.previewTitleSuffix}`}
                            backdrop={image}
                            backdropAlt={`${name}${t.screenshotAltSuffix}`}
                            copy={t.consent}
                            sizes={sizes}
                        />
                    ) : image ? (
                        <Image
                            src={image}
                            alt={`${name}${t.screenshotAltSuffix}`}
                            fill
                            sizes={sizes}
                            unoptimized={image.endsWith(".svg")}
                            className={image.endsWith(".svg") ? "object-contain p-6 sm:p-8" : "object-cover object-top"}
                        />
                    ) : (
                        <PlaceholderPlate label={name} />
                    )}
                </div>
            )}
            <div className={flagship ? "md:col-span-4" : ""}>
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                    <h3 className={`display ${flagship ? "text-4xl lg:text-5xl xl:text-[3.5rem]" : compact ? "text-2xl" : "text-[1.75rem] md:text-3xl"}`}>{name}</h3>
                    {status && <StatusLabel>{status}</StatusLabel>}
                </div>
                <p className={`mt-3 max-w-[46ch] ${compact ? "text-base" : ""}`}>{description}</p>
                {tags.length > 0 && <TagLine tags={tags} className="mt-2" />}
                <div className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-2">
                    {link ? (
                        notice ? (
                            <ExternalNotice href={link} title={name} copy={t.externalNotice} label={label} />
                        ) : (
                            <SmartLink href={link} className="link link-lead font-bold">
                                {label}
                                <span className="sr-only">: {name}</span>
                            </SmartLink>
                        )
                    ) : (
                        <span className="text-ink-soft">{t.privateLabel}</span>
                    )}
                    {extraLink && (
                        <a href={extraLink.href} className="link font-bold">
                            {extraLink.label}
                            <span className="sr-only">: {name}</span>
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}
