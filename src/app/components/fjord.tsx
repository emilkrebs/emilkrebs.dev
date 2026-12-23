"use client";

import { useEffect, useRef } from "react";
import { mountFjord } from "../lib/fjord/scene";

interface FjordProps {
    className?: string;
    /** Foreground content. Elements join the scene through the data attributes in lib/fjord/scene.ts. */
    children: React.ReactNode;
}

/**
 * The fjord scene behind a page's opening screen. The markup is complete
 * without it: `.fjord` paints sky and sea in CSS, and the canvas covers that
 * backdrop once WebGL has drawn its first frame. DESIGN.md > The fjord.
 */
export function Fjord({ className = "", children }: FjordProps) {
    const stageRef = useRef<HTMLElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current || !stageRef.current) return;
        return mountFjord(canvasRef.current, stageRef.current) ?? undefined;
    }, []);

    return (
        <section ref={stageRef} id="top" className={`fjord relative isolate overflow-hidden ${className}`}>
            <canvas ref={canvasRef} aria-hidden="true" className="fjord-canvas absolute top-0 left-0 -z-10" />
            {children}
        </section>
    );
}
