import type { ReactNode } from "react";

/**
 * Eyes lying on a product's plate, looking at what is written there. Point at
 * the card and the product itself is laid over them. Only VailNote has them,
 * and only on the English page: DESIGN.md > The eyes. All of it is CSS
 * (city/watched.css), and `children` is the plate's own picture once more.
 */
export function Watched({ children }: { children: ReactNode }) {
    return (
        <div aria-hidden="true">
            <div className="eyes paper-box">
                <div className="paper eye-1" />
                <div className="paper eye-2" />
                <div className="paper eye-3" />
                <div className="paper eye-4" />
                <div className="paper eye-5" />
            </div>
            <div className="veil">{children}</div>
        </div>
    );
}
