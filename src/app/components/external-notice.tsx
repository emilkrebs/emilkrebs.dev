"use client";

import { useState } from "react";
import { Dialog } from "./dialog";
import type { ExternalNoticeCopy } from "../lib/i18n";

interface ExternalNoticeProps {
    href: string;
    title: string;
    copy: ExternalNoticeCopy;
    /** The trigger's visible label. */
    label: string;
}

/**
 * The consent gate for external products that are still in testing.
 * Renders the same link a plain anchor would, but intercepts the click
 * and asks for acknowledgement before redirecting.
 */
export function ExternalNotice({ href, title, copy, label }: ExternalNoticeProps) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="link link-lead font-bold"
            >
                {label}
                <span className="sr-only">: {title}</span>
            </button>

            {open && (
                <Dialog
                    title={copy.heading}
                    closeLabel={copy.close}
                    closeAria={copy.closeNoticeAria}
                    onClose={close}
                    className="max-w-xl md:p-10"
                >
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
                        <button type="button" onClick={close} className="link">
                            {copy.back}
                        </button>
                    </div>
                </Dialog>
            )}
        </>
    );
}
