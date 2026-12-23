"use client";

import { useEffect, useEffectEvent, useId, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE =
    "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

/**
 * Modal behaviour, for as long as the dialog is mounted: focus moves into it,
 * Tab and Shift+Tab cycle inside it, Escape closes it, the page behind stops
 * scrolling, and focus returns to whatever opened it.
 */
function useModal(dialogRef: RefObject<HTMLElement | null>, onClose: () => void) {
    const close = useEffectEvent(onClose);

    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        dialogRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                close();
                return;
            }
            const dialog = dialogRef.current;
            if (event.key !== "Tab" || !dialog) return;

            const focusable = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)];
            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const active = document.activeElement;
            const outside = !dialog.contains(active);

            if (event.shiftKey && (outside || active === first || active === dialog)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (outside || active === last)) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", onKeyDown);
        document.documentElement.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.documentElement.style.overflow = "";
            previouslyFocused?.focus();
        };
    }, [dialogRef]);
}

interface DialogProps {
    title: string;
    titleClass?: string;
    /** The visible close button. */
    closeLabel: string;
    /** Accessible name of the page behind, which closes the dialog too. */
    closeAria: string;
    onClose: () => void;
    /** The sheet's width and padding. */
    className: string;
    children: ReactNode;
}

/** A sheet of paper over the darkened page. Mounted means open. */
export function Dialog({ title, titleClass = "", closeLabel, closeAria, onClose, className, children }: DialogProps) {
    const titleId = useId();
    const dialogRef = useRef<HTMLDivElement>(null);
    useModal(dialogRef, onClose);

    // Portaled to <body>: a stacking context around the trigger would otherwise bury it under the sticky nav.
    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
        >
            <button
                type="button"
                aria-label={closeAria}
                onClick={onClose}
                className="absolute inset-0 bg-ground/90"
            />
            <div
                ref={dialogRef}
                tabIndex={-1}
                className={`sheet dialog on-paper relative max-h-full w-full overflow-y-auto p-7 focus:outline-none ${className}`}
            >
                <div className="flex items-start justify-between gap-4">
                    <h2 id={titleId} className={`font-bold ${titleClass}`}>
                        {title}
                    </h2>
                    <button type="button" onClick={onClose} className="link">
                        {closeLabel}
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body,
    );
}
