"use client";

import { useEffect, useRef } from "react";

/** Zhanqiao pier at night, cut into four and laid down piece by piece when it comes into view. */
export function Skyline({ label }: { label: string }) {
    const bayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bay = bayRef.current;
        if (!bay || bay.getBoundingClientRect().top < window.innerHeight * 0.8) return;
        bay.classList.add("bay-waiting");
        const seen = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            bay.classList.replace("bay-waiting", "bay-laid");
            seen.disconnect();
        }, { rootMargin: "0px 0px -18% 0px" });
        seen.observe(bay);
        return () => seen.disconnect();
    }, []);

    return (
        <div ref={bayRef} className="bay paper-box" role="img" aria-label={label}>
            <div className="paper bay-1" />
            <div className="paper bay-2" />
            <div className="paper bay-3" />
            <div className="paper bay-4" />
        </div>
    );
}
