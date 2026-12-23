"use client";

import { useEffect, useRef } from "react";

/** The city's waterfront at night, cut into four and laid down piece by piece when it comes into view. */
export function Waterfront({ label }: { label: string }) {
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root || root.getBoundingClientRect().top < window.innerHeight * 0.8) return;
        root.classList.add("waterfront-waiting");
        const seen = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            root.classList.replace("waterfront-waiting", "waterfront-laid");
            seen.disconnect();
        }, { rootMargin: "0px 0px -18% 0px" });
        seen.observe(root);
        return () => seen.disconnect();
    }, []);

    return (
        <div ref={rootRef} className="waterfront paper-box" role="img" aria-label={label}>
            <div className="paper water-1" />
            <div className="paper water-2" />
            <div className="paper water-3" />
            <div className="paper water-4" />
        </div>
    );
}
