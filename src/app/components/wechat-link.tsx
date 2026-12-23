"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useModal } from "./use-modal";
import { WECHAT_ID, WECHAT_QR_PATH } from "../lib/constants";
import type { WeChatCopy } from "../lib/i18n";

interface WeChatLinkProps {
    copy: WeChatCopy;
    className?: string;
}

/** WeChat has no profile URL: opens a dialog with the QR card instead. */
export function WeChatLink({ copy, className }: WeChatLinkProps) {
    const [open, setOpen] = useState(false);
    const dialogRef = useRef<HTMLDivElement>(null);

    useModal(open, setOpen, dialogRef);

    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={className}>
                {copy.label}
            </button>

            {/* Portaled to <body>: a stacking context around the trigger would otherwise bury it under the sticky nav. */}
            {open && createPortal(
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-6"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="wechat-title"
                >
                    <button
                        type="button"
                        aria-label={copy.closeAria}
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-ground/90"
                    />
                    <div
                        ref={dialogRef}
                        tabIndex={-1}
                        className="sheet dialog on-paper relative max-h-full w-full max-w-md overflow-y-auto p-7 focus:outline-none md:p-9"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <h2
                                id="wechat-title"
                                className="text-2xl leading-tight font-bold"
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

                        <Image
                            src={WECHAT_QR_PATH}
                            alt={copy.qrAlt}
                            width={512}
                            height={512}
                            sizes="(min-width: 640px) 320px, 80vw"
                            className="mx-auto mt-6 h-auto max-h-[60vh] w-auto mix-blend-multiply"
                        />

                        <p className="mt-6 text-ink-soft">
                            {copy.idLabel}: <span className="font-bold text-ink select-all">{WECHAT_ID}</span>
                        </p>
                    </div>
                </div>,
                document.body,
            )}
        </>
    );
}
