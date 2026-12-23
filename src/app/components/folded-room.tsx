"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface FoldedRoomProps {
    id?: string;
    /** The back wall: real text, at its natural size. */
    children: ReactNode;
}

/** How far the room turns towards the pointer, in degrees from edge to edge. */
const TURN = { x: -4, y: 6.4 };

/**
 * A photograph of Qingdao folded into a room, DESIGN.md > The room. The folds
 * are CSS (city/room.css), and the markup is a finished room without this
 * script. It fetches the photograph when the room comes near, folds the flat
 * sheet up as the page scrolls into it, and turns the room to the pointer.
 */
export function FoldedRoom({ id, children }: FoldedRoomProps) {
    const stageRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;

        const near = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            stage.classList.add("room-near");
            near.disconnect();
        }, { rootMargin: "100% 0px" });
        near.observe(stage);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return () => near.disconnect();
        }

        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        let frame = 0;
        const turn = () => {
            current.x += (target.x - current.x) * 0.09;
            current.y += (target.y - current.y) * 0.09;
            stage.style.setProperty("--rx", `${current.x.toFixed(3)}deg`);
            stage.style.setProperty("--ry", `${current.y.toFixed(3)}deg`);
            const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.01;
            frame = moving ? requestAnimationFrame(turn) : 0;
        };
        const onPointer = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            target.x = (event.clientY / window.innerHeight - 0.5) * TURN.x;
            target.y = (event.clientX / window.innerWidth - 0.5) * TURN.y;
            frame ||= requestAnimationFrame(turn);
        };
        // Flat while its top edge is at the bottom of the window, a room once most of it is in view.
        const onScroll = () => {
            const { top } = stage.getBoundingClientRect();
            const seen = Math.min(1, Math.max(0, (1 - top / window.innerHeight - 0.15) / 0.65));
            stage.style.setProperty("--fold", (seen * seen * (3 - 2 * seen)).toFixed(4));
        };
        onScroll();
        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            near.disconnect();
            cancelAnimationFrame(frame);
            window.removeEventListener("pointermove", onPointer);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <section ref={stageRef} id={id} className="room-stage">
            <div className="room">
                <div className="flap flap-ceiling" aria-hidden="true" />
                <div className="flap flap-floor" aria-hidden="true" />
                <div className="flap flap-left" aria-hidden="true" />
                <div className="flap flap-right" aria-hidden="true" />
                <div className="room-wall">{children}</div>
            </div>
        </section>
    );
}
