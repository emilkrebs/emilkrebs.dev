import Image from "next/image";
import { ExternalNotice } from "./external-notice";
import { PreviewConsent } from "./preview-consent";
import { SmartLink } from "./smart-link";
import { StatusLabel, TagLine } from "./tag";
import { Watched } from "./watched";
import { copy, storyCopy, type Locale } from "../lib/i18n";

/** The looks a card can have. Each owns its sizes, so no page restyles a card from outside. */
const VARIANTS = {
    default: {
        card: "flex flex-col gap-5",
        plate: "aspect-16/10",
        words: "",
        title: "text-[1.75rem] md:text-3xl",
        description: "",
    },
    /** A large plate with the text beside it. */
    flagship: {
        card: "grid items-end gap-x-6 gap-y-6 md:grid-cols-12",
        plate: "aspect-16/10 md:col-span-8",
        words: "md:col-span-4",
        title: "text-4xl lg:text-5xl xl:text-[3.5rem]",
        description: "",
    },
    /** In the story's narrower column. */
    story: {
        card: "flex flex-col gap-5",
        plate: "aspect-16/10",
        words: "",
        title: "text-[1.75rem] md:text-[clamp(1.25rem,2.5vw,1.875rem)]/[1.2]",
        description: "",
    },
    /** A small early project: square media, smaller type, and on phones a list with the plate beside the words. */
    compact: {
        card: "flex flex-col gap-5 max-md:grid max-md:grid-cols-[6.5rem_1fr]",
        plate: "aspect-square",
        words: "",
        title: "text-[clamp(1rem,4.9vw,1.5rem)]/[calc(4/3)] md:text-[clamp(1.125rem,1.8vw,1.5rem)]/[calc(4/3)]",
        description: "text-base",
    },
    /** NDA work: a blank plate, flatter on phones, no media and no details. */
    confidential: {
        card: "flex flex-col gap-5",
        plate: "aspect-[5/2] md:aspect-square",
        words: "",
        title: "text-2xl md:text-[clamp(1.125rem,1.8vw,1.5rem)]/[calc(4/3)]",
        description: "text-base",
    },
};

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
    /** Eyes lie on the image until a visitor points at the card. */
    watched?: boolean;
    /** Names the link's destination; falls back to the generic "Open". */
    linkLabel?: string;
    /** A second link beside the main one. A plain anchor: it may leave the Next app (e.g. /playground/). */
    extraLink?: { href: string; label: string };
    variant?: keyof typeof VARIANTS;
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
    watched,
    linkLabel,
    extraLink,
    variant = "default",
    mirrored,
    sizes = "100vw",
}: ProjectCardProps) {
    const t = copy[locale];
    const look = VARIANTS[variant];
    const confidential = variant === "confidential";
    const label = linkLabel ?? t.open;
    const picture = image && {
        src: image,
        fill: true,
        sizes,
        unoptimized: image.endsWith(".svg"),
        className: image.endsWith(".svg") ? "object-contain p-6 sm:p-8" : "object-cover object-top",
    };

    return (
        <article className={`group ${look.card}`}>
            {(preview || image || confidential) && (
                <div className={`relative overflow-hidden bg-panel ${look.plate} ${mirrored ? "md:order-last" : ""} ${watched ? "watched" : ""}`}>
                    {confidential ? (
                        <div className="absolute inset-0 grid place-items-center p-6">
                            <p className="bg-ground px-3 py-2 text-center text-base">{storyCopy[locale].confidentialNotice}</p>
                        </div>
                    ) : preview ? (
                        <PreviewConsent
                            src={preview}
                            title={`${name}${t.previewTitleSuffix}`}
                            backdrop={image}
                            backdropAlt={`${name}${t.screenshotAltSuffix}`}
                            copy={t.consent}
                            sizes={sizes}
                        />
                    ) : picture && (
                        <>
                            <Image {...picture} alt={`${name}${t.screenshotAltSuffix}`} />
                            {watched && (
                                <Watched>
                                    <Image {...picture} alt="" />
                                </Watched>
                            )}
                        </>
                    )}
                </div>
            )}
            <div className={look.words}>
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                    <h3 className={`display ${look.title}`}>{name}</h3>
                    {status && <StatusLabel>{status}</StatusLabel>}
                </div>
                <p className={`mt-3 max-w-[46ch] ${look.description}`}>{description}</p>
                {tags.length > 0 && <TagLine tags={tags} className="mt-2" />}
                <div className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-2">
                    {href ? (
                        notice ? (
                            <ExternalNotice href={href} title={name} copy={t.externalNotice} label={label} />
                        ) : (
                            <SmartLink href={href} className="link link-lead font-bold">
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
