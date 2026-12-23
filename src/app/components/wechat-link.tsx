"use client";

import Image from "next/image";
import { useState } from "react";
import { Dialog } from "./dialog";
import { WECHAT_ID, WECHAT_QR_PATH } from "../lib/constants";
import type { WeChatCopy } from "../lib/i18n";

interface WeChatLinkProps {
    copy: WeChatCopy;
    className?: string;
}

/** WeChat has no profile URL: opens a dialog with the QR card instead. */
export function WeChatLink({ copy, className }: WeChatLinkProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={className}>
                {copy.label}
            </button>

            {open && (
                <Dialog
                    title={copy.heading}
                    titleClass="text-2xl leading-tight"
                    closeLabel={copy.close}
                    closeAria={copy.closeAria}
                    onClose={() => setOpen(false)}
                    className="max-w-md md:p-9"
                >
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
                </Dialog>
            )}
        </>
    );
}
