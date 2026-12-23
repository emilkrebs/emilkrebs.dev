"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useModal } from "./use-modal";
import type { ExternalNoticeCopy } from "../lib/i18n";

interface ExternalNoticeProps {
    href: string;
    title: string;
    copy: ExternalNoticeCopy;
    /** The trigger's visible label; defaults to the generic "Open". */
    label?: string;
}

/**
 * The consent gate for external products that are still in testing.
 * Renders the same link a plain anchor would, but intercepts the click
 * and asks for acknowledgement before redirecting.
 */
export function ExternalNotice({ href, title, copy, label }: ExternalNoticeProps) {
    const [open, setOpen] = useState(false);
    const dialogRef = useRef<HTMLDivElement>(null);

    useModal(open, setOpen, dialogRef);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="link link-lead cursor-pointer font-bold"
            >
                {label ?? copy.open}
                <span className="sr-only">: {title}</span>
            </button>

            {/* Portaled to <body>: a stacking context around the trigger would otherwise bury it under the sticky nav. */}
            {open && createPortal(
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-6"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="external-notice-title"
                >
                    <button
                        type="button"
                        aria-label={copy.closeNoticeAria}
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-ground/90"
                    />
                    <div
                        ref={dialogRef}
                        tabIndex={-1}
                        className="sheet dialog on-paper relative max-h-full w-full max-w-xl overflow-y-auto p-7 focus:outline-none md:p-10"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <h2
                                id="external-notice-title"
                                className="font-bold"
                            >
                                {copy.heading}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="link cursor-pointer"
                            >
                                {copy.close}
                            </button>
                        </div>

                        <h3 className="display mt-8 text-[2rem] md:text-[2.625rem]">
                            {copy.prototype[0]}{title}{copy.prototype[1]}
                        </h3>

                        <div className="mt-6 space-y-3">
                            <p>
                                {copy.testing[0]}{title}{copy.testing[1]}
                            </p>
                            <p>
                                {copy.risk[0]}{title}{copy.risk[1]}
                            </p>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="button"
                            >
                                {copy.accept}
                            </a>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="link cursor-pointer"
                            >
                                {copy.back}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body,
            )}
        </>
    );
}
