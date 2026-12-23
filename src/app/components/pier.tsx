"use client";

import { useEffect, useRef } from "react";

/** Zhanqiao pier at night, cut into four and laid down piece by piece when it comes into view. */
export function Pier({ label }: { label: string }) {
    const pierRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const pier = pierRef.current;
        if (!pier || pier.getBoundingClientRect().top < window.innerHeight * 0.8) return;
        pier.classList.add("pier-waiting");
        const seen = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            pier.classList.replace("pier-waiting", "pier-laid");
            seen.disconnect();
        }, { rootMargin: "0px 0px -18% 0px" });
        seen.observe(pier);
        return () => seen.disconnect();
    }, []);

    return (
        <div ref={pierRef} className="pier paper-box" role="img" aria-label={label}>
            <div className="paper pier-1" />
            <div className="paper pier-2" />
            <div className="paper pier-3" />
            <div className="paper pier-4" />
        </div>
    );
}
